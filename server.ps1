<#
.SYNOPSIS
西寧國小五年二班 ‧ 西寧小小兵王國 - 原生多執行緒本機 Web 伺服器 (C# / .NET 內嵌引擎)
提供跨裝置手機/平板高速連線、靜態檔案託管與 REST / SSE 同步 API
100% 免安裝 Node.js，任何 Windows 電腦隨點即開！
#>
param(
    [int]$Port = 3000,
    [switch]$NoBrowser
)

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$workspace = Split-Path -Parent $MyInvocation.MyCommand.Definition
if (-not $workspace) { $workspace = "d:\AI代理人\xining-kingdom" }

$csharpCode = @"
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public class XiningNativeServer {
    private TcpListener listener;
    private string rootDir;
    private int port;
    private volatile bool isRunning;
    private readonly object fileLock = new object();
    private readonly object sseLock = new object();
    private readonly List<TcpClient> sseClients = new List<TcpClient>();
    public string PrimaryIp { get; private set; }
    public string[] AllIps { get; private set; }

    public XiningNativeServer(string rootDir, int port) {
        this.rootDir = rootDir;
        this.port = port;
        RefreshIps();
    }

    private void BroadcastSseUpdate(long ts) {
        string msg = "data: {\"type\":\"sync_update\",\"time\":" + ts + "}\n\n";
        byte[] payload = Encoding.UTF8.GetBytes(msg);
        List<TcpClient> dead = new List<TcpClient>();
        lock (sseLock) {
            foreach (var c in sseClients) {
                try {
                    if (!c.Connected) { dead.Add(c); continue; }
                    NetworkStream ns = c.GetStream();
                    ns.Write(payload, 0, payload.Length);
                    ns.Flush();
                } catch {
                    dead.Add(c);
                }
            }
            foreach (var d in dead) {
                sseClients.Remove(d);
                try { d.Close(); } catch {}
            }
        }
    }

    public void RefreshIps() {
        var candidates = new List<Tuple<int, string>>();
        try {
            foreach (NetworkInterface ni in NetworkInterface.GetAllNetworkInterfaces()) {
                if (ni.OperationalStatus != OperationalStatus.Up) continue;
                if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue;
                string nameLower = (ni.Name + " " + ni.Description).ToLowerInvariant();
                bool isVirtual = nameLower.Contains("virtual") || nameLower.Contains("vethernet") ||
                                 nameLower.Contains("vmware") || nameLower.Contains("wsl") ||
                                 nameLower.Contains("hyper-v") || nameLower.Contains("pseudo") ||
                                 nameLower.Contains("loopback") || nameLower.Contains("bluetooth");

                IPInterfaceProperties props = ni.GetIPProperties();
                foreach (UnicastIPAddressInformation ua in props.UnicastAddresses) {
                    if (ua.Address.AddressFamily != AddressFamily.InterNetwork) continue;
                    string ip = ua.Address.ToString();
                    if (ip.StartsWith("127.") || ip.StartsWith("169.254.")) continue;

                    int score = isVirtual ? 100 : 0;
                    if (ip.StartsWith("192.168.")) score += 1;
                    else if (ip.StartsWith("10.")) score += 2;
                    else if (ip.StartsWith("172.")) score += 3;
                    else score += 10;

                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Wireless80211) score -= 1;
                    candidates.Add(Tuple.Create(score, ip));
                }
            }
        } catch {}

        if (candidates.Count == 0) {
            try {
                string host = Dns.GetHostName();
                foreach (IPAddress addr in Dns.GetHostAddresses(host)) {
                    if (addr.AddressFamily == AddressFamily.InterNetwork) {
                        string ip = addr.ToString();
                        if (!ip.StartsWith("127.") && !ip.StartsWith("169.254.")) {
                            int score = ip.StartsWith("192.168.") ? 1 : (ip.StartsWith("10.") ? 2 : 5);
                            candidates.Add(Tuple.Create(score, ip));
                        }
                    }
                }
            } catch {}
        }

        var ordered = candidates
            .OrderBy(t => t.Item1)
            .Select(t => t.Item2)
            .Distinct()
            .ToArray();

        if (ordered.Length == 0) {
            ordered = new string[] { "192.168.50.71" };
        }
        this.AllIps = ordered;
        this.PrimaryIp = ordered[0];
    }

    public void Start() {
        listener = new TcpListener(IPAddress.Any, port);
        listener.Start(64);
        isRunning = true;
        Thread acceptThread = new Thread(ListenLoop);
        acceptThread.IsBackground = true;
        acceptThread.Start();
    }

    public void Stop() {
        isRunning = false;
        try { if (listener != null) listener.Stop(); } catch {}
    }

    private void ListenLoop() {
        while (isRunning) {
            try {
                TcpClient client = listener.AcceptTcpClient();
                ThreadPool.QueueUserWorkItem(HandleClient, client);
            } catch {
                if (!isRunning) break;
            }
        }
    }

    private static string JsonEscape(string s) {
        if (s == null) return "";
        return s.Replace("\\", "\\\\").Replace("\"", "\\\"").Replace("\r", "\\r").Replace("\n", "\\n");
    }

    private static string GetQueryParam(string rawUrl, string key) {
        int qIdx = rawUrl.IndexOf('?');
        if (qIdx < 0) return "";
        string query = rawUrl.Substring(qIdx + 1);
        foreach (string pair in query.Split('&')) {
            int eq = pair.IndexOf('=');
            if (eq > 0) {
                string k = Uri.UnescapeDataString(pair.Substring(0, eq));
                if (k == key) {
                    return Uri.UnescapeDataString(pair.Substring(eq + 1));
                }
            }
        }
        return "";
    }

    private static string SanitizeAccount(string account) {
        if (string.IsNullOrEmpty(account)) return "";
        var sb = new StringBuilder();
        foreach (char ch in account) {
            if (char.IsLetterOrDigit(ch) || ch == '_' || ch == '-' || ch == '@' || ch == '.') {
                sb.Append(ch);
            } else {
                sb.Append('_');
            }
        }
        return sb.ToString();
    }

    private static string GetMimeType(string ext) {
        switch ((ext ?? "").ToLowerInvariant()) {
            case ".html": case ".htm": return "text/html; charset=utf-8";
            case ".css":  return "text/css; charset=utf-8";
            case ".js":   return "application/javascript; charset=utf-8";
            case ".json": return "application/json; charset=utf-8";
            case ".png":  return "image/png";
            case ".jpg": case ".jpeg": return "image/jpeg";
            case ".gif":  return "image/gif";
            case ".svg":  return "image/svg+xml";
            case ".ico":  return "image/x-icon";
            case ".txt":  return "text/plain; charset=utf-8";
            case ".mp3":  return "audio/mpeg";
            case ".wav":  return "audio/wav";
            case ".woff": return "font/woff";
            case ".woff2": return "font/woff2";
            case ".ttf":  return "font/ttf";
            default:      return "application/octet-stream";
        }
    }

    private static byte[] ReadHttpRequest(NetworkStream stream, out string headerText, out byte[] bodyBytes) {
        headerText = "";
        bodyBytes = new byte[0];
        using (var ms = new MemoryStream()) {
            byte[] buf = new byte[8192];
            int headerEnd = -1;
            int contentLength = 0;

            while (headerEnd < 0) {
                int r = stream.Read(buf, 0, buf.Length);
                if (r <= 0) return null;
                ms.Write(buf, 0, r);
                byte[] cur = ms.ToArray();
                for (int i = 0; i <= cur.Length - 4; i++) {
                    if (cur[i] == 13 && cur[i + 1] == 10 && cur[i + 2] == 13 && cur[i + 3] == 10) {
                        headerEnd = i;
                        break;
                    }
                }
                if (cur.Length > 65536 && headerEnd < 0) return null;
            }

            byte[] all = ms.ToArray();
            headerText = Encoding.UTF8.GetString(all, 0, headerEnd);
            foreach (string line in headerText.Split(new string[] { "\r\n" }, StringSplitOptions.None)) {
                int idx = line.IndexOf(':');
                if (idx > 0) {
                    string k = line.Substring(0, idx).Trim().ToLowerInvariant();
                    if (k == "content-length") {
                        int.TryParse(line.Substring(idx + 1).Trim(), out contentLength);
                    }
                }
            }

            int bodyStart = headerEnd + 4;
            int alreadyReadBody = all.Length - bodyStart;
            if (contentLength > 0 && contentLength <= 20 * 1024 * 1024) {
                bodyBytes = new byte[contentLength];
                int copyLen = Math.Min(alreadyReadBody, contentLength);
                if (copyLen > 0) Array.Copy(all, bodyStart, bodyBytes, 0, copyLen);
                int total = copyLen;
                while (total < contentLength) {
                    int r = stream.Read(bodyBytes, total, contentLength - total);
                    if (r <= 0) break;
                    total += r;
                }
            }
            return all;
        }
    }

    private static void SendResponse(NetworkStream stream, string status, string contentType, byte[] body, string extraHeaders) {
        string cors =
            "Access-Control-Allow-Origin: *\r\n" +
            "Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS\r\n" +
            "Access-Control-Allow-Headers: Content-Type, Accept, *\r\n" +
            "Cache-Control: no-cache, no-store, must-revalidate\r\n" +
            "Pragma: no-cache\r\n" +
            "Expires: 0\r\n";

        string head =
            "HTTP/1.1 " + status + "\r\n" +
            cors +
            (string.IsNullOrEmpty(extraHeaders) ? "" : extraHeaders) +
            "Content-Type: " + contentType + "\r\n" +
            "Content-Length: " + (body != null ? body.Length : 0) + "\r\n" +
            "Connection: close\r\n\r\n";

        byte[] headBytes = Encoding.UTF8.GetBytes(head);
        stream.Write(headBytes, 0, headBytes.Length);
        if (body != null && body.Length > 0) {
            stream.Write(body, 0, body.Length);
        }
        stream.Flush();
    }

    private void HandleClient(object obj) {
        TcpClient client = (TcpClient)obj;
        NetworkStream stream = null;
        try {
            client.ReceiveTimeout = 6000;
            client.SendTimeout = 6000;
            stream = client.GetStream();
            {
                string headerText;
                byte[] bodyBytes;
                if (ReadHttpRequest(stream, out headerText, out bodyBytes) == null) return;

                string[] lines = headerText.Split(new string[] { "\r\n" }, StringSplitOptions.None);
                if (lines.Length == 0) return;
                string[] parts = lines[0].Split(' ');
                if (parts.Length < 2) return;

                string method = parts[0].ToUpperInvariant();
                string rawUrl = parts[1];

                if (method == "OPTIONS") {
                    SendResponse(stream, "204 No Content", "text/plain; charset=utf-8", new byte[0], "");
                    return;
                }

                string path = rawUrl;
                int qIdx = path.IndexOf('?');
                if (qIdx >= 0) path = path.Substring(0, qIdx);
                path = Uri.UnescapeDataString(path);

                // API: /api/network-info or /api/info
                if (path == "/api/network-info" || path == "/api/info") {
                    RefreshIps();
                    string ipsJson = string.Join(",", AllIps.Select(ip => "\"" + JsonEscape(ip) + "\""));
                    string json = "{\"success\":true,\"status\":\"online\",\"port\":" + port +
                                  ",\"primaryIp\":\"" + JsonEscape(PrimaryIp) +
                                  "\",\"primaryLanIp\":\"" + JsonEscape(PrimaryIp) +
                                  "\",\"ips\":[" + ipsJson + "],\"allIps\":[" + ipsJson + "]}";
                    SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json), "");
                    return;
                }

                // API: /api/sync/events (即時推播 SSE 持久連線)
                if (path == "/api/sync/events") {
                    string head =
                        "HTTP/1.1 200 OK\r\n" +
                        "Access-Control-Allow-Origin: *\r\n" +
                        "Content-Type: text/event-stream; charset=utf-8\r\n" +
                        "Cache-Control: no-cache, no-transform\r\n" +
                        "Connection: keep-alive\r\n\r\n" +
                        "retry: 5000\n\ndata: {\"type\":\"connected\",\"server\":\"native-ps\"}\n\n";
                    byte[] hBytes = Encoding.UTF8.GetBytes(head);
                    stream.Write(hBytes, 0, hBytes.Length);
                    stream.Flush();
                    lock (sseLock) {
                        sseClients.Add(client);
                    }
                    // 保持 SSE 連線開啟，由 BroadcastSseUpdate 即時推播至手機
                    client = null;
                    return;
                }

                // API: /api/sync/config
                if (path == "/api/sync/config") {
                    string cfgFile = Path.Combine(rootDir, "cloud_config.json");
                    if (method == "POST" || method == "PUT") {
                        string bodyStr = Encoding.UTF8.GetString(bodyBytes ?? new byte[0]);
                        if (!string.IsNullOrWhiteSpace(bodyStr)) {
                            lock (fileLock) {
                                File.WriteAllText(cfgFile, bodyStr, new UTF8Encoding(false));
                            }
                        }
                        SendResponse(stream, "200 OK", "application/json; charset=utf-8",
                            Encoding.UTF8.GetBytes("{\"success\":true,\"message\":\"Config saved\"}"), "");
                    } else {
                        string bodyStr = "{}";
                        lock (fileLock) {
                            if (File.Exists(cfgFile)) bodyStr = File.ReadAllText(cfgFile, Encoding.UTF8);
                        }
                        SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(bodyStr), "");
                    }
                    return;
                }

                // API: /api/sync/snapshots
                if (path == "/api/sync/snapshots") {
                    string backupDir = Path.Combine(rootDir, "backups");
                    var items = new List<string>();
                    if (Directory.Exists(backupDir)) {
                        var files = Directory.GetFiles(backupDir, "backup_*.json")
                            .OrderByDescending(f => f)
                            .Take(30);
                        foreach (string f in files) {
                            var fi = new FileInfo(f);
                            long mtime = (long)(fi.LastWriteTimeUtc - new DateTime(1970, 1, 1)).TotalMilliseconds;
                            items.Add("{\"filename\":\"" + JsonEscape(fi.Name) + "\",\"size\":" + fi.Length +
                                      ",\"mtime\":" + mtime + ",\"timeString\":\"" + JsonEscape(fi.LastWriteTime.ToString("yyyy/MM/dd HH:mm:ss")) + "\"}");
                        }
                    }
                    string json = "{\"success\":true,\"count\":" + items.Count + ",\"snapshots\":[" + string.Join(",", items) + "]}";
                    SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json), "");
                    return;
                }

                // API: /api/sync
                if (path == "/api/sync") {
                    string account = SanitizeAccount(GetQueryParam(rawUrl, "account"));
                    string defaultFile = Path.Combine(rootDir, "data_sync.json");
                    string specificFile = string.IsNullOrEmpty(account) ? null : Path.Combine(rootDir, "data_sync_" + account + ".json");

                    if (method == "POST" || method == "PUT") {
                        string bodyStr = Encoding.UTF8.GetString(bodyBytes ?? new byte[0]);
                        long nowMs = (long)(DateTime.UtcNow - new DateTime(1970, 1, 1)).TotalMilliseconds;
                        if (!string.IsNullOrWhiteSpace(bodyStr)) {
                            lock (fileLock) {
                                File.WriteAllText(defaultFile, bodyStr, new UTF8Encoding(false));
                                if (!string.IsNullOrEmpty(specificFile)) {
                                    File.WriteAllText(specificFile, bodyStr, new UTF8Encoding(false));
                                }
                            }
                            BroadcastSseUpdate(nowMs);
                            Console.WriteLine("[" + DateTime.Now.ToString("HH:mm:ss") + "] [SYNC] 已儲存最新資料並即時推播至連線裝置！");
                        }
                        SendResponse(stream, "200 OK", "application/json; charset=utf-8",
                            Encoding.UTF8.GetBytes("{\"success\":true,\"lastModified\":" + nowMs + ",\"message\":\"Data saved\"}"), "");
                    } else {
                        string readPath = (!string.IsNullOrEmpty(specificFile) && File.Exists(specificFile)) ? specificFile : defaultFile;
                        string bodyStr = null;
                        lock (fileLock) {
                            if (File.Exists(readPath)) bodyStr = File.ReadAllText(readPath, Encoding.UTF8);
                        }
                        if (bodyStr != null) {
                            SendResponse(stream, "200 OK", "application/json; charset=utf-8", Encoding.UTF8.GetBytes(bodyStr), "");
                        } else {
                            SendResponse(stream, "404 Not Found", "application/json; charset=utf-8",
                                Encoding.UTF8.GetBytes("{\"success\":false,\"message\":\"No sync data\"}"), "");
                        }
                    }
                    return;
                }

                // Static files
                if (path == "/" || string.IsNullOrEmpty(path)) path = "/index.html";
                string relPath = path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                string fullPath = Path.GetFullPath(Path.Combine(rootDir, relPath));
                string fullRoot = Path.GetFullPath(rootDir);

                if (fullPath.StartsWith(fullRoot, StringComparison.OrdinalIgnoreCase) && File.Exists(fullPath)) {
                    byte[] fileBytes = File.ReadAllBytes(fullPath);
                    string mime = GetMimeType(Path.GetExtension(fullPath));
                    SendResponse(stream, "200 OK", mime, fileBytes, "");
                } else {
                    byte[] err = Encoding.UTF8.GetBytes("<h1>404 Not Found</h1><p>" + WebUtility.HtmlEncode(path) + "</p>");
                    SendResponse(stream, "404 Not Found", "text/html; charset=utf-8", err, "");
                }
            }
        } catch {
        } finally {
            if (client != null) {
                try { if (stream != null) stream.Close(); } catch {}
                try { client.Close(); } catch {}
            }
        }
    }
}
"@

if (-not ([System.Management.Automation.PSTypeName]'XiningNativeServer').Type) {
    Add-Type -TypeDefinition $csharpCode -Language CSharp
}

$server = New-Object XiningNativeServer($workspace, $Port)
try {
    $server.Start()
} catch {
    Write-Host "⚠️ 無法綁定連接埠 $Port (可能伺服器已在背景開啟中)：$_" -ForegroundColor Yellow
    if (-not $NoBrowser) {
        Start-Process "http://localhost:$Port"
    }
    exit 0
}

$primaryIp = $server.PrimaryIp
Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host "👑 西寧國小五年二班 ‧ 西寧小小兵王國 本機伺服器 (多執行緒原生版)" -ForegroundColor Yellow
Write-Host "=========================================================" -ForegroundColor Yellow
Write-Host "💻 本機電腦網址： http://localhost:$Port" -ForegroundColor Green
Write-Host "📱 手機掃碼網址： http://${primaryIp}:$Port" -ForegroundColor Cyan
Write-Host "📁 網站檔案目錄： $workspace" -ForegroundColor Gray
Write-Host "---------------------------------------------------------" -ForegroundColor Yellow
Write-Host "🔥 提示：若跳出「Windows 安全性警訊」，請務必勾選並點擊【允許存取】，" -ForegroundColor Magenta
Write-Host "         同 Wi-Fi 的手機相機掃描 QR Code 即可秒開！" -ForegroundColor Magenta
Write-Host "⚡ 伺服器正在背景穩定監聽中（請保持此視窗開啟，按 Ctrl+C 可停止）...`n" -ForegroundColor Gray

if (-not $NoBrowser) {
    Start-Sleep -Milliseconds 300
    Start-Process "http://localhost:$Port"
}

try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    $server.Stop()
}
