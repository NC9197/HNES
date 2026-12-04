/**
 * ============================================================================
 * 👑 西寧國小五年二班 ‧ 西寧小小兵王國 班級經營系統
 * Google Apps Script 雲端專屬同步中繼站 (2026 旗艦精煉版 v8.1：常規提醒單融合 + 座位表紅綠燈 + 單調遞增版本號 + 直式聯絡簿同步 + 示範作業自動清洗)
 * ============================================================================
 * 
 * 部署教學 (只需 30 秒)：
 * 步驟 1：前往 https://script.google.com/ 打開您的專案
 * 步驟 2：按 Ctrl+A 全選並貼上覆蓋 程式碼.gs / Code.gs 中的全部內容
 * 步驟 3：點擊右上角「部署」➔「管理部署作業」➔ 鉛筆圖示「編輯」
 * 步驟 4：版本選擇「新版本 (New version)」，點擊「部署」即完成！
 */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var account = (p.account || 'default').toLowerCase().replace(/[^a-z0-9_]/g, '_');
  var action = p.action || 'pull';
  var prop = PropertiesService.getScriptProperties();

  // 若直接以瀏覽器打開網址（未帶參數），顯示健康的連線歡迎頁
  if (!p.action && !p.account) {
    var info = {
      status: "online",
      system: "西寧國小五年二班 ‧ 西寧小小兵王國 雲端同步中繼站",
      version: "2026.v8.streamlined",
      time: new Date().toISOString(),
      message: "🟢 雲端同步服務正常運作中！常規提醒單融合、單調遞增版本號、直式聯絡簿同步與示範作業永久清洗鎖已全面啟用。"
    };
    return ContentService.createTextOutput(JSON.stringify(info, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var revKey = 'cloud_revision_' + account;

  // 接收 GET 方式推送 (Fallback Push)
  if (action === 'push' && p.payload) {
    var incoming = {};
    try { incoming = JSON.parse(p.payload); } catch (_) {}
    var existing = {};
    try { existing = JSON.parse(loadData(prop, account) || '{}'); } catch (_) {}
    var propRev = parseInt(prop.getProperty(revKey) || '0', 10) || 0;
    var incRev = parseInt((incoming && incoming.cloudRevision) || '0', 10) || 0;
    var currentRev = Math.max(propRev, incRev) + 1;
    prop.setProperty(revKey, String(currentRev));
    var merged = mergeDatasets(existing, incoming);
    merged.cloudRevision = currentRev;
    saveData(prop, account, JSON.stringify(merged));
    return ContentService.createTextOutput(JSON.stringify({
      success: true, action: 'push_get', account: account,
      cloudRevision: currentRev, lastModified: merged.lastModified, timestamp: new Date().getTime()
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // 預設為拉取 (Pull) - 支援標準 JSON 與 Safari 專用 JSONP 跨網域免預檢回傳
  var jsonStr = loadData(prop, account);
  var currentRev = parseInt(prop.getProperty(revKey) || '0', 10);

  // 雲端資料即時清洗防護：若歷史儲存中含有示範假作業，自動即時剃除並寫入永久墓碑
  if (jsonStr && jsonStr !== '{}') {
    try {
      var pullData = JSON.parse(jsonStr);
      var modified = false;
      if (!pullData.cloudRevision && currentRev > 0) {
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
          saveData(prop, account, jsonStr);
        }
      }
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

  var account = (body.account || (e && e.parameter && e.parameter.account) || 'default').toLowerCase().replace(/[^a-z0-9_]/g, '_');
  var incomingData = null;
  if (body.data !== undefined && body.data !== null) {
    incomingData = (typeof body.data === 'string') ? JSON.parse(body.data) : body.data;
  } else if (body.students) {
    incomingData = body;
  } else {
    try { incomingData = JSON.parse(raw); } catch (_) { incomingData = body; }
  }

  var existing = {};
  try { existing = JSON.parse(loadData(prop, account) || '{}'); } catch (_) {}

  // 累加單調遞增雲端版本號 + 過期快照防倒灌鎖 (v8.2：若電腦推送基於過期版號，嚴禁覆蓋手機剛寫入雲端的最新操作！)
  var revKey = 'cloud_revision_' + account;
  var propRev = parseInt(prop.getProperty(revKey) || '0', 10) || 0;
  var incRev = parseInt((incomingData && incomingData.cloudRevision) || '0', 10) || 0;
  var baseCloudRev = Number(incomingData && incomingData.syncMeta && incomingData.syncMeta.baseCloudRev) || 0;
  var baseDevice = (existing && existing.syncMeta && existing.syncMeta.deviceId) || '';
  var incDevice = (incomingData && incomingData.syncMeta && incomingData.syncMeta.deviceId) || '';
  var isStalePush = Boolean(propRev > 0 && baseCloudRev > 0 && baseCloudRev < propRev && baseDevice && incDevice && baseDevice !== incDevice);

  var currentRev = isStalePush ? propRev : (Math.max(propRev, incRev) + 1);
  if (!isStalePush) {
    prop.setProperty(revKey, String(currentRev));
  }

  // 執行雲端智能雙向融合 (Smart Merge)
  var mergedData = mergeDatasets(existing, incomingData, { isStalePush: isStalePush });
  mergedData.cloudRevision = currentRev;
  saveData(prop, account, JSON.stringify(mergedData));

  return ContentService.createTextOutput(JSON.stringify({
    success: true, action: 'push_post', account: account,
    staleRejected: isStalePush,
    cloudRevision: currentRev, lastModified: mergedData.lastModified,
    studentCount: mergedData.students ? mergedData.students.length : 0, timestamp: new Date().getTime()
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * 雲端核心智能雙向融合邏輯 (Smart Non-Destructive Merge)
 */
function mergeDatasets(base, incoming, opts) {
  if (!base || typeof base !== 'object' || !base.students) return incoming || {};
  if (!incoming || typeof incoming !== 'object' || !incoming.students) return base || {};

  var isStalePush = Boolean(opts && opts.isStalePush);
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
    var primarySt = isStalePush ? bSt : iSt;
    var fallbackSt = isStalePush ? iSt : bSt;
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
      redeemedCards: cleanCards
    };
  });

  // 補齊新加入的大臣
  (incoming.students || []).forEach(function(cand) {
    if (!cand) return;
    var exists = mergedStudents.some(function(s) { return s.seatNo === cand.seatNo || s.id === cand.id; });
    if (!exists) {
      var cCards = (cand.redeemedCards || []).filter(function(c) { return c && c.id && !inactiveCardIds[String(c.id)]; });
      mergedStudents.push(Object.assign({}, cand, { redeemedCards: cCards }));
    }
  });
  mergedStudents.sort(function(a, b) { return (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0); });

  // 4. 簽到表按日雙向合併 (針對第 28 號等新增大臣自動對齊 id 與 seatNo 雙鍵，徹底杜絕 ID 錯位導致手機未更新！)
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
    if (!isStalePush) {
      // 最新有效推送：完整採納來源端該日打卡（支援手機取消打卡或改為遲到／請假），並寫入 id/seatNo 雙鍵
      var nextDay = {};
      for (var seatNew in iAtt[day]) {
        var recNew = iAtt[day][seatNew];
        var canonNew = stKeyMap[String(seatNew)];
        nextDay[seatNew] = recNew;
        if (canonNew) {
          if (canonNew.id !== undefined && canonNew.id !== null) nextDay[String(canonNew.id)] = recNew;
          if (canonNew.seatNo !== undefined && canonNew.seatNo !== null) nextDay[String(canonNew.seatNo)] = recNew;
        }
      }
      mergedAttendance[day] = nextDay;
    } else {
      // 過期快照保護：僅填補雲端空白／pending 的打卡，嚴禁覆蓋雲端最新打卡！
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
    } else if (isStalePush) {
      // 過期快照：保留雲端最新作業狀態，絕不覆寫手機新標記
      var staleComb = Object.assign({}, item.records || {}, hwMap[hid].records || {});
      hwMap[hid] = Object.assign({}, item, hwMap[hid], { records: staleComb });
    } else {
      // 合法最新推送：完整尊重最新操作（包含已交改需訂正 revision 或未交 pending！）
      var freshComb = Object.assign({}, hwMap[hid].records || {}, item.records || {});
      hwMap[hid] = Object.assign({}, hwMap[hid], item, { records: freshComb });
    }
  });
  var mergedHomework = Object.keys(hwMap).map(function(k) { return hwMap[k]; });
  var mergedDelList = Object.keys(delMap).slice(-200);

  // 6. 聯絡簿智慧融合 (過期快照嚴禁覆蓋雲端最新聯絡簿)
  var mergedContactBook = isStalePush ? (base.contactBook || incoming.contactBook) : (incoming.contactBook || base.contactBook);
  if (!isStalePush && base.contactBook && incoming.contactBook) {
    var bTime = Number(base.contactBook.updatedAt) || 0, iTime = Number(incoming.contactBook.updatedAt) || 0;
    if (bTime > iTime && baseTime > inTime) mergedContactBook = base.contactBook;
  }
  var mergedCbHistory = isStalePush
    ? Object.assign({}, incoming.contactBookHistory || {}, base.contactBookHistory || {})
    : Object.assign({}, base.contactBookHistory || {}, incoming.contactBookHistory || {});

  // 7. 歷程日誌 (去重取前50筆)
  var logMap = {};
  (base.pointLogs || []).concat(incoming.pointLogs || []).forEach(function(l) { if (l && l.id) logMap[l.id] = l; });
  var mergedLogs = Object.keys(logMap).map(function(k) { return logMap[k]; })
    .sort(function(a, b) { return (b.id || 0) - (a.id || 0); }).slice(0, 50);

  // 8. 行為卡牌與常規提醒單融合
  var mergedBehaviorCards = {};
  var allStKeys = {};
  Object.keys(base.behaviorCards || {}).concat(Object.keys(incoming.behaviorCards || {})).forEach(function(k) { allStKeys[k] = true; });

  for (var stId in allStKeys) {
    var bC = (base.behaviorCards && base.behaviorCards[stId]) || {};
    var iC = (incoming.behaviorCards && incoming.behaviorCards[stId]) || {};
    var slipMap = {};
    (bC.reminderSlips || []).concat(iC.reminderSlips || []).forEach(function(s) {
      if (!s || !s.id) return;
      if (!slipMap[s.id] || s.status === 'completed') slipMap[s.id] = s;
    });
    var combinedSlips = Object.keys(slipMap).map(function(k) { return slipMap[k]; });

    var refMap = {};
    var refSource = (inTime >= baseTime)
      ? (iC.reflectionReasons || []).concat((bC.reflectionReasons || []).filter(function(r) { return !r.isAutoHw; }))
      : (bC.reflectionReasons || []).concat((iC.reflectionReasons || []).filter(function(r) { return !r.isAutoHw; }));
    refSource.forEach(function(r) {
      if (r && r.text) refMap[r.text + '_' + (r.hwId || '')] = r;
    });
    var combinedRef = Object.keys(refMap).map(function(k) { return refMap[k]; });

    var srvMap = {};
    (bC.serviceReasons || []).concat(iC.serviceReasons || []).forEach(function(s) {
      if (s && s.text) srvMap[s.text] = s;
    });
    var combinedSrv = Object.keys(srvMap).map(function(k) { return srvMap[k]; });

    var baseObj = (iC.reflectionCount !== undefined) ? iC : bC;
    var pendingCount = combinedSlips.filter(function(s) { return s.status === 'pending'; }).length;
    mergedBehaviorCards[stId] = Object.assign({}, baseObj, {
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
    // 雲端已有老師自訂座位，來源端為預設順序，嚴格保留雲端自訂座位！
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
    lateThreshold: incoming.lateThreshold || base.lateThreshold || "07:40",
    students: mergedStudents, attendance: mergedAttendance,
    homework: mergedHomework, deletedHomeworkIds: mergedDelList,
    contactBook: mergedContactBook, contactBookHistory: mergedCbHistory,
    pointLogs: mergedLogs,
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
    trafficOverrides: isStalePush ? (base.trafficOverrides || incoming.trafficOverrides || {}) : (incoming.trafficOverrides || base.trafficOverrides || {}),
    seatingLayout: finalSeatingLayout,
    seatingChart: finalSeatingChart,
    seatingUpdatedAt: finalSeatingUpdatedAt,
    syncMeta: isStalePush ? (base.syncMeta || incoming.syncMeta || null) : (incoming.syncMeta || base.syncMeta || null),
    cloudRevision: isStalePush ? (base.cloudRevision || 1) : (incoming.cloudRevision || base.cloudRevision || 1),
    lastModified: isStalePush ? (base.lastModified || new Date().getTime()) : new Date().getTime(),
    realRosterV20261119: true
  };
}

// -------------------------------------------------------------
// 資料分塊儲存核心 (每塊 2500 字元 <= 7.5KB UTF-8，嚴防超過 Google PropertiesService 9KB 單鍵上限！)
// -------------------------------------------------------------
function saveData(prop, account, str) {
  if (!str) return;
  var CHUNK_SIZE = 2500;
  var totalChunks = Math.ceil(str.length / CHUNK_SIZE);
  var oldTotal1 = parseInt(prop.getProperty('chunk_cnt_' + account) || '0', 10);
  var oldTotal2 = parseInt(prop.getProperty('data_sync_chunk_count_' + account) || '0', 10);
  var oldTotal = Math.max(oldTotal1, oldTotal2);

  for (var i = totalChunks; i < oldTotal; i++) {
    prop.deleteProperty('data_' + account + '_' + i);
    prop.deleteProperty('data_sync_chunk_' + account + '_' + i);
  }
  for (var i = 0; i < totalChunks; i++) {
    var chunkStr = str.substr(i * CHUNK_SIZE, CHUNK_SIZE);
    prop.setProperty('data_' + account + '_' + i, chunkStr);
    // 清除舊版重複備份鍵以省下一半 500KB 總配額
    prop.deleteProperty('data_sync_chunk_' + account + '_' + i);
  }
  prop.setProperty('chunk_cnt_' + account, String(totalChunks));
  prop.setProperty('data_sync_chunk_count_' + account, String(totalChunks));
  prop.setProperty('time_' + account, String(new Date().getTime()));
}

function loadData(prop, account) {
  var count = parseInt(prop.getProperty('chunk_cnt_' + account) || prop.getProperty('data_sync_chunk_count_' + account) || '0', 10);
  if (count <= 0) {
    return prop.getProperty('data_' + account) || prop.getProperty('data_sync_' + account) || '{}';
  }
  var parts = [];
  for (var i = 0; i < count; i++) {
    parts.push(prop.getProperty('data_' + account + '_' + i) || prop.getProperty('data_sync_chunk_' + account + '_' + i) || '');
  }
  return parts.join('');
}
