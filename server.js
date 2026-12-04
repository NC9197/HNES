/**
 * 西寧國小五年二班 ‧ 西寧小小兵王國 班級經營系統
 * 輕量本機 HTTP 伺服器 (Zero-dependency Web Server)
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const BACKUPS_DIR = path.join(ROOT_DIR, 'backups');

// 確保備份資料夾存在
if (!fs.existsSync(BACKUPS_DIR)) {
  try { fs.mkdirSync(BACKUPS_DIR, { recursive: true }); } catch (_) {}
}

/**
 * 自動磁碟時光機快照 (保留最新 30 份)
 */
function backupFileBeforeOverwrite(sourcePath, label = 'autosave') {
  try {
    if (fs.existsSync(sourcePath)) {
      if (!fs.existsSync(BACKUPS_DIR)) fs.mkdirSync(BACKUPS_DIR, { recursive: true });
      const now = new Date();
      const pad = n => String(n).padStart(2, '0');
      const dateTag = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const backupName = `backup_${dateTag}_${label}.json`;
      fs.copyFileSync(sourcePath, path.join(BACKUPS_DIR, backupName));

      // 滾動維持最新 30 份
      const all = fs.readdirSync(BACKUPS_DIR).filter(f => f.startsWith('backup_') && f.endsWith('.json'));
      if (all.length > 30) {
        all.sort();
        const toDelete = all.slice(0, all.length - 30);
        toDelete.forEach(f => {
          try { fs.unlinkSync(path.join(BACKUPS_DIR, f)); } catch (_) {}
        });
      }
    }
  } catch (err) {
    console.warn('[Backup] 備份檔案失敗:', err.message);
  }
}

// Active SSE clients for instant realtime broadcast
const sseClients = new Set();

function broadcastSseUpdate(data) {
  const payload = `data: ${JSON.stringify({ type: 'sync_update', lastModified: data.lastModified || Date.now(), timestamp: Date.now() })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch (_) {
      sseClients.delete(client);
    }
  }
}

// ============================================================================
// 雲端中繼站自動轉發核心 (Cloud Relay Forwarder) - 突破電信網路 4G/5G 斷鏈限制
// ============================================================================
let isForwardingToGas = false;
let pendingGasPayload = null;
let gasForwardDebounceTimer = null;

function getCloudConfig() {
  const configPath = path.join(ROOT_DIR, 'cloud_config.json');
  let cfg = { 
    googleScriptUrl: '', 
    googleAccount: 'xining502@gmail.com',
    publicBaseUrl: ''
  };
  if (fs.existsSync(configPath)) {
    try { cfg = { ...cfg, ...JSON.parse(fs.readFileSync(configPath, 'utf8')) }; } catch (_) {}
  }
  return cfg;
}

function saveCloudConfig(updatedCfg) {
  const configPath = path.join(ROOT_DIR, 'cloud_config.json');
  let current = getCloudConfig();
  const merged = { ...current, ...updatedCfg };
  try {
    fs.writeFileSync(configPath, JSON.stringify(merged, null, 2), 'utf8');
  } catch (e) {
    console.warn('[CloudConfig] 寫入 cloud_config.json 失敗:', e.message);
  }
  return merged;
}

function sendHttpsRequest(targetUrl, method = 'GET', postData = null, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    if (redirectCount > 5) return reject(new Error('Too many redirects (> 5)'));
    const urlObj = new URL(targetUrl);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    const isPost = method === 'POST' && postData !== null;
    const bodyStr = isPost ? (typeof postData === 'string' ? postData : JSON.stringify(postData)) : '';

    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'User-Agent': 'XiningKingdom-Server/2026',
        'Accept': 'application/json, text/plain, */*'
      },
      timeout: 10000
    };

    if (isPost) {
      options.headers['Content-Type'] = 'application/json; charset=utf-8';
      options.headers['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = client.request(options, (res) => {
      // 處理 301, 302, 303, 307 重定向 (Google Apps Script 特性：POST 執行後 302 導向結果頁)
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const nextUrl = new URL(res.headers.location, targetUrl).toString();
        const nextMethod = (res.statusCode === 307 || res.statusCode === 308) ? method : 'GET';
        const nextData = nextMethod === 'POST' ? postData : null;
        return sendHttpsRequest(nextUrl, nextMethod, nextData, redirectCount + 1).then(resolve).catch(reject);
      }

      let respBody = '';
      res.on('data', chunk => respBody += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(respBody));
        } catch (_) {
          resolve({ status: res.statusCode, body: respBody });
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('連線 Google Apps Script 逾時 (10 秒)'));
    });
    req.on('error', reject);

    if (isPost) req.write(bodyStr);
    req.end();
  });
}

function scheduleForwardToGas(data) {
  const cfg = getCloudConfig();
  if (!cfg.googleScriptUrl || !cfg.googleScriptUrl.trim()) return;

  pendingGasPayload = {
    account: cfg.googleAccount || 'xining502@gmail.com',
    data: data
  };

  if (gasForwardDebounceTimer) clearTimeout(gasForwardDebounceTimer);
  gasForwardDebounceTimer = setTimeout(async () => {
    if (isForwardingToGas || !pendingGasPayload) return;
    isForwardingToGas = true;
    const currentPayload = pendingGasPayload;
    pendingGasPayload = null;

    try {
      console.log(`[CloudRelay] 正在自動轉推最新資料至 Google 雲端庫 (${cfg.googleScriptUrl.slice(0, 45)}...)...`);
      const result = await sendHttpsRequest(cfg.googleScriptUrl, 'POST', currentPayload);
      console.log(`[CloudRelay] ✅ 成功同步至 Google 雲端庫！時間戳: ${new Date().toLocaleTimeString()}, 小小兵人數: ${currentPayload.data.students ? currentPayload.data.students.length : 0}`);
    } catch (err) {
      console.warn(`[CloudRelay] ⚠️ Google 雲端自動轉推失敗 (手機電信外網可能暫時無法即時取得):`, err.message);
    } finally {
      isForwardingToGas = false;
      if (pendingGasPayload) {
        scheduleForwardToGas(pendingGasPayload.data);
      }
    }
  }, 300);
}

// 伺服器啟動或網址更新時，主動自 Google Apps Script 雲端中繼站拉取並智能融合最新存檔
async function pullFromGasAndMerge() {
  const cfg = getCloudConfig();
  if (!cfg.googleScriptUrl || !cfg.googleScriptUrl.trim()) return null;
  const account = cfg.googleAccount || 'xining502@gmail.com';
  const sep = cfg.googleScriptUrl.includes('?') ? '&' : '?';
  const pullUrl = `${cfg.googleScriptUrl}${sep}account=${encodeURIComponent(account)}&action=pull&_t=${Date.now()}`;

  try {
    console.log(`[CloudRelay] 正在自 Google 雲端中繼站對齊最新存檔...`);
    const cloudRes = await sendHttpsRequest(pullUrl, 'GET', null);
    if (cloudRes && cloudRes.students && Array.isArray(cloudRes.students)) {
      const defaultSyncFilePath = path.join(ROOT_DIR, 'data_sync.json');
      let currentLocal = {};
      if (fs.existsSync(defaultSyncFilePath)) {
        try { currentLocal = JSON.parse(fs.readFileSync(defaultSyncFilePath, 'utf8')); } catch (_) {}
      }
      const merged = mergeDatasets(currentLocal, cloudRes);
      backupFileBeforeOverwrite(defaultSyncFilePath, 'cloud_pull_boot');
      fs.writeFileSync(defaultSyncFilePath, JSON.stringify(merged, null, 2), 'utf8');
      const safeAccount = account.replace(/[^a-zA-Z0-9_\-@.]/g, '_');
      const specificPath = path.join(ROOT_DIR, `data_sync_${safeAccount}.json`);
      if (fs.existsSync(specificPath) || safeAccount) {
        try { fs.writeFileSync(specificPath, JSON.stringify(merged, null, 2), 'utf8'); } catch (_) {}
      }
      broadcastSseUpdate(merged);
      console.log(`[CloudRelay] ✅ 成功自 Google 雲端庫同步最新名冊！小小兵人數: ${merged.students.length}, 時間戳: ${new Date(merged.lastModified).toLocaleTimeString()}`);
      return merged;
    }
  } catch (e) {
    console.warn(`[CloudRelay] 拉取雲端存檔跳過: ${e.message}`);
  }
  return null;
}

function mergeDatasets(base, incoming) {
  if (!base) return incoming;
  if (!incoming) return base;

  const inTime = Number(incoming.lastModified) || 0;
  const baseTime = Number(base.lastModified) || 0;

  // 1. 密碼終身保護鎖
  const finalPassword = (base.queenPassword && base.queenPassword !== 'queen')
    ? base.queenPassword
    : (incoming.queenPassword || 'queen');

  // 1.5. 獎勵卡兌換紀錄智能雙向融合 (撤銷 revoked 與使用 used 狀態具絕對最高不可逆權限，絕不倒退回 pending！)
  const redMap = new Map();
  const allRedemptions = [...(base.rewardRedemptions || []), ...(incoming.rewardRedemptions || [])];
  allRedemptions.forEach(r => {
    if (!r || !r.id) return;
    const rid = String(r.id);
    if (!redMap.has(rid)) {
      redMap.set(rid, { ...r });
    } else {
      const existing = redMap.get(rid);
      let finalStatus = 'pending';
      let revokedAt = r.revokedAt || existing.revokedAt;
      let usedAt = r.usedAt || existing.usedAt;
      if (r.status === 'revoked' || existing.status === 'revoked') {
        finalStatus = 'revoked';
        if (!revokedAt) revokedAt = new Date().toISOString();
      } else if (r.status === 'used' || existing.status === 'used') {
        finalStatus = 'used';
        if (!usedAt) usedAt = new Date().toISOString();
      } else if (r.status === 'pending' || existing.status === 'pending') {
        finalStatus = 'pending';
      }
      redMap.set(rid, {
        ...existing,
        ...r,
        status: finalStatus,
        revokedAt: revokedAt,
        usedAt: usedAt
      });
    }
  });
  const mergedRedemptions = Array.from(redMap.values());

  const inactiveCardIds = new Set();
  mergedRedemptions.forEach(r => {
    if (r && (r.status === 'used' || r.status === 'revoked') && r.id) {
      inactiveCardIds.add(String(r.id));
    }
  });

  // 2. 學生名冊與點數智能融合 (嚴格遵守：1~13號男，14~27號女，24號林詠泓女、27號楊淳閔女)
  const mergedStudents = (base.students || []).map(bSt => {
    const iSt = (incoming.students || []).find(s => s.seatNo === bSt.seatNo || s.id === bSt.id);
    const sSeat = Number(bSt.seatNo);
    const gender = (sSeat >= 1 && sSeat <= 13) ? 'M' : ((sSeat >= 14 && sSeat <= 27) ? 'F' : ((iSt && iSt.gender) || bSt.gender || 'M'));

    if (!iSt) {
      const bCards = (Array.isArray(bSt.redeemedCards) ? bSt.redeemedCards : []).filter(c => c && c.id && !inactiveCardIds.has(String(c.id)));
      return { ...bSt, gender, redeemedCards: bCards };
    }

    // 優先採納最新推送裝置的設定值 (支援加點、扣點、重設、歸零)
    const finalPoints = (iSt.points !== undefined && iSt.points !== null) ? Number(iSt.points) : (Number(bSt.points) || 0);
    let finalLifetime = (iSt.lifetimePoints !== undefined && iSt.lifetimePoints !== null) ? Number(iSt.lifetimePoints) : (Number(bSt.lifetimePoints) || 0);
    if (finalLifetime <= 0 && finalPoints > 0) {
      finalLifetime = finalPoints;
    }
    const finalPets = (iSt.pets && iSt.pets.length > 0) ? iSt.pets : bSt.pets;
    const finalSecondPet = iSt.secondPetType !== undefined ? iSt.secondPetType : bSt.secondPetType;
    const finalSecondExp = (iSt.secondPetExp !== undefined && iSt.secondPetExp !== null) ? Number(iSt.secondPetExp) : (Number(bSt.secondPetExp) || 0);

    // 卡牌抽屜清洗過濾
    let rawCards = Array.isArray(iSt.redeemedCards) ? iSt.redeemedCards : (Array.isArray(bSt.redeemedCards) ? bSt.redeemedCards : []);
    const cleanCards = rawCards.filter(c => c && c.id && !inactiveCardIds.has(String(c.id)));

    return {
      ...bSt,
      ...iSt,
      name: iSt.name || bSt.name,
      gender: gender,
      points: finalPoints,
      lifetimePoints: finalLifetime,
      petExp: finalLifetime,
      animalType: iSt.animalType || bSt.animalType || 'dog',
      petType: iSt.petType || bSt.petType || 'dog',
      secondPetType: finalSecondPet,
      secondPetExp: finalSecondExp,
      pets: finalPets,
      redeemedCards: cleanCards
    };
  });

  // 核心修復：若手機/平板新增了小小兵 (例如第28位或新座號)，自動完整併入名冊，絕不遺漏！
  (incoming.students || []).forEach(iSt => {
    if (!iSt) return;
    const exists = mergedStudents.some(s => s.seatNo === iSt.seatNo || s.id === iSt.id);
    if (!exists) {
      const cand = { ...iSt };
      const sSeat = Number(cand.seatNo);
      cand.gender = (sSeat >= 1 && sSeat <= 13) ? 'M' : ((sSeat >= 14 && sSeat <= 27) ? 'F' : (cand.gender || 'M'));
      cand.redeemedCards = (Array.isArray(cand.redeemedCards) ? cand.redeemedCards : []).filter(c => c && c.id && !inactiveCardIds.has(String(c.id)));
      mergedStudents.push(cand);
    }
  });
  mergedStudents.sort((a, b) => (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0));

  // 3. 簽到表按日按座號雙向融合 (不遺漏任何一台裝置打卡)
  const mergedAttendance = { ...(base.attendance || {}) };
  if (incoming.attendance && typeof incoming.attendance === 'object') {
    Object.keys(incoming.attendance).forEach(dateKey => {
      if (!mergedAttendance[dateKey]) {
        mergedAttendance[dateKey] = { ...incoming.attendance[dateKey] };
      } else {
        const bDay = mergedAttendance[dateKey];
        const iDay = incoming.attendance[dateKey];
        const combinedDay = { ...bDay };
        Object.keys(iDay).forEach(stKey => {
          if (!combinedDay[stKey] || combinedDay[stKey].status === 'pending') {
            combinedDay[stKey] = iDay[stKey];
          } else if (iDay[stKey] && iDay[stKey].status !== 'pending') {
            combinedDay[stKey] = iDay[stKey];
          }
        });
        mergedAttendance[dateKey] = combinedDay;
      }
    });
  }

  // 4. 作業按 ID 雙向融合 + 刪除墓碑 (deletedHomeworkIds) 徹底封殺已刪除與舊示範假作業
  const mergedDeletedHwIds = new Set([
    '1', '2', '3', // 歷史示範假作業 ID 永固封殺
    ...(base.deletedHomeworkIds || []).map(String),
    ...(incoming.deletedHomeworkIds || []).map(String)
  ]);

  const isFakeOrDeletedHw = (hw) => {
    if (!hw) return true;
    const idStr = String(hw.id || '');
    if (mergedDeletedHwIds.has(idStr)) return true;
    if (idStr === '1' || idStr === '2' || idStr === '3') return true;
    if (hw.date === '2026-11-16' || hw.dueDate === '2026-11-16') return true;
    const t = String(hw.title || '').replace(/\s+/g, '');
    const p = String(hw.presetName || '').replace(/\s+/g, '');
    if (t.includes('國語習作第八課') || t.includes('生字造詞隨堂筆記') || t.includes('數學習作P.62') || t.includes('數學習作P62')) return true;
    if ((t === '國語習作完成' || t === '國習完成') && (idStr === '1' || !hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
    if ((t === '國習' || p === '國習') && (!hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
    return false;
  };

  const hwMap = new Map();
  (base.homework || []).forEach(hw => {
    if (hw && hw.id && !isFakeOrDeletedHw(hw)) hwMap.set(String(hw.id), { ...hw });
  });
  (incoming.homework || []).forEach(iHw => {
    if (!iHw || !iHw.id || isFakeOrDeletedHw(iHw)) return;
    const key = String(iHw.id);
    if (!hwMap.has(key)) {
      hwMap.set(key, { ...iHw });
    } else {
      const bHw = hwMap.get(key);
      const combinedRecords = { ...(bHw.records || {}), ...(iHw.records || {}) };
      // 已繳交防倒灌保護
      Object.keys(combinedRecords).forEach(k => {
        if ((bHw.records?.[k] === 'submitted' || bHw.records?.[k] === 'excellent') && 
            (iHw.records?.[k] === 'pending' || iHw.records?.[k] === 'revision')) {
          combinedRecords[k] = bHw.records[k];
        }
      });
      hwMap.set(key, { ...bHw, ...iHw, records: combinedRecords });
    }
  });
  const mergedHomework = Array.from(hwMap.values());

  // 5. 聯絡簿智慧融合 (取更新時間較新或內容完整者)
  let mergedContactBook = incoming.contactBook;
  if (base.contactBook && incoming.contactBook) {
    const bTime = base.contactBook.updatedAt || 0;
    const iTime = incoming.contactBook.updatedAt || 0;
    if (bTime > iTime) mergedContactBook = base.contactBook;
  } else if (base.contactBook) {
    mergedContactBook = base.contactBook;
  }

  // 6. 歷程日誌融合 (依 ID 去重)
  const logMap = new Map();
  (base.pointLogs || []).forEach(l => { if (l && l.id) logMap.set(l.id, l); });
  (incoming.pointLogs || []).forEach(l => { if (l && l.id) logMap.set(l.id, l); });
  const mergedPointLogs = Array.from(logMap.values()).sort((a,b) => (b.id || 0) - (a.id || 0)).slice(0, 50);

  // 7. 行為卡牌與常規提醒單融合
  const mergedBehaviorCards = {};
  const allStKeys = new Set([...Object.keys(base.behaviorCards || {}), ...Object.keys(incoming.behaviorCards || {})]);
  allStKeys.forEach(stId => {
    const bC = (base.behaviorCards && base.behaviorCards[stId]) || {};
    const iC = (incoming.behaviorCards && incoming.behaviorCards[stId]) || {};
    const slipMap = new Map();
    [...(bC.reminderSlips || []), ...(iC.reminderSlips || [])].forEach(s => {
      if (!s || !s.id) return;
      if (!slipMap.has(s.id) || s.status === 'completed') slipMap.set(s.id, s);
    });
    const combinedSlips = Array.from(slipMap.values());

    const refMap = new Map();
    const refSource = (inTime >= baseTime)
      ? [...(iC.reflectionReasons || []), ...(bC.reflectionReasons || []).filter(r => !r.isAutoHw)]
      : [...(bC.reflectionReasons || []), ...(iC.reflectionReasons || []).filter(r => !r.isAutoHw)];
    refSource.forEach(r => {
      if (r && r.text) refMap.set(`${r.text}_${r.hwId || ''}`, r);
    });
    const combinedRef = Array.from(refMap.values());

    const srvMap = new Map();
    [...(bC.serviceReasons || []), ...(iC.serviceReasons || [])].forEach(s => {
      if (s && s.text) srvMap.set(s.text, s);
    });
    const combinedSrv = Array.from(srvMap.values());

    const baseObj = (iC.reflectionCount !== undefined) ? iC : bC;
    const pendingCount = combinedSlips.filter(s => s.status === 'pending').length;
    mergedBehaviorCards[stId] = {
      ...baseObj,
      reminderSlips: combinedSlips,
      reminderCount: pendingCount,
      reflectionReasons: combinedRef,
      reflectionCount: combinedRef.length,
      reflectionCard: combinedRef.length > 0,
      reflectionReason: combinedRef.map(r => r.text).join('、'),
      serviceReasons: combinedSrv,
      serviceCount: combinedSrv.length,
      serviceCard: combinedSrv.length > 0,
      serviceReason: combinedSrv.map(s => s.text).join('、')
    };
  });

  // 8. 座位表獨立時間戳與自訂排位保護 (防預設順序倒灌)
  // 座位表手動更動保護鎖 (嚴防任何裝置之預設 1~27 順序覆蓋伺服器已排好之自訂座位表！)
  const isDefaultSeating = (chart) => {
    if (!Array.isArray(chart) || chart.length !== 30) return false;
    for (let idx = 0; idx < 27; idx++) {
      if (chart[idx] !== idx + 1) return false;
    }
    return chart[27] === null && chart[28] === null && chart[29] === null;
  };
  const inSeatTime = Number(incoming.seatingUpdatedAt) || 0;
  const baseSeatTime = Number(base.seatingUpdatedAt) || 0;
  const isBaseCustom = Array.isArray(base.seatingChart) && !isDefaultSeating(base.seatingChart);
  const isInCustom = Array.isArray(incoming.seatingChart) && !isDefaultSeating(incoming.seatingChart);
  let finalSeatingLayout = base.seatingLayout || incoming.seatingLayout;
  let finalSeatingChart = base.seatingChart || incoming.seatingChart;
  let finalSeatingUpdatedAt = Math.max(inSeatTime, baseSeatTime);

  if (isBaseCustom && !isInCustom) {
    finalSeatingLayout = base.seatingLayout || incoming.seatingLayout;
    finalSeatingChart = base.seatingChart;
    finalSeatingUpdatedAt = baseSeatTime;
  } else if (!isBaseCustom && isInCustom) {
    finalSeatingLayout = incoming.seatingLayout || base.seatingLayout;
    finalSeatingChart = incoming.seatingChart;
    finalSeatingUpdatedAt = inSeatTime;
  } else if (inSeatTime > baseSeatTime && isInCustom) {
    finalSeatingLayout = incoming.seatingLayout || base.seatingLayout;
    finalSeatingChart = incoming.seatingChart;
    finalSeatingUpdatedAt = inSeatTime;
  } else {
    finalSeatingLayout = base.seatingLayout || incoming.seatingLayout;
    finalSeatingChart = base.seatingChart || incoming.seatingChart;
    finalSeatingUpdatedAt = baseSeatTime;
  }

  const cloudRevision = Math.max(Number(incoming.cloudRevision) || 0, Number(base.cloudRevision) || 0) + 1;

  return {
    ...base,
    ...incoming,
    queenPassword: finalPassword,
    lateThreshold: incoming.lateThreshold || base.lateThreshold || "07:40",
    students: mergedStudents,
    attendance: mergedAttendance,
    homework: mergedHomework,
    deletedHomeworkIds: Array.from(mergedDeletedHwIds).slice(-200),
    contactBook: mergedContactBook,
    contactBookHistory: { ...(base.contactBookHistory || {}), ...(incoming.contactBookHistory || {}) },
    pointLogs: mergedPointLogs,
    pointPresets: incoming.pointPresets || base.pointPresets,
    homeworkPresets: incoming.homeworkPresets || base.homeworkPresets,
    behaviorReasons: incoming.behaviorReasons || base.behaviorReasons,
    alarmPresets: incoming.alarmPresets || base.alarmPresets,
    timerPresets: incoming.timerPresets || base.timerPresets,
    bellSchedule: incoming.bellSchedule || base.bellSchedule,
    reminderPresets: incoming.reminderPresets || base.reminderPresets,
    announcements: (incoming.announcements !== undefined && incoming.announcements !== null) ? incoming.announcements : (base.announcements || []),
    rewardCards: incoming.rewardCards || base.rewardCards,
    rewardRedemptions: mergedRedemptions,
    behaviorCards: mergedBehaviorCards,
    trafficOverrides: incoming.trafficOverrides || base.trafficOverrides || {},
    seatingLayout: finalSeatingLayout,
    seatingChart: finalSeatingChart,
    seatingUpdatedAt: finalSeatingUpdatedAt,
    cloudRevision: cloudRevision,
    lastModified: Date.now(),
    realRosterV20261119: true
  };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function getLocalIpAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({
          name: name,
          address: iface.address
        });
      }
    }
  }
  // 優先級排序：真實 Wi-Fi / 區域網路 IPv4 (192.168.x.x, 10.x.x.x) 排在虛擬介面之前
  addresses.sort((a, b) => {
    const isVirtualA = /virtual|vEthernet|vmware|wsl|pseudo|loopback/i.test(a.name);
    const isVirtualB = /virtual|vEthernet|vmware|wsl|pseudo|loopback/i.test(b.name);
    if (!isVirtualA && isVirtualB) return -1;
    if (isVirtualA && !isVirtualB) return 1;

    const is192A = a.address.startsWith('192.168.');
    const is192B = b.address.startsWith('192.168.');
    if (is192A && !is192B) return -1;
    if (!is192A && is192B) return 1;

    const is10A = a.address.startsWith('10.');
    const is10B = b.address.startsWith('10.');
    if (is10A && !is10B) return -1;
    if (!is10A && is10B) return 1;

    return 0;
  });
  return addresses.map(item => item.address);
}

const server = http.createServer((req, res) => {
  // CORS & Security & Cache-Busting Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname = decodeURIComponent(reqUrl.pathname);

    // 即時廣播伺服器推播 API (Server-Sent Events) - 實現 0.05 秒跨裝置極速同步
  if (pathname === '/api/sync/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(`data: ${JSON.stringify({ type: 'connected', time: Date.now() })}\n\n`);
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  // 取得本機區網 IP 與連線資訊 API
  if (pathname === '/api/network-info' || pathname === '/api/info') {
    const ips = getLocalIpAddresses();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      success: true,
      port: PORT,
      ips: ips,
      primaryIp: ips[0] || 'localhost'
    }));
    return;
  }

  // 取得或儲存全域雲端設定 API (供本機伺服器、網頁與手機共享 Google Apps Script 網址)
  if (pathname === '/api/sync/config') {
    if (req.method === 'GET') {
      const cfg = getCloudConfig();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, ...cfg }));
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const updated = saveCloudConfig(parsed);
          
          // 若設定了有效 Google Script 網址，主動自雲端拉取最新存檔並雙向融合
          if (updated.googleScriptUrl) {
            pullFromGasAndMerge().then(merged => {
              if (!merged) {
                // 雲端無更全資料時，直推本地存檔
                const defaultSyncFilePath = path.join(ROOT_DIR, 'data_sync.json');
                if (fs.existsSync(defaultSyncFilePath)) {
                  try {
                    const latest = JSON.parse(fs.readFileSync(defaultSyncFilePath, 'utf8'));
                    scheduleForwardToGas(latest);
                  } catch (_) {}
                }
              }
            }).catch(() => {});
          }

          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: true, message: '雲端同步設定已儲存', config: updated }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, error: e.message }));
        }
      });
      return;
    }
  }

  // 測試 Google Apps Script 雲端中繼站連線狀態 (供前端一鍵診斷)
  if (pathname === '/api/sync/test-cloud' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const targetUrl = payload.googleScriptUrl || getCloudConfig().googleScriptUrl;
        const account = payload.googleAccount || getCloudConfig().googleAccount || 'xining502@gmail.com';

        if (!targetUrl) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '尚未提供 Google Apps Script 網址' }));
          return;
        }

        const startTime = Date.now();
        const sep = targetUrl.includes('?') ? '&' : '?';
        const testUrl = `${targetUrl}${sep}account=${encodeURIComponent(account)}&action=pull&_t=${startTime}`;
        const testRes = await sendHttpsRequest(testUrl, 'GET', null);
        const latency = Date.now() - startTime;

        // 偵測 Google 登入重定向 (說明「誰可以存取」未設為「所有人」)
        if (testRes && typeof testRes.body === 'string' && (testRes.body.includes('ServiceLogin') || testRes.body.includes('accounts.google.com') || testRes.body.includes('<!DOCTYPE html>'))) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            success: false,
            error: 'Google 存取權限受限：連線被導向至 Google 帳號登入頁。請至 Google Apps Script「管理部署作業」將「誰可以存取」設為「所有人 (Anyone)」！'
          }));
          return;
        }

        if (testRes && testRes.status && testRes.status >= 400) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            success: false,
            error: `Google Apps Script 回應 HTTP ${testRes.status} 錯誤，請確認網址結尾是否為 /exec。`
          }));
          return;
        }

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          message: `連線成功！Google 雲端中繼站運作正常 (延遲 ${latency}ms)`,
          latency,
          cloudDataPreview: {
            hasStudents: !!(testRes && testRes.students),
            studentCount: testRes && testRes.students ? testRes.students.length : 0,
            lastModified: testRes ? testRes.lastModified : null
          }
        }));
      } catch (err) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: false,
          error: err.message || '連線逾時或失敗'
        }));
      }
    });
    return;
  }

  // 查詢伺服器歷史快照清單
  if (pathname === '/api/sync/snapshots') {
    try {
      if (!fs.existsSync(BACKUPS_DIR)) fs.mkdirSync(BACKUPS_DIR, { recursive: true });
      const files = fs.readdirSync(BACKUPS_DIR)
        .filter(f => f.startsWith('backup_') && f.endsWith('.json'))
        .sort().reverse();
      const snapshots = files.map(filename => {
        const fullPath = path.join(BACKUPS_DIR, filename);
        const stat = fs.statSync(fullPath);
        return {
          filename,
          size: stat.size,
          mtime: stat.mtimeMs,
          timeString: new Date(stat.mtimeMs).toLocaleString()
        };
      });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: true, count: snapshots.length, snapshots }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ success: false, error: e.message }));
    }
    return;
  }

  // 還原指定歷史快照或電腦原始完整存檔
  if (pathname === '/api/sync/restore' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const defaultSyncFilePath = path.join(ROOT_DIR, 'data_sync.json');
        let restoreSource = '';

        if (payload.snapshotName) {
          const safeName = path.basename(payload.snapshotName);
          const candidate = path.join(BACKUPS_DIR, safeName);
          if (fs.existsSync(candidate)) {
            restoreSource = candidate;
          }
        }

        // 若未指定或找不到，優先尋找 11/17 完整存檔或最新備份
        if (!restoreSource) {
          const specificPath = path.join(ROOT_DIR, 'data_sync_xining502@gmail.com.json');
          if (fs.existsSync(specificPath)) {
            restoreSource = specificPath;
          } else if (fs.existsSync(defaultSyncFilePath)) {
            restoreSource = defaultSyncFilePath;
          }
        }

        if (!restoreSource || !fs.existsSync(restoreSource)) {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '找不到可還原的歷史備份檔' }));
          return;
        }

        // 先備份現有檔案
        backupFileBeforeOverwrite(defaultSyncFilePath, 'before_restore');

        // 讀取還原檔並打上全新時間戳，保證所有連線裝置拉取後立刻同步
        const restoredData = JSON.parse(fs.readFileSync(restoreSource, 'utf8'));
        restoredData.lastModified = Date.now();

        // 密碼保護鎖：若伺服器已有自訂密碼，而還原檔為預設值或為空，保留伺服器自訂密碼
        if (fs.existsSync(defaultSyncFilePath)) {
          try {
            const currentOnDisk = JSON.parse(fs.readFileSync(defaultSyncFilePath, 'utf8'));
            if (currentOnDisk.queenPassword && currentOnDisk.queenPassword !== 'queen') {
              if (!restoredData.queenPassword || restoredData.queenPassword === 'queen') {
                restoredData.queenPassword = currentOnDisk.queenPassword;
              }
            }
          } catch (_) {}
        }
        fs.writeFileSync(defaultSyncFilePath, JSON.stringify(restoredData, null, 2), 'utf8');
        const specificPath = path.join(ROOT_DIR, 'data_sync_xining502@gmail.com.json');
        if (fs.existsSync(specificPath)) {
          fs.writeFileSync(specificPath, JSON.stringify(restoredData, null, 2), 'utf8');
        }

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          success: true,
          message: `已成功還原存檔 (${path.basename(restoreSource)})！`,
          lastModified: restoredData.lastModified,
          studentCount: restoredData.students ? restoredData.students.length : 0,
          data: restoredData
        }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  // 跨裝置雲端/區網同步 REST API (具備防舊覆蓋新、強制版本校驗、自動備份快照)
  if (pathname === '/api/sync') {
    const accountParam = reqUrl.searchParams.get('account') || reqUrl.searchParams.get('key') || '';
    const safeAccount = accountParam.replace(/[^a-zA-Z0-9_\-@.]/g, '_');
    const specificPath = safeAccount ? path.join(ROOT_DIR, `data_sync_${safeAccount}.json`) : null;
    const defaultSyncFilePath = path.join(ROOT_DIR, 'data_sync.json');
    const primaryFilePath = specificPath || defaultSyncFilePath;

    if (req.method === 'GET') {
      // 優先讀取特定帳號檔，若無則讀取預設存檔
      const fileToRead = (specificPath && fs.existsSync(specificPath)) ? specificPath : defaultSyncFilePath;
      fs.readFile(fileToRead, 'utf8', (err, data) => {
        if (err) {
          res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, message: '目前尚無同步存檔' }));
        } else {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(data);
        }
      });
      return;
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.students)) {
            res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ success: false, error: '存檔內容缺少學生名冊或格式無效' }));
            return;
          }

          let targetPath = (specificPath && fs.existsSync(specificPath)) ? specificPath : defaultSyncFilePath;
          let finalData = parsed;

          // 核心升級：若伺服器已有現存資料，執行「智能雙向融合 (Smart Merge)」，絕不拒絕 409，絕不丟失任何裝置的編輯！
          if (fs.existsSync(targetPath)) {
            try {
              const currentOnDisk = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
              finalData = mergeDatasets(currentOnDisk, parsed);
            } catch (_) {
              finalData = parsed;
            }
          }

          // 寫入前自動保留快照留底
          backupFileBeforeOverwrite(defaultSyncFilePath, `push_${Date.now()}`);

          // 確保寫入之 lastModified 時間戳永遠為最新目前時間
          finalData.lastModified = Date.now();

          // 同步寫入預設存檔與指定帳號檔
          fs.writeFileSync(defaultSyncFilePath, JSON.stringify(finalData, null, 2), 'utf8');
          if (specificPath) {
            fs.writeFileSync(specificPath, JSON.stringify(finalData, null, 2), 'utf8');
          }

          // 即時廣播給所有連線中的裝置 (電腦、手機、平板秒級同步刷新！)
          broadcastSseUpdate(finalData);

          // 核心修復：伺服器後端自動轉推 Google Apps Script 雲端庫 (手機電信外網 4G/5G 雙保險！)
          scheduleForwardToGas(finalData);

          console.log(`[Sync Success] 智能融合資料成功同步！小小兵人數: ${finalData.students.length}, 時間戳: ${new Date(finalData.lastModified).toLocaleTimeString()}`);
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({
            success: true,
            lastModified: finalData.lastModified,
            studentCount: finalData.students.length,
            data: finalData
          }));
        } catch (e) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ success: false, error: '無效的 JSON 格式: ' + e.message }));
        }
      });
      return;
    }
  }

  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  const filePath = path.join(ROOT_DIR, pathname);

  // 防止路徑遍歷攻擊
  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 存取受限');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`
        <div style="font-family: sans-serif; text-align: center; padding: 50px;">
          <h2>🏰 找不到王國頁面 (404 Not Found)</h2>
          <p><a href="/">返回西寧小小兵王國首頁</a></p>
        </div>
      `);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const localIps = getLocalIpAddresses();
  const cloudCfg = getCloudConfig();
  console.log('================================================================');
  console.log('👑 西寧國小五年二班 ‧ 西寧小小兵王國 班級經營系統伺服器已啟動！');
  console.log('================================================================');
  console.log(`\n💻 本機電腦瀏覽網址：`);
  console.log(`   👉 http://localhost:${PORT}`);
  console.log(`\n📱 教室同一 Wi-Fi 手機/平板連線網址：`);
  if (localIps.length > 0) {
    localIps.forEach(ip => {
      console.log(`   👉 http://${ip}:${PORT}`);
      console.log(`   👉 家長專用直達通道: http://${ip}:${PORT}/?parent=1`);
    });
  } else {
    console.log(`   👉 http://localhost:${PORT}/?parent=1`);
  }
  console.log(`\n☁️ 跨 4G/5G 電信外網 Google 雲端中繼站狀態：`);
  if (cloudCfg.googleScriptUrl) {
    console.log(`   🟢 已啟用！本機更新將自動轉推至 Google 雲端庫 (${cloudCfg.googleScriptUrl.slice(0, 45)}...)`);
    console.log(`   📱 手機即使切換電信網路 (4G/5G) 亦可即時雙向同步！`);
  } else {
    console.log(`   ⚠️ 尚未設定 Google Apps Script 網址 (目前僅限教室同一 Wi-Fi 區網同步)`);
    console.log(`   💡 提示：點擊網頁右上角「[🟢 雲端同步]」貼上腳本網址即可開啟電信外網同步！`);
  }
  console.log('\n按下 Ctrl + C 可隨時停止伺服器。');
  console.log('================================================================\n');

  // 開機主動自 Google Apps Script 雲端中繼站對齊最新名冊與點數
  pullFromGasAndMerge().catch(() => {});
});
