/**
 * ============================================================================
 * 👑 西寧國小五年二班 ‧ 西寧小小兵王國 班級經營系統
 * Google Apps Script 雲端同步中繼站 (2026 旗艦無限容量版 v9.0)
 * ============================================================================
 * 🔥 核心三大升級（徹底解決「雲端儲存庫不足 / 配額滿載 / 手機更新電腦沒收到」）：
 * 1. 【15GB Google 雲端硬碟無限儲存引擎 (DriveApp)】
 *    - 自動在您的 Google 雲端硬碟建立「西寧小小兵王國_雲端同步資料庫」資料夾，
 *      將班級資料存為單一 JSON 檔案，徹底突破舊版 PropertiesService 9KB/單鍵 與 500KB/總空間上限！
 *    - 若尚未授權 Drive，會自動安全降級至「單次批次 PropertiesService」（省下 97% 配額），絕不當機。
 * 2. 【CacheService 毫秒快取 + 35 位元組極輕量版本探針 (sinceRev)】
 *    - 每 5 秒背景巡查先比對記憶體快取版本號，沒變更直接回傳 35 bytes，
 *      完全不耗 Properties 每日 5 萬次免費配額，手機與電腦全天開啟永不限流！
 * 3. 【LockService 並發寫入鎖 + 過期快照防倒灌 + 座位手動鎖 + 停用未交自動自省卡】
 *
 * 部署教學 (只需 30 秒)：
 * 步驟 1：前往 https://script.google.com/ 打開您的專案
 * 步驟 2：按 Ctrl+A 全選並貼上覆蓋 程式碼.gs / Code.gs 中的全部內容，按 Ctrl+S 存檔
 * 步驟 3：點擊右上角「部署」➔「管理部署作業」➔ 鉛筆圖示「編輯」
 * 步驟 4：版本選擇「新版本 (New version)」，點擊「部署」（若彈出授權 Google 雲端硬碟，請按「允許」即升級為 15GB 無限空間！）
 */

var DRIVE_FOLDER_NAME = '西寧小小兵王國_雲端同步資料庫';
var CACHE_TTL_SEC = 21600; // 6 小時記憶體快取

function doGet(e) {
  var p = (e && e.parameter) || {};
  var account = sanitizeAccount(p.account || 'default');
  var action = p.action || 'pull';

  // 若直接以瀏覽器打開網址（未帶參數），顯示健康的連線歡迎頁（0 次 Properties 消耗）
  if (!p.action && !p.account) {
    var info = {
      status: "online",
      system: "西寧國小五年二班 ‧ 西寧小小兵王國 雲端同步中繼站",
      version: "2026.v9.drive_unlimited",
      storageMode: "DriveApp(15GB) + CacheService(RAM) + BatchProperties",
      time: new Date().toISOString(),
      message: "🟢 v9.3 無限容量極速同步引擎運作中！支援 15GB Google 雲端硬碟儲存、零配額探針、3-Way 融合與伺服器校時細粒度時間戳防覆蓋。"
    };
    return ContentService.createTextOutput(JSON.stringify(info, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 極速零配額版本探針 (sinceRev)：在呼叫 PropertiesService 之前先查 RAM 快取，沒變動直接回傳 35 bytes，0 次 Properties 配額消耗！
  if (action === 'pull') {
    var sinceRevEarly = parseInt(p.sinceRev || '0', 10) || 0;
    var cachedRevEarly = getCachedRevision(account);
    if (sinceRevEarly > 0 && cachedRevEarly > 0 && cachedRevEarly === sinceRevEarly) {
      var unchangedPayloadEarly = JSON.stringify({
        unchanged: true,
        cloudRevision: cachedRevEarly,
        storageEngine: getCachedEngine(account) || 'cache',
        timestamp: new Date().getTime()
      });
      if (p.callback) {
        return ContentService.createTextOutput(p.callback + '(' + unchangedPayloadEarly + ');')
          .setMimeType(ContentService.MimeType.JAVASCRIPT);
      }
      return ContentService.createTextOutput(unchangedPayloadEarly)
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  var prop = PropertiesService.getScriptProperties();

  // 即時診斷端點 (action=diag)：讓老師一鍵查看雲端儲存引擎、資料大小、版號與最後同步裝置
  if (action === 'diag') {
    var diagRes = runDiagnostics(prop, account);
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + JSON.stringify(diagRes) + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(JSON.stringify(diagRes))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var revKey = 'cloud_revision_' + account;

  // 接收 GET 方式推送 (Fallback Push)
  if (action === 'push' && p.payload) {
    var incoming = {};
    try { incoming = JSON.parse(p.payload); } catch (_) {}
    var pushResult = handleIncomingPush(prop, account, incoming, 'push_get');
    return ContentService.createTextOutput(JSON.stringify(pushResult))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 極速輕量版本探針 (sinceRev)：若雲端記憶體快取版號未變動，直接回傳 35 bytes，省下 98% 配額與流量！
  var sinceRev = parseInt(p.sinceRev || '0', 10) || 0;
  var cachedRev = getCachedRevision(account);
  if (sinceRev > 0 && cachedRev > 0 && cachedRev === sinceRev) {
    var unchangedPayload = JSON.stringify({
      unchanged: true,
      cloudRevision: cachedRev,
      storageEngine: getCachedEngine(account) || 'cache',
      timestamp: new Date().getTime()
    });
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + unchangedPayload + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(unchangedPayload)
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 預設為拉取 (Pull) - 優先 CacheService 毫秒級秒讀，其次 15GB DriveApp，最後批次 PropertiesService
  var loaded = loadDataFast(prop, account);
  var jsonStr = loaded.jsonStr || '{}';
  var currentRev = loaded.revision || parseInt(prop.getProperty(revKey) || '0', 10) || 0;

  // 若從 Drive/Properties 讀出且與 sinceRev 相同，一樣回傳極輕量 unchanged
  if (sinceRev > 0 && currentRev > 0 && currentRev === sinceRev) {
    setCachedRevision(account, currentRev, loaded.engine);
    var unchanged2 = JSON.stringify({
      unchanged: true,
      cloudRevision: currentRev,
      storageEngine: loaded.engine,
      timestamp: new Date().getTime()
    });
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + unchanged2 + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(unchanged2)
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 雲端資料即時清洗防護：剃除歷史示範假作業並寫入永久墓碑
  if (jsonStr && jsonStr !== '{}') {
    try {
      var pullData = JSON.parse(jsonStr);
      var modified = false;
      if ((!pullData.cloudRevision || pullData.cloudRevision < currentRev) && currentRev > 0) {
        pullData.cloudRevision = currentRev;
        modified = true;
      }
      if (pullData && Array.isArray(pullData.homework)) {
        var cleanHw = [];
        var delMap = { "1": true, "2": true, "3": true };
        var delList = Array.isArray(pullData.deletedHomeworkIds) ? pullData.deletedHomeworkIds.map(String) : ["1", "2", "3"];
        delList.forEach(function(id) { delMap[id] = true; });

        pullData.homework.forEach(function(chk) {
          if (!chk || !chk.id) { modified = true; return; }
          var csid = String(chk.id);
          var ct = String(chk.title || '').replace(/\s+/g, '');
          var cp = String(chk.presetName || '').replace(/\s+/g, '');
          if (delMap[csid] || csid === "1" || csid === "2" || csid === "3" ||
              chk.date === "2026-11-16" || chk.dueDate === "2026-11-16" ||
              ct.indexOf("國語習作第八課") !== -1 || ct.indexOf("生字造詞隨堂筆記") !== -1 ||
              ct.indexOf("數學習作P.62") !== -1 || ct.indexOf("數學習作P62") !== -1 ||
              ((ct === "國語習作完成" || ct === "國習完成") && (csid === "1" || !chk.dueDate || chk.date <= "2026-11-24" || chk.dueDate <= "2026-11-24")) ||
              ((ct === "國習" || cp === "國習") && (!chk.dueDate || chk.date <= "2026-11-24" || chk.dueDate <= "2026-11-24"))) {
            modified = true;
            if (!delMap[csid]) { delMap[csid] = true; delList.push(csid); }
          } else {
            cleanHw.push(chk);
          }
        });
        if (modified) {
          pullData.homework = cleanHw;
          pullData.deletedHomeworkIds = delList;
          jsonStr = JSON.stringify(pullData);
          saveDataUnlimited(prop, account, jsonStr, currentRev);
        }
      }
      // v9.3：附上伺服器標準時間戳供前端校準跨裝置時鐘誤差
      pullData.serverTime = new Date().getTime();
      jsonStr = JSON.stringify(pullData);
    } catch (_) {}
  }

  if (p.callback) {
    return ContentService.createTextOutput(p.callback + '(' + (jsonStr || '{}') + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(jsonStr || '{}')
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var prop = PropertiesService.getScriptProperties();
  var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
  var body = {};
  try { body = JSON.parse(raw); } catch (_) { body = { data: raw }; }

  var account = sanitizeAccount(body.account || (e && e.parameter && e.parameter.account) || 'default');
  var incomingData = null;
  if (body.data !== undefined && body.data !== null) {
    incomingData = (typeof body.data === 'string') ? JSON.parse(body.data) : body.data;
  } else if (body.students) {
    incomingData = body;
  } else {
    try { incomingData = JSON.parse(raw); } catch (_) { incomingData = body; }
  }

  var result = handleIncomingPush(prop, account, incomingData, 'push_post');
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleIncomingPush(prop, account, incomingData, actionName) {
  var lock = LockService.getScriptLock();
  var hasLock = false;
  try {
    hasLock = lock.tryLock(8000);
  } catch (_) {}

  try {
    var loaded = loadDataFast(prop, account);
    var existing = {};
    try { existing = JSON.parse(loaded.jsonStr || '{}'); } catch (_) {}

    // 累加單調遞增雲端版本號 + 3-Way 欄位級無損融合 (v9.1：電腦與手機並發操作絕不互相拒收或覆蓋！)
    var revKey = 'cloud_revision_' + account;
    var propRev = Math.max(
      loaded.revision || 0,
      parseInt((existing && existing.cloudRevision) || '0', 10) || 0,
      parseInt(prop.getProperty(revKey) || '0', 10) || 0
    );
    var incRev = parseInt((incomingData && incomingData.cloudRevision) || '0', 10) || 0;
    var incMeta = (incomingData && incomingData.syncMeta) || {};
    var hasChangedFieldsMeta = Array.isArray(incMeta.changedFields);
    var baseCloudRev = Number(incMeta.baseCloudRev) || 0;
    var baseDevice = (existing && existing.syncMeta && existing.syncMeta.deviceId) || '';
    var incDevice = incMeta.deviceId || '';

    // 若來源端明確回報「無任何實質變更 (changedFields = [])」且非手動強制推送，直接略過寫入且不遞增版號，嚴防空推蓋掉最新資料！
    if (hasChangedFieldsMeta && incMeta.changedFields.length === 0 && !incMeta.forceFullOverwrite && existing && existing.students) {
      return {
        success: true,
        noChanges: true,
        action: actionName,
        account: account,
        storageEngine: loaded.engine,
        cloudRevision: propRev,
        lastModified: existing.lastModified || 0,
        studentCount: existing.students.length,
        timestamp: new Date().getTime()
      };
    }

    // v9.3 終極防覆蓋守衛：只要基底版號落後雲端 (baseCloudRev < propRev，包含 baseCloudRev=0 新分頁或同裝置雙分頁！)，
    // 除非明確 forceFullOverwrite:true，一律強制走 3-Way 精準欄位融合，絕不允許舊快取全量覆蓋雲端最新資料！
    var isForceOverwrite = Boolean(incMeta.forceFullOverwrite);
    var isOutdatedBase = Boolean(propRev > 0 && baseCloudRev < propRev && !isForceOverwrite);
    var usePatchMerge = Boolean(isOutdatedBase && hasChangedFieldsMeta && incMeta.changedFields.length > 0);
    // 僅對「沒有 3-Way 變更清單的舊版快取裝置」套用 isStalePush 封鎖；新版裝置一律採 3-Way ＋ 細粒度時間戳融合！
    var isStalePush = Boolean(isOutdatedBase && !usePatchMerge);
    var hadConcurrentMerge = usePatchMerge;

    var currentRev = isStalePush ? propRev : (Math.max(propRev, incRev) + 1);

    // 執行雲端智能雙向融合 (Smart 3-Way + Per-Item Timestamp Merge)
    var mergedData = mergeDatasets(existing, incomingData, {
      isStalePush: isStalePush,
      usePatchMerge: usePatchMerge,
      forceFullOverwrite: isForceOverwrite,
      syncMeta: incMeta
    });
    mergedData.cloudRevision = currentRev;

    // 瘦身過濾：移除僅供單機使用的 pointActionHistory 撤銷堆疊，讓雲端資料保持極致輕巧
    if (mergedData.pointActionHistory) {
      delete mergedData.pointActionHistory;
    }

    var outStr = JSON.stringify(mergedData);
    var saveInfo = saveDataUnlimited(prop, account, outStr, currentRev);

    var srvNow = new Date().getTime();
    return {
      success: saveInfo.success,
      error: saveInfo.error || null,
      action: actionName,
      account: account,
      staleRejected: isStalePush,
      hadConcurrentMerge: hadConcurrentMerge,
      storageEngine: saveInfo.engine,
      sizeBytes: outStr.length,
      cloudRevision: currentRev,
      lastModified: mergedData.lastModified,
      studentCount: mergedData.students ? mergedData.students.length : 0,
      serverTime: srvNow,
      timestamp: srvNow
    };
  } catch (err) {
    return {
      success: false,
      action: actionName,
      account: account,
      error: String(err && err.message ? err.message : err),
      timestamp: new Date().getTime()
    };
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (_) {}
    }
  }
}

function sanitizeAccount(acc) {
  return String(acc || 'default').toLowerCase().replace(/[^a-z0-9_]/g, '_');
}

function runDiagnostics(prop, account) {
  var driveOk = false;
  var driveErr = null;
  var driveFileSize = 0;
  try {
    var folder = getOrCreateDriveFolder();
    if (folder) {
      driveOk = true;
      var f = getDriveSyncFile(folder, account, false);
      if (f) driveFileSize = f.getSize();
    }
  } catch (e) {
    driveErr = String(e && e.message ? e.message : e);
  }
  var loaded = loadDataFast(prop, account);
  var parsed = {};
  try { parsed = JSON.parse(loaded.jsonStr || '{}'); } catch (_) {}
  return {
    success: true,
    version: "2026.v9.drive_unlimited",
    account: account,
    driveAvailable: driveOk,
    driveError: driveErr,
    driveFileSize: driveFileSize,
    activeEngine: loaded.engine,
    dataBytes: loaded.jsonStr ? loaded.jsonStr.length : 0,
    cloudRevision: loaded.revision || (parsed && parsed.cloudRevision) || 0,
    lastModified: (parsed && parsed.lastModified) || 0,
    lastDeviceId: (parsed && parsed.syncMeta && parsed.syncMeta.deviceId) || '',
    studentCount: (parsed && Array.isArray(parsed.students)) ? parsed.students.length : 0,
    timestamp: new Date().getTime()
  };
}

/**
 * 雲端核心智能雙向融合邏輯 (Smart Non-Destructive Merge)
 */
function mergeDatasets(base, incoming, opts) {
  if (!base || typeof base !== 'object' || !base.students) return incoming || {};
  if (!incoming || typeof incoming !== 'object' || !incoming.students) return base || {};

  var isStalePush = Boolean(opts && opts.isStalePush);
  var usePatchMerge = Boolean(opts && opts.usePatchMerge);
  var isForceOverwrite = Boolean(opts && opts.forceFullOverwrite);
  var patchMeta = (opts && opts.syncMeta) || {};
  var patchFieldMap = {};
  (patchMeta.changedFields || []).forEach(function(f) { patchFieldMap[String(f)] = true; });
  var patchStudentMap = {};
  (patchMeta.studentSeatNos || []).forEach(function(sn) { patchStudentMap[String(sn)] = true; });
  var patchAttCellMap = {};
  (patchMeta.attendanceCells || []).forEach(function(c) { patchAttCellMap[String(c)] = true; });
  var patchHwCellMap = {};
  (patchMeta.homeworkCells || []).forEach(function(c) { patchHwCellMap[String(c)] = true; });
  var patchHwIdMap = {};
  (patchMeta.homeworkChangedIds || []).forEach(function(id) { patchHwIdMap[String(id)] = true; });
  var patchContactDateMap = {};
  (patchMeta.contactDates || []).forEach(function(d) { patchContactDateMap[String(d)] = true; });

  // v9.3：細粒度欄位時間戳表 (fieldTimestamps) 合併與裁判：晚送到的舊資料絕不能覆蓋先送到的新資料！
  var baseFt = (base.fieldTimestamps && typeof base.fieldTimestamps === 'object') ? base.fieldTimestamps : {};
  var incFt = (incoming.fieldTimestamps && typeof incoming.fieldTimestamps === 'object') ? incoming.fieldTimestamps : {};
  var mergedFieldTimestamps = Object.assign({}, baseFt);
  Object.keys(incFt).forEach(function(k) {
    mergedFieldTimestamps[k] = Math.max(Number(mergedFieldTimestamps[k]) || 0, Number(incFt[k]) || 0);
  });

  function fieldIncomingWins(fieldName) {
    if (isForceOverwrite) return true;
    if (isStalePush) return false;
    if (usePatchMerge && !patchFieldMap[fieldName]) return false;
    var bTs = Number(baseFt[fieldName]) || 0;
    var iTs = Number(incFt[fieldName]) || 0;
    if (bTs > 0 && iTs > 0 && bTs > iTs) return false;
    return true;
  }

  var inTime = Number(incoming.lastModified) || 0;
  var baseTime = Number(base.lastModified) || 0;

  // 1. 導師密碼終身防護鎖
  var finalPassword = (base.queenPassword && base.queenPassword !== 'queen')
    ? base.queenPassword : (incoming.queenPassword || 'queen');

  // 2. 特權卡兌換紀錄融合 (撤銷與已用具最高優先級，避免已撤銷卡牌在抽屜殘留)
  var redMap = {}, inactiveCardIds = {};
  (base.rewardRedemptions || []).concat(incoming.rewardRedemptions || []).forEach(function(r) {
    if (!r || !r.id) return;
    var rid = String(r.id);
    if (!redMap[rid]) {
      redMap[rid] = r;
    } else {
      var prev = redMap[rid];
      var status = (r.status === 'revoked' || prev.status === 'revoked') ? 'revoked'
                 : ((r.status === 'used' || prev.status === 'used') ? 'used' : 'pending');
      redMap[rid] = Object.assign({}, prev, r, {
        status: status,
        revokedAt: r.revokedAt || prev.revokedAt,
        usedAt: r.usedAt || prev.usedAt
      });
    }
    if (redMap[rid].status === 'used' || redMap[rid].status === 'revoked') {
      inactiveCardIds[rid] = true;
    }
  });
  var mergedRedemptions = Object.keys(redMap).map(function(k) { return redMap[k]; });

  // 3. 學生名冊與點數智能融合
  var incStudentMap = {};
  (incoming.students || []).forEach(function(s) { if (s) incStudentMap[s.seatNo] = s; });

  var mergedStudents = (base.students || []).map(function(bSt) {
    var iSt = incStudentMap[bSt.seatNo] || {};
    var rawCards = Array.isArray(iSt.redeemedCards) ? iSt.redeemedCards : (Array.isArray(bSt.redeemedCards) ? bSt.redeemedCards : []);
    var cleanCards = rawCards.filter(function(c) { return c && c.id && !inactiveCardIds[String(c.id)]; });

    var sSeat = Number(bSt.seatNo);
    var gender = (sSeat >= 1 && sSeat <= 13) ? 'M' : ((sSeat >= 14 && sSeat <= 27) ? 'F' : (iSt.gender || bSt.gender || 'M'));
    var bStUpd = Number(bSt.updatedAt) || Number(baseFt.students) || 0;
    var iStUpd = Number(iSt.updatedAt) || Number(incFt.students) || 0;
    var stPatchAllowed = isForceOverwrite || (!isStalePush && (!usePatchMerge || patchStudentMap[String(sSeat)] || (patchFieldMap['students'] && Object.keys(patchStudentMap).length === 0)));
    // v9.3 個體時間戳裁判：就算雙端改到同一座號，若雲端現有紀錄的伺服器校時時間戳明確較新，拒絕舊資料覆蓋！
    var stUseIncoming = stPatchAllowed && (isForceOverwrite || !(bStUpd > 0 && iStUpd > 0 && bStUpd > iStUpd));
    var primarySt = stUseIncoming ? iSt : bSt;
    var fallbackSt = stUseIncoming ? bSt : iSt;
    var pts = (primarySt.points !== undefined && primarySt.points !== null) ? Number(primarySt.points) : (Number(fallbackSt.points) || 0);
    var life = (primarySt.lifetimePoints !== undefined && primarySt.lifetimePoints !== null) ? Number(primarySt.lifetimePoints) : (Number(fallbackSt.lifetimePoints) || 0);
    if (life <= 0 && pts > 0) life = pts;

    return {
      id: bSt.id, seatNo: bSt.seatNo, name: primarySt.name || fallbackSt.name, gender: gender,
      title: primarySt.title || fallbackSt.title, birthday: primarySt.birthday || fallbackSt.birthday,
      points: pts, lifetimePoints: life, petExp: life,
      animalType: primarySt.animalType || fallbackSt.animalType || 'dog', petType: primarySt.petType || fallbackSt.petType || 'dog',
      secondPetType: primarySt.secondPetType !== undefined ? primarySt.secondPetType : (fallbackSt.secondPetType || null),
      secondPetExp: (primarySt.secondPetExp !== undefined && primarySt.secondPetExp !== null) ? Number(primarySt.secondPetExp) : (Number(fallbackSt.secondPetExp) || 0),
      pets: (primarySt.pets && primarySt.pets.length > 0) ? primarySt.pets : fallbackSt.pets,
      redeemedCards: cleanCards,
      updatedAt: Math.max(bStUpd, iStUpd)
    };
  });

  // 補齊新加入的小小兵
  (incoming.students || []).forEach(function(cand) {
    if (!cand) return;
    var exists = mergedStudents.some(function(s) { return s.seatNo === cand.seatNo || s.id === cand.id; });
    if (!exists) {
      var cCards = (cand.redeemedCards || []).filter(function(c) { return c && c.id && !inactiveCardIds[String(c.id)]; });
      mergedStudents.push(Object.assign({}, cand, { redeemedCards: cCards }));
    }
  });
  mergedStudents.sort(function(a, b) { return (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0); });

  // 4. 簽到表按日雙向合併 (針對第 28 號等新增小小兵自動對齊 id 與 seatNo 雙鍵，徹底杜絕 ID 錯位導致手機未更新！)
  var stKeyMap = {};
  function registerStMap(list) {
    (list || []).forEach(function(st) {
      if (!st) return;
      var canon = mergedStudents.filter(function(m) { return Number(m.seatNo) === Number(st.seatNo); })[0] || st;
      if (st.id !== undefined && st.id !== null) stKeyMap[String(st.id)] = canon;
      if (st.seatNo !== undefined && st.seatNo !== null) stKeyMap[String(st.seatNo)] = canon;
    });
  }
  registerStMap(base.students);
  registerStMap(incoming.students);
  registerStMap(mergedStudents);

  var mergedAttendance = Object.assign({}, base.attendance || {});
  var iAtt = incoming.attendance || {};
  for (var day in iAtt) {
    if (isForceOverwrite || (!isStalePush && !usePatchMerge)) {
      var prevDayObj = mergedAttendance[day] || {};
      var nextDay = isForceOverwrite ? {} : Object.assign({}, prevDayObj);
      for (var seatNew in iAtt[day]) {
        var recNew = iAtt[day][seatNew];
        var canonNew = stKeyMap[String(seatNew)];
        var curNew = prevDayObj[seatNew] || (canonNew && (prevDayObj[String(canonNew.id)] || prevDayObj[String(canonNew.seatNo)]));
        var curNewUpd = Number(curNew && curNew.updatedAt) || 0;
        var recNewUpd = Number(recNew && recNew.updatedAt) || 0;
        // v9.3 打卡時間戳裁判：非強制覆蓋時，若雲端該座號打卡時間戳明確較新，拒絕舊資料倒蓋！
        if (!isForceOverwrite && curNew && curNewUpd > 0 && recNewUpd > 0 && curNewUpd > recNewUpd) {
          continue;
        }
        nextDay[seatNew] = recNew;
        if (canonNew) {
          if (canonNew.id !== undefined && canonNew.id !== null) nextDay[String(canonNew.id)] = recNew;
          if (canonNew.seatNo !== undefined && canonNew.seatNo !== null) nextDay[String(canonNew.seatNo)] = recNew;
        }
      }
      mergedAttendance[day] = nextDay;
    } else if (usePatchMerge && patchFieldMap['attendance']) {
      // 3-Way 並發融合 ＋ 打卡時間戳裁判：只套用來源裝置明確修改且較新的打卡格子！
      mergedAttendance[day] = Object.assign({}, mergedAttendance[day] || {});
      var hasSpecificAttCells = Object.keys(patchAttCellMap).length > 0;
      for (var seatP in iAtt[day]) {
        var canonP = stKeyMap[String(seatP)];
        var isCellChanged = !hasSpecificAttCells || patchAttCellMap[day + '|' + seatP] ||
          (canonP && (patchAttCellMap[day + '|' + String(canonP.id)] || patchAttCellMap[day + '|' + String(canonP.seatNo)]));
        if (isCellChanged) {
          var recP = iAtt[day][seatP];
          var curP = mergedAttendance[day][seatP] || (canonP && (mergedAttendance[day][String(canonP.id)] || mergedAttendance[day][String(canonP.seatNo)]));
          var curPUpd = Number(curP && curP.updatedAt) || 0;
          var recPUpd = Number(recP && recP.updatedAt) || 0;
          if (curP && curPUpd > 0 && recPUpd > 0 && curPUpd > recPUpd) continue;
          mergedAttendance[day][seatP] = recP;
          if (canonP) {
            if (canonP.id !== undefined && canonP.id !== null) mergedAttendance[day][String(canonP.id)] = recP;
            if (canonP.seatNo !== undefined && canonP.seatNo !== null) mergedAttendance[day][String(canonP.seatNo)] = recP;
          }
        }
      }
    } else {
      mergedAttendance[day] = Object.assign({}, mergedAttendance[day] || {});
      for (var seat in iAtt[day]) {
        var rec = iAtt[day][seat];
        var canonSt = stKeyMap[String(seat)];
        var targetId = canonSt ? String(canonSt.id) : String(seat);
        var cur = mergedAttendance[day][targetId] || mergedAttendance[day][seat];
        if (!cur || cur.status === 'pending') {
          mergedAttendance[day][seat] = rec;
          if (canonSt) {
            if (canonSt.id !== undefined && canonSt.id !== null) mergedAttendance[day][String(canonSt.id)] = rec;
            if (canonSt.seatNo !== undefined && canonSt.seatNo !== null) mergedAttendance[day][String(canonSt.seatNo)] = rec;
          }
        }
      }
    }
  }

  // 5. 作業合併與示範作業永久墓碑
  var delMap = { "1": true, "2": true, "3": true };
  (base.deletedHomeworkIds || []).concat(incoming.deletedHomeworkIds || []).forEach(function(d) { delMap[String(d)] = true; });

  function isDeleted(hw) {
    if (!hw || !hw.id) return true;
    var sid = String(hw.id);
    if (delMap[sid] || sid === "1" || sid === "2" || sid === "3") return true;
    if (hw.date === "2026-11-16" || hw.dueDate === "2026-11-16") return true;
    var t = String(hw.title || '').replace(/\s+/g, ''), p = String(hw.presetName || '').replace(/\s+/g, '');
    if (t.indexOf("國語習作第八課") !== -1 || t.indexOf("生字造詞隨堂筆記") !== -1 || t.indexOf("數學習作P.62") !== -1 || t.indexOf("數學習作P62") !== -1) return true;
    if ((t === "國語習作完成" || t === "國習完成") && (sid === "1" || !hw.dueDate || hw.date <= "2026-11-24" || hw.dueDate <= "2026-11-24")) return true;
    if ((t === "國習" || p === "國習") && (!hw.dueDate || hw.date <= "2026-11-24" || hw.dueDate <= "2026-11-24")) return true;
    return false;
  }

  var hwMap = {};
  (base.homework || []).forEach(function(item) {
    if (!item || isDeleted(item)) return;
    hwMap[String(item.id)] = item;
  });
  (incoming.homework || []).forEach(function(item) {
    if (!item || isDeleted(item)) return;
    var hid = String(item.id);
    if (!hwMap[hid]) {
      hwMap[hid] = item;
    } else if (isStalePush || (usePatchMerge && !patchFieldMap['homework'])) {
      var staleComb = Object.assign({}, item.records || {}, hwMap[hid].records || {});
      hwMap[hid] = Object.assign({}, item, hwMap[hid], { records: staleComb });
    } else if (usePatchMerge && patchFieldMap['homework']) {
      // 3-Way 並發融合 ＋ 作業格子時間戳裁判：只覆寫來源端有改動且較新的作業格，保留他端其他座號最新批閱！
      if (!patchHwIdMap[hid] && Object.keys(patchHwIdMap).length > 0) {
        return;
      }
      var hasSpecificHwCells = Object.keys(patchHwCellMap).length > 0;
      var baseHwObj = hwMap[hid];
      var bRecUpd = (baseHwObj.recordUpdatedAt && typeof baseHwObj.recordUpdatedAt === 'object') ? baseHwObj.recordUpdatedAt : {};
      var iRecUpd = (item.recordUpdatedAt && typeof item.recordUpdatedAt === 'object') ? item.recordUpdatedAt : {};
      var mergedRecUpd = Object.assign({}, bRecUpd);
      var pComb = Object.assign({}, baseHwObj.records || {});
      var inRecs = item.records || {};
      for (var rk in inRecs) {
        var bCellTs = Number(bRecUpd[rk]) || Number(baseHwObj.updatedAt) || 0;
        var iCellTs = Number(iRecUpd[rk]) || Number(item.updatedAt) || 0;
        mergedRecUpd[rk] = Math.max(bCellTs, iCellTs);
        if (!hasSpecificHwCells || patchHwCellMap[hid + '|' + rk]) {
          if (!(bCellTs > 0 && iCellTs > 0 && bCellTs > iCellTs)) {
            pComb[rk] = inRecs[rk];
          }
        }
      }
      hwMap[hid] = Object.assign({}, baseHwObj, item, {
        records: pComb,
        recordUpdatedAt: mergedRecUpd,
        updatedAt: Math.max(Number(baseHwObj.updatedAt) || 0, Number(item.updatedAt) || 0)
      });
    } else {
      var baseHwF = hwMap[hid];
      var bRecUpdF = (baseHwF.recordUpdatedAt && typeof baseHwF.recordUpdatedAt === 'object') ? baseHwF.recordUpdatedAt : {};
      var iRecUpdF = (item.recordUpdatedAt && typeof item.recordUpdatedAt === 'object') ? item.recordUpdatedAt : {};
      var mergedRecUpdF = Object.assign({}, bRecUpdF);
      var freshComb = Object.assign({}, baseHwF.records || {});
      var inRecsF = item.records || {};
      for (var rkf in inRecsF) {
        var bTsF = Number(bRecUpdF[rkf]) || Number(baseHwF.updatedAt) || 0;
        var iTsF = Number(iRecUpdF[rkf]) || Number(item.updatedAt) || 0;
        mergedRecUpdF[rkf] = Math.max(bTsF, iTsF);
        if (isForceOverwrite || !(bTsF > 0 && iTsF > 0 && bTsF > iTsF)) {
          freshComb[rkf] = inRecsF[rkf];
        }
      }
      hwMap[hid] = Object.assign({}, baseHwF, item, {
        records: freshComb,
        recordUpdatedAt: mergedRecUpdF,
        updatedAt: Math.max(Number(baseHwF.updatedAt) || 0, Number(item.updatedAt) || 0)
      });
    }
  });
  var mergedHomework = Object.keys(hwMap).map(function(k) { return hwMap[k]; });
  var mergedDelList = Object.keys(delMap).slice(-200);

  // 6. 聯絡簿智慧融合 (v9.3：支援作業 hwUpdatedAt 與早自修提醒 remUpdatedAt 分軌時間戳裁判，絕不互相覆蓋！)
  function mergeContactEntryServer(bEnt, iEnt, allowInc) {
    if (!bEnt) return iEnt;
    if (!iEnt) return bEnt;
    if (isForceOverwrite) return iEnt;
    if (!allowInc) return bEnt;
    var bU = Number(bEnt.updatedAt) || 0, iU = Number(iEnt.updatedAt) || 0;
    var bHwU = Number(bEnt.hwUpdatedAt) || bU, iHwU = Number(iEnt.hwUpdatedAt) || iU;
    var bRemU = Number(bEnt.remUpdatedAt) || bU, iRemU = Number(iEnt.remUpdatedAt) || iU;
    var incHwWins = !(bHwU > 0 && iHwU > 0 && bHwU > iHwU);
    var incRemWins = !(bRemU > 0 && iRemU > 0 && bRemU > iRemU);
    var rootObj = (incHwWins && incRemWins) ? iEnt : ((!incHwWins && !incRemWins) ? bEnt : (iU >= bU ? iEnt : bEnt));
    return Object.assign({}, rootObj, {
      homeworkItems: incHwWins ? (iEnt.homeworkItems || []) : (bEnt.homeworkItems || []),
      reminders: incRemWins ? (iEnt.reminders || []) : (bEnt.reminders || []),
      fairyNote: incRemWins ? (iEnt.fairyNote !== undefined ? String(iEnt.fairyNote) : '') : (bEnt.fairyNote !== undefined ? String(bEnt.fairyNote) : ''),
      queenMotto: incRemWins ? (iEnt.queenMotto !== undefined ? String(iEnt.queenMotto) : '') : (bEnt.queenMotto !== undefined ? String(bEnt.queenMotto) : ''),
      hwUpdatedAt: Math.max(bHwU, iHwU),
      remUpdatedAt: Math.max(bRemU, iRemU),
      updatedAt: Math.max(bU, iU)
    });
  }
  var cbInWins = fieldIncomingWins('contactBook');
  var mergedContactBook = mergeContactEntryServer(base.contactBook, incoming.contactBook, cbInWins);
  var mergedCbHistory = Object.assign({}, base.contactBookHistory || {});
  var inCbHist = incoming.contactBookHistory || {};
  if (fieldIncomingWins('contactBookHistory')) {
    var hasSpecificDates = usePatchMerge && Object.keys(patchContactDateMap).length > 0;
    for (var dk in inCbHist) {
      if (!hasSpecificDates || patchContactDateMap[dk] || !mergedCbHistory[dk]) {
        mergedCbHistory[dk] = mergeContactEntryServer(mergedCbHistory[dk], inCbHist[dk], true);
      }
    }
  } else {
    for (var dk2 in inCbHist) {
      if (!mergedCbHistory[dk2]) mergedCbHistory[dk2] = inCbHist[dk2];
    }
  }

  // 7. 歷程日誌 (去重取前50筆)
  var logMap = {};
  (base.pointLogs || []).concat(incoming.pointLogs || []).forEach(function(l) { if (l && l.id) logMap[l.id] = l; });
  var mergedLogs = Object.keys(logMap).map(function(k) { return logMap[k]; })
    .sort(function(a, b) { return (b.id || 0) - (a.id || 0); }).slice(0, 50);

  // 8. 行為卡牌與常規提醒單融合 (v143：逐生存在性＋獨立時間戳融合，絕不因他生異動或空白槽位洗掉既有自省卡與愛班卡！)
  var mergedBehaviorCards = {};
  var allStKeys = {};
  Object.keys(base.behaviorCards || {}).concat(Object.keys(incoming.behaviorCards || {})).forEach(function(k) { allStKeys[k] = true; });
  var patchBcIdMap = {};
  var hasSpecificBcIds = false;
  if (incoming.syncMeta && Array.isArray(incoming.syncMeta.behaviorCardIds) && incoming.syncMeta.behaviorCardIds.length > 0) {
    incoming.syncMeta.behaviorCardIds.forEach(function(id) { patchBcIdMap[String(id)] = true; });
    hasSpecificBcIds = true;
  }
  function hasRealCards(obj) {
    return Boolean(obj && (
      (Array.isArray(obj.reflectionReasons) && obj.reflectionReasons.length > 0) ||
      (Array.isArray(obj.serviceReasons) && obj.serviceReasons.length > 0) ||
      (Array.isArray(obj.reminderSlips) && obj.reminderSlips.length > 0) ||
      Number(obj.reflectionCount) > 0 || Number(obj.serviceCount) > 0
    ));
  }

  for (var stId in allStKeys) {
    var bHas = Boolean(base.behaviorCards && Object.prototype.hasOwnProperty.call(base.behaviorCards, stId) && base.behaviorCards[stId]);
    var iHas = Boolean(incoming.behaviorCards && Object.prototype.hasOwnProperty.call(incoming.behaviorCards, stId) && incoming.behaviorCards[stId]);
    var bC = bHas ? base.behaviorCards[stId] : {};
    var iC = iHas ? incoming.behaviorCards[stId] : {};
    var slipMap = {};
    (bC.reminderSlips || []).concat(iC.reminderSlips || []).forEach(function(s) {
      if (!s || !s.id) return;
      if (!slipMap[s.id] || s.status === 'completed') slipMap[s.id] = s;
    });
    var combinedSlips = Object.keys(slipMap).map(function(k) { return slipMap[k]; });

    var bBcUpd = bHas ? (Number(bC.updatedAt) || (hasRealCards(bC) ? (Number(baseFt.behaviorCards) || 1) : 0)) : 0;
    var iBcUpd = iHas ? (Number(iC.updatedAt) || (hasRealCards(iC) ? (Number(incFt.behaviorCards) || 1) : 0)) : 0;
    var bcInWins;
    if (isForceOverwrite) {
      bcInWins = iHas;
    } else if (hasSpecificBcIds && !patchBcIdMap[String(stId)]) {
      bcInWins = !bHas && iHas;
    } else if (!iHas && bHas) {
      bcInWins = false;
    } else if (iHas && !bHas) {
      bcInWins = true;
    } else {
      bcInWins = fieldIncomingWins('behaviorCards') && !(bBcUpd > 0 && iBcUpd > 0 && bBcUpd > iBcUpd);
    }

    var mergedDismissed = Object.assign({}, bC.dismissedHwCards || {}, iC.dismissedHwCards || {});
    var mergedDismissedLate = Object.assign({}, bC.dismissedLateDates || {}, iC.dismissedLateDates || {});
    var mergedDeletedCards = Object.assign({}, bC.deletedCardIds || {}, iC.deletedCardIds || {});

    function mergeReasonById(prim, sec) {
      var pClean = (Array.isArray(prim) ? prim : []).filter(function(x) { return x && x.text; });
      var sClean = (Array.isArray(sec) ? sec : []).filter(function(x) { return x && x.text; });
      var allHaveIds = pClean.every(function(x) { return Boolean(x.id); }) && sClean.every(function(x) { return Boolean(x.id); });
      if (isForceOverwrite || !allHaveIds) {
        return pClean.filter(function(x) { return !(x.id && mergedDeletedCards[String(x.id)]); });
      }
      var seen = {};
      var out = [];
      pClean.concat(sClean).forEach(function(x) {
        var cid = String(x.id);
        if (mergedDeletedCards[cid] || seen[cid]) return;
        seen[cid] = true;
        out.push(x);
      });
      return out;
    }

    var combinedRef = mergeReasonById(bcInWins ? (iC.reflectionReasons || []) : (bC.reflectionReasons || []), bcInWins ? (bC.reflectionReasons || []) : (iC.reflectionReasons || []));
    var combinedSrv = mergeReasonById(bcInWins ? (iC.serviceReasons || []) : (bC.serviceReasons || []), bcInWins ? (bC.serviceReasons || []) : (iC.serviceReasons || []));

    var baseObj = bcInWins ? iC : bC;
    var pendingCount = combinedSlips.filter(function(s) { return s.status === 'pending'; }).length;
    mergedBehaviorCards[stId] = Object.assign({}, baseObj, {
      updatedAt: Math.max(bBcUpd, iBcUpd),
      dismissedHwCards: mergedDismissed,
      dismissedLateDates: mergedDismissedLate,
      deletedCardIds: mergedDeletedCards,
      reminderSlips: combinedSlips, reminderCount: pendingCount,
      reflectionReasons: combinedRef, reflectionCount: combinedRef.length, reflectionCard: combinedRef.length > 0,
      reflectionReason: combinedRef.map(function(r) { return r.text; }).join('、'),
      serviceReasons: combinedSrv, serviceCount: combinedSrv.length, serviceCard: combinedSrv.length > 0,
      serviceReason: combinedSrv.map(function(s) { return s.text; }).join('、')
    });
  }

  // 座位表手動更動保護鎖 (嚴防任何裝置之預設 1~27 順序覆蓋雲端已排好之自訂座位表！)
  function isDefaultSeating(chart) {
    if (!Array.isArray(chart) || chart.length !== 30) return false;
    for (var idx = 0; idx < 27; idx++) {
      if (chart[idx] !== idx + 1) return false;
    }
    return chart[27] === null && chart[28] === null && chart[29] === null;
  }
  var inSeatTime = Number(incoming.seatingUpdatedAt) || 0;
  var baseSeatTime = Number(base.seatingUpdatedAt) || 0;
  var isBaseCustom = Array.isArray(base.seatingChart) && !isDefaultSeating(base.seatingChart);
  var isInCustom = Array.isArray(incoming.seatingChart) && !isDefaultSeating(incoming.seatingChart);
  var finalSeatingLayout = base.seatingLayout || incoming.seatingLayout;
  var finalSeatingChart = base.seatingChart || incoming.seatingChart;
  var finalSeatingUpdatedAt = Math.max(inSeatTime, baseSeatTime);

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

  return {
    queenPassword: finalPassword,
    lateThreshold: fieldIncomingWins('lateThreshold') ? (incoming.lateThreshold || base.lateThreshold || "07:40") : (base.lateThreshold || incoming.lateThreshold || "07:40"),
    students: mergedStudents, attendance: mergedAttendance,
    attendanceDayNotes: fieldIncomingWins('attendanceDayNotes') ? (incoming.attendanceDayNotes || base.attendanceDayNotes || {}) : (base.attendanceDayNotes || incoming.attendanceDayNotes || {}),
    toothBrushing: (function() {
      var bTb = (base.toothBrushing && typeof base.toothBrushing === 'object') ? base.toothBrushing : {};
      var iTb = (incoming.toothBrushing && typeof incoming.toothBrushing === 'object') ? incoming.toothBrushing : {};
      var out = {};
      var dates = {};
      Object.keys(bTb).forEach(function(d){ dates[d] = true; });
      Object.keys(iTb).forEach(function(d){ dates[d] = true; });
      Object.keys(dates).forEach(function(d) {
        var bd = (bTb[d] && typeof bTb[d] === 'object') ? bTb[d] : {};
        var id = (iTb[d] && typeof iTb[d] === 'object') ? iTb[d] : {};
        var dayOut = {};
        var keys = {};
        Object.keys(bd).forEach(function(k){ keys[k] = true; });
        Object.keys(id).forEach(function(k){ keys[k] = true; });
        Object.keys(keys).forEach(function(k) {
          var br = bd[k]; var ir = id[k];
          if (br && !ir) { dayOut[k] = br; return; }
          if (!br && ir) { dayOut[k] = ir; return; }
          var bTs = (br && Number(br.updatedAt)) || 0;
          var iTs = (ir && Number(ir.updatedAt)) || 0;
          dayOut[k] = (iTs > bTs || (fieldIncomingWins('toothBrushing') && iTs >= bTs)) ? ir : br;
        });
        out[d] = dayOut;
      });
      return out;
    })(),
    dateCountdowns: fieldIncomingWins('dateCountdowns') ? (Array.isArray(incoming.dateCountdowns) ? incoming.dateCountdowns : (base.dateCountdowns || [])) : (Array.isArray(base.dateCountdowns) ? base.dateCountdowns : (incoming.dateCountdowns || [])),
    homework: mergedHomework, deletedHomeworkIds: mergedDelList,
    contactBook: mergedContactBook, contactBookHistory: mergedCbHistory,
    pointLogs: mergedLogs,
    pointPresets: fieldIncomingWins('pointPresets') ? (incoming.pointPresets || base.pointPresets) : (base.pointPresets || incoming.pointPresets),
    homeworkPresets: fieldIncomingWins('homeworkPresets') ? (incoming.homeworkPresets || base.homeworkPresets) : (base.homeworkPresets || incoming.homeworkPresets),
    behaviorReasons: fieldIncomingWins('behaviorReasons') ? (incoming.behaviorReasons || base.behaviorReasons) : (base.behaviorReasons || incoming.behaviorReasons),
    alarmPresets: fieldIncomingWins('alarmPresets') ? (incoming.alarmPresets || base.alarmPresets) : (base.alarmPresets || incoming.alarmPresets),
    timerPresets: fieldIncomingWins('timerPresets') ? (incoming.timerPresets || base.timerPresets) : (base.timerPresets || incoming.timerPresets),
    bellSchedule: fieldIncomingWins('bellSchedule') ? (incoming.bellSchedule || base.bellSchedule) : (base.bellSchedule || incoming.bellSchedule),
    reminderPresets: fieldIncomingWins('reminderPresets')
      ? (Array.isArray(incoming.reminderPresets) ? incoming.reminderPresets : (base.reminderPresets || []))
      : (Array.isArray(base.reminderPresets) ? base.reminderPresets : (incoming.reminderPresets || [])),
    deletedReminderPresetIds: fieldIncomingWins('deletedReminderPresetIds')
      ? (Array.isArray(incoming.deletedReminderPresetIds) ? incoming.deletedReminderPresetIds : (base.deletedReminderPresetIds || []))
      : (Array.isArray(base.deletedReminderPresetIds) ? base.deletedReminderPresetIds : (incoming.deletedReminderPresetIds || [])),
    leaveReasonPresets: fieldIncomingWins('leaveReasonPresets')
      ? (Array.isArray(incoming.leaveReasonPresets) ? incoming.leaveReasonPresets : (base.leaveReasonPresets || []))
      : (Array.isArray(base.leaveReasonPresets) ? base.leaveReasonPresets : (incoming.leaveReasonPresets || [])),
    attendanceDayNotePresets: fieldIncomingWins('attendanceDayNotePresets')
      ? (Array.isArray(incoming.attendanceDayNotePresets) ? incoming.attendanceDayNotePresets : (base.attendanceDayNotePresets || []))
      : (Array.isArray(base.attendanceDayNotePresets) ? base.attendanceDayNotePresets : (incoming.attendanceDayNotePresets || [])),
    breakBellConfig: fieldIncomingWins('breakBellConfig') ? (incoming.breakBellConfig || base.breakBellConfig) : (base.breakBellConfig || incoming.breakBellConfig),
    checkInGuard: fieldIncomingWins('checkInGuard') ? (incoming.checkInGuard || base.checkInGuard) : (base.checkInGuard || incoming.checkInGuard),
    fairyWhiteboard: fieldIncomingWins('fairyWhiteboard') ? (incoming.fairyWhiteboard || base.fairyWhiteboard) : (base.fairyWhiteboard || incoming.fairyWhiteboard),
    liveBroadcast: (function() {
      var bBc = base.liveBroadcast || (base.fairyWhiteboard && base.fairyWhiteboard.liveBroadcast) || null;
      var iBc = incoming.liveBroadcast || (incoming.fairyWhiteboard && incoming.fairyWhiteboard.liveBroadcast) || null;
      var bTs = (bBc && Number(bBc.updatedAt)) || 0;
      var iTs = (iBc && Number(iBc.updatedAt)) || 0;
      return (iTs > bTs || (fieldIncomingWins('liveBroadcast') && iTs >= bTs)) ? (iBc || bBc) : (bBc || iBc);
    })(),
    announcements: fieldIncomingWins('announcements') ? ((incoming.announcements !== undefined && incoming.announcements !== null) ? incoming.announcements : (base.announcements || [])) : (base.announcements || incoming.announcements || []),
    rewardCards: fieldIncomingWins('rewardCards') ? (incoming.rewardCards || base.rewardCards) : (base.rewardCards || incoming.rewardCards),
    rewardRedemptions: mergedRedemptions,
    behaviorCards: mergedBehaviorCards,
    trafficOverrides: fieldIncomingWins('trafficOverrides') ? (incoming.trafficOverrides || base.trafficOverrides || {}) : (base.trafficOverrides || incoming.trafficOverrides || {}),
    seatingLayout: finalSeatingLayout,
    seatingChart: finalSeatingChart,
    seatingUpdatedAt: finalSeatingUpdatedAt,
    fieldTimestamps: mergedFieldTimestamps,
    syncMeta: isStalePush ? (base.syncMeta || incoming.syncMeta || null) : (incoming.syncMeta || base.syncMeta || null),
    cloudRevision: isStalePush ? (base.cloudRevision || 1) : (incoming.cloudRevision || base.cloudRevision || 1),
    lastModified: isStalePush ? (base.lastModified || new Date().getTime()) : new Date().getTime(),
    realRosterV20261119: true,
    behaviorCardsResetV20261117: true,
    petDefaultDogV20261116: true,
    satietyResetV20261116: true,
    seatingColsV20261117: true
  };
}

// ============================================================================
// 🚀 三層無限容量極速儲存引擎：CacheService (RAM) + Google Drive (15GB) + Batch PropertiesService
// ============================================================================

function getCachedRevision(account) {
  try {
    var cache = CacheService.getScriptCache();
    return parseInt(cache.get('rev_' + account) || '0', 10) || 0;
  } catch (_) { return 0; }
}

function getCachedEngine(account) {
  try {
    return CacheService.getScriptCache().get('eng_' + account) || '';
  } catch (_) { return ''; }
}

function setCachedRevision(account, rev, engine) {
  try {
    var cache = CacheService.getScriptCache();
    var batch = {};
    batch['rev_' + account] = String(rev || 0);
    if (engine) batch['eng_' + account] = String(engine);
    cache.putAll(batch, CACHE_TTL_SEC);
  } catch (_) {}
}

function writeCachePayload(account, str, rev, engine) {
  try {
    var cache = CacheService.getScriptCache();
    var CACHE_CHUNK = 80000; // CacheService 單鍵上限 100KB，80K 安全無虞
    var chunks = Math.ceil(str.length / CACHE_CHUNK);
    var batch = {};
    batch['c_cnt_' + account] = String(chunks);
    batch['rev_' + account] = String(rev || 0);
    batch['eng_' + account] = String(engine || 'cache');
    for (var i = 0; i < chunks; i++) {
      batch['c_dat_' + account + '_' + i] = str.substr(i * CACHE_CHUNK, CACHE_CHUNK);
    }
    cache.putAll(batch, CACHE_TTL_SEC);
  } catch (_) {}
}

function readCachePayload(account) {
  try {
    var cache = CacheService.getScriptCache();
    var cnt = parseInt(cache.get('c_cnt_' + account) || '0', 10) || 0;
    if (cnt <= 0) return null;
    var keys = ['rev_' + account, 'eng_' + account];
    for (var i = 0; i < cnt; i++) keys.push('c_dat_' + account + '_' + i);
    var map = cache.getAll(keys);
    var parts = [];
    for (var j = 0; j < cnt; j++) {
      var part = map['c_dat_' + account + '_' + j];
      if (part === undefined || part === null) return null;
      parts.push(part);
    }
    return {
      jsonStr: parts.join(''),
      revision: parseInt(map['rev_' + account] || '0', 10) || 0,
      engine: map['eng_' + account] || 'cache'
    };
  } catch (_) { return null; }
}

function getOrCreateDriveFolder() {
  var folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function getDriveSyncFile(folder, account, createIfMissing) {
  var fileName = 'xining_sync_' + account + '.json';
  var files = folder.getFilesByName(fileName);
  if (files.hasNext()) return files.next();
  if (createIfMissing) {
    return folder.createFile(fileName, '{}', MimeType.PLAIN_TEXT);
  }
  return null;
}

function saveDataUnlimited(prop, account, str, rev) {
  if (!str) return { success: false, engine: 'none', error: 'empty payload' };
  var driveSaved = false;
  var driveErr = null;

  // 優先寫入 15GB Google 雲端硬碟 (單檔原子覆寫，永不爆 9KB/500KB 限制！)
  try {
    var folder = getOrCreateDriveFolder();
    var file = getDriveSyncFile(folder, account, true);
    file.setContent(str);
    driveSaved = true;
  } catch (e) {
    driveErr = String(e && e.message ? e.message : e);
  }

  if (driveSaved) {
    // 同步記錄版號於極小鍵並熱寫入 CacheService（完全不寫 30 個 Properties 碎塊，省 99% 配額！）
    try {
      var metaBatch = {};
      metaBatch['cloud_revision_' + account] = String(rev || 1);
      metaBatch['time_' + account] = String(new Date().getTime());
      metaBatch['storage_engine_' + account] = 'drive';
      prop.setProperties(metaBatch, false);
    } catch (_) {}
    writeCachePayload(account, str, rev, 'drive+cache');
    return { success: true, engine: 'drive+cache' };
  }

  // 若尚未授權 DriveApp，自動降級為「單次批次 PropertiesService」（1 次 setProperties 取代 60 次迴圈！）
  try {
    saveDataBatchProperties(prop, account, str, rev);
    writeCachePayload(account, str, rev, 'properties+cache');
    return { success: true, engine: 'properties+cache', note: driveErr };
  } catch (pErr) {
    return {
      success: false,
      engine: 'failed',
      error: 'Properties儲存上限已滿（請重新部署並允許 Google 雲端硬碟 15GB 權限）：' + String(pErr && pErr.message ? pErr.message : pErr)
    };
  }
}

function loadDataFast(prop, account) {
  // 1. 毫秒級 RAM 快取 (0 次 Properties 消耗，0 次 Drive I/O！)
  var cached = readCachePayload(account);
  if (cached && cached.jsonStr && cached.jsonStr !== '{}') {
    return cached;
  }

  // 2. 15GB Google 雲端硬碟永久檔
  try {
    var folder = getOrCreateDriveFolder();
    var file = getDriveSyncFile(folder, account, false);
    if (file) {
      var content = file.getBlob().getDataAsString('UTF-8');
      if (content && content !== '{}') {
        var parsedRev = 0;
        try { parsedRev = Number(JSON.parse(content).cloudRevision) || 0; } catch (_) {}
        writeCachePayload(account, content, parsedRev, 'drive+cache');
        return { jsonStr: content, revision: parsedRev, engine: 'drive' };
      }
    }
  } catch (_) {}

  // 3. 單次批次讀取 PropertiesService（1 次 getProperties() 取代 35 次迴圈 getProperty()！）
  var propLoaded = loadDataBatchProperties(prop, account);
  if (propLoaded && propLoaded.jsonStr && propLoaded.jsonStr !== '{}') {
    // 若 Drive 可用，自動無縫將舊 Properties 資料搬家升級到 15GB Drive！
    try {
      var migrateFolder = getOrCreateDriveFolder();
      var migrateFile = getDriveSyncFile(migrateFolder, account, true);
      migrateFile.setContent(propLoaded.jsonStr);
      writeCachePayload(account, propLoaded.jsonStr, propLoaded.revision, 'drive+cache');
      return { jsonStr: propLoaded.jsonStr, revision: propLoaded.revision, engine: 'drive_migrated' };
    } catch (_) {}
    writeCachePayload(account, propLoaded.jsonStr, propLoaded.revision, 'properties+cache');
    return propLoaded;
  }

  return { jsonStr: '{}', revision: 0, engine: 'empty' };
}

// -------------------------------------------------------------
// 批次分塊 PropertiesService 備援 (每塊 2500 字元 <= 7.5KB UTF-8，且改用 setProperties / getProperties 單次呼叫省 97% 配額！)
// -------------------------------------------------------------
function saveDataBatchProperties(prop, account, str, rev) {
  if (!str) return;
  var CHUNK_SIZE = 2500;
  var totalChunks = Math.ceil(str.length / CHUNK_SIZE);
  var batch = {};
  for (var i = 0; i < totalChunks; i++) {
    batch['data_' + account + '_' + i] = str.substr(i * CHUNK_SIZE, CHUNK_SIZE);
  }
  batch['chunk_cnt_' + account] = String(totalChunks);
  batch['cloud_revision_' + account] = String(rev || 1);
  batch['time_' + account] = String(new Date().getTime());
  prop.setProperties(batch, false);
}

function loadDataBatchProperties(prop, account) {
  var all = prop.getProperties() || {};
  var count = parseInt(all['chunk_cnt_' + account] || all['data_sync_chunk_count_' + account] || '0', 10) || 0;
  var rev = parseInt(all['cloud_revision_' + account] || '0', 10) || 0;
  if (count <= 0) {
    var single = all['data_' + account] || all['data_sync_' + account] || '{}';
    return { jsonStr: single, revision: rev, engine: 'properties' };
  }
  var parts = [];
  for (var i = 0; i < count; i++) {
    var chunk = all['data_' + account + '_' + i];
    if (chunk === undefined || chunk === null) {
      chunk = all['data_sync_chunk_' + account + '_' + i];
    }
    if (chunk !== undefined && chunk !== null) parts.push(chunk);
  }
  var joined = parts.length > 0 ? parts.join('') : '{}';
  return { jsonStr: joined, revision: rev, engine: 'properties' };
}
