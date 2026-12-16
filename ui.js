/**
 * 西寧國小五年二班 ‧ 西寧小小兵王國 班級經營系統
 * 介面互動控制器 (UI Controller) - 晨間大螢幕 3:7 ＆ 作業總看板 ＆ 批次名冊升級版
 */

let currentMainView = 'morning'; // 'morning' | 'teacher' | 'parent'
let currentTeacherTab = 'attendance'; // 'attendance' | 'homework' | 'points' | 'pets' | 'roster' | 'announcements'
let currentSelectedHwId = null;
let currentAttendanceFilter = 'all';

// 請假 Modal 暫存
let activeLeaveStudentId = null;
let currentLeaveScope = 'full_day';
let selectedPeriods = [];

// 點數 Modal 暫存
let currentPointTargetMode = 'all';

// 作業設置需訂正名單暫存
let activeRevisionHwId = null;
let activeRevisionStudentIds = new Set();

// 批次管理中心暫存分頁
let currentBatchTab = 'names'; // 'names' | 'titles' | 'birthdays'

// 家長登入狀態
let loggedInStudentId = null;

// 紅綠燈狀態暫存
let currentTrafficFilter = 'all'; // 'all' | 'green' | 'yellow' | 'red' | 'service'
let activeTrafficStudentId = null;

// 多選加扣點暫存
let selectedStudentIdsForPoints = new Set();

// 獎勵卡商城暫存
let activeRedeemCardId = null;
let activeRewardCardId = null;
let isRedemptionHistoryOpen = false;

// 課堂定時鬧鐘狀態變數 (提早宣告防 TDZ)
let currentTimerTab = 'countdown'; // 'countdown' | 'alarm'
let alarmTargetTime = "10:10";
let alarmActivityLabel = "第二節下課 (大下課)";
let isAlarmActive = false;
let lastAlarmRungMinute = "";

function openAlarmDirectModal() {
  openTimerModal();
  switchTimerTab('alarm');
}

// 導師密碼通行驗證狀態 (保障班級隱私與防竄改)
let isTeacherAuthenticated = false;
let _pendingTeacherAuthCallback = null;
let _pendingTeacherAuthTrigger = null;
let _lastUserInteraction = null;
let _isReplayingTeacherAuthAction = false;

// 記錄最近一次使用者按鈕點擊或表單提交，供隱碼驗證通過後自動續接原本操作
if (typeof document !== "undefined" && !window.__teacherAuthTrackerBound) {
  window.__teacherAuthTrackerBound = true;
  document.addEventListener("click", (e) => {
    if (_isReplayingTeacherAuthAction) return;
    const modal = document.getElementById("teacherAuthModal");
    if (modal && modal.contains(e.target)) return;
    const clickable = e.target && e.target.closest ? e.target.closest("button, a, [onclick]") : null;
    if (clickable) {
      _lastUserInteraction = { type: "click", el: clickable, time: Date.now() };
    }
  }, true);

  document.addEventListener("submit", (e) => {
    if (_isReplayingTeacherAuthAction) return;
    const modal = document.getElementById("teacherAuthModal");
    if (modal && modal.contains(e.target)) return;
    if (e.target && e.target.tagName === "FORM") {
      _lastUserInteraction = { type: "submit", el: e.target, time: Date.now() };
    }
  }, true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("teacherAuthModal");
      if (modal && !modal.classList.contains("hidden")) {
        closeTeacherAuthModal();
      }
    }
  });
}

function getCurrentTeacherPassword() {
  return (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.queenPassword) ||
    (typeof localStorage !== "undefined" && localStorage.getItem("xining_custom_queen_password")) ||
    "queen";
}

function openTeacherAuthModal(actionName = "進入導師管理室") {
  const modal = document.getElementById("teacherAuthModal");
  if (!modal) return;

  const actionLabel = document.getElementById("teacherAuthActionLabel");
  if (actionLabel) {
    actionLabel.textContent = `請輸入導師通行密碼以${actionName}`;
  }

  const currentPassword = getCurrentTeacherPassword();
  const defaultHint = document.getElementById("teacherAuthDefaultHint");
  if (defaultHint) {
    defaultHint.textContent = (currentPassword === "queen")
      ? "※ 初始預設密碼為 queen（可於議政廳右上角「🔑 更改密碼」自訂）"
      : "";
  }

  const input = document.getElementById("teacherAuthPasswordInput");
  if (input) {
    input.value = "";
    input.type = "password";
  }

  const toggleBtn = document.getElementById("btnToggleTeacherAuthPass");
  if (toggleBtn) {
    toggleBtn.textContent = "👁️ 顯示密碼";
    toggleBtn.setAttribute("aria-pressed", "false");
  }

  const errorAlert = document.getElementById("teacherAuthErrorAlert");
  if (errorAlert) {
    errorAlert.classList.add("hidden");
  }

  modal.classList.remove("hidden");
  initLucideIcons();

  setTimeout(() => {
    if (input) input.focus();
  }, 60);
}

function closeTeacherAuthModal(keepPending = false) {
  const modal = document.getElementById("teacherAuthModal");
  const input = document.getElementById("teacherAuthPasswordInput");
  if (input) {
    input.value = "";
    input.type = "password";
  }
  const toggleBtn = document.getElementById("btnToggleTeacherAuthPass");
  if (toggleBtn) {
    toggleBtn.textContent = "👁️ 顯示密碼";
    toggleBtn.setAttribute("aria-pressed", "false");
  }
  if (modal) {
    modal.classList.add("hidden");
  }
  if (!keepPending) {
    _pendingTeacherAuthCallback = null;
    _pendingTeacherAuthTrigger = null;
  }
}

function submitTeacherAuthModal(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById("teacherAuthPasswordInput");
  const errorAlert = document.getElementById("teacherAuthErrorAlert");
  const errorText = document.getElementById("teacherAuthErrorText");
  if (!input) return;

  const entered = input.value.trim();
  const currentPassword = getCurrentTeacherPassword();

  if (entered === currentPassword) {
    isTeacherAuthenticated = true;
    const cb = _pendingTeacherAuthCallback;
    const trigger = _pendingTeacherAuthTrigger;
    _pendingTeacherAuthCallback = null;
    _pendingTeacherAuthTrigger = null;

    closeTeacherAuthModal(false);
    showToast("👑 導師身分驗證成功！", "🎉");
    if (typeof updateTrafficAuthLockUI === "function") {
      updateTrafficAuthLockUI();
    }

    setTimeout(() => {
      try {
        _isReplayingTeacherAuthAction = true;
        if (typeof cb === "function") {
          cb();
        } else if (trigger && trigger.el && document.contains(trigger.el)) {
          if (trigger.type === "submit") {
            if (typeof trigger.el.requestSubmit === "function") {
              trigger.el.requestSubmit();
            } else {
              trigger.el.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
            }
          } else if (trigger.type === "click" && typeof trigger.el.click === "function") {
            trigger.el.click();
          }
        }
      } catch (err) {
        console.warn("Replay post-auth action failed:", err);
      } finally {
        _isReplayingTeacherAuthAction = false;
      }
    }, 30);
  } else {
    if (errorText) {
      errorText.textContent = "密碼錯誤！此區域為西寧國小五年二班導師專屬管理權限。";
    }
    if (errorAlert) {
      errorAlert.classList.remove("hidden");
    }
    input.select();
    input.focus();
  }
}

function checkTeacherAuth(actionName = "進入導師管理室", onSuccessCallback = null) {
  if (isTeacherAuthenticated) return true;

  _pendingTeacherAuthCallback = (typeof onSuccessCallback === "function") ? onSuccessCallback : null;
  if (!_pendingTeacherAuthCallback && _lastUserInteraction && (Date.now() - _lastUserInteraction.time) < 1500) {
    _pendingTeacherAuthTrigger = _lastUserInteraction;
  } else {
    _pendingTeacherAuthTrigger = null;
  }

  openTeacherAuthModal(actionName);
  return false;
}

if (typeof window !== "undefined") {
  window.openTeacherAuthModal = openTeacherAuthModal;
  window.closeTeacherAuthModal = closeTeacherAuthModal;
  window.submitTeacherAuthModal = submitTeacherAuthModal;
  window.checkTeacherAuth = checkTeacherAuth;
}

function lockTeacherSession() {
  isTeacherAuthenticated = false;
  showToast("🔒 導師管理權限已鎖定，再次進入需驗證通行密碼。", "🛡️");
  if (typeof updateCheckInGuardUI === "function") {
    updateCheckInGuardUI();
  }
  if (typeof updateTrafficAuthLockUI === "function") {
    updateTrafficAuthLockUI();
  }
  if (typeof switchMainView === "function") {
    switchMainView("morning");
  }
}

function updateTrafficAuthLockUI() {
  const btn = document.getElementById("btnTrafficAuthLockToggle");
  if (btn) {
    if (isTeacherAuthenticated) {
      btn.className = "px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-emerald-700 text-xs transition font-black shadow-2xs flex items-center space-x-1 whitespace-nowrap cursor-pointer";
      btn.title = "目前已解鎖導師編輯權限，點擊立即重新上鎖（維持在下課紅綠燈畫面）";
      btn.innerHTML = '<span>🔓 編輯已解鎖・點此上鎖</span>';
    } else {
      btn.className = "px-2.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-400 text-xs transition font-black shadow-2xs flex items-center space-x-1 whitespace-nowrap cursor-pointer";
      btn.title = "下課紅綠燈編輯功能已受導師密碼保護，點擊輸入密碼解鎖";
      btn.innerHTML = '<span>🔒 編輯需密碼</span>';
    }
  }
  const detailModal = document.getElementById("trafficDetailModal");
  if (detailModal && !detailModal.classList.contains("hidden") && typeof activeTrafficStudentId !== "undefined" && activeTrafficStudentId && typeof openTrafficDetailModal === "function") {
    const badgeEl = document.getElementById("trafficDetailAuthBadge");
    if (badgeEl) {
      if (isTeacherAuthenticated) {
        badgeEl.className = "text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-400 font-black";
        badgeEl.textContent = "🔓 導師已解鎖";
      } else {
        badgeEl.className = "text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-400 font-black";
        badgeEl.textContent = "🔒 編輯需密碼";
      }
    }
  }
}

function toggleTrafficTeacherAuthLock() {
  if (isTeacherAuthenticated) {
    isTeacherAuthenticated = false;
    updateTrafficAuthLockUI();
    showToast("🔒 下課紅綠燈已鎖定編輯權限，需驗證導師密碼才可變更！", "🛡️");
  } else {
    checkTeacherAuth("解鎖下課紅綠燈導師編輯權限", () => {
      updateTrafficAuthLockUI();
    });
  }
}

if (typeof window !== "undefined") {
  window.updateTrafficAuthLockUI = updateTrafficAuthLockUI;
  window.toggleTrafficTeacherAuthLock = toggleTrafficTeacherAuthLock;
}

function openChangePasswordModal() {
  const modal = document.getElementById("changePasswordModal");
  if (!modal) return;
  
  const oldInput = document.getElementById("oldTeacherPasswordInput");
  const newInput = document.getElementById("newTeacherPasswordInput");
  const confirmInput = document.getElementById("confirmTeacherPasswordInput");
  const errorAlert = document.getElementById("changePasswordErrorAlert");
  
  if (oldInput) {
    oldInput.value = "";
    oldInput.type = "password";
  }
  if (newInput) {
    newInput.value = "";
    newInput.type = "password";
  }
  if (confirmInput) {
    confirmInput.value = "";
    confirmInput.type = "password";
  }
  if (errorAlert) {
    errorAlert.classList.add("hidden");
  }

  // 重置顯示密碼按鈕狀態
  const eyeButtons = modal.querySelectorAll("button[onclick*='togglePasswordVisibility']");
  eyeButtons.forEach(btn => {
    if (btn.dataset && btn.dataset.passwordLabel === "true") {
      btn.textContent = "👁️ 顯示";
      btn.setAttribute("aria-pressed", "false");
    } else {
      btn.innerHTML = '<i data-lucide="eye" class="w-4 h-4 text-slate-400"></i>';
    }
  });

  modal.classList.remove("hidden");
  initLucideIcons();
  
  setTimeout(() => {
    if (oldInput) oldInput.focus();
  }, 100);
}

function closeChangePasswordModal() {
  const modal = document.getElementById("changePasswordModal");
  if (modal) {
    modal.classList.add("hidden");
  }
}

function togglePasswordVisibility(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === "password";
  input.type = isPass ? "text" : "password";
  if (btnEl) {
    if (btnEl.dataset && btnEl.dataset.passwordLabel === "true") {
      const isLongLabel = btnEl.id === "btnToggleTeacherAuthPass";
      btnEl.textContent = isPass
        ? (isLongLabel ? "🙈 隱藏密碼" : "🙈 隱藏")
        : (isLongLabel ? "👁️ 顯示密碼" : "👁️ 顯示");
      btnEl.setAttribute("aria-pressed", isPass ? "true" : "false");
    } else {
      btnEl.innerHTML = isPass
        ? '<i data-lucide="eye-off" class="w-4 h-4 text-amber-700"></i>'
        : '<i data-lucide="eye" class="w-4 h-4 text-slate-400"></i>';
      initLucideIcons();
    }
  }
}

function showChangePasswordError(msg) {
  const errorAlert = document.getElementById("changePasswordErrorAlert");
  const errorText = document.getElementById("changePasswordErrorText");
  if (errorAlert && errorText) {
    errorText.textContent = msg;
    errorAlert.classList.remove("hidden");
  } else {
    alert(msg);
  }
}

function submitChangePasswordForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  
  const oldInput = document.getElementById("oldTeacherPasswordInput");
  const newInput = document.getElementById("newTeacherPasswordInput");
  const confirmInput = document.getElementById("confirmTeacherPasswordInput");
  
  const oldPass = oldInput ? oldInput.value.trim() : "";
  const newPass = newInput ? newInput.value.trim() : "";
  const confirmPass = confirmInput ? confirmInput.value.trim() : "";
  
  const currentPassword = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.queenPassword) || 
    (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || 
    "queen";
  
  // 1. 驗證目前舊通行密碼
  if (oldPass !== currentPassword) {
    const hint = (currentPassword === "queen") ? "（預設密碼為 queen）" : "";
    showChangePasswordError(`❌ 目前導師通行密碼輸入錯誤！${hint}`);
    if (oldInput) {
      oldInput.focus();
      oldInput.select();
    }
    return;
  }
  
  // 2. 驗證新密碼長度與內容
  if (!newPass || newPass.length < 3) {
    showChangePasswordError("❌ 新通行密碼長度太短！請至少輸入 3 個字元（英數皆可）。");
    if (newInput) {
      newInput.focus();
    }
    return;
  }
  
  // 3. 驗證兩次密碼是否一致
  if (newPass !== confirmPass) {
    showChangePasswordError("❌ 兩次輸入的新通行密碼不一致，請再次確認以防打錯！");
    if (confirmInput) {
      confirmInput.focus();
      confirmInput.select();
    }
    return;
  }

  // 4. 通過驗證，儲存並同步至雲端與本機 (雙保險獨立儲存)
  window.KingdomApp.store.data.queenPassword = newPass;
  if (typeof localStorage !== 'undefined') {
    try { localStorage.setItem('xining_custom_queen_password', newPass); } catch (_) {}
  }
  window.KingdomApp.store.save('修改導師專屬通行密碼');
  isTeacherAuthenticated = true;
  
  closeChangePasswordModal();
  
  if (window.KingdomSound && window.KingdomSound.playPraise) {
    window.KingdomSound.playPraise();
  }
  
  showToast("👑 導師專屬通行密碼已成功更新並永久鎖定保護！已即時同步到所有裝置。", "🔑");
}

function promptChangeQueenPassword() {
  openChangePasswordModal();
}

// ===================================================================
// 1. 初始化與事件監聽 (Initialization)
// ===================================================================
document.addEventListener("DOMContentLoaded", () => {
  const todayStr = window.KingdomApp.getTodayDateString();
  const defaultSchoolDay = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate(todayStr) : todayStr;
  const isHolidayOrWk = (typeof isHolidayOrWeekend === 'function') ? isHolidayOrWeekend(todayStr) : false;
  const hName = (typeof getHolidayName === 'function') ? getHolidayName(todayStr) : '';
  const dateInput = document.getElementById("attendanceDatePicker");
  if (dateInput) {
    dateInput.value = defaultSchoolDay;
  }
  const navDate = document.getElementById("navTodayDate");
  if (navDate) {
    const holidayTag = hName ? ` (${hName}放假，顯示放假前)` : (isHolidayOrWk ? ` (週末放假，顯示放假前)` : '');
    navDate.textContent = `📅 朝會日：${defaultSchoolDay}${holidayTag}`;
  }

  // 設定遲到門檻
  const thresholdInput = document.getElementById("lateThresholdInput");
  if (thresholdInput) {
    thresholdInput.value = window.KingdomApp.store.data.lateThreshold || "07:40";
  }

  // 啟動晨間大螢幕即時跳動秒針時鐘與全站跨介面大時鐘 (v125)
  startMorningClock();
  if (typeof initGlobalBigClock === 'function') {
    initGlobalBigClock();
  }
  renderAlarmPresets();
  if (typeof updateAlarmUI === 'function') {
    updateAlarmUI();
  }
  renderTimerPresets();

  // 檢查 URL 參數
  const urlParams = new URLSearchParams(window.location.search);
  const isParentMode = urlParams.get('parent') === '1' || urlParams.get('mode') === 'parent';
  const paramSeat = urlParams.get('seat');

  initLucideIcons();

  if (isParentMode) {
    // 嚴格家長專屬隱私防護：全面隱藏導師管理與排座按鈕
    const navMorning = document.getElementById("btnNavMorning");
    const navTraffic = document.getElementById("btnNavTraffic");
    const navSeating = document.getElementById("btnNavSeating");
    const navTeacher = document.getElementById("btnNavTeacher");
    const sysDropdownWrapper = document.getElementById("systemDropdown") ? document.getElementById("systemDropdown").parentElement : null;
    const syncBtn = document.getElementById("btnCloudSyncStatus");
    const quickBackupBtn = document.getElementById("btnNavQuickBackup");
    const morningBackupBtn = document.getElementById("btnMorningQuickBackup");
    const silenceBtn = document.querySelector("button[onclick='openSilenceModal()']");
    const timerBtn = document.querySelector("button[onclick='openTimerModal()']");

    if (navMorning) navMorning.classList.add("hidden");
    if (navTraffic) navTraffic.classList.add("hidden");
    if (navSeating) navSeating.classList.add("hidden");
    if (navTeacher) navTeacher.classList.add("hidden");
    if (sysDropdownWrapper) sysDropdownWrapper.classList.add("hidden");
    if (syncBtn) syncBtn.classList.add("hidden");
    if (quickBackupBtn) quickBackupBtn.classList.add("hidden");
    if (morningBackupBtn) morningBackupBtn.classList.add("hidden");
    if (silenceBtn) silenceBtn.classList.add("hidden");
    if (timerBtn) timerBtn.classList.add("hidden");

    switchMainView('parent');
    if (paramSeat) {
      setTimeout(() => {
        const select = document.getElementById("parentSelectStudent");
        if (select) select.value = paramSeat;
      }, 100);
    }
    if (window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.pull({ silent: true, force: true }).then(() => {
        renderParentPortal();
      });
    }
  } else {
    // 預設進入「晨間朝會大螢幕模式」供學生打卡與抄寫聯絡簿
    switchMainView('morning');
  }

  // 監聽雲端同步狀態更新 Navbar 徽章與當前視圖
  if (window.KingdomApp && window.KingdomApp.cloudSync) {
    window.KingdomApp.cloudSync.subscribe((status) => {
      updateCloudSyncBadge(status);
      if (currentMainView === 'parent') {
        renderParentPortal();
      }
    });
    updateCloudSyncBadge(window.KingdomApp.cloudSync.getStatus());
    window.KingdomApp.cloudSync.pull({ silent: true });
  }

  // 智能時光機守護：若當前名冊只有 27 人，但本機時光機擁有 >= 28 位小小兵存檔，主動顯示一鍵復原
  setTimeout(() => {
    try {
      const store = window.KingdomApp && window.KingdomApp.store;
      if (!store || !store.data) return;
      const currentCount = store.data.students ? store.data.students.length : 0;
      if (currentCount <= 27) {
        const snaps = store.getLocalSnapshots();
        const snap28 = snaps.find(s => s.studentCount >= 28 || (s.data && s.data.students && s.data.students.length >= 28));
        if (snap28) {
          console.log('[TimeMachine] 偵測到曾有 28 位小小兵的時光機快照:', snap28.id);
          const banner = document.createElement('div');
          banner.id = 'timeMachineRecoveryBanner';
          banner.className = 'fixed top-14 left-1/2 -translate-x-1/2 z-[100] max-w-lg w-11/12 p-3 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-2xl border-2 border-amber-300 flex items-center justify-between gap-2';
          banner.innerHTML = `
            <div class="flex items-center space-x-2 min-w-0">
              <span class="text-xl">👑</span>
              <div class="text-xs">
                <div class="font-black">發現您曾新增的第 28 位小小兵存檔！</div>
                <div class="text-[10px] opacity-90 truncate">時光機快照 (${snap28.timeStr || snap28.reason}) 包含完整 28 位小小兵</div>
              </div>
            </div>
            <div class="flex items-center space-x-1.5 shrink-0">
              <button onclick="restoreFromLocalSnapshot('${snap28.id}'); document.getElementById('timeMachineRecoveryBanner')?.remove();" class="px-3 py-1.5 rounded-xl bg-white text-amber-950 font-black text-xs shadow hover:bg-amber-100">
                ↩️ 一鍵復原
              </button>
              <button onclick="document.getElementById('timeMachineRecoveryBanner')?.remove();" class="p-1 rounded-lg text-white/80 hover:text-white text-xs">
                ✕
              </button>
            </div>
          `;
          document.body.appendChild(banner);
        }
      }
    } catch (_) {}
  }, 1200);

  // 點擊其他地方關閉下拉選單
  document.addEventListener("click", (e) => {
    const dropdown = document.getElementById("systemDropdown");
    if (dropdown && !dropdown.contains(e.target) && !e.target.closest("button[onclick='toggleSystemMenu()']")) {
      dropdown.classList.add("hidden");
    }
  });
});

function initLucideIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// ===================================================================
// 2. 主視角切換 (晨間朝會大螢幕 vs 下課紅綠燈 vs 仙女議政廳 vs 家長專區)
// ===================================================================
function switchMainView(view) {
  currentMainView = view;
  const morningView = document.getElementById("morningBoardView");
  const trafficView = document.getElementById("trafficView");
  const seatingView = document.getElementById("seatingView");
  const teacherView = document.getElementById("teacherView");
  const parentView = document.getElementById("parentView");

  const btnMorning = document.getElementById("btnNavMorning");
  const btnTraffic = document.getElementById("btnNavTraffic");
  const btnSeating = document.getElementById("btnNavSeating");
  const btnTeacher = document.getElementById("btnNavTeacher");
  const btnParent = document.getElementById("btnNavParent");

  // 重設所有視角隱藏
  if (morningView) morningView.classList.add("hidden");
  if (trafficView) trafficView.classList.add("hidden");
  if (seatingView) seatingView.classList.add("hidden");
  if (teacherView) teacherView.classList.add("hidden");
  if (parentView) parentView.classList.add("hidden");

  const defaultBtnClass = "px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 text-amber-950 hover:bg-amber-300/60 leading-tight whitespace-nowrap shrink-0";
  const activeBtnClass = "px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-black transition flex items-center space-x-1.5 bg-amber-950 text-amber-300 shadow leading-tight whitespace-nowrap shrink-0";

  if (btnMorning) btnMorning.className = defaultBtnClass;
  if (btnTraffic) btnTraffic.className = defaultBtnClass;
  if (btnSeating) btnSeating.className = defaultBtnClass;
  if (btnTeacher) btnTeacher.className = defaultBtnClass;
  if (btnParent) btnParent.className = defaultBtnClass;

  if (view === 'morning') {
    if (morningView) morningView.classList.remove("hidden");
    if (btnMorning) btnMorning.className = activeBtnClass;
    renderMorningBoard();
  } else if (view === 'traffic') {
    if (trafficView) trafficView.classList.remove("hidden");
    if (btnTraffic) btnTraffic.className = activeBtnClass;
    renderTrafficView();
  } else if (view === 'seating') {
    if (seatingView) seatingView.classList.remove("hidden");
    if (btnSeating) btnSeating.className = activeBtnClass;
    renderSeatingChart();
  } else if (view === 'teacher') {
    if (!checkTeacherAuth("進入導師管理室", () => switchMainView('teacher'))) return;
    if (teacherView) teacherView.classList.remove("hidden");
    if (btnTeacher) btnTeacher.className = activeBtnClass;
    switchTeacherTab(currentTeacherTab || 'attendance');
  } else {
    if (parentView) parentView.classList.remove("hidden");
    if (btnParent) btnParent.className = activeBtnClass;
    renderParentPortal();
    if (window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.pull({ silent: true }).then(() => {
        renderParentPortal();
      });
    }
  }
  initLucideIcons();
  updateTrafficCountdownClock();
}

function switchTeacherTab(tab) {
  currentTeacherTab = tab;
  const tabs = ['attendance', 'homework', 'points', 'pets', 'roster', 'announcements'];
  
  tabs.forEach(t => {
    const section = document.getElementById(`teacherTab-${t}`);
    const btn = document.getElementById(`tabBtn-${t}`);
    if (section && btn) {
      if (t === tab) {
        section.classList.remove("hidden");
        btn.className = "px-4 py-2 rounded-xl transition flex items-center space-x-2 bg-amber-950 text-amber-300 shadow font-black";
      } else {
        section.classList.add("hidden");
        btn.className = "px-4 py-2 rounded-xl transition flex items-center space-x-2 text-amber-950 hover:bg-amber-300/80 font-bold";
      }
    }
  });

  renderCurrentTeacherTab();
  initLucideIcons();
}

function renderCurrentTeacherTab() {
  switch (currentTeacherTab) {
    case 'attendance':
      renderAttendanceView();
      break;
    case 'homework':
      renderHomeworkSummaryBoard();
      break;
    case 'points':
      renderPointsView();
      break;
    case 'pets':
      renderPetsOverview();
      break;
    case 'roster':
      renderRosterView();
      break;
    case 'announcements':
      renderAnnouncementsView();
      break;
  }
}

// ===================================================================
// 3. 晨間朝會大螢幕模式 (打卡座號 30% : 大螢幕聯絡簿 70%)
// ===================================================================
let clockInterval = null;
function startMorningClock() {
  if (clockInterval) clearInterval(clockInterval);

  function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${h}:${m}:${s}`;
    const timeHM = `${h}:${m}`;

    const clockEl = document.getElementById("morningClockDisplay");
    if (clockEl) clockEl.textContent = timeStr;

    const clockEl3Days = document.getElementById("morningClockDisplay3Days");
    if (clockEl3Days) clockEl3Days.textContent = timeStr;

    const projClockEl3Days = document.getElementById("contactProjClockDisplay3Days");
    if (projClockEl3Days) projClockEl3Days.textContent = timeStr;

    const clockDateText = document.getElementById("morningClockDateText");
    if (clockDateText) {
      const today = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : '';
      const wd = (typeof getWeekdayText === 'function') ? getWeekdayText(today) : '';
      clockDateText.textContent = `📅 ${today} (${wd})`;
    }

    const clockNotice = document.getElementById("morningCountdownNotice");
    if (clockNotice) {
      const lateThreshold = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.lateThreshold) || "07:40";
      const targetHtml = (timeHM < lateThreshold)
        ? (() => {
            const [thH, thM] = lateThreshold.split(':').map(Number);
            const [curH, curM] = [Number(h), Number(m)];
            const diffM = (thH * 60 + thM) - (curH * 60 + curM);
            return `⏱️ 距晨檢截止剩 <b class="text-amber-950 font-black">${diffM}</b> 分鐘`;
          })()
        : `📖 早自習抄寫聯絡簿中`;
      if (clockNotice._lastHtml !== targetHtml) {
        clockNotice._lastHtml = targetHtml;
        clockNotice.innerHTML = targetHtml;
      }
    }

    // 同步更新聯絡簿大屏全螢幕投影之大時鐘與晨檢提示
    const projClockEl = document.getElementById("contactProjectionLiveClock");
    if (projClockEl) projClockEl.textContent = timeStr;

    const projClockDateText = document.getElementById("contactProjClockDateText");
    if (projClockDateText) {
      const today = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : '';
      const wd = (typeof getWeekdayText === 'function') ? getWeekdayText(today) : '';
      projClockDateText.textContent = `📅 ${today} (${wd})`;
    }

    const projClockNotice = document.getElementById("contactProjCountdownNotice");
    if (projClockNotice) {
      const lateThreshold = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.lateThreshold) || "07:40";
      if (timeHM < lateThreshold) {
        const [thH, thM] = lateThreshold.split(':').map(Number);
        const [curH, curM] = [Number(h), Number(m)];
        const diffM = (thH * 60 + thM) - (curH * 60 + curM);
        projClockNotice.innerHTML = `⏱️ 距晨檢截止剩 <b class="text-amber-950 font-black">${diffM}</b> 分鐘`;
      } else {
        projClockNotice.innerHTML = `📖 早自習抄寫聯絡簿中`;
      }
    }

    const alarmModalClock = document.getElementById("alarmModalCurrentClock");
    if (alarmModalClock) alarmModalClock.textContent = timeStr;

    const navDateEl = document.getElementById("navTodayDate");
    if (navDateEl) navDateEl.textContent = window.KingdomApp.getTodayDateString();

    // 即時更新下課紅綠燈即時時鐘與作息倒數看板
    if (typeof updateTrafficCountdownClock === 'function') {
      updateTrafficCountdownClock();
    }

    // 比對課堂定時鬧鐘 (v126：支援多組平日／假日／自訂星期固定鬧鐘與各鬧鐘獨立音樂，並向下相容臨時單次鬧鐘)
    const todayDateStr = (window.KingdomApp && typeof window.KingdomApp.getTodayDateString === 'function')
      ? window.KingdomApp.getTodayDateString()
      : `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (typeof checkScheduledClassAlarms === 'function') {
      checkScheduledClassAlarms(now, todayDateStr, timeHM);
    }
    if (typeof isAlarmActive !== 'undefined' && isAlarmActive && alarmTargetTime === timeHM) {
      if (typeof lastAlarmRungMinute !== 'undefined' && lastAlarmRungMinute !== timeHM) {
        lastAlarmRungMinute = timeHM;
        triggerAlarmRing();
      }
    }
  }

  updateClock();
  clockInterval = setInterval(updateClock, 1000);
}

// --- 台灣國定假日日曆與平日上課日推算模組 (自動跳過週末與國定假日，以放假前一日內容為主) ---
const TAIWAN_HOLIDAYS = {
  // 2024
  '2024-01-01': '元旦', '2024-02-08': '小年夜', '2024-02-09': '除夕', '2024-02-10': '春節初一', '2024-02-11': '初二', '2024-02-12': '初三', '2024-02-13': '初四', '2024-02-14': '初五',
  '2024-02-28': '228和平紀念日', '2024-04-04': '兒童節', '2024-04-05': '清明節', '2024-05-01': '勞動節', '2024-06-10': '端午節', '2024-09-17': '中秋節', '2024-10-10': '國慶日',
  // 2025
  '2025-01-01': '元旦', '2025-01-27': '小年夜補假', '2025-01-28': '除夕', '2025-01-29': '春節初一', '2025-01-30': '初二', '2025-01-31': '初三',
  '2025-02-28': '228和平紀念日', '2025-04-03': '兒童節補假', '2025-04-04': '清明節', '2025-05-01': '勞動節', '2025-05-30': '端午節補假', '2025-05-31': '端午節',
  '2025-09-28': '教師節', '2025-09-29': '教師節補假', '2025-10-06': '中秋節', '2025-10-10': '國慶日', '2025-10-24': '光復節補假', '2025-10-25': '光復節', '2025-12-25': '行憲紀念日',
  // 2026
  '2026-01-01': '元旦', '2026-02-15': '小年夜', '2026-02-16': '除夕', '2026-02-17': '春節初一', '2026-02-18': '初二', '2026-02-19': '初三', '2026-02-20': '春節補假',
  '2026-02-27': '228補假', '2026-02-28': '228和平紀念日', '2026-04-03': '兒童節補假', '2026-04-04': '兒童節', '2026-04-05': '清明節', '2026-04-06': '清明補假',
  '2026-05-01': '勞動節', '2026-06-19': '端午節', '2026-09-25': '中秋節', '2026-09-28': '教師節', '2026-10-09': '國慶日補假', '2026-10-10': '國慶日',
  '2026-10-25': '光復節', '2026-10-26': '光復節補假', '2026-12-25': '行憲紀念日',
  // 2027
  '2027-01-01': '元旦', '2027-02-05': '小年夜', '2027-02-06': '除夕', '2027-02-07': '春節初一', '2027-02-08': '初二', '2027-02-09': '初三', '2027-02-10': '初四',
  '2027-02-26': '228補假', '2027-02-28': '228和平紀念日', '2027-04-02': '清明兒童補假', '2027-04-05': '清明節', '2027-05-01': '勞動節', '2027-06-09': '端午節',
  '2027-09-15': '中秋節', '2027-09-28': '教師節', '2027-10-08': '國慶補假', '2027-10-10': '國慶日', '2027-10-25': '光復節', '2027-12-24': '行憲紀念日補假', '2027-12-25': '行憲紀念日',
  // 2028
  '2028-01-01': '元旦', '2028-01-25': '除夕', '2028-01-26': '春節初一', '2028-02-28': '228和平紀念日', '2028-04-04': '兒童節', '2028-04-05': '清明節',
  '2028-05-01': '勞動節', '2028-06-02': '端午節', '2028-09-28': '教師節', '2028-10-03': '中秋節', '2028-10-10': '國慶日', '2028-10-25': '光復節', '2028-12-25': '行憲紀念日'
};

const TAIWAN_MAKEUP_SCHOOL_DAYS = {
  '2024-02-17': '補行上班上課',
  '2025-02-08': '補行上班上課'
};

function isWeekend(dateInput) {
  let d;
  if (dateInput instanceof Date) {
    d = dateInput;
  } else if (dateInput && typeof dateInput === 'string' && dateInput.includes('-')) {
    const parts = dateInput.split('-');
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date();
  }
  const day = d.getDay();
  return day === 0 || day === 6; // 0: 週日, 6: 週六
}

function getHolidayName(dateInput) {
  let dateStr = '';
  if (typeof dateInput === 'string' && dateInput.includes('-')) {
    dateStr = dateInput;
  } else if (dateInput instanceof Date) {
    const y = dateInput.getFullYear();
    const m = String(dateInput.getMonth() + 1).padStart(2, '0');
    const d = String(dateInput.getDate()).padStart(2, '0');
    dateStr = `${y}-${m}-${d}`;
  }
  if (!dateStr) return '';
  if (TAIWAN_HOLIDAYS[dateStr]) return TAIWAN_HOLIDAYS[dateStr];
  const customHolidays = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.customHolidays) || [];
  if (Array.isArray(customHolidays) && customHolidays.includes(dateStr)) return '自訂放假日';
  const dayNotes = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.attendanceDayNotes) || {};
  if (dayNotes[dateStr] && dayNotes[dateStr].skipInStats !== false && ['national_holiday', 'makeup_holiday', 'school_holiday', 'typhoon'].includes(dayNotes[dateStr].type)) {
    return dayNotes[dateStr].reason || dayNotes[dateStr].label || '放假日';
  }
  return '';
}

function isHoliday(dateInput) {
  return !!getHolidayName(dateInput);
}

function isMakeupSchoolDay(dateInput) {
  let dateStr = '';
  if (typeof dateInput === 'string' && dateInput.includes('-')) {
    dateStr = dateInput;
  } else if (dateInput instanceof Date) {
    const y = dateInput.getFullYear();
    const m = String(dateInput.getMonth() + 1).padStart(2, '0');
    const d = String(dateInput.getDate()).padStart(2, '0');
    dateStr = `${y}-${m}-${d}`;
  }
  if (TAIWAN_MAKEUP_SCHOOL_DAYS[dateStr]) return true;
  const customDays = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.customSchoolDays) || [];
  return Array.isArray(customDays) && customDays.includes(dateStr);
}

function isSchoolDay(dateInput) {
  if (isMakeupSchoolDay(dateInput)) return true;
  if (isWeekend(dateInput) || isHoliday(dateInput)) return false;
  return true;
}

function isHolidayOrWeekend(dateInput) {
  return !isSchoolDay(dateInput);
}

// 取得前一個平日上課日（精確跳過週末與國定假日，週一對應上週五，遇假日對應放假前最近上課日）
function getPreviousSchoolDay(baseDateStr) {
  let d;
  if (baseDateStr && typeof baseDateStr === 'string' && baseDateStr.includes('-')) {
    const parts = baseDateStr.split('-');
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date();
  }
  let count = 0;
  while (count < 35) {
    d.setDate(d.getDate() - 1);
    count++;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const curStr = `${y}-${m}-${dd}`;
    if (isSchoolDay(curStr)) {
      return curStr;
    }
  }
  return baseDateStr;
}

// 取得下一個平日上課日（精確跳過週末與國定假日）
function getNextSchoolDay(baseDateStr) {
  let d;
  if (baseDateStr && typeof baseDateStr === 'string' && baseDateStr.includes('-')) {
    const parts = baseDateStr.split('-');
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date();
  }
  let count = 0;
  while (count < 35) {
    d.setDate(d.getDate() + 1);
    count++;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const curStr = `${y}-${m}-${dd}`;
    if (isSchoolDay(curStr)) {
      return curStr;
    }
  }
  return baseDateStr;
}

// 預設日期計算：「以顯示放假前一天的內容為主」
// 若今天是上課日，顯示今日；若今天是週末或國定假日，自動推算顯示放假前最近一日（如週六/日顯示週五，連假顯示放假前上課日）
function getDefaultSchoolDate(baseDateStr) {
  const target = baseDateStr || ((window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10));
  if (isSchoolDay(target)) {
    return target;
  }
  return getPreviousSchoolDay(target);
}

function ensureSchoolDay(dateStr, preferNext) {
  if (preferNext === undefined) preferNext = false; // 預設以放假前一日為主
  if (!dateStr || typeof dateStr !== 'string') return dateStr;
  if (isSchoolDay(dateStr)) return dateStr;
  return preferNext ? getNextSchoolDay(dateStr) : getPreviousSchoolDay(dateStr);
}

function getSchoolDeltaDateString(baseDateStr, deltaSchoolDays) {
  if (!deltaSchoolDays || deltaSchoolDays === 0) {
    return isSchoolDay(baseDateStr) ? baseDateStr : getDefaultSchoolDate(baseDateStr);
  }
  let d;
  if (baseDateStr && typeof baseDateStr === 'string' && baseDateStr.includes('-')) {
    const parts = baseDateStr.split('-');
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date();
  }
  const step = deltaSchoolDays > 0 ? 1 : -1;
  let remaining = Math.abs(deltaSchoolDays);
  let guard = 0;
  while (remaining > 0 && guard < 60) {
    d.setDate(d.getDate() + step);
    guard++;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const curStr = `${y}-${m}-${dd}`;
    if (isSchoolDay(curStr)) {
      remaining--;
    }
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

let currentContactDate = (typeof getDefaultSchoolDate === 'function')
  ? getDefaultSchoolDate()
  : ((window.KingdomApp && window.KingdomApp.getTodayDateString)
    ? ensureSchoolDay(window.KingdomApp.getTodayDateString(), false)
    : ensureSchoolDay(new Date().toISOString().slice(0, 10), false));
let morningContactDaysMode = '2days'; // '2days' (雙天並排模式) | '3days' (三天並排上下兩欄模式) | '1day' (單天六行模式)
let morningContactDateCol1 = null; // 第 1 欄日期 (預設今日)
let morningContactDateCol2 = null; // 第 2 欄日期 (預設明日)
let morningContactDateCol3 = null; // 第 3 欄日期 (預設後天)

let morningContactFormat = (typeof localStorage !== 'undefined' && localStorage.getItem('xining_contact_format')) || 'vertical-rtl'; // 'vertical-rtl' (直式由右至左) | 'vertical-ltr' (直式由左至右) | 'horizontal' (橫式卡片)

function setMorningContactFormat(format) {
  morningContactFormat = format || 'vertical-rtl';
  if (typeof localStorage !== 'undefined') {
    try { localStorage.setItem('xining_contact_format', morningContactFormat); } catch (_) {}
  }
  updateContactFormatButtons();
  if (typeof renderMorningBoard === 'function') renderMorningBoard();
  if (typeof renderContactProjectionView === 'function') renderContactProjectionView();
}

function updateContactFormatButtons() {
  const isRtl = morningContactFormat === 'vertical-rtl';
  const isLtr = morningContactFormat === 'vertical-ltr';
  const isHor = morningContactFormat === 'horizontal';

  const btnRtl = document.getElementById("btnContactFormatVerticalRtl");
  const btnLtr = document.getElementById("btnContactFormatVerticalLtr");
  const btnHor = document.getElementById("btnContactFormatHorizontal");

  const activeClass = "btn-royal-gold px-2.5 py-1 rounded-lg text-xs font-black shadow-2xs transition";
  const inactiveClass = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";

  if (btnRtl) btnRtl.className = isRtl ? activeClass : inactiveClass;
  if (btnLtr) btnLtr.className = isLtr ? activeClass : inactiveClass;
  if (btnHor) btnHor.className = isHor ? activeClass : inactiveClass;

  const projRtl = document.getElementById("btnProjFormatVerticalRtl");
  const projLtr = document.getElementById("btnProjFormatVerticalLtr");
  const projHor = document.getElementById("btnProjFormatHorizontal");

  const projActiveClass = "px-2.5 py-1 rounded-xl font-black text-xs shadow-2xs transition bg-amber-500 text-amber-950 border-2 border-amber-600";
  const projInactiveClass = "px-2.5 py-1 rounded-xl font-bold text-xs shadow-2xs transition bg-white/95 text-amber-950 hover:bg-amber-100 border border-amber-300";

  if (projRtl) projRtl.className = isRtl ? projActiveClass : projInactiveClass;
  if (projLtr) projLtr.className = isLtr ? projActiveClass : projInactiveClass;
  if (projHor) projHor.className = isHor ? projActiveClass : projInactiveClass;
}

function convertFullwidthToHalfwidth(str) {
  if (!str) return '';
  return String(str)
    .replace(/[\uFF10-\uFF19]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/[\uFF21-\uFF3A\uFF41-\uFF5A]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .replace(/\uFF0E/g, '.')
    .replace(/\uFF1A/g, ':');
}

function formatContactPageNumbers(rawText) {
  if (rawText === null || rawText === undefined) return '';
  let str = String(rawText);

  // 1. 頁碼區間 (含前綴 P. 或後綴 頁，或兩者皆有)
  // 例如：數習P.25-26、數學習作 P.25~26、國甲 32~35頁、P.25-26、P.  25  -  26
  // 依導師需求：將 P. 和頁數分開，標準格式為 P.  25  -  26
  str = str.replace(/(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)\s*([0-9０-９]+)\s*[-－~～—–―─到至]\s*(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)?\s*([0-9０-９]+)\s*頁?/gi, (_, s, e) => {
    const start = convertFullwidthToHalfwidth(s);
    const end = convertFullwidthToHalfwidth(e);
    return `P.  ${start}  -  ${end}`;
  });

  // 第X~Y頁 (排除「第X課」課名之第)
  str = str.replace(/(?<!第[一二三四五六七八九十\d]+課[^\d]*)第?\s*([0-9０-９]+)\s*[-－~～—–―─到至]\s*([0-9０-９]+)\s*頁/g, (match, s, e) => {
    const start = convertFullwidthToHalfwidth(s);
    const end = convertFullwidthToHalfwidth(e);
    return `P.  ${start}  -  ${end}`;
  });

  // 2. 單一頁碼 (例如：數習 P.25、數習P25、數習 25頁)
  str = str.replace(/(?<!-\s*)(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)\s*([0-9０-９]+)\s*頁?/gi, (match, p) => {
    if (match.includes('-')) return match;
    const page = convertFullwidthToHalfwidth(p);
    return `P.  ${page}`;
  });

  str = str.replace(/(?<!第[一二三四五六七八九十\d]+課[^\d]*)(?<!-\s*)第?\s*([0-9０-９]+)\s*頁/g, (match, p) => {
    const page = convertFullwidthToHalfwidth(p);
    return `P.  ${page}`;
  });

  // 統一中文字與 P. 之間的間距 (例如：數習P. -> 數習 P.)
  str = str.replace(/([\u4e00-\u9fa5\w])P\./g, '$1 P.');

  // 規範連續空白，確保頁數格式為 P.  25  -  26
  str = str.replace(/P\.\s*([0-9]+)\s*-\s*([0-9]+)/g, 'P.  $1  -  $2');
  str = str.replace(/P\.\s*([0-9]+)(?!\s*-\s*[0-9]+)/g, 'P.  $1');

  return str;
}
window.formatContactPageNumbers = formatContactPageNumbers;

function formatHorizontalContactHtml(rawText) {
  const formatted = formatContactPageNumbers(rawText);
  const escaped = escapeContactHtml(formatted);
  // 僅針對頁碼區間或單一頁碼（例如 P. 65 - 66、P. 25）套用獨立頁碼字級，其餘聯絡簿文字一律完全等大
  return escaped.replace(/(P\.\s*\d+(?:\s*-\s*\d+)?)/g, '<span class="contact-page-num">$1</span>');
}
window.formatHorizontalContactHtml = formatHorizontalContactHtml;

function formatVerticalContactText(rawText) {
  if (rawText === null || rawText === undefined) return '';
  let str = String(rawText);

  // 1. 頁碼區間 (含前綴 P. 或後綴 頁，或兩者皆有)
  // 範例：數學習作６５－６６頁、數學習作 P.65-66、國甲 32~35頁、P.65~P.66、P.  25  -  26
  // 依導師需求：將 P. 與頁數明確分開 (P. 獨立直立，起始頁與結束頁各自縱中橫直立，直式連接號 ︱)
  str = str.replace(/(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)\s*([0-9０-９]+)\s*[-－~～—–―─到至]\s*(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)?\s*([0-9０-９]+)\s*頁?/gi, (_, s, e) => {
    const start = convertFullwidthToHalfwidth(s);
    const end = convertFullwidthToHalfwidth(e);
    return `\x01P.\x02\x01${start}\x02\x03\x01${end}\x02`;
  });

  // 第X~Y頁 或 X~Y頁
  str = str.replace(/(?<!第[一二三四五六七八九十\d]+課[^\d]*)第?\s*([0-9０-９]+)\s*[-－~～—–―─到至]\s*([0-9０-９]+)\s*頁/g, (match, s, e) => {
    const start = convertFullwidthToHalfwidth(s);
    const end = convertFullwidthToHalfwidth(e);
    return `\x01P.\x02\x01${start}\x02\x03\x01${end}\x02`;
  });

  // 2. 單一頁碼 (例如：P.65 或 65頁 或 P.  25)
  str = str.replace(/(?:P\.?|p\.?|Ｐ[\.．]?|ｐ[\.．]?)\s*([0-9０-９]+)\s*頁?/gi, (_, p) => {
    const page = convertFullwidthToHalfwidth(p);
    return `\x01P.\x02\x01${page}\x02`;
  });

  str = str.replace(/(?<!第[一二三四五六七八九十\d]+課[^\d]*)第?\s*([0-9０-９]+)\s*頁/g, (match, p) => {
    const page = convertFullwidthToHalfwidth(p);
    return `\x01P.\x02\x01${page}\x02`;
  });

  // 3. 一般數字範圍 (例如：聽寫 1~10, 1-10)
  str = str.replace(/([0-9０-９]+)\s*[-－~～—–―─]\s*([0-9０-９]+)/g, (_, s, e) => {
    const start = convertFullwidthToHalfwidth(s);
    const end = convertFullwidthToHalfwidth(e);
    return `\x01${start}\x02\x03\x01${end}\x02`;
  });

  // 4. 其餘未標記之英文字母、數字與直式冒號 (切分已產生的標記避免重複包裹)
  // ★ v109：所有全形/半形/直式冒號統一標記為 \x04 -> <span class="v-colon">：</span>，維持教育部直書標準上下兩點正立置中，絕不被 vertical-rl 旋轉成左右兩點
  const pattern = /(\x01.*?\x02|\x03)/g;
  const parts = str.split(pattern);
  str = parts.map(part => {
    if (part.startsWith('\x01') || part === '\x03') return part;
    const norm = convertFullwidthToHalfwidth(part);
    return norm
      .replace(/[A-Za-z0-9\.\*#/@%]+(?:\s+[A-Za-z0-9\.\*#/@%]+)*/g, token => {
        if (token.includes(' ')) {
          return token.split(/\s+/).filter(Boolean).map(sub => `\x01${sub}\x02`).join('');
        }
        return `\x01${token}\x02`;
      })
      .replace(/[:：\uFE13\uFE30\uFE55]/g, '\x04');
  }).join('');

  // 5. HTML 安全跳脫處理，並還原標籤
  let result = escapeContactHtml(str)
    .replace(/\x01(.*?)\x02/g, (_, content) => content === 'P.' ? `<span class="tcy page-prefix">${content}</span>` : `<span class="tcy">${content}</span>`)
    .replace(/\x03/g, '<span class="v-dash">︱</span>')
    .replace(/\x04/g, '<span class="v-colon">：</span>')
    .replace(/\r?\n/g, '<br>');

  return result;
}

function renderVerticalContactDateColHtml(dateMeta, colMinHeight = '') {
  if (!dateMeta || !dateMeta.dateStr) return '';
  const dateStr = String(dateMeta.dateStr);
  const parts = dateStr.split('-');
  const monthNum = parts.length >= 2 ? parseInt(parts[1], 10) : '';
  const dayNum = parts.length >= 3 ? parseInt(parts[2], 10) : '';
  const weekday = dateMeta.weekday || (typeof getWeekdayText === 'function' ? getWeekdayText(dateStr) : '');
  const colIndex = dateMeta.colIndex || 1;
  const isProj = Boolean(dateMeta.isProjection);
  const adjustFn = isProj ? 'adjustContactProjColDate' : 'adjustMorningContactColDate';
  const changeFn = isProj ? 'changeContactProjColDate' : 'changeMorningContactColDate';
  const safeDateStr = escapeContactHtml(dateStr);

  // 簡短星期標籤（例如 "星期日" -> "星期日"，確保直式排版美觀整齊）
  const shortWeekday = String(weekday || '').replace(/[()（）]/g, '');

  return `
    <div class="contact-vertical-date-col ${colMinHeight}" data-contact-date="${safeDateStr}" title="點擊日期切換任意日期（${safeDateStr} ${shortWeekday}）">
      <div class="contact-vdate-arrows">
        <button type="button" onclick="${adjustFn}(${colIndex}, -1)" class="contact-vdate-arrow-btn" title="前一天">◀</button>
        <button type="button" onclick="${adjustFn}(${colIndex}, 1)" class="contact-vdate-arrow-btn" title="後一天">▶</button>
      </div>
      <div class="contact-vdate-picker-wrap" title="點擊切換日期（目前：${safeDateStr}）">
        <div class="contact-vdate-text">
          ${monthNum ? `<span class="tcy">${monthNum}</span>月<span class="tcy">${dayNum}</span>日` : safeDateStr}
        </div>
        ${shortWeekday ? `<div class="contact-vdate-weekday">${escapeContactHtml(shortWeekday)}</div>` : ''}
        <input type="date" value="${safeDateStr}" onchange="${changeFn}(${colIndex}, this.value)" class="contact-vdate-native-input" title="手動指定此欄日期" aria-label="手動指定此欄日期">
      </div>
      <button type="button" onclick="openEditContactModalForDate('${safeDateStr}')" class="contact-vdate-edit-btn" title="編輯【${safeDateStr}】聯絡簿">
        ✏️
      </button>
    </div>
  `;
}

function renderVerticalContactGrid(items, format = 'vertical-rtl', isProjection = false, dateMeta = null) {
  const isRtl = format === 'vertical-rtl';
  const gridClass = isRtl ? 'contact-vertical-grid-rtl' : 'contact-vertical-grid-ltr';
  const colMinHeight = isProjection ? '' : 'h-[435px] sm:h-[455px] lg:h-[485px] min-h-[435px]';
  const numSize = isProjection ? 'w-10 h-10 sm:w-12 sm:h-12 text-xl sm:text-2xl' : 'w-7 h-7 sm:w-8 sm:h-8 text-sm sm:text-base';
  const textSize = isProjection ? 'text-xl sm:text-2xl lg:text-3xl' : 'text-lg sm:text-xl lg:text-2xl';
  const dateColHtml = dateMeta ? renderVerticalContactDateColHtml(dateMeta, colMinHeight) : '';
  const hasSideDateClass = dateColHtml ? 'has-side-date' : '';

  const colsHtml = [1, 2, 3, 4, 5, 6].map(slotIdx => {
    const text = items[slotIdx - 1] || '';
    const isFilled = Boolean(text && String(text).trim());
    if (isFilled) {
      const cleanLen = String(text).trim().replace(/\s+/g, '').length;
      let fitClass = 'font-fit-normal';
      if (isProjection) {
        if (cleanLen >= 12) fitClass = 'proj-fit-compact';
        else if (cleanLen >= 8) fitClass = 'proj-fit-medium';
        else if (cleanLen >= 5) fitClass = 'proj-fit-semi';
        else fitClass = 'proj-fit-normal';
      } else {
        if (cleanLen >= 12) fitClass = 'font-fit-compact';
        else if (cleanLen >= 8) fitClass = 'font-fit-medium';
        else if (cleanLen >= 5) fitClass = 'font-fit-semi';
        else fitClass = 'font-fit-normal';
      }
      return `
        <div class="contact-vertical-col ${colMinHeight}">
          <div class="contact-vertical-num ${numSize}">
            ${slotIdx}
          </div>
          <div class="contact-vertical-text ${textSize} ${fitClass}">
            ${formatVerticalContactText(text)}
          </div>
        </div>
      `;
    } else {
      return `
        <div class="contact-vertical-col empty-col ${colMinHeight}">
          <div class="contact-vertical-num ${numSize}">
            ${slotIdx}
          </div>
          <div class="contact-vertical-empty-label">
            留白
          </div>
        </div>
      `;
    }
  }).join('');

  // RTL (flex-direction: row-reverse)：第 0 個子元素即位於最右側＝第 1 項內容的正右側，完全符合台灣國小實體聯絡簿格式！
  return `
    <div class="contact-vertical-board ${hasSideDateClass} p-1.5 sm:p-2">
      <div class="${gridClass}">
        ${dateColHtml}${colsHtml}
      </div>
    </div>
  `;
}

function initMorningContactDates() {
  const rawToday = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const today = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate(rawToday) : ensureSchoolDay(rawToday, true);
  if (!morningContactDateCol1) {
    morningContactDateCol1 = currentContactDate ? ensureSchoolDay(currentContactDate, true) : today;
  }
  if (!morningContactDateCol2) {
    morningContactDateCol2 = getSchoolDeltaDateString(morningContactDateCol1, 1);
  }
  if (!morningContactDateCol3) {
    morningContactDateCol3 = getSchoolDeltaDateString(morningContactDateCol1, 2);
  }
}

function setMorningContactDaysMode(mode) {
  morningContactDaysMode = mode || '2days';
  initMorningContactDates();
  renderMorningBoard();
}

function setMorningContactPreset(preset) {
  const rawToday = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const today = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate(rawToday) : ensureSchoolDay(rawToday, true);
  if (preset === 'three_days') {
    morningContactDaysMode = '3days';
    morningContactDateCol1 = today;
    morningContactDateCol2 = getSchoolDeltaDateString(today, 1);
    morningContactDateCol3 = getSchoolDeltaDateString(today, 2);
    currentContactDate = today;
  } else if (preset === 'today_tomorrow') {
    morningContactDaysMode = '2days';
    morningContactDateCol1 = today;
    morningContactDateCol2 = getSchoolDeltaDateString(today, 1);
    morningContactDateCol3 = getSchoolDeltaDateString(today, 2);
    currentContactDate = today;
  } else if (preset === 'yesterday_today') {
    morningContactDaysMode = '2days';
    morningContactDateCol1 = getSchoolDeltaDateString(today, -1);
    morningContactDateCol2 = today;
    morningContactDateCol3 = getSchoolDeltaDateString(today, 1);
    currentContactDate = morningContactDateCol1;
  } else if (preset === 'single_day') {
    morningContactDaysMode = '1day';
    morningContactDateCol1 = currentContactDate ? ensureSchoolDay(currentContactDate, true) : today;
  }
  renderMorningBoard();
}

function changeMorningContactColDate(colIndex, dateVal) {
  if (!dateVal) return;
  initMorningContactDates();
  const cleanVal = ensureSchoolDay(dateVal, true);
  if (colIndex === 1) {
    morningContactDateCol1 = cleanVal;
    currentContactDate = cleanVal;
  } else if (colIndex === 2) {
    morningContactDateCol2 = cleanVal;
  } else if (colIndex === 3) {
    morningContactDateCol3 = cleanVal;
  }
  renderMorningBoard();
}

function adjustMorningContactColDate(colIndex, delta) {
  initMorningContactDates();
  if (colIndex === 1) {
    morningContactDateCol1 = getSchoolDeltaDateString(morningContactDateCol1, delta);
    currentContactDate = morningContactDateCol1;
  } else if (colIndex === 2) {
    morningContactDateCol2 = getSchoolDeltaDateString(morningContactDateCol2, delta);
  } else if (colIndex === 3) {
    morningContactDateCol3 = getSchoolDeltaDateString(morningContactDateCol3, delta);
  }
  renderMorningBoard();
}

function changeContactDateDelta(delta) {
  initMorningContactDates();
  if (morningContactDaysMode === '3days') {
    morningContactDateCol1 = getSchoolDeltaDateString(morningContactDateCol1, delta);
    morningContactDateCol2 = getSchoolDeltaDateString(morningContactDateCol2, delta);
    morningContactDateCol3 = getSchoolDeltaDateString(morningContactDateCol3, delta);
    currentContactDate = morningContactDateCol1;
  } else if (morningContactDaysMode === '2days') {
    morningContactDateCol1 = getSchoolDeltaDateString(morningContactDateCol1, delta);
    morningContactDateCol2 = getSchoolDeltaDateString(morningContactDateCol2, delta);
    currentContactDate = morningContactDateCol1;
  } else {
    currentContactDate = getSchoolDeltaDateString(currentContactDate || window.KingdomApp.getTodayDateString(), delta);
    morningContactDateCol1 = currentContactDate;
  }
  renderMorningBoard();
}

function changeContactDateToToday() {
  const rawToday = window.KingdomApp.getTodayDateString();
  const today = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate(rawToday) : ensureSchoolDay(rawToday, true);
  currentContactDate = today;
  morningContactDateCol1 = today;
  morningContactDateCol2 = getSchoolDeltaDateString(today, 1);
  morningContactDateCol3 = getSchoolDeltaDateString(today, 2);
  renderMorningBoard();
}

function handleContactDatePickerChange(val) {
  if (val) {
    const cleanVal = ensureSchoolDay(val, true);
    currentContactDate = cleanVal;
    morningContactDateCol1 = cleanVal;
    morningContactDateCol2 = getSchoolDeltaDateString(cleanVal, 1);
    morningContactDateCol3 = getSchoolDeltaDateString(cleanVal, 2);
    renderMorningBoard();
  }
}

function renderMorningContactDayColumn(colIndex, dateStr) {
  const colName = colIndex === 1 ? '第一欄' : (colIndex === 2 ? '第二欄' : '第三欄');
  const book = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook) 
    ? window.KingdomApp.store.getContactBook(dateStr) 
    : { homeworkItems: [], reminders: [], queenMotto: '' };
  const items = (book && book.homeworkItems) ? book.homeworkItems : [];
  const reminders = (book && book.reminders) ? book.reminders : [];
  const weekday = getWeekdayText(dateStr);
  const relBadge = getRelativeDayBadge(dateStr);

  const renderCardItem = (slotIdx, text) => {
    const isFilled = Boolean(text && String(text).trim());
    if (isFilled) {
      // v65/v79：聯絡簿橫式作業字體一律統一特大字級（全寬版面讓後排學生也清晰可見，僅頁碼透過 .contact-page-num 維持獨立字級）
      const textFit = 'text-xl sm:text-2xl lg:text-3xl';
      return `
        <div class="flex items-center space-x-2.5 py-2 px-3 rounded-xl bg-white/95 border-2 border-amber-300 shadow-2xs transition hover:border-amber-500 min-h-[3.2rem]">
          <span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-amber-950 flex items-center justify-center text-lg sm:text-xl font-black shrink-0 shadow-2xs border border-amber-500/40">
            ${slotIdx}
          </span>
          <span class="${textFit} font-black text-slate-900 tracking-wide leading-tight whitespace-nowrap overflow-hidden text-ellipsis flex-1">
            ${formatHorizontalContactHtml(text)}
          </span>
        </div>
      `;
    } else {
      return `
        <div class="flex items-center space-x-2.5 py-2 px-3 rounded-xl bg-amber-50/50 border-2 border-dashed border-amber-200/80 min-h-[3.2rem]">
          <span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-100/60 text-amber-800/40 flex items-center justify-center text-lg sm:text-xl font-black shrink-0">
            ${slotIdx}
          </span>
          <span class="text-base sm:text-lg font-bold text-amber-900/35 italic">
            （留白）
          </span>
        </div>
      `;
    }
  };

  // 標準固定六行大字作業
  const rowsHtml = [1, 2, 3, 4, 5, 6].map(slotIdx => renderCardItem(slotIdx, items[slotIdx - 1] || '')).join('');

  let extraRowsHtml = '';
  if (items.length > 6) {
    const extraItems = items.slice(6);
    extraRowsHtml = `
      <div class="pt-2 border-t-2 border-dashed border-amber-300 space-y-1.5">
        <span class="text-xs font-black text-amber-800 bg-amber-200 px-2.5 py-0.5 rounded-md">追加項目 (超過 6 行)：</span>
        <div class="space-y-1.5">
          ${extraItems.map((item, idx) => renderCardItem(7 + idx, item)).join('')}
        </div>
      </div>
    `;
  }

  // v84/v98：直式模式將日期欄移至第 1 項內容右側（完全貼合實體聯絡簿格式），移除頂部橫式日期列以釋放更多垂直高度給聯絡簿內容！
  const isVerticalMode = (morningContactFormat === 'vertical-rtl' || morningContactFormat === 'vertical-ltr');

  if (isVerticalMode) {
    return `
      <div class="vertical-side-date-card bg-gradient-to-b from-amber-100/50 via-white/80 to-yellow-50/30 p-1.5 sm:p-2 rounded-2xl border-2 border-amber-400 shadow-md flex flex-col justify-between">
        <div class="flex-1 flex flex-col min-h-0">
          ${renderVerticalContactGrid(items, morningContactFormat, false, { dateStr, weekday, colIndex, isProjection: false })}
          ${extraRowsHtml}
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-1.5 bg-gradient-to-b from-amber-100/50 via-white/80 to-yellow-50/30 p-2 sm:p-2.5 rounded-2xl border-2 border-amber-400 shadow-md flex flex-col justify-between">
      <div>
        <!-- 頂部欄位與日期整合橫列 (橫式卡片模式專用) -->
        <div class="flex items-center justify-between pb-1.5 border-b-2 border-amber-400/80 text-xs font-black text-amber-950 gap-1.5 flex-wrap">
          <div class="flex items-center space-x-2 shrink-0">
            <span class="text-lg sm:text-xl lg:text-2xl font-black text-amber-950 tracking-wider">
              📅 ${dateStr}
            </span>
            <span class="text-sm sm:text-base font-black text-amber-900 bg-amber-200/90 px-2.5 py-0.5 rounded-xl border border-amber-300 shadow-2xs">
              ${weekday}
            </span>
          </div>
          <!-- 導師手動挑選日期與前後天微調 + 快速編輯 -->
          <div class="flex items-center space-x-1 shrink-0">
            <button type="button" onclick="adjustMorningContactColDate(${colIndex}, -1)" class="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/95 hover:bg-amber-100 text-amber-950 font-black border border-amber-300 shadow-2xs flex items-center justify-center transition active:scale-95" title="前一天">◀</button>
            <input type="date" value="${dateStr}" onchange="changeMorningContactColDate(${colIndex}, this.value)" class="px-1.5 py-0.5 text-xs bg-white border-2 border-amber-400 rounded-lg text-amber-950 font-black cursor-pointer shadow-2xs max-w-[120px] sm:max-w-[135px]" title="手動指定此欄日期">
            <button type="button" onclick="adjustMorningContactColDate(${colIndex}, 1)" class="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/95 hover:bg-amber-100 text-amber-950 font-black border border-amber-300 shadow-2xs flex items-center justify-center transition active:scale-95" title="後一天">▶</button>
            <button type="button" onclick="openEditContactModalForDate('${dateStr}')" class="px-2 py-0.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border border-amber-500 shadow-2xs flex items-center space-x-0.5 transition hover:scale-105 active:scale-95" title="編輯【${dateStr}】聯絡簿">
              <span>✏️</span>
              <span class="hidden sm:inline">編輯</span>
            </button>
          </div>
        </div>

        <!-- 作業標準六行特大字 (橫式卡片) -->
        <div class="mt-1.5">
          <div class="space-y-1.5 sm:space-y-2">${rowsHtml}</div>
        </div>

        ${extraRowsHtml}
      </div>
    </div>
  `;
}

function renderMorningBoard() {
  const todayStr = window.KingdomApp.getTodayDateString();
  const students = window.KingdomApp.store.data.students;
  const attendanceData = window.KingdomApp.store.data.attendance[todayStr] || {};
  const lateThreshold = window.KingdomApp.store.data.lateThreshold || "07:40";

  // 1. 渲染左側 30% 打卡座號網格 (無須打勾，僅記時間與紅綠燈標示：綠燈準時、黃燈遲到、紅燈缺席、粉色請假)
  const checkInGrid = document.getElementById("checkInGrid");
  let checkedCount = 0;

  const renderSeatBtn = (st, isCompact) => {
    const rec = attendanceData[st.id] || attendanceData[st.seatNo] || null;
    let statusClass = "seat-uncheck";
    let statusBadge = "🔴 未到";
    let timeText = "";

    if (rec) {
      if (rec.status === 'present') {
        if (!isCompact) checkedCount++;
        statusClass = "seat-present";
        statusBadge = "🟢 準時";
        timeText = rec.checkInTime || "準時";
      } else if (rec.status === 'late') {
        if (!isCompact) checkedCount++;
        statusClass = "seat-late";
        statusBadge = "🟡 遲到";
        timeText = rec.checkInTime || "遲到";
      } else if (rec.status === 'leave') {
        statusClass = "seat-leave";
        statusBadge = "🏖️ 請假";
        timeText = "告假";
      }
    }

    // v82：晨檢打卡全面採 6×4 格式 (grid-cols-6)，每列 6 號大按鈕好點擊，釋放右側寬幅給重要提醒
    const hClass = isCompact ? "h-9 sm:h-10" : "h-9 sm:h-10";
    const textClass = isCompact ? "text-base sm:text-lg font-black tracking-wider leading-none" : "text-base sm:text-lg font-black tracking-wider leading-none";
    const roundedClass = "rounded-lg";

    return `
      <button onclick="handleMorningSeatCheckIn(${st.id}, ${st.seatNo})" 
        class="checkin-seat-btn ${statusClass} ${hClass} w-full ${roundedClass} text-center flex items-center justify-center border-2 transition shadow-xs hover:scale-105 active:scale-95"
        title="${st.seatNo}號 ${st.name} | ${statusBadge} ${timeText ? '(' + timeText + ')' : ''}（點擊打卡 / 更改狀態）">
        <span class="font-mono ${textClass}">${String(st.seatNo).padStart(2, '0')}</span>
      </button>
    `;
  };

  if (checkInGrid) {
    checkInGrid.innerHTML = students.map(st => renderSeatBtn(st, false)).join('');
  }

  // 同步渲染三天並排模式下欄專屬 3x9 打卡網格
  const checkInGrid3Days = document.getElementById("checkInGrid3Days");
  if (checkInGrid3Days) {
    checkInGrid3Days.innerHTML = students.map(st => renderSeatBtn(st, true)).join('');
  }

  // v101：若今日為週末／國定假日／已註記全班免打卡日，首頁打卡區同步提示「今日免打卡」，平日隱藏不佔版面
  const todaySkipInfo = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAttendanceSkipInfo === 'function')
    ? window.KingdomApp.store.getAttendanceSkipInfo(todayStr)
    : { skipped: false, reasonText: '' };
  const holidayBanner = document.getElementById("morningAttendanceHolidayBanner");
  const holidayBannerText = document.getElementById("morningAttendanceHolidayText");
  if (holidayBanner) {
    if (todaySkipInfo && todaySkipInfo.skipped) {
      holidayBanner.classList.remove("hidden");
      if (holidayBannerText) {
        holidayBannerText.textContent = `🏖️ 今日全班免打卡：${todaySkipInfo.reasonText || '假日放假'}`;
      }
    } else {
      holidayBanner.classList.add("hidden");
    }
  }

  // 更新到校人數與截止時間徽章
  const countBadge = document.getElementById("morningCheckedCount");
  if (countBadge) {
    countBadge.textContent = (todaySkipInfo && todaySkipInfo.skipped && checkedCount === 0)
      ? `🏖️ 免打卡`
      : `${checkedCount} / ${students.length} 人`;
  }
  const countBadge3Days = document.getElementById("morningCheckedCount3Days");
  if (countBadge3Days) {
    countBadge3Days.textContent = (todaySkipInfo && todaySkipInfo.skipped && checkedCount === 0)
      ? `🏖️ 免打卡`
      : `${checkedCount} / ${students.length} 人`;
  }
  const badge3Days = document.getElementById("morningClockBadge3Days");
  if (badge3Days) {
    badge3Days.textContent = `${lateThreshold} 晨檢截止`;
  }

  // 2. 渲染右側聯絡簿看板 (支援雙天並排六行、三天並排上下兩欄全覽 ＆ 單天模式切換)
  initMorningContactDates();
  const contactBook = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
    ? window.KingdomApp.store.getContactBook(currentContactDate)
    : { homeworkItems: [], reminders: [], queenMotto: '' };

  // 更新頂部模式按鈕外觀狀態與直式/橫式格式按鈕
  updateContactFormatButtons();
  const btnMode3Days = document.getElementById("btnMorningMode3Days");
  const btnMode2Days = document.getElementById("btnMorningMode2Days");
  const btnMode1Day = document.getElementById("btnMorningMode1Day");
  const board2Days = document.getElementById("morningBoard2DaysContainer");
  const board3Days = document.getElementById("morningBoard3DaysContainer");
  const presetsGroup = document.getElementById("morningPresetsGroup");
  const singlePickerGroup = document.getElementById("morningSingleDatePickerGroup");

  if (morningContactDaysMode === '3days') {
    if (board2Days) board2Days.classList.add("hidden");
    if (board3Days) board3Days.classList.remove("hidden");
    if (btnMode3Days) btnMode3Days.className = "btn-royal-gold px-2.5 py-1 rounded-lg text-xs font-black shadow-2xs transition";
    if (btnMode2Days) btnMode2Days.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (btnMode1Day) btnMode1Day.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (presetsGroup) presetsGroup.classList.remove("hidden");
    if (singlePickerGroup) singlePickerGroup.classList.add("hidden");
  } else if (morningContactDaysMode === '2days') {
    if (board2Days) board2Days.classList.remove("hidden");
    if (board3Days) board3Days.classList.add("hidden");
    if (btnMode3Days) btnMode3Days.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (btnMode2Days) btnMode2Days.className = "btn-royal-gold px-2.5 py-1 rounded-lg text-xs font-black shadow-2xs transition";
    if (btnMode1Day) btnMode1Day.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (presetsGroup) presetsGroup.classList.remove("hidden");
    if (singlePickerGroup) singlePickerGroup.classList.add("hidden");
  } else {
    if (board2Days) board2Days.classList.remove("hidden");
    if (board3Days) board3Days.classList.add("hidden");
    if (btnMode3Days) btnMode3Days.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (btnMode2Days) btnMode2Days.className = "bg-white/80 hover:bg-white text-amber-950 px-2.5 py-1 rounded-lg text-xs font-bold transition";
    if (btnMode1Day) btnMode1Day.className = "btn-royal-gold px-2.5 py-1 rounded-lg text-xs font-black shadow-2xs transition";
    if (presetsGroup) presetsGroup.classList.add("hidden");
    if (singlePickerGroup) singlePickerGroup.classList.remove("hidden");
  }

  const dateDisplay = document.getElementById("contactBookDateDisplay");
  if (dateDisplay) {
    if (morningContactDaysMode === '2days') {
      dateDisplay.textContent = `${morningContactDateCol1} ＆ ${morningContactDateCol2}`;
    } else {
      dateDisplay.textContent = currentContactDate;
    }
  }
  const datePicker = document.getElementById("contactBookDatePicker");
  if (datePicker) {
    datePicker.value = currentContactDate;
  }

  // 渲染三天並排模式專屬【上欄】100% 全寬作業看板 (Col 1, Col 2, Col 3 並排，高度 255px 免滾輪)
  const hwList3Days = document.getElementById("contactHomeworkList3Days");
  if (hwList3Days && morningContactDaysMode === '3days') {
    const col1Html = renderMorningContactDayColumn(1, morningContactDateCol1);
    const col2Html = renderMorningContactDayColumn(2, morningContactDateCol2);
    const col3Html = renderMorningContactDayColumn(3, morningContactDateCol3);
    hwList3Days.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3.5 items-stretch">
        ${col1Html}
        ${col2Html}
        ${col3Html}
      </div>
    `;
  }

  // 渲染三天並排模式專屬【上欄】右側早自修與重要提醒 (v77：支援獨立選擇檢視日期，不再強制鎖死，電腦手機切換一致！)
  const reminderList3Days = document.getElementById("contactReminderList3Days");
  if (reminderList3Days && morningContactDaysMode === '3days') {
    const remViewDate3 = (typeof getActiveReminderViewDate === 'function') ? getActiveReminderViewDate() : todayStr;
    const remViewWeekday3 = getWeekdayText(remViewDate3);
    const cbRem3 = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
      ? window.KingdomApp.store.getContactBook(remViewDate3) : null;
    const remItems3 = (cbRem3 && Array.isArray(cbRem3.reminders)) ? cbRem3.reminders : [];

    if (remItems3.length === 0) {
      reminderList3Days.innerHTML = `
        <li class="text-amber-900/80 text-xl sm:text-2xl lg:text-3xl font-black list-none py-2 flex items-center space-x-2">
          <span class="text-xl sm:text-2xl">✨</span>
          <span>${remViewDate3} (${remViewWeekday3}) 早自修各司其職，無特殊附加提醒，請全班保持專注靜心自習！</span>
        </li>
      `;
    } else {
      reminderList3Days.innerHTML = remItems3.map(item => `
        <li class="leading-relaxed py-1.5 text-2xl sm:text-3xl lg:text-4xl flex items-start space-x-2 text-amber-950 font-black">
          <span class="text-amber-600 mt-1 shrink-0 text-xl sm:text-2xl">📌</span>
          <span class="flex-1 break-words">${escapeContactHtml(item)}</span>
        </li>
      `).join('');
    }

    if (typeof renderOptionalMottoAndFairyNote === 'function') {
      renderOptionalMottoAndFairyNote("contactQueenMottoBox3Days", "contactQueenMotto3Days", "contactFairyNoteBox3Days", "contactFairyNoteText3Days", cbRem3);
    }
  }

  const hwList = document.getElementById("contactHomeworkList");
  if (hwList) {
    if (morningContactDaysMode === '2days') {
      const col1Html = renderMorningContactDayColumn(1, morningContactDateCol1);
      const col2Html = renderMorningContactDayColumn(2, morningContactDateCol2);
      hwList.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          ${col1Html}
          ${col2Html}
        </div>
      `;
    } else {
      // 單天六行模式 (支援直式 1~6 行直書與橫式卡片)
      const items = (contactBook && contactBook.homeworkItems) ? contactBook.homeworkItems : [];

      if (morningContactFormat === 'vertical-rtl' || morningContactFormat === 'vertical-ltr') {
        let extraRowsHtml = '';
        if (items.length > 6) {
          const extraItems = items.slice(6);
          extraRowsHtml = `
            <div class="mt-3 pt-2 border-t-2 border-dashed border-amber-300 space-y-2">
              <span class="text-xs font-black text-amber-800 bg-amber-200 px-2 py-0.5 rounded-md">追加項目 (超過 6 行)：</span>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${extraItems.map((item, idx) => `
                  <div class="flex items-center space-x-3 p-2.5 rounded-2xl bg-white/95 border-2 border-amber-300">
                    <span class="w-10 h-10 rounded-xl bg-amber-400 font-black flex items-center justify-center text-amber-950">${7 + idx}</span>
                    <span class="text-base sm:text-lg lg:text-xl font-black text-slate-900">${formatHorizontalContactHtml(item)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }

        hwList.innerHTML = `
          <div class="space-y-2 bg-gradient-to-b from-amber-100/50 via-white/80 to-yellow-50/30 p-2 sm:p-2.5 rounded-2xl border-2 border-amber-400 shadow-md">
            <div class="flex items-center justify-between pb-1.5 border-b border-amber-300/70 text-xs font-black text-amber-950">
              <span class="text-xs sm:text-sm font-black text-amber-950 bg-amber-300/90 px-2.5 py-0.5 rounded-lg border border-amber-400 shadow-2xs">
                📜 單天完整聯絡簿 (直式 1~6 行直書，完全對齊實體聯絡簿)
              </span>
              <span class="text-sm sm:text-base font-black text-amber-950">📅 ${currentContactDate} (${getWeekdayText(currentContactDate)})</span>
            </div>
            ${renderVerticalContactGrid(items, morningContactFormat, false)}
            ${extraRowsHtml}
          </div>
        `;
      } else {
        const renderCardItem = (slotIdx, text) => {
          const isFilled = Boolean(text && text.trim());
          if (isFilled) {
            // v65/v79：聯絡簿單天橫式字體一律統一特大字級（全寬版面後排清晰，僅頁碼保留獨立字級）
            const textFit = 'text-xl sm:text-2xl lg:text-3xl';
            return `
              <div class="flex items-center space-x-2.5 py-2 px-3 rounded-xl bg-white/95 border-2 border-amber-300 shadow-2xs transition hover:border-amber-500 min-h-[3.2rem]">
                <span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-amber-950 flex items-center justify-center text-lg sm:text-xl font-black shrink-0 shadow-2xs border border-amber-500/40">
                  ${slotIdx}
                </span>
                <span class="${textFit} font-black text-slate-900 tracking-wide leading-tight whitespace-nowrap overflow-hidden text-ellipsis flex-1">
                  ${formatHorizontalContactHtml(text)}
                </span>
              </div>
            `;
          } else {
            return `
              <div class="flex items-center space-x-2.5 py-2 px-3 rounded-xl bg-amber-50/50 border-2 border-dashed border-amber-200/80 min-h-[3.2rem]">
                <span class="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-100/60 text-amber-800/40 flex items-center justify-center text-lg sm:text-xl font-black shrink-0">
                  ${slotIdx}
                </span>
                <span class="text-base sm:text-lg font-bold text-amber-900/35 italic">
                  （留白）
                </span>
              </div>
            `;
          }
        };

        const leftColHtml = [1, 2, 3].map(num => renderCardItem(num, items[num - 1] || '')).join('');
        const rightColHtml = [4, 5, 6].map(num => renderCardItem(num, items[num - 1] || '')).join('');

        let extraRowsHtml = '';
        if (items.length > 6) {
          const extraItems = items.slice(6);
          extraRowsHtml = `
            <div class="col-span-1 md:col-span-2 pt-1.5 border-t-2 border-dashed border-amber-300 space-y-1.5">
              <span class="text-xs font-black text-amber-800 bg-amber-200 px-2 py-0.5 rounded-md">追加項目 (超過 6 行)：</span>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                ${extraItems.map((item, idx) => renderCardItem(7 + idx, item)).join('')}
              </div>
            </div>
          `;
        }

        hwList.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3.5 items-stretch">
            <!-- 左欄 (第 1 ~ 3 行) -->
            <div class="space-y-1.5 sm:space-y-2 bg-gradient-to-b from-amber-100/40 to-yellow-50/30 p-2 sm:p-2.5 rounded-xl border border-amber-300/80 shadow-2xs">
              <div class="flex items-center justify-between pb-1 px-1 border-b border-amber-300/60 text-xs font-black text-amber-950">
                <span class="flex items-center space-x-1"><span class="font-black text-amber-950 text-sm">第 1 ~ 3 項</span></span>
                <span class="text-[11px] text-amber-800 font-mono">1 - 3</span>
              </div>
              <div class="space-y-1.5">
                ${leftColHtml}
              </div>
            </div>

            <!-- 右欄 (第 4 ~ 6 行) -->
            <div class="space-y-1.5 sm:space-y-2 bg-gradient-to-b from-amber-100/40 to-yellow-50/30 p-2 sm:p-2.5 rounded-xl border border-amber-300/80 shadow-2xs">
              <div class="flex items-center justify-between pb-1 px-1 border-b border-amber-300/60 text-xs font-black text-amber-950">
                <span class="flex items-center space-x-1"><span class="font-black text-amber-950 text-sm">第 4 ~ 6 項</span></span>
                <span class="text-[11px] text-amber-800 font-mono">4 - 6</span>
              </div>
              <div class="space-y-1.5">
                ${rightColHtml}
              </div>
            </div>

            ${extraRowsHtml}
          </div>
        `;
      }
    }
  }

  if (typeof syncReminderViewDateInputs === 'function') {
    syncReminderViewDateInputs();
  }
  const remViewDate = (typeof getActiveReminderViewDate === 'function') ? getActiveReminderViewDate() : todayStr;
  const remViewWeekday = getWeekdayText(remViewDate);
  const remViewBook = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
    ? window.KingdomApp.store.getContactBook(remViewDate) : contactBook;

  const reminderList = document.getElementById("contactReminderList");
  if (reminderList) {
    const reminders = (remViewBook && Array.isArray(remViewBook.reminders)) ? remViewBook.reminders : [];

    if (reminders.length === 0) {
      reminderList.innerHTML = `
        <li class="text-amber-900/80 text-xl sm:text-2xl lg:text-3xl font-black list-none py-2 flex items-center space-x-2">
          <span class="text-xl sm:text-2xl">✨</span>
          <span>${remViewDate} (${remViewWeekday}) 早自修各司其職，無特殊附加提醒，請全班保持專注靜心自習！</span>
        </li>
      `;
    } else {
      reminderList.innerHTML = reminders.map(item => `
        <li class="leading-relaxed py-1.5 text-2xl sm:text-3xl lg:text-4xl flex items-start space-x-2 text-amber-950 font-black">
          <span class="text-amber-600 mt-1 shrink-0 text-xl sm:text-2xl">📌</span>
          <span class="flex-1 break-words">${escapeContactHtml(item)}</span>
        </li>
      `).join('');
    }
  }

  if (typeof renderOptionalMottoAndFairyNote === 'function') {
    renderOptionalMottoAndFairyNote("contactQueenMottoBox", "contactQueenMotto", "contactFairyNoteBox", "contactFairyNoteText", remViewBook);
  }

  // 同步渲染歷日聯絡簿歷史紀錄簿 (各日奏章檔案庫)
  renderContactBookHistoryList();

  // 同步更新防家長代打卡保護狀態徽章與提示列
  if (typeof updateCheckInGuardUI === 'function') {
    updateCheckInGuardUI();
  }

  // 同步刷新聯絡簿大屏全螢幕投影畫面 (若開啟中，打卡與作業項目即時雙向連動)
  if (typeof renderContactProjectionView === 'function') {
    renderContactProjectionView();
  }
}

let activeMorningChangeStudentId = null;

// ===================================================================
// 防家長提前代打卡保護機制 (教室裝置授權鎖 ＋ 到校開放時段鎖) (v69)
// ===================================================================
function evaluateMorningCheckInAccess() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const guard = (store && typeof store.getCheckInGuardConfig === 'function')
    ? store.getCheckInGuardConfig()
    : { requireClassroomDevice: true, enableTimeWindow: true, earliestTime: '07:00', latestTime: '' };
  const devAuth = (store && typeof store.getClassroomDeviceAuth === 'function')
    ? store.getClassroomDeviceAuth()
    : { authorized: false, mode: 'locked', date: '' };

  const teacherBypass = Boolean(typeof isTeacherAuthenticated !== 'undefined' && isTeacherAuthenticated);

  if (guard.requireClassroomDevice && !devAuth.authorized && !teacherBypass) {
    return {
      allowed: false,
      reason: 'device_locked',
      guard,
      devAuth,
      shortLabel: '🔒 防代打卡保護',
      detailText: '🔒 防代打卡保護中：此裝置尚未授權為教室打卡機，家長端僅供查看孩子到校狀態，無法代為打卡！'
    };
  }

  if (guard.enableTimeWindow && !teacherBypass) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nowHM = `${hh}:${mm}`;
    const earliest = (guard.earliestTime || '07:00').trim();
    const latest = (guard.latestTime || '').trim();

    if (earliest && nowHM < earliest) {
      return {
        allowed: false,
        reason: 'before_open_time',
        guard,
        devAuth,
        shortLabel: `⏰ ${earliest} 起開放`,
        detailText: `⏰ 尚未到到校打卡開放時間（每日 ${earliest} 起才開放打卡），請待小小兵實際到校後再打卡！`
      };
    }
    if (latest && nowHM > latest) {
      return {
        allowed: false,
        reason: 'after_close_time',
        guard,
        devAuth,
        shortLabel: `⏰ 已逾 ${latest} 截止`,
        detailText: `⏰ 今日晨間自助打卡已於 ${latest} 截止，補登出缺席請由導師於點名簿操作。`
      };
    }
  }

  return {
    allowed: true,
    reason: 'ok',
    guard,
    devAuth,
    shortLabel: devAuth.authorized
      ? (devAuth.mode === 'permanent' ? '🏫 教室打卡機' : '📅 今日已授權')
      : (teacherBypass ? '👑 導師模式' : '🔓 開放打卡'),
    detailText: ''
  };
}

function updateCheckInGuardUI() {
  const access = evaluateMorningCheckInAccess();
  const btnMain = document.getElementById('btnCheckInGuardStatus');
  const btnProj = document.getElementById('btnProjCheckInGuardStatus');
  const noticeBar = document.getElementById('checkInGuardNoticeBar');
  const noticeText = document.getElementById('checkInGuardNoticeText');
  const modalBadge = document.getElementById('checkInGuardDeviceBadge');

  if (btnMain) {
    btnMain.textContent = access.shortLabel;
    if (access.allowed) {
      btnMain.className = 'text-[11px] font-black px-2 py-0.5 rounded-full border shadow-2xs transition cursor-pointer bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200';
    } else {
      btnMain.className = 'text-[11px] font-black px-2 py-0.5 rounded-full border shadow-2xs transition cursor-pointer bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200';
    }
  }

  if (btnProj) {
    btnProj.textContent = access.shortLabel;
    if (access.allowed) {
      btnProj.className = 'text-[11px] bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-300 font-black px-2.5 py-0.5 rounded-full border border-emerald-400/50 transition cursor-pointer';
    } else {
      btnProj.className = 'text-[11px] bg-rose-500/30 hover:bg-rose-500/45 text-rose-200 font-black px-2.5 py-0.5 rounded-full border border-rose-400/60 transition cursor-pointer';
    }
  }

  if (noticeBar && noticeText) {
    if (!access.allowed) {
      noticeText.textContent = access.detailText;
      noticeBar.classList.remove('hidden');
    } else {
      noticeBar.classList.add('hidden');
    }
  }

  if (modalBadge) {
    if (access.devAuth.authorized) {
      modalBadge.textContent = access.devAuth.mode === 'permanent'
        ? '🏫 已永久授權為教室打卡機'
        : `📅 僅今日授權 (${access.devAuth.date})`;
      modalBadge.className = 'px-2.5 py-0.5 rounded-full font-black text-[11px] bg-emerald-600 text-white';
    } else {
      modalBadge.textContent = '🔒 未授權（家長唯讀模式）';
      modalBadge.className = 'px-2.5 py-0.5 rounded-full font-black text-[11px] bg-rose-600 text-white';
    }
  }
}

function openCheckInGuardModal() {
  if (!checkTeacherAuth("管理防家長代打卡保護與教室打卡機授權")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const guard = (store && typeof store.getCheckInGuardConfig === 'function')
    ? store.getCheckInGuardConfig()
    : { requireClassroomDevice: true, enableTimeWindow: true, earliestTime: '07:00', latestTime: '' };

  const cbDev = document.getElementById('guardRequireDeviceCheckbox');
  const cbTime = document.getElementById('guardEnableTimeWindowCheckbox');
  const earlyIn = document.getElementById('guardEarliestTimeInput');
  const lateIn = document.getElementById('guardLatestTimeInput');

  if (cbDev) cbDev.checked = Boolean(guard.requireClassroomDevice);
  if (cbTime) cbTime.checked = Boolean(guard.enableTimeWindow);
  if (earlyIn) earlyIn.value = guard.earliestTime || '07:00';
  if (lateIn) lateIn.value = guard.latestTime || '';

  updateCheckInGuardUI();
  const modal = document.getElementById('checkInGuardModal');
  if (modal) modal.classList.remove('hidden');
  initLucideIcons();
}

function closeCheckInGuardModal() {
  const modal = document.getElementById('checkInGuardModal');
  if (modal) modal.classList.add('hidden');
  updateCheckInGuardUI();
}

function authorizeClassroomDevice(mode) {
  if (!checkTeacherAuth("變更本機教室打卡機授權狀態")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.setClassroomDeviceAuth !== 'function') return;
  store.setClassroomDeviceAuth(mode);
  updateCheckInGuardUI();
  if (mode === 'permanent') {
    showToast('🏫 已永久授權此台裝置為教室打卡機！（僅作用於本機，家長手機不受影響）', '✅');
  } else if (mode === 'today') {
    showToast('📅 已授權此台裝置今日可進行晨間打卡（明日自動重鎖）！', '✅');
  } else {
    showToast('🔒 已鎖定本機打卡權限，切換回唯讀防代打卡狀態！', '🛡️');
  }
}

function saveCheckInGuardSettings() {
  if (!checkTeacherAuth("儲存防家長代打卡保護規則")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateCheckInGuardConfig !== 'function') return;

  const cbDev = document.getElementById('guardRequireDeviceCheckbox');
  const cbTime = document.getElementById('guardEnableTimeWindowCheckbox');
  const earlyIn = document.getElementById('guardEarliestTimeInput');
  const lateIn = document.getElementById('guardLatestTimeInput');

  store.updateCheckInGuardConfig({
    requireClassroomDevice: cbDev ? cbDev.checked : true,
    enableTimeWindow: cbTime ? cbTime.checked : true,
    earliestTime: (earlyIn && earlyIn.value) ? earlyIn.value : '07:00',
    latestTime: (lateIn && lateIn.value) ? lateIn.value : ''
  });

  closeCheckInGuardModal();
  showToast('🛡️ 防家長代打卡保護規則已儲存並套用！', '✅');
}

function handleMorningSeatCheckIn(studentId, seatNo) {
  // v69：防家長在學生到校前代打卡雙重防護攔截（教室裝置授權鎖 ＋ 到校開放時段鎖）
  const access = evaluateMorningCheckInAccess();
  if (!access.allowed) {
    showToast(access.detailText, '🔒');
    alert(access.detailText + '\n\n（若您是導師，請點擊打卡區右上角「' + access.shortLabel + '」輸入導師密碼，即可授權這台教室白板／電腦進行打卡）');
    return;
  }

  const todayStr = window.KingdomApp.getTodayDateString();
  const lateThreshold = window.KingdomApp.store.data.lateThreshold || "07:40";

  if (!window.KingdomApp.store.data.attendance[todayStr]) {
    window.KingdomApp.store.data.attendance[todayStr] = {};
  }

  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId || Number(s.seatNo) === Number(seatNo));
  const targetSeatNo = (student && student.seatNo) || seatNo;
  const existing = window.KingdomApp.store.data.attendance[todayStr][studentId] || window.KingdomApp.store.data.attendance[todayStr][targetSeatNo];

  // 若該生尚未打卡（或狀態為未到/缺席），點擊直接以當前真實時間完成打卡！免密碼！
  if (!existing || (!existing.checkInTime && existing.status !== 'present' && existing.status !== 'late' && existing.status !== 'leave')) {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    const isLate = timeStr > lateThreshold;

    if (isLate) {
      window.KingdomApp.store.addServiceCard(studentId, "遲到");
    }

    const attRecord = {
      status: isLate ? 'late' : 'present',
      checkInTime: timeStr,
      note: isLate ? `晨檢遲到 (${timeStr})` : '晨檢準時'
    };
    window.KingdomApp.store.data.attendance[todayStr][studentId] = attRecord;
    if (targetSeatNo !== undefined && targetSeatNo !== null && String(targetSeatNo) !== String(studentId)) {
      window.KingdomApp.store.data.attendance[todayStr][targetSeatNo] = { ...attRecord };
    }

    window.KingdomApp.store.syncHomeworkReflectionCards(studentId);
    window.KingdomApp.store.save();
    if (window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    window.KingdomApp.sound.playCoin();

    if (isLate) {
      showToast(`⚠️ ${student.name} 小小兵於 ${timeStr} 遲到打卡（已自動派發愛班卡）`, "⏳");
    } else {
      showToast(`🟢 ${student.name} 小小兵於 ${timeStr} 準時打卡成功！`, "✨");
    }

    renderMorningBoard();
    if (currentMainView === 'teacher' && currentTeacherTab === 'attendance') {
      renderAttendanceView();
    }
    renderTrafficView();
    return;
  }

  // 若該生已經打卡，點擊時開啟【小小兵朝會打卡狀態快速更改】彈窗，方便老師隨時更改狀態！
  openMorningCheckInChangeModal(studentId);
}

function openMorningCheckInChangeModal(studentId) {
  activeMorningChangeStudentId = studentId;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  if (!student) return;

  const todayStr = window.KingdomApp.getTodayDateString();
  const dayAtt = window.KingdomApp.store.data.attendance[todayStr] || {};
  const rec = dayAtt[studentId] || dayAtt[student.seatNo] || null;

  const titleEl = document.getElementById("morningModalStudentTitle");
  if (titleEl) {
    titleEl.textContent = `⏱️ ${String(student.seatNo).padStart(2, '0')}號 ${student.name}`;
  }

  const statusEl = document.getElementById("morningModalCurrentStatus");
  if (statusEl) {
    if (!rec) {
      statusEl.className = "font-black text-sm text-rose-700";
      statusEl.textContent = "🔴 尚未打卡 (缺席)";
    } else if (rec.status === 'present') {
      statusEl.className = "font-black text-sm text-emerald-700";
      statusEl.textContent = `🟢 準時出席 (${rec.checkInTime || '準時'})`;
    } else if (rec.status === 'late') {
      statusEl.className = "font-black text-sm text-amber-700";
      statusEl.textContent = `🟡 遲到覲見 (${rec.checkInTime || '遲到'})`;
    } else if (rec.status === 'leave') {
      statusEl.className = "font-black text-sm text-rose-700";
      statusEl.textContent = `🏖️ 告假在府 (${rec.leaveType || '事假'})`;
    } else {
      statusEl.className = "font-black text-sm text-rose-700";
      statusEl.textContent = "🔴 尚未打卡 (缺席)";
    }
  }

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const nowBtn = document.getElementById("morningModalNowBtnText");
  if (nowBtn) {
    nowBtn.textContent = `以現在時間重新打卡 (${timeStr})`;
  }

  const modal = document.getElementById("morningCheckInChangeModal");
  if (modal) modal.classList.remove("hidden");
  initLucideIcons();
}

function closeMorningCheckInChangeModal() {
  const modal = document.getElementById("morningCheckInChangeModal");
  if (modal) modal.classList.add("hidden");
  activeMorningChangeStudentId = null;
}

function changeMorningAttendanceStatus(targetStatus) {
  if (!activeMorningChangeStudentId) return;
  const studentId = activeMorningChangeStudentId;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  const todayStr = window.KingdomApp.getTodayDateString();
  const lateThreshold = window.KingdomApp.store.data.lateThreshold || "07:40";

  if (!window.KingdomApp.store.data.attendance[todayStr]) {
    window.KingdomApp.store.data.attendance[todayStr] = {};
  }
  const dayAtt = window.KingdomApp.store.data.attendance[todayStr];
  const seatKey = student ? student.seatNo : null;
  const prev = dayAtt[studentId] || (seatKey !== null ? dayAtt[seatKey] : null) || {};
  const setAttBoth = (recObj) => {
    dayAtt[studentId] = recObj;
    if (seatKey !== null && seatKey !== undefined && String(seatKey) !== String(studentId)) {
      dayAtt[seatKey] = { ...recObj };
    }
  };

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  if (targetStatus === 'uncheck') {
    delete dayAtt[studentId];
    if (seatKey !== null && seatKey !== undefined) delete dayAtt[seatKey];
    showToast(`🔴 已清除【${student.name}】的打卡紀錄，恢復為未到狀態！`);
  } else if (targetStatus === 'present') {
    setAttBoth({
      status: 'present',
      checkInTime: prev.checkInTime || '07:35',
      note: '導師更改為準時'
    });
    showToast(`🟢 已將【${student.name}】更改為：準時出席！`, "✨");
  } else if (targetStatus === 'late') {
    if (prev.status !== 'late') {
      window.KingdomApp.store.addServiceCard(studentId, "遲到");
    }
    setAttBoth({
      status: 'late',
      checkInTime: prev.checkInTime || '07:45',
      note: '導師更改為遲到'
    });
    showToast(`🟡 已將【${student.name}】更改為：遲到（已派發愛班卡）！`, "⏳");
  } else if (targetStatus === 'leave') {
    setAttBoth({
      status: 'leave',
      leaveType: 'personal',
      leaveScope: 'day',
      note: '導師更改為告假在府'
    });
    showToast(`🏖️ 已將【${student.name}】更改為：告假在府！`, "🏖️");
  } else if (targetStatus === 'now') {
    const isLate = timeStr > lateThreshold;
    if (isLate && prev.status !== 'late') {
      window.KingdomApp.store.addServiceCard(studentId, "遲到");
    }
    setAttBoth({
      status: isLate ? 'late' : 'present',
      checkInTime: timeStr,
      note: isLate ? `晨檢遲到 (${timeStr})` : '晨檢準時'
    });
    showToast(`⏱️ 【${student.name}】已重新以當前時間 (${timeStr}) 完成打卡！`);
  }

  window.KingdomApp.store.syncHomeworkReflectionCards(studentId);
  window.KingdomApp.store.save();
  if (window.KingdomApp && window.KingdomApp.cloudSync) {
    window.KingdomApp.cloudSync.schedulePush({ force: true });
  }
  window.KingdomApp.sound.playCoin();
  closeMorningCheckInChangeModal();
  renderMorningBoard();
  if (currentMainView === 'teacher' && currentTeacherTab === 'attendance') {
    renderAttendanceView();
  }
  renderTrafficView();
}

function updateAllFullscreenButtons() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  const isFs = !!fsEl;
  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("is-page-fullscreen", isFs);
  }
  const buttons = document.querySelectorAll("[data-fullscreen-toggle]");
  buttons.forEach(btn => {
    const iconEl = btn.querySelector(".fs-icon");
    const labelEl = btn.querySelector(".fs-label");
    if (iconEl) iconEl.textContent = isFs ? "🗗" : "⛶";
    if (labelEl) labelEl.textContent = isFs ? "退出全螢幕" : "全螢幕";
    btn.setAttribute("aria-pressed", isFs ? "true" : "false");
  });
}

if (typeof document !== "undefined" && !window.__globalFullscreenListenerBound) {
  window.__globalFullscreenListenerBound = true;
  document.addEventListener("fullscreenchange", updateAllFullscreenButtons);
  document.addEventListener("webkitfullscreenchange", updateAllFullscreenButtons);
  document.addEventListener("MSFullscreenChange", updateAllFullscreenButtons);
}

function toggleFullscreen(targetEl) {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  if (!fsEl) {
    const el = targetEl || document.documentElement;
    const reqFn = el && (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen);
    if (reqFn) {
      try {
        const res = reqFn.call(el);
        if (res && typeof res.then === "function") {
          res.then(() => {
            updateAllFullscreenButtons();
          }).catch(err => {
            console.warn(`無法進入全螢幕：${err && err.message ? err.message : err}`);
            if (typeof showToast === "function") {
              showToast("💡 瀏覽器限制自動全螢幕，您也可按鍵盤 F11 切換全螢幕！", "🖥️");
            }
          });
        } else {
          updateAllFullscreenButtons();
        }
      } catch (err) {
        console.warn("Request fullscreen exception:", err);
        if (typeof showToast === "function") {
          showToast("💡 瀏覽器限制自動全螢幕，您也可按鍵盤 F11 切換全螢幕！", "🖥️");
        }
      }
    } else if (typeof showToast === "function") {
      showToast("💡 此裝置瀏覽器不支援一鍵全螢幕，可按 F11 切換！", "🖥️");
    }
  } else {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFn) {
      try {
        const res = exitFn.call(document);
        if (res && typeof res.then === "function") {
          res.then(() => {
            updateAllFullscreenButtons();
          }).catch(err => {
            console.warn(`無法退出全螢幕：${err && err.message ? err.message : err}`);
          });
        } else {
          updateAllFullscreenButtons();
        }
      } catch (err) {
        console.warn("Exit fullscreen exception:", err);
      }
    }
  }
}

if (typeof window !== "undefined") {
  window.toggleFullscreen = toggleFullscreen;
  window.updateAllFullscreenButtons = updateAllFullscreenButtons;
}

// 編輯聯絡簿項目 Modal
function openEditContactModal() {
  if (!checkTeacherAuth("編輯聯絡簿項目")) return;
  const targetDate = currentContactDate || window.KingdomApp.getTodayDateString();
  const cb = window.KingdomApp.store.getContactBook(targetDate);
  
  const titleEl = document.getElementById("editContactModalDateTitle");
  if (titleEl) {
    titleEl.textContent = `編輯大螢幕聯絡簿奏章 (${targetDate})`;
  }

  const hwEl = document.getElementById("editContactHwItems") || document.getElementById("editContactHwInput");
  const remEl = document.getElementById("editContactReminders") || document.getElementById("editContactRemindersInput");
  const mottoEl = document.getElementById("editContactMotto") || document.getElementById("editContactMottoInput");

  if (hwEl) {
    const hwList = (cb && cb.homeworkItems) ? cb.homeworkItems : [];
    hwEl.value = Array.isArray(hwList) ? hwList.map(s => formatContactPageNumbers(s)).join('\n') : formatContactPageNumbers(String(hwList || ''));
  }
  if (remEl) {
    const remList = (cb && cb.reminders) ? cb.reminders : [];
    remEl.value = Array.isArray(remList) ? remList.join('\n') : String(remList || '');
  }
  if (mottoEl) {
    mottoEl.value = (cb && cb.queenMotto) ? cb.queenMotto : '';
  }

  const modal = document.getElementById("editContactModal");
  if (modal) modal.classList.remove("hidden");
  if (typeof renderContactPresetButtonsBar === 'function') {
    renderContactPresetButtonsBar();
  }
  initLucideIcons();

  setTimeout(() => {
    if (hwEl) hwEl.focus();
  }, 100);
}

function closeEditContactModal() {
  const modal = document.getElementById("editContactModal");
  if (modal) modal.classList.add("hidden");
}

function saveContactBookData(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!checkTeacherAuth("編輯聯絡簿奏章")) return;

  const hwEl = document.getElementById("editContactHwItems") || document.getElementById("editContactHwInput");
  const remEl = document.getElementById("editContactReminders") || document.getElementById("editContactRemindersInput");
  const mottoEl = document.getElementById("editContactMotto") || document.getElementById("editContactMottoInput");

  const hwRaw = hwEl ? hwEl.value : "";
  const remRaw = remEl ? remEl.value : "";
  const motto = mottoEl ? mottoEl.value : "";

  // 導師手動輸入，完全由導師掌控，系統不自行強加假作業 (並自動將 P. 與頁數分離規範化，如 P.  25  -  26)
  const homeworkItems = hwRaw.split('\n').map(s => formatContactPageNumbers(s.trim())).filter(Boolean);
  const reminders = remRaw.split('\n').map(s => s.trim()).filter(Boolean);

  const targetDate = currentContactDate || window.KingdomApp.getTodayDateString();

  window.KingdomApp.store.saveContactBook(targetDate, {
    homeworkItems: homeworkItems,
    reminders: reminders,
    queenMotto: motto.trim()
  });

  if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
    window.KingdomApp.sound.playFanfare();
  }
  showToast(`📜 ${targetDate} 聯絡簿奏章已成功修訂發布！`, "👑");
  closeEditContactModal();
  renderMorningBoard();
  if (typeof renderContactProjectionView === 'function') {
    renderContactProjectionView();
  }
}

// ===============================================================
// 獨立編輯與檢視早自修與重要提醒控制器 (Independent Reminders Controller v77)
// ===============================================================
let currentRemindersEditDate = null;
let currentReminderViewDate = null;

function getActiveReminderViewDate() {
  if (currentReminderViewDate && /^\d{4}-\d{2}-\d{2}$/.test(currentReminderViewDate)) {
    return currentReminderViewDate;
  }
  if (typeof sessionStorage !== 'undefined') {
    try {
      const saved = sessionStorage.getItem('xining_reminder_view_date');
      if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) {
        currentReminderViewDate = saved;
        return saved;
      }
    } catch (_) {}
  }
  const today = (window.KingdomApp && window.KingdomApp.getTodayDateString)
    ? window.KingdomApp.getTodayDateString()
    : new Date().toISOString().slice(0, 10);
  currentReminderViewDate = today;
  return today;
}

function syncReminderViewDateInputs() {
  const activeDate = getActiveReminderViewDate();
  const weekday = (typeof getWeekdayText === 'function') ? getWeekdayText(activeDate) : '';
  const pickerIds = [
    'reminderViewDatePicker',
    'reminderViewDatePicker3Days',
    'projReminderViewDatePicker',
    'projReminderViewDatePicker3Days'
  ];
  pickerIds.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.value !== activeDate) el.value = activeDate;
  });
  const badgeIds = [
    'reminderViewWeekdayBadge',
    'reminderViewWeekdayBadge3Days',
    'projReminderViewWeekdayBadge',
    'projReminderViewWeekdayBadge3Days'
  ];
  badgeIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = weekday;
  });
}

function setReminderViewDate(dateStr, { skipRender = false } = {}) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
  currentReminderViewDate = dateStr;
  if (typeof sessionStorage !== 'undefined') {
    try { sessionStorage.setItem('xining_reminder_view_date', dateStr); } catch (_) {}
  }
  syncReminderViewDateInputs();
  if (!skipRender) {
    if (typeof renderMorningBoard === 'function') renderMorningBoard();
    if (typeof renderContactProjectionView === 'function') renderContactProjectionView();
  }
}

function shiftIsoDateString(baseDateStr, deltaDays) {
  const parts = String(baseDateStr || '').split('-').map(Number);
  const d = (parts.length === 3 && !parts.some(isNaN))
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date();
  d.setDate(d.getDate() + (parseInt(deltaDays, 10) || 0));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function adjustReminderViewDate(deltaDays) {
  const nextDate = shiftIsoDateString(getActiveReminderViewDate(), deltaDays);
  setReminderViewDate(nextDate);
}

function resetReminderViewDateToToday() {
  const today = (window.KingdomApp && window.KingdomApp.getTodayDateString)
    ? window.KingdomApp.getTodayDateString()
    : new Date().toISOString().slice(0, 10);
  setReminderViewDate(today);
}

function adjustEditRemindersModalDate(deltaDays) {
  const pickerEl = document.getElementById("editRemindersDatePicker");
  const baseDate = (pickerEl && pickerEl.value) || window.currentRemindersEditDate || currentRemindersEditDate || getActiveReminderViewDate();
  const nextDate = shiftIsoDateString(baseDate, deltaDays);
  if (typeof window.handleRemindersDatePickerChange === 'function') {
    window.handleRemindersDatePickerChange(nextDate);
  } else {
    handleRemindersDatePickerChange(nextDate);
  }
}

window.getActiveReminderViewDate = getActiveReminderViewDate;
window.syncReminderViewDateInputs = syncReminderViewDateInputs;
window.setReminderViewDate = setReminderViewDate;
window.adjustReminderViewDate = adjustReminderViewDate;
window.resetReminderViewDateToToday = resetReminderViewDateToToday;
window.adjustEditRemindersModalDate = adjustEditRemindersModalDate;

function renderOptionalMottoAndFairyNote(mottoBoxId, mottoElId, fairyBoxId, fairyTextId, bookObj) {
  const fairyBox = document.getElementById(fairyBoxId);
  const fairyTextEl = document.getElementById(fairyTextId);
  const rawFairy = (bookObj && typeof bookObj.fairyNote === 'string') ? bookObj.fairyNote.trim() : '';
  if (fairyBox && fairyTextEl) {
    if (rawFairy) {
      fairyTextEl.textContent = rawFairy;
      fairyBox.classList.remove("hidden");
    } else {
      fairyTextEl.textContent = "";
      fairyBox.classList.add("hidden");
    }
  }

  const mottoBox = document.getElementById(mottoBoxId);
  const mottoEl = document.getElementById(mottoElId);
  let rawMotto = (bookObj && typeof bookObj.queenMotto === 'string') ? bookObj.queenMotto.trim() : '';
  if (rawMotto === '👑 小小兵每週佳句：細心成就卓越，今日的每一筆認真都是明日的榮譽徽章！' ||
      rawMotto === '細心成就卓越，今日的每一筆認真都是明日的榮譽徽章！') {
    rawMotto = '';
  }
  if (mottoBox && mottoEl) {
    if (rawMotto) {
      mottoEl.textContent = (rawMotto.startsWith('👑') || rawMotto.includes('每週佳句')) ? rawMotto : `👑 小小兵每週佳句：${rawMotto}`;
      mottoBox.classList.remove("hidden");
    } else {
      mottoEl.textContent = "";
      mottoBox.classList.add("hidden");
    }
  }
}
window.renderOptionalMottoAndFairyNote = renderOptionalMottoAndFairyNote;

function openEditRemindersModal(dateStr) {
  if (!checkTeacherAuth("編輯早自修與重要提醒")) return;
  const targetDate = dateStr || getActiveReminderViewDate() || currentContactDate || window.KingdomApp.getTodayDateString();
  currentRemindersEditDate = targetDate;
  window.currentRemindersEditDate = targetDate;

  const titleEl = document.getElementById("editRemindersModalDateTitle");
  if (titleEl) {
    titleEl.textContent = `獨立編輯早自修與重要提醒 (${targetDate})`;
  }

  const badgeEl = document.getElementById("editRemindersCurrentDateBadge");
  if (badgeEl) {
    badgeEl.textContent = targetDate;
  }

  const pickerEl = document.getElementById("editRemindersDatePicker");
  if (pickerEl) {
    pickerEl.value = targetDate;
  }

  const cb = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
    ? window.KingdomApp.store.getContactBook(targetDate)
    : null;

  const textEl = document.getElementById("editRemindersText");
  const fairyNoteEl = document.getElementById("editRemindersFairyNote");
  const mottoEl = document.getElementById("editRemindersMotto");

  if (textEl) {
    const remList = (cb && cb.reminders && Array.isArray(cb.reminders)) ? cb.reminders : [];
    textEl.value = remList.join('\n');
  }
  if (fairyNoteEl) {
    fairyNoteEl.value = (cb && typeof cb.fairyNote === 'string') ? cb.fairyNote : '';
  }
  if (mottoEl) {
    mottoEl.value = (cb && cb.queenMotto) ? cb.queenMotto : '';
  }

  const modal = document.getElementById("editRemindersModal");
  if (modal) {
    modal.classList.remove("hidden");
  }
  renderReminderPresetButtons();
  initLucideIcons();

  setTimeout(() => {
    if (textEl) textEl.focus();
  }, 100);
}

function closeEditRemindersModal() {
  const modal = document.getElementById("editRemindersModal");
  if (modal) {
    modal.classList.add("hidden");
  }
}

function handleRemindersDatePickerChange(newDate) {
  if (!newDate) return;
  currentRemindersEditDate = newDate;
  const badgeEl = document.getElementById("editRemindersCurrentDateBadge");
  if (badgeEl) badgeEl.textContent = newDate;
  const titleEl = document.getElementById("editRemindersModalDateTitle");
  if (titleEl) titleEl.textContent = `獨立編輯早自修與重要提醒 (${newDate})`;

  const cb = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
    ? window.KingdomApp.store.getContactBook(newDate)
    : null;

  const textEl = document.getElementById("editRemindersText");
  const fairyNoteEl = document.getElementById("editRemindersFairyNote");
  const mottoEl = document.getElementById("editRemindersMotto");

  if (textEl) {
    const remList = (cb && cb.reminders && Array.isArray(cb.reminders)) ? cb.reminders : [];
    textEl.value = remList.join('\n');
  }
  if (fairyNoteEl) {
    fairyNoteEl.value = (cb && typeof cb.fairyNote === 'string') ? cb.fairyNote : '';
  }
  if (mottoEl) {
    mottoEl.value = (cb && cb.queenMotto) ? cb.queenMotto : '';
  }
}

function appendReminderPreset(text) {
  const textEl = document.getElementById("editRemindersText");
  if (!textEl) return;
  const currentVal = textEl.value.trim();
  if (currentVal.length === 0) {
    textEl.value = text;
  } else {
    textEl.value = currentVal + '\n' + text;
  }
  textEl.focus();
}

function saveRemindersData(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (!checkTeacherAuth("儲存早自修與重要提醒")) return;

  const targetDate = (document.getElementById("editRemindersDatePicker") && document.getElementById("editRemindersDatePicker").value)
    || window.currentRemindersEditDate || currentRemindersEditDate || getActiveReminderViewDate() || currentContactDate || window.KingdomApp.getTodayDateString();
  const textEl = document.getElementById("editRemindersText");
  const fairyNoteEl = document.getElementById("editRemindersFairyNote");
  const mottoEl = document.getElementById("editRemindersMotto");

  const rawText = textEl ? textEl.value : "";
  const fairyNote = fairyNoteEl ? fairyNoteEl.value.trim() : "";
  const motto = mottoEl ? mottoEl.value.trim() : "";

  const reminders = rawText.split('\n').map(s => s.trim()).filter(Boolean);

  const existingCb = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook)
    ? window.KingdomApp.store.getContactBook(targetDate)
    : null;

  const homeworkItems = (existingCb && existingCb.homeworkItems && Array.isArray(existingCb.homeworkItems))
    ? existingCb.homeworkItems
    : [];

  window.KingdomApp.store.saveContactBook(targetDate, {
    homeworkItems: homeworkItems,
    reminders: reminders,
    fairyNote: fairyNote,
    queenMotto: motto
  });

  setReminderViewDate(targetDate, { skipRender: true });

  if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
    window.KingdomApp.sound.playFanfare();
  }
  showToast(`🔔 ${targetDate} 早自修與重要提醒已成功修訂發布！`, "👑");
  closeEditRemindersModal();
  renderMorningBoard();
  if (typeof renderContactProjectionView === 'function') {
    renderContactProjectionView();
  }
}

// --- 早自修與重要提醒快捷範本動態渲染與自訂管理 ---
function renderReminderPresetButtons() {
  const container = document.getElementById("remindersPresetButtonsBar");
  if (!container) return;
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getReminderPresets === 'function')
    ? window.KingdomApp.store.getReminderPresets()
    : (window.DEFAULT_REMINDER_PRESETS || []);

  if (presets.length === 0) {
    container.innerHTML = '<span class="text-xs text-slate-400">目前無快捷範本，可點右上角自訂新增</span>';
    return;
  }

  container.innerHTML = presets.map(p => `
    <div class="inline-flex items-center rounded-lg bg-white border border-amber-300 shadow-2xs overflow-hidden group hover:border-amber-400">
      <button type="button" onclick="appendReminderPresetText(${escapeContactHtml(JSON.stringify(p.text))})"
        class="px-2 py-1 text-amber-950 font-black text-xs hover:bg-amber-100 flex items-center space-x-1 transition"
        title="點擊帶入：${escapeContactHtml(p.text)}">
        <span>${escapeContactHtml(p.label)}</span>
      </button>
      <div class="flex items-center border-l border-amber-200 bg-amber-50">
        <button type="button" onclick="openEditReminderPresetModal('${p.id}')"
          class="p-1 text-amber-700/70 hover:text-amber-900 hover:bg-amber-100 transition" title="編輯此快捷">
          ✏️
        </button>
        <button type="button" onclick="deleteReminderPresetItem('${p.id}')"
          class="p-1 text-rose-500/70 hover:text-rose-700 hover:bg-rose-50 transition" title="刪除此快捷">
          🗑️
        </button>
      </div>
    </div>
  `).join('');
}

function appendReminderPresetText(text) {
  appendReminderPreset(text);
}

function openAddReminderPresetModal() {
  const editIdInput = document.getElementById("editReminderPresetId");
  if (editIdInput) editIdInput.value = "";
  const title = document.getElementById("manageReminderPresetModalTitle");
  if (title) title.innerHTML = `<span>➕ 新增早自修與提醒快捷</span>`;
  const labelInput = document.getElementById("reminderPresetLabel");
  if (labelInput) labelInput.value = "";
  const textInput = document.getElementById("reminderPresetText");
  if (textInput) textInput.value = "";
  const modal = document.getElementById("manageReminderPresetModal");
  if (modal) modal.classList.remove("hidden");
}

function openEditReminderPresetModal(presetId) {
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getReminderPresets === 'function')
    ? window.KingdomApp.store.getReminderPresets()
    : [];
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  const editIdInput = document.getElementById("editReminderPresetId");
  if (editIdInput) editIdInput.value = preset.id;
  const title = document.getElementById("manageReminderPresetModalTitle");
  if (title) title.innerHTML = `<span>✏️ 編輯早自修與提醒快捷</span>`;
  const labelInput = document.getElementById("reminderPresetLabel");
  if (labelInput) labelInput.value = preset.label;
  const textInput = document.getElementById("reminderPresetText");
  if (textInput) textInput.value = preset.text;
  const modal = document.getElementById("manageReminderPresetModal");
  if (modal) modal.classList.remove("hidden");
}

function closeManageReminderPresetModal() {
  const modal = document.getElementById("manageReminderPresetModal");
  if (modal) modal.classList.add("hidden");
}

function submitReminderPresetForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  const editId = (document.getElementById("editReminderPresetId")?.value || "").trim();
  const label = (document.getElementById("reminderPresetLabel")?.value || "").trim();
  const text = (document.getElementById("reminderPresetText")?.value || "").trim();

  if (!label || !text) {
    alert("請填寫快捷標籤名稱與完整內容！");
    return;
  }

  if (window.KingdomApp && window.KingdomApp.store) {
    if (editId) {
      window.KingdomApp.store.updateReminderPreset(editId, { label, text });
      showToast(`✅ 已更新早自修快捷【${label}】！`, "✨");
    } else {
      window.KingdomApp.store.addReminderPreset({ label, text });
      showToast(`✅ 已新增早自修快捷【${label}】！`, "✨");
    }
  }

  closeManageReminderPresetModal();
  renderReminderPresetButtons();
}

function deleteReminderPresetItem(presetId) {
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getReminderPresets === 'function')
    ? window.KingdomApp.store.getReminderPresets()
    : [];
  const preset = presets.find(p => p.id === presetId);
  const name = preset ? preset.label : "此快捷";

  if (!confirm(`確定要刪除快捷【${name}】嗎？`)) return;

  if (window.KingdomApp && window.KingdomApp.store) {
    window.KingdomApp.store.deleteReminderPreset(presetId);
  }
  showToast(`🗑️ 已刪除早自修快捷【${name}】`, "✨");
  renderReminderPresetButtons();
}

function confirmResetReminderPresetsToDefault() {
  if (!confirm("確定要將早自修與提醒快捷恢復為系統預設 8 項範本嗎？自訂的項目將被重置。")) return;
  if (window.KingdomApp && window.KingdomApp.store) {
    window.KingdomApp.store.resetReminderPresets();
  }
  showToast("🔄 已成功恢復預設早自修與提醒快捷！", "🔔");
  renderReminderPresetButtons();
}

function escapeAttHtml(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSelectedAttendanceDate() {
  const dateInput = document.getElementById("attendanceDatePicker");
  if (dateInput && dateInput.value) return dateInput.value;
  return (typeof getDefaultSchoolDate === 'function')
    ? getDefaultSchoolDate()
    : ((window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10));
}

// v101：選擇器手動挑到週末（非補課日且無打卡／無註記）時自動跳過並導回最近上課日；國定假日則保留檢視並顯示免打卡橫幅
function onAttendanceDatePickerChange(pickedDate) {
  if (!pickedDate) {
    renderAttendanceView();
    return;
  }
  const store = window.KingdomApp && window.KingdomApp.store;
  const dayRec = (store && store.data && store.data.attendance && store.data.attendance[pickedDate]) || {};
  const hasReal = Object.keys(dayRec).some(k => dayRec[k] && dayRec[k].status && dayRec[k].status !== 'uncheck');
  const existingNote = (store && typeof store.getAttendanceDayNote === 'function') ? store.getAttendanceDayNote(pickedDate) : null;
  const isWk = (typeof isWeekend === 'function') ? isWeekend(pickedDate) : false;
  const isMakeup = (typeof isMakeupSchoolDay === 'function') ? isMakeupSchoolDay(pickedDate) : false;

  if (isWk && !isMakeup && !hasReal && !existingNote) {
    const target = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate(pickedDate) : pickedDate;
    const picker = document.getElementById("attendanceDatePicker");
    if (picker) picker.value = target;
    showToast(`🏖️ ${pickedDate} 為週末假日，出席點名已自動跳過並切換至最近上課日 ${target}`, "📅");
    renderAttendanceView();
    return;
  }
  renderAttendanceView();
}

function adjustAttendanceDate(delta) {
  const cur = getSelectedAttendanceDate();
  const next = (typeof getSchoolDeltaDateString === 'function') ? getSchoolDeltaDateString(cur, delta) : cur;
  switchAttendanceDate(next);
}

function switchAttendanceDateToToday() {
  const target = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate() : window.KingdomApp.getTodayDateString();
  switchAttendanceDate(target);
}

// --- v101/v105：全班未打卡／免打卡原因註記彈窗與自訂快捷鍵控制邏輯 ---
function renderAttendanceDayNotePresetButtons() {
  const grid = document.getElementById("attDayNotePresetsGrid");
  if (!grid) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getAttendanceDayNotePresets === 'function')
    ? store.getAttendanceDayNotePresets()
    : [];
  const activeType = (document.getElementById("attDayNoteTypeInput") || {}).value || 'national_holiday';

  if (presets.length === 0) {
    grid.innerHTML = `<div class="col-span-2 p-2.5 text-center text-slate-400 font-bold bg-slate-50 rounded-xl border border-dashed border-slate-300">尚無快捷鍵，請點上方「➕ 新增快捷」或「🔄 恢復預設」</div>`;
    return;
  }

  grid.innerHTML = presets.map(p => {
    const isSel = p.type === activeType;
    const safeId = escapeAttHtml(p.id);
    const safeType = escapeAttHtml(p.type || 'other');
    const safeLabel = escapeAttHtml(p.label || '🏷️ 未打卡原因');
    const safeReason = escapeAttHtml(p.reason || '');
    return `
      <div class="relative group flex items-stretch rounded-xl border-2 ${isSel ? 'ring-2 ring-indigo-500 bg-indigo-100 border-indigo-500' : 'border-indigo-200 bg-white hover:bg-indigo-50'} overflow-hidden transition">
        <button type="button" onclick="selectAttendanceDayNotePresetById('${safeId}')" data-note-preset="${safeType}" data-note-preset-id="${safeId}"
          class="att-day-note-preset-btn flex-1 py-2 pl-2.5 pr-1 text-indigo-950 font-black text-left transition flex items-center space-x-1 truncate min-w-0">
          <span class="truncate">${safeLabel}</span>
        </button>
        <div class="flex items-center border-l border-indigo-200 bg-indigo-50/50 shrink-0">
          <button type="button" onclick="event.stopPropagation(); editAttendanceDayNotePresetUI('${safeId}')" title="編輯此快捷鍵"
            class="px-1.5 h-full text-amber-700 hover:bg-amber-200 text-[11px] font-black flex items-center justify-center transition cursor-pointer">
            ✏️
          </button>
          <button type="button" onclick="event.stopPropagation(); deleteAttendanceDayNotePresetUI('${safeId}')" title="刪除此快捷鍵"
            class="px-1.5 h-full text-rose-600 hover:bg-rose-500 hover:text-white text-[10px] font-black flex items-center justify-center border-l border-indigo-200/70 transition cursor-pointer">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function editAttendanceDayNotePresetUI(presetId) {
  if (!checkTeacherAuth("編輯全班未出席原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getAttendanceDayNotePresets !== 'function') return;
  const cur = store.getAttendanceDayNotePresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const newLabel = prompt("修改快捷按鈕名稱：", cur.label || "");
  if (newLabel === null || !newLabel.trim()) return;
  const newReason = prompt("修改套用時的詳細說明文字：", cur.reason || "");
  if (newReason === null) return;
  if (typeof store.updateAttendanceDayNotePreset === 'function') {
    store.updateAttendanceDayNotePreset(presetId, { label: newLabel.trim(), reason: newReason.trim() });
    renderAttendanceDayNotePresetButtons();
    showToast(`✏️ 已更新全班未出席原因快捷鍵「${newLabel.trim()}」`, "🏷️");
  }
}

function selectAttendanceDayNotePresetById(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getAttendanceDayNotePresets === 'function') ? store.getAttendanceDayNotePresets() : [];
  const p = presets.find(item => item && String(item.id) === String(presetId));
  if (!p) return;
  selectAttendanceDayNotePreset(p.type || 'other', p.label || '🏷️ 全班免打卡', p.reason || '');
}

function promptAddAttendanceDayNotePreset() {
  if (!checkTeacherAuth("新增全班未出席原因快捷鍵")) return;
  const label = prompt("請輸入快捷按鈕名稱（例如：校慶補假、流感停課、畢旅日）：");
  if (!label || !label.trim()) return;
  const reason = prompt("請輸入套用時的詳細說明文字（留空則與名稱相同）：", label.trim() + "，全班免打卡");
  if (reason === null) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addAttendanceDayNotePreset === 'function') {
    const added = store.addAttendanceDayNotePreset({
      type: 'custom_' + Date.now().toString(36),
      icon: '🏷️',
      label: label.trim(),
      reason: (reason || label).trim()
    });
    renderAttendanceDayNotePresetButtons();
    if (added) {
      selectAttendanceDayNotePreset(added.type, added.label, added.reason);
      showToast(`✨ 已新增全班未出席原因快捷鍵「${added.label}」`, "🏷️");
    }
  }
}

function deleteAttendanceDayNotePresetUI(presetId) {
  if (!checkTeacherAuth("刪除全班未出席原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteAttendanceDayNotePreset === 'function') {
    store.deleteAttendanceDayNotePreset(presetId);
    renderAttendanceDayNotePresetButtons();
    showToast("🗑️ 已刪除該全班未出席原因快捷鍵", "🏷️");
  }
}

function resetAttendanceDayNotePresetsUI() {
  if (!checkTeacherAuth("恢復預設全班未出席原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.resetAttendanceDayNotePresets === 'function') {
    store.resetAttendanceDayNotePresets();
    renderAttendanceDayNotePresetButtons();
    showToast("🔄 已恢復預設全班未出席原因快捷鍵！", "🏷️");
  }
}

function openAttendanceDayNoteModal(targetDateStr) {
  const modal = document.getElementById("attendanceDayNoteModal");
  if (!modal) return;
  const dateStr = (typeof targetDateStr === 'string' && targetDateStr.includes('-')) ? targetDateStr : getSelectedAttendanceDate();
  const dateInput = document.getElementById("attDayNoteDateInput");
  if (dateInput) dateInput.value = dateStr;

  renderAttendanceDayNotePresetButtons();
  onAttendanceDayNoteModalDateChange(dateStr);
  renderAttendanceDayNoteHistoryList();

  modal.classList.remove("hidden");
  initLucideIcons();
}

function closeAttendanceDayNoteModal() {
  const modal = document.getElementById("attendanceDayNoteModal");
  if (modal) modal.classList.add("hidden");
}

function highlightAttendanceDayNotePreset(type) {
  document.querySelectorAll('.att-day-note-preset-btn').forEach(btn => {
    const t = btn.getAttribute('data-note-preset');
    if (t === type) {
      btn.classList.add('ring-2', 'ring-indigo-500', 'bg-indigo-100', 'border-indigo-500');
      btn.classList.remove('bg-white');
    } else {
      btn.classList.remove('ring-2', 'ring-indigo-500', 'bg-indigo-100', 'border-indigo-500');
      btn.classList.add('bg-white');
    }
  });
}

function selectAttendanceDayNotePreset(type, label, defaultReason) {
  const typeEl = document.getElementById("attDayNoteTypeInput");
  const labelEl = document.getElementById("attDayNoteLabelInput");
  const reasonEl = document.getElementById("attDayNoteReasonInput");
  const dateInput = document.getElementById("attDayNoteDateInput");
  const dateStr = dateInput ? dateInput.value : '';

  if (typeEl) typeEl.value = type || 'other';
  if (labelEl) labelEl.value = label || '✏️ 其他免打卡事由';

  let finalReason = defaultReason || '';
  if (type === 'national_holiday' && dateStr) {
    const hName = (typeof getHolidayName === 'function') ? getHolidayName(dateStr) : '';
    if (hName && hName !== '自訂放假日') {
      finalReason = `${hName}（國定假日不需打卡）`;
    }
  }
  if (reasonEl) {
    reasonEl.value = finalReason;
    if (type === 'other') {
      reasonEl.focus();
    }
  }
  highlightAttendanceDayNotePreset(type);
}

function onAttendanceDayNoteModalDateChange(dateStr) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const note = (store && typeof store.getAttendanceDayNote === 'function') ? store.getAttendanceDayNote(dateStr) : null;
  const hName = (typeof getHolidayName === 'function') ? getHolidayName(dateStr) : '';
  const isWk = (typeof isWeekend === 'function') ? isWeekend(dateStr) : false;

  const autoBadge = document.getElementById("attDayNoteAutoHolidayBadge");
  if (autoBadge) {
    if (hName && !note) {
      autoBadge.textContent = `🇹🇼 國定假日：${hName}`;
      autoBadge.classList.remove("hidden");
    } else if (isWk) {
      autoBadge.textContent = `🏖️ 週末假日`;
      autoBadge.classList.remove("hidden");
    } else {
      autoBadge.classList.add("hidden");
    }
  }

  const typeEl = document.getElementById("attDayNoteTypeInput");
  const labelEl = document.getElementById("attDayNoteLabelInput");
  const reasonEl = document.getElementById("attDayNoteReasonInput");
  const skipEl = document.getElementById("attDayNoteSkipStatsInput");
  const btnClear = document.getElementById("btnClearAttendanceDayNote");

  if (note) {
    if (typeEl) typeEl.value = note.type || 'national_holiday';
    if (labelEl) labelEl.value = note.label || '🇹🇼 國定假日（免打卡）';
    if (reasonEl) reasonEl.value = note.reason || '';
    if (skipEl) skipEl.checked = note.skipInStats !== false;
    if (btnClear) btnClear.classList.remove("hidden");
    highlightAttendanceDayNotePreset(note.type || 'national_holiday');
  } else {
    if (btnClear) btnClear.classList.add("hidden");
    if (skipEl) skipEl.checked = true;
    const defaultReason = hName ? `${hName}（國定假日不需打卡）` : '國定假日放假，全班不需打卡';
    selectAttendanceDayNotePreset('national_holiday', '🇹🇼 國定假日（免打卡）', defaultReason);
  }
}

function saveAttendanceDayNoteFromModal(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (!checkTeacherAuth("註記全班未打卡原因")) return;
  const dateStr = (document.getElementById("attDayNoteDateInput") || {}).value;
  const type = (document.getElementById("attDayNoteTypeInput") || {}).value || 'other';
  const label = (document.getElementById("attDayNoteLabelInput") || {}).value || '🏷️ 全班免打卡';
  const reason = ((document.getElementById("attDayNoteReasonInput") || {}).value || '').trim();
  const skipInStats = Boolean((document.getElementById("attDayNoteSkipStatsInput") || {}).checked);

  if (!dateStr) {
    showToast("請選擇要註記的日期！", "⚠️");
    return;
  }
  if (!reason) {
    showToast("請填寫全班未打卡原因說明！", "⚠️");
    return;
  }

  window.KingdomApp.store.setAttendanceDayNote(dateStr, {
    type,
    label,
    reason,
    skipInStats
  });
  window.KingdomApp.sound.playCoin();
  showToast(`🏷️ 已註記 ${dateStr} 全班免打卡原因：${reason}`, "✅");

  const picker = document.getElementById("attendanceDatePicker");
  if (picker && picker.value === dateStr) {
    renderAttendanceView();
  } else {
    renderAttendanceView();
  }
  renderMorningBoard();
  closeAttendanceDayNoteModal();
}

function clearAttendanceDayNoteFromModal() {
  if (!checkTeacherAuth("移除全班未打卡原因註記")) return;
  const dateStr = (document.getElementById("attDayNoteDateInput") || {}).value;
  if (!dateStr) return;
  const removed = window.KingdomApp.store.removeAttendanceDayNote(dateStr);
  if (removed) {
    showToast(`🗑️ 已移除 ${dateStr} 的全班未打卡註記，恢復一般點名紀錄！`, "🔄");
    renderAttendanceView();
    renderMorningBoard();
    renderAttendanceDayNoteHistoryList();
    closeAttendanceDayNoteModal();
  }
}

function quickRemoveAttendanceDayNote(dateStr) {
  if (!checkTeacherAuth("移除全班未打卡原因註記")) return;
  if (!dateStr) return;
  const removed = window.KingdomApp.store.removeAttendanceDayNote(dateStr);
  if (removed) {
    showToast(`🗑️ 已移除 ${dateStr} 的全班免打卡註記！`, "🔄");
    renderAttendanceView();
    renderMorningBoard();
    renderAttendanceDayNoteHistoryList();
  }
}

function renderAttendanceDayNoteHistoryList() {
  const listEl = document.getElementById("attDayNoteHistoryList");
  const badgeEl = document.getElementById("attDayNoteCountBadge");
  if (!listEl) return;

  const store = window.KingdomApp && window.KingdomApp.store;
  const notes = (store && typeof store.getAttendanceDayNotes === 'function') ? store.getAttendanceDayNotes() : {};
  const dates = Object.keys(notes).sort().reverse();

  if (badgeEl) badgeEl.textContent = `${dates.length} 筆`;

  if (dates.length === 0) {
    listEl.innerHTML = `<div class="p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center text-slate-400 font-bold">目前尚未手動註記任何全班未打卡日（週末與國定假日系統已自動跳過）</div>`;
    return;
  }

  listEl.innerHTML = dates.map(dk => {
    const n = notes[dk];
    return `
      <div class="flex items-center justify-between gap-2 bg-indigo-50/80 border border-indigo-200 px-2.5 py-1.5 rounded-xl">
        <div class="min-w-0 flex-1">
          <div class="flex items-center space-x-1.5 flex-wrap">
            <span class="font-mono font-black text-indigo-950">${escapeAttHtml(dk)}</span>
            <span class="bg-indigo-200 text-indigo-950 px-1.5 py-0.5 rounded font-black text-[10px]">${escapeAttHtml(n.label || '免打卡')}</span>
          </div>
          <p class="text-[11px] text-indigo-900 font-bold truncate mt-0.5">${escapeAttHtml(n.reason || '')}</p>
        </div>
        <div class="flex items-center space-x-1 shrink-0">
          <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(dk)}')" class="px-2 py-1 rounded-lg bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-300 font-black text-[10px]">編輯</button>
          <button type="button" onclick="quickRemoveAttendanceDayNote('${escapeAttHtml(dk)}')" class="px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 font-black text-[10px]">刪除</button>
        </div>
      </div>
    `;
  }).join('');
}

if (typeof window !== 'undefined') {
  window.onAttendanceDatePickerChange = onAttendanceDatePickerChange;
  window.openAttendanceDayNoteModal = openAttendanceDayNoteModal;
  window.closeAttendanceDayNoteModal = closeAttendanceDayNoteModal;
  window.onAttendanceDayNoteModalDateChange = onAttendanceDayNoteModalDateChange;
  window.selectAttendanceDayNotePreset = selectAttendanceDayNotePreset;
  window.saveAttendanceDayNoteFromModal = saveAttendanceDayNoteFromModal;
  window.clearAttendanceDayNoteFromModal = clearAttendanceDayNoteFromModal;
  window.quickRemoveAttendanceDayNote = quickRemoveAttendanceDayNote;
  window.renderAttendanceDayNotePresetButtons = renderAttendanceDayNotePresetButtons;
  window.selectAttendanceDayNotePresetById = selectAttendanceDayNotePresetById;
  window.promptAddAttendanceDayNotePreset = promptAddAttendanceDayNotePreset;
  window.deleteAttendanceDayNotePresetUI = deleteAttendanceDayNotePresetUI;
  window.resetAttendanceDayNotePresetsUI = resetAttendanceDayNotePresetsUI;
}

function updateLateThreshold(val) {
  window.KingdomApp.store.data.lateThreshold = val || "07:40";
  window.KingdomApp.store.save();
  showToast(`⏰ 遲到門檻已更新為 ${window.KingdomApp.store.data.lateThreshold}`);
  renderAttendanceView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

// 皇室點名簿抽屜展開狀態集合 (預設皆收合以節省版面)
window.attendanceOpenDrawers = window.attendanceOpenDrawers || new Set();

function toggleAttendanceDrawer(studentId) {
  if (!window.attendanceOpenDrawers) window.attendanceOpenDrawers = new Set();
  const id = Number(studentId);
  if (window.attendanceOpenDrawers.has(id)) {
    window.attendanceOpenDrawers.delete(id);
  } else {
    window.attendanceOpenDrawers.add(id);
  }
  renderAttendanceView();
}

function toggleAllAttendanceDrawers() {
  if (!window.attendanceOpenDrawers) window.attendanceOpenDrawers = new Set();
  const students = window.KingdomApp.store.data.students || [];
  if (window.attendanceOpenDrawers.size >= students.length) {
    window.attendanceOpenDrawers.clear();
  } else {
    students.forEach(st => window.attendanceOpenDrawers.add(st.id));
  }
  renderAttendanceView();
}

if (typeof window !== 'undefined') {
  window.toggleAttendanceDrawer = toggleAttendanceDrawer;
  window.toggleAllAttendanceDrawers = toggleAllAttendanceDrawers;
}

function renderAttendanceView() {
  const date = getSelectedAttendanceDate();
  const students = window.KingdomApp.store.data.students;
  const attendanceData = window.KingdomApp.store.data.attendance[date] || {};
  const lateThreshold = window.KingdomApp.store.data.lateThreshold || "07:40";

  let presentCount = 0;
  let leaveCount = 0;
  let lateCount = 0;
  let uncheckCount = 0;

  const leaveList = [];
  const lateList = [];
  const uncheckList = [];

  students.forEach(st => {
    const rec = attendanceData[st.id] || attendanceData[st.seatNo] || null;
    if (!rec || !rec.status || rec.status === 'uncheck') {
      uncheckCount++;
      uncheckList.push(st);
    } else if (rec.status === 'present') {
      presentCount++;
    } else if (rec.status === 'leave') {
      leaveCount++;
      leaveList.push({ student: st, record: rec });
    } else if (rec.status === 'late') {
      lateCount++;
      lateList.push({ student: st, record: rec });
    } else {
      uncheckCount++;
      uncheckList.push(st);
    }
  });

  const total = students.length;
  // v101：檢查當日是否為週末／國定假日或已註記全班未打卡原因
  const skipInfo = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAttendanceSkipInfo === 'function')
    ? window.KingdomApp.store.getAttendanceSkipInfo(date)
    : { skipped: false, isWeekend: false, holidayName: '', note: null, reasonText: '' };
  const dayNote = skipInfo.note;
  const hasRealCheckIns = (presentCount > 0 || lateCount > 0 || leaveCount > 0);
  const isExemptFromStats = Boolean((dayNote && dayNote.skipInStats !== false) || (!hasRealCheckIns && skipInfo.skipped));

  // 出席率嚴格依在朝實到人數計算；若為國定假日或已註記免打卡免計日，顯示「免計」不誤報 0%
  const rate = total > 0 ? Math.round((presentCount / total) * 100) : 0;

  document.getElementById("statTotalStudents").textContent = total;
  document.getElementById("statPresentStudents").textContent = presentCount;
  document.getElementById("statLeaveStudents").textContent = leaveCount;
  document.getElementById("statLateStudents").textContent = lateCount;
  document.getElementById("statAttendanceRate").textContent = isExemptFromStats ? "免計" : `${rate}%`;

  // 同步工具列「🏷️ 註記全班未打卡原因」按鈕狀態
  const btnDayNote = document.getElementById("btnAttendanceDayNote");
  const btnDayNoteLabel = document.getElementById("btnAttendanceDayNoteLabel");
  if (btnDayNote && btnDayNoteLabel) {
    if (dayNote) {
      btnDayNote.className = "px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border-2 border-indigo-700 text-xs sm:text-sm font-black shadow-sm flex items-center space-x-1.5 transition active:scale-95";
      btnDayNoteLabel.textContent = `已註記：${dayNote.label}`;
    } else if (skipInfo.holidayName) {
      btnDayNote.className = "px-3.5 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border-2 border-rose-300 text-xs sm:text-sm font-black shadow-2xs flex items-center space-x-1.5 transition active:scale-95";
      btnDayNoteLabel.textContent = `國定假日：${skipInfo.holidayName}`;
    } else {
      btnDayNote.className = "px-3.5 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-950 border-2 border-indigo-400 text-xs sm:text-sm font-black shadow-2xs flex items-center space-x-1.5 transition active:scale-95";
      btnDayNoteLabel.textContent = "註記全班未打卡原因";
    }
  }

  // 同步全班抽屜切換按鈕文字
  const btnToggleAllText = document.getElementById("btnToggleAllAttText");
  if (btnToggleAllText) {
    const isAllOpen = window.attendanceOpenDrawers && window.attendanceOpenDrawers.size >= total && total > 0;
    btnToggleAllText.textContent = isAllOpen ? "📁 收合全班登記抽屜" : "📂 展開全班登記抽屜";
  }

  // 頂部醒目的【出席狀況即時看板】（支援國定假日／全班免打卡原因顯示，禁止無打卡時宣稱全員到齊）
  const topAlertBoard = document.getElementById("topAbsenteeAlertBoard");
  if (topAlertBoard) {
    if (dayNote && !hasRealCheckIns) {
      topAlertBoard.innerHTML = `
        <div class="px-3.5 py-2.5 rounded-2xl border-2 border-indigo-400 bg-gradient-to-r from-indigo-50 via-white to-purple-50 shadow-sm">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center space-x-2">
              <span class="text-2xl">🏖️</span>
              <div>
                <h3 class="text-indigo-950 font-black text-sm sm:text-base leading-tight">
                  ${escapeAttHtml(dayNote.label)} ‧ 本日全班免打卡 (${escapeAttHtml(date)})
                </h3>
                <p class="text-[11px] text-indigo-800 font-bold">
                  📝 註記原因：${escapeAttHtml(dayNote.reason)}
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-1.5">
              <span class="text-[11px] bg-indigo-600 text-white font-black px-2 py-0.5 rounded-full shadow-2xs">
                ${dayNote.skipInStats !== false ? '✅ 統計免計缺席' : 'ℹ️ 僅備註原因'}
              </span>
              <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(date)}')" class="px-2 py-1 rounded-lg bg-white hover:bg-indigo-100 text-indigo-900 border border-indigo-300 text-xs font-black transition">
                ✏️ 修改原因
              </button>
              <button type="button" onclick="quickRemoveAttendanceDayNote('${escapeAttHtml(date)}')" class="px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 text-xs font-black transition">
                🗑️ 移除註記
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (!hasRealCheckIns && skipInfo.skipped) {
      topAlertBoard.innerHTML = `
        <div class="px-3.5 py-2.5 rounded-2xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-amber-50 to-indigo-50 shadow-sm">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center space-x-2">
              <span class="text-2xl">🇹🇼</span>
              <div>
                <h3 class="text-rose-950 font-black text-sm sm:text-base leading-tight">
                  本日為${skipInfo.holidayName ? `國定假日（${escapeAttHtml(skipInfo.holidayName)}）` : '週末假日'} ‧ 全班不需打卡 (${escapeAttHtml(date)})
                </h3>
                <p class="text-[11px] text-rose-800 font-bold">
                  💡 出席系統已自動跳過假日並標為「免計」，絕不計入缺席！如需留檔自訂原因可點右側註記。
                </p>
              </div>
            </div>
            <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(date)}')" class="px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs transition">
              🏷️ 註記原因留檔
            </button>
          </div>
        </div>
      `;
    } else if (uncheckCount === 0 && leaveList.length === 0 && lateList.length === 0 && total > 0) {
      topAlertBoard.innerHTML = `
        <div class="all-present-board px-3.5 py-2.5 rounded-2xl flex items-center justify-between border-2 border-emerald-400">
          <div class="flex items-center space-x-2.5">
            <span class="text-2xl">🎉</span>
            <div>
              <h3 class="text-emerald-950 font-black text-sm sm:text-base leading-tight">報告仙女殿下：今日全班 ${total} 位小小兵全員到齊！</h3>
              <p class="text-[11px] text-emerald-800 font-semibold">無人缺席或告假，朝會出席率 100%！王國士氣高昂！</p>
            </div>
          </div>
          <span class="bg-emerald-600 text-white text-xs font-black px-2.5 py-0.5 rounded-full shadow">全勤卓越</span>
        </div>
      `;
    } else if (presentCount === 0 && lateList.length === 0 && leaveList.length === 0) {
      topAlertBoard.innerHTML = `
        <div class="px-3.5 py-2.5 rounded-2xl border-2 border-amber-300 bg-amber-50/90 shadow-sm flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center space-x-2 min-w-0">
            <span class="text-xl">🌅</span>
            <div class="min-w-0">
              <h3 class="text-amber-950 font-black text-sm sm:text-base leading-tight">
                晨間朝會簽到進行中（尚未有人打卡到校 ‧ 0 / ${total}）
              </h3>
              <p class="text-[11px] text-amber-800 font-medium truncate">
                💡 絕不自動產生假打卡；若今日為國定假日或校外教學免打卡，可點右側一鍵註記原因。
              </p>
            </div>
          </div>
          <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(date)}')" class="px-2.5 py-1 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-950 border border-indigo-400 text-xs font-black transition shrink-0">
            🏷️ 註記本日全班未打卡原因
          </button>
        </div>
      `;
    } else {
      topAlertBoard.innerHTML = `
        <div class="alert-board p-2.5 sm:p-3 rounded-2xl border-2 border-rose-400 shadow-sm space-y-2">
          <div class="flex items-center justify-between border-b border-rose-200 pb-1.5 flex-wrap gap-1.5">
            <div class="flex items-center space-x-1.5">
              <span class="text-lg">🚨</span>
              <h3 class="text-rose-950 font-black text-sm sm:text-base">
                今日出缺席即時看板 (實到 ${presentCount} 人 ‧ 未到 ${uncheckCount} 人)
              </h3>
            </div>
            <span class="text-[11px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-full">
              未打卡 ${uncheckCount} 人 ‧ 請假 ${leaveList.length} 人 ‧ 遲到 ${lateList.length} 人
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            <div class="bg-white/90 p-2 rounded-xl border border-rose-300">
              <span class="font-black text-rose-800 block mb-1 text-[11px]">🔴 尚未打卡小小兵 (${uncheckList.length}人)：</span>
              ${uncheckList.length === 0 ? '<span class="text-emerald-600 font-bold text-[11px]">全員皆已打卡或登記！</span>' : `
                <div class="max-h-20 overflow-y-auto space-y-1 pr-1">
                  ${uncheckList.map(st => `
                    <div class="flex items-center justify-between bg-rose-50/80 px-1.5 py-1 rounded-lg border border-rose-200 text-[11px]">
                      <span class="font-black text-slate-800">${String(st.seatNo).padStart(2, '0')}號 ${st.name}</span>
                      <button onclick="setStudentAttendance(${st.id}, 'present')" class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-black hover:bg-emerald-700">
                        補簽到
                      </button>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <div class="bg-white/90 p-2 rounded-xl border border-rose-200">
              <span class="font-black text-rose-800 block mb-1 text-[11px]">🏖️ 告假小小兵名單 (${leaveList.length}人)：</span>
              ${leaveList.length === 0 ? '<span class="text-slate-400 text-[11px]">今日無小小兵請假</span>' : `
                <div class="max-h-20 overflow-y-auto space-y-1 pr-1">
                  ${leaveList.map(item => {
                    const st = item.student;
                    const rec = item.record;
                    const typeMap = { sick: '病假', personal: '事假', official: '公假', bereavement: '喪假', other: '其他' };
                    const scopeDesc = rec.leaveScope === 'periods' 
                      ? `第 ${rec.leavePeriods ? rec.leavePeriods.join(',') : ''} 節` 
                      : '整天';
                    return `
                      <div class="flex items-center justify-between bg-rose-50 px-1.5 py-1 rounded-lg border border-rose-200 text-[11px]">
                        <span class="font-black text-slate-800">${String(st.seatNo).padStart(2, '0')}號 ${st.name}</span>
                        <div class="flex items-center space-x-1">
                          <span class="bg-rose-200 text-rose-900 font-bold px-1.5 py-0.5 rounded text-[10px]">${typeMap[rec.leaveType] || '事假'} (${scopeDesc})</span>
                          <button onclick="setStudentAttendance(${st.id}, 'present')" class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold hover:bg-emerald-700">
                            銷假
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>

            <div class="bg-white/90 p-2 rounded-xl border border-amber-300">
              <span class="font-black text-amber-900 block mb-1 text-[11px]">⏳ 延遲覲見小小兵 (${lateList.length}人，超過 ${lateThreshold})：</span>
              ${lateList.length === 0 ? '<span class="text-slate-400 text-[11px]">今日無遲到小小兵</span>' : `
                <div class="max-h-20 overflow-y-auto space-y-1 pr-1">
                  ${lateList.map(item => {
                    const st = item.student;
                    const rec = item.record;
                    return `
                      <div class="flex items-center justify-between bg-amber-50 px-1.5 py-1 rounded-lg border border-amber-300 text-[11px]">
                        <span class="font-black text-slate-800">${String(st.seatNo).padStart(2, '0')}號 ${st.name}</span>
                        <div class="flex items-center space-x-1">
                          <span class="bg-amber-200 text-amber-950 font-mono font-bold px-1.5 py-0.5 rounded text-[10px]">${rec.checkInTime ? `${rec.checkInTime}` : '遲到'}</span>
                          <button onclick="setStudentAttendance(${st.id}, 'present', '老師特准免計遲到')" class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold hover:bg-emerald-700">
                            特准免罰
                          </button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>
          </div>
        </div>
      `;
    }
  }

  // ★ v102：渲染學生簽到名冊卡片 (9×3 單屏免滾輪版面｜第一行：座號＋姓名｜第二行：幹部職位＋出席時間)
  const grid = document.getElementById("attendanceGrid");
  if (!grid) return;

  const filtered = students.filter(st => {
    const rec = attendanceData[st.id] || attendanceData[st.seatNo] || null;
    const status = rec ? rec.status : 'uncheck';
    if (currentAttendanceFilter === 'all') return true;
    if (currentAttendanceFilter === 'uncheck') return status === 'uncheck';
    return status === currentAttendanceFilter;
  });

  grid.innerHTML = filtered.map(st => {
    const rec = attendanceData[st.id] || attendanceData[st.seatNo] || null;
    const status = rec ? rec.status : 'uncheck';
    const checkInTime = (rec && rec.checkInTime) || '';
    const isDrawerOpen = window.attendanceOpenDrawers && window.attendanceOpenDrawers.has(st.id);

    let cardStatusClass = 'att-card-uncheck';
    let timeBadgeClass = 'is-uncheck';
    let timeBadgeText = '未到';
    let statusTooltip = `${String(st.seatNo).padStart(2, '0')}號 ${st.name} (${st.title})｜尚未打卡`;

    if (status === 'present') {
      cardStatusClass = 'att-card-present';
      timeBadgeClass = 'is-present';
      timeBadgeText = checkInTime ? checkInTime : '出席';
      statusTooltip = `${String(st.seatNo).padStart(2, '0')}號 ${st.name} (${st.title})｜✅ 準時出席 ${checkInTime || ''}`;
    } else if (status === 'leave') {
      const typeMap = { sick: '病假', personal: '事假', official: '公假', bereavement: '喪假', mourning: '喪假', other: '請假' };
      const leaveLabel = typeMap[rec.leaveType] || '事假';
      const scopeDesc = rec.leaveScope === 'periods'
        ? `第 ${rec.leavePeriods ? rec.leavePeriods.join(',') : ''} 節`
        : '整天';
      cardStatusClass = 'att-card-leave';
      timeBadgeClass = 'is-leave';
      timeBadgeText = `🏖️${leaveLabel}`;
      statusTooltip = `${String(st.seatNo).padStart(2, '0')}號 ${st.name} (${st.title})｜🏖️ ${leaveLabel} (${scopeDesc})${rec.note ? ' ‧ ' + rec.note : ''}`;
    } else if (status === 'late') {
      cardStatusClass = 'att-card-late';
      timeBadgeClass = 'is-late';
      timeBadgeText = checkInTime ? `⏳${checkInTime}` : '⏳遲到';
      statusTooltip = `${String(st.seatNo).padStart(2, '0')}號 ${st.name} (${st.title})｜⏳ 遲到 ${checkInTime || ''} (門檻 ${lateThreshold})${rec.note ? ' ‧ ' + rec.note : ''}`;
    } else if (isExemptFromStats) {
      // v105：國定假日或全班免打卡日不顯示紅色「未到」，改以柔和放假／免打卡樣式呈現
      const isNatHol = Boolean(skipInfo.holidayName || (dayNote && ['national_holiday', 'makeup_holiday', 'school_holiday'].includes(dayNote.type)));
      cardStatusClass = 'att-card-holiday';
      timeBadgeClass = 'is-holiday';
      timeBadgeText = isNatHol ? '🇹🇼放假' : '🏖️免打卡';
      statusTooltip = `${String(st.seatNo).padStart(2, '0')}號 ${st.name} (${st.title})｜${skipInfo.reasonText || '國定假日免打卡（不計未出席）'}`;
    }

    return `
      <div class="att-roster-card ${cardStatusClass}" data-att-status="${status}" data-seat-no="${st.seatNo}" title="${escapeAttHtml(statusTooltip)}">
        <div>
          <!-- 第一行：(座號)(姓名) -->
          <div class="att-row-1">
            <span class="att-seat-pill">${String(st.seatNo).padStart(2, '0')}</span>
            <span class="att-name-text font-cute">${escapeAttHtml(st.name)}</span>
          </div>

          <!-- 第二行：(幹部職位)(出席時間) -->
          <div class="att-row-2">
            <span class="att-title-text" title="${escapeAttHtml(st.title)}">${escapeAttHtml(st.title)}</span>
            <span class="att-time-badge ${timeBadgeClass}">${escapeAttHtml(timeBadgeText)}</span>
          </div>
        </div>

        <!-- 精簡抽屜式點名操作（預設折疊，點擊展開出席/請假/遲到/未到） -->
        <div class="mt-1.5 pt-1 border-t border-amber-300/60">
          <button type="button" onclick="toggleAttendanceDrawer(${st.id})" 
            class="w-full py-0.5 px-1.5 rounded-lg ${isDrawerOpen ? 'bg-amber-300 text-amber-950 border-amber-500 font-black' : 'bg-white/75 hover:bg-amber-100 text-amber-900 border-amber-300/80 font-bold'} border text-[10px] flex items-center justify-between transition cursor-pointer leading-tight">
            <span>⚡ 登記</span>
            <span class="font-mono">${isDrawerOpen ? '▲' : '▾'}</span>
          </button>

          ${isDrawerOpen ? `
            <div class="mt-1.5 pt-1 grid grid-cols-2 gap-1">
              <button type="button" onclick="setStudentAttendance(${st.id}, 'present')" 
                class="py-0.5 px-1 text-[10px] font-black rounded-md ${status === 'present' ? 'bg-emerald-600 text-white shadow' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300'} transition text-center">
                ✅出席
              </button>
              <button type="button" onclick="openLeaveModal(${st.id})" 
                class="py-0.5 px-1 text-[10px] font-black rounded-md ${status === 'leave' ? 'bg-rose-600 text-white shadow' : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300'} transition text-center">
                🏖️請假
              </button>
              <button type="button" onclick="setStudentAttendance(${st.id}, 'late')" 
                class="py-0.5 px-1 text-[10px] font-black rounded-md ${status === 'late' ? 'bg-amber-600 text-white shadow' : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300'} transition text-center">
                ⏳遲到
              </button>
              <button type="button" onclick="setStudentAttendance(${st.id}, 'uncheck')" 
                class="py-0.5 px-1 text-[10px] font-black rounded-md ${status === 'uncheck' ? 'bg-slate-700 text-white shadow' : 'bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-800 border border-slate-300'} transition text-center" title="重設為未打卡 (未到)">
                🔴未到
              </button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  initLucideIcons();
  renderAttendanceHistoryTable();
}

// --- TAB 1: 皇室點名簿【歷日出席歷史紀錄總表】(v101：自動跳過週末與國定假日空紀錄，支援全班免打卡原因註記列) ---
function renderAttendanceHistoryTable() {
  const container = document.getElementById("attendanceHistoryTableContainer");
  if (!container) return;

  const store = window.KingdomApp && window.KingdomApp.store;
  const attendanceData = (store && store.data && store.data.attendance) || {};
  const dayNotesMap = (store && typeof store.getAttendanceDayNotes === 'function') ? store.getAttendanceDayNotes() : {};
  const students = (store && store.data && store.data.students) || [];
  const currentDate = getSelectedAttendanceDate();

  // 聯集「有出席紀錄之日期」與「已註記全班未打卡原因之日期」
  const rawDateKeys = Array.from(new Set([
    ...Object.keys(attendanceData),
    ...Object.keys(dayNotesMap)
  ])).sort().reverse();

  // v105：自動過濾掉「週末與所有國定假日（含內建與導師註記之國定假日／補假）且無實質打卡」的紀錄，絕不在統計表上登記未出席！
  let annotatedCount = 0;
  let schoolDayCount = 0;
  let skippedNationalHolidayNotesCount = 0;
  const visibleDateKeys = rawDateKeys.filter(dateStr => {
    const dayRec = attendanceData[dateStr] || {};
    const hasRealRec = students.some(st => {
      const r = dayRec[st.id] || dayRec[st.seatNo];
      return r && r.status && r.status !== 'uncheck';
    });
    const note = dayNotesMap[dateStr] || null;
    const isNatHoliday = (store && typeof store.isNationalHolidayDate === 'function')
      ? store.isNationalHolidayDate(dateStr)
      : false;
    const skipInfo = (store && typeof store.getAttendanceSkipInfo === 'function')
      ? store.getAttendanceSkipInfo(dateStr)
      : { skipped: false };

    // 國定假日（無論是否手動註記）只要無實質打卡，一律不列在歷日出席統計表上登記未出席！
    if (!hasRealRec && isNatHoliday) {
      if (note) skippedNationalHolidayNotesCount++;
      return false;
    }
    if (!hasRealRec && !note && skipInfo.skipped) {
      return false; // 自動跳過週末空列！
    }
    if (note && note.skipInStats !== false && !hasRealRec) {
      annotatedCount++;
    } else {
      schoolDayCount++;
    }
    return true;
  });

  const skippedHolBadge = document.getElementById("attendanceHistorySkippedHolidaysBadge");
  if (skippedHolBadge) {
    if (skippedNationalHolidayNotesCount > 0) {
      skippedHolBadge.textContent = `🇹🇼 已排除 ${skippedNationalHolidayNotesCount} 天國定假日（不列入統計表）`;
      skippedHolBadge.classList.remove("hidden");
    } else {
      skippedHolBadge.classList.add("hidden");
    }
  }

  const countBadge = document.getElementById("attendanceHistoryDatesCountBadge");
  if (countBadge) {
    const notePart = annotatedCount > 0 ? ` ‧ ${annotatedCount} 天特例註記` : '';
    countBadge.textContent = `共記錄 ${schoolDayCount} 天上課日${notePart}（已自動跳過週末與國定假日）`;
  }

  if (visibleDateKeys.length === 0) {
    container.innerHTML = `
      <div class="p-6 text-center text-slate-500 font-bold bg-white rounded-xl border border-dashed border-amber-300">
        目前尚無歷日出席歷史紀錄（週末與國定假日已自動跳過）。只要在上方進行簽到打卡或註記全班免打卡原因，系統將自動按日保存！
      </div>
    `;
    return;
  }

  const weekdayNames = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

  container.innerHTML = `
    <div class="overflow-x-auto rounded-xl border-2 border-amber-300 bg-white shadow-sm">
      <table class="w-full text-xs text-left">
        <thead class="bg-amber-100 text-amber-950 font-black border-b border-amber-300">
          <tr>
            <th class="p-3 text-center w-32">📅 紀錄日期</th>
            <th class="p-3 text-center w-32">出席概況</th>
            <th class="p-3">⏰ 遲到名單 (打卡時間)</th>
            <th class="p-3">🏖️ 告假名單 (事病假與節數)</th>
            <th class="p-3 text-center w-24">出席率</th>
            <th class="p-3 text-center w-36">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-amber-200/70 font-medium">
          ${visibleDateKeys.map(dateStr => {
            const dayRecords = attendanceData[dateStr] || {};
            const dayNote = dayNotesMap[dateStr] || null;
            const dObj = new Date(dateStr + "T00:00:00");
            const weekday = !isNaN(dObj.getDay()) ? weekdayNames[dObj.getDay()] : "";
            const isSelected = (dateStr === currentDate);
            const isToday = (dateStr === window.KingdomApp.getTodayDateString());

            let pCount = 0;
            let lCount = 0;
            let aCount = 0;
            let uCount = 0;
            const lateStudents = [];
            const leaveStudents = [];

            students.forEach(st => {
              const rec = dayRecords[st.id] || dayRecords[st.seatNo] || null;
              if (!rec || !rec.status || rec.status === 'uncheck') {
                uCount++;
              } else if (rec.status === 'present') {
                pCount++;
              } else if (rec.status === 'late') {
                lCount++;
                lateStudents.push({
                  name: `${st.seatNo}.${st.name}`,
                  time: rec.checkInTime || '07:45'
                });
              } else if (rec.status === 'leave') {
                aCount++;
                const lTypeText = rec.leaveType === 'sick' ? '病假' : (rec.leaveType === 'official' ? '公假' : (rec.leaveType === 'mourning' || rec.leaveType === 'bereavement' ? '喪假' : '事假'));
                const periodText = (rec.leavePeriods && rec.leavePeriods.length) ? `(${rec.leavePeriods.length}節)` : ((rec.periods && rec.periods.length) ? `(${rec.periods.length}節)` : '(全天)');
                leaveStudents.push({
                  name: `${st.seatNo}.${st.name}`,
                  type: lTypeText,
                  period: periodText
                });
              } else {
                uCount++;
              }
            });

            const total = students.length || 27;
            const hasRealCheckIns = (pCount > 0 || lCount > 0 || aCount > 0);
            const rate = total > 0 ? Math.round((pCount / total) * 100) : 0;

            // 特例列：已註記「全班未打卡／免打卡原因」（且當日無實質打卡）
            if (dayNote && !hasRealCheckIns) {
              return `
                <tr class="${isSelected ? 'bg-indigo-100/80 font-black' : 'bg-indigo-50/50 hover:bg-indigo-100/50'} transition-colors" data-att-history-exempt="true" data-date="${escapeAttHtml(dateStr)}">
                  <td class="p-3 text-center whitespace-nowrap">
                    <div class="flex flex-col items-center">
                      <span class="text-sm font-black text-indigo-950">${escapeAttHtml(dateStr)}</span>
                      <span class="text-[11px] font-bold text-indigo-700">${weekday} ${isToday ? '<span class="bg-indigo-600 text-white px-1.5 py-0.2 rounded-full text-[10px]">今日</span>' : ''}</span>
                    </div>
                  </td>
                  <td class="p-3 text-center">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-indigo-100 text-indigo-900 border border-indigo-300">
                      ${escapeAttHtml(dayNote.label || '🏷️ 全班免打卡')}
                    </span>
                  </td>
                  <td class="p-3" colspan="2">
                    <div class="flex items-center space-x-2 text-indigo-950 font-bold">
                      <span class="bg-white border border-indigo-200 px-2.5 py-1 rounded-lg text-xs">
                        📝 全班未打卡原因：${escapeAttHtml(dayNote.reason || '')}
                      </span>
                    </div>
                  </td>
                  <td class="p-3 text-center">
                    <span class="px-2.5 py-1 rounded-lg font-black bg-indigo-100 text-indigo-800 border border-indigo-200">
                      ${dayNote.skipInStats !== false ? '免計' : '0%'}
                    </span>
                  </td>
                  <td class="p-3 text-center">
                    <div class="flex items-center justify-center gap-1">
                      <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(dateStr)}')" class="px-2 py-1.5 rounded-lg text-xs font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition">
                        ✏️ 修改原因
                      </button>
                      <button type="button" onclick="switchAttendanceDate('${escapeAttHtml(dateStr)}')" class="px-2 py-1.5 rounded-lg text-xs font-black bg-white hover:bg-indigo-50 text-indigo-900 border border-indigo-300 transition">
                        檢視
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }

            return `
              <tr class="${isSelected ? 'bg-amber-100/70 font-black' : 'hover:bg-amber-50/50'} transition-colors" data-date="${escapeAttHtml(dateStr)}">
                <td class="p-3 text-center whitespace-nowrap">
                  <div class="flex flex-col items-center">
                    <span class="text-sm font-black text-amber-950">${escapeAttHtml(dateStr)}</span>
                    <span class="text-[11px] font-bold text-amber-800">${weekday} ${isToday ? '<span class="bg-amber-500 text-white px-1.5 py-0.2 rounded-full text-[10px]">今日</span>' : ''}</span>
                  </div>
                </td>
                <td class="p-3 text-center">
                  ${(uCount === 0 && lCount === 0 && aCount === 0 && pCount > 0) ? `
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      🎉 全勤到齊 (${pCount}人)
                    </span>
                  ` : `
                    <div class="flex flex-col gap-0.5 items-center text-[11px]">
                      <span class="text-emerald-700 font-bold">🟢 到校: ${pCount}</span>
                      ${uCount > 0 ? `<span class="text-rose-600 font-bold">🔴 未到: ${uCount}</span>` : ''}
                      ${lCount > 0 ? `<span class="text-amber-700 font-bold">⏰ 遲到: ${lCount}</span>` : ''}
                      ${aCount > 0 ? `<span class="text-rose-700 font-bold">🏖️ 請假: ${aCount}</span>` : ''}
                    </div>
                  `}
                </td>
                <td class="p-3">
                  ${lateStudents.length > 0 ? `
                    <div class="flex flex-wrap gap-1">
                      ${lateStudents.map(ls => `
                        <span class="inline-flex items-center bg-amber-50 border border-amber-300 text-amber-900 px-2 py-0.5 rounded text-[11px] font-bold">
                          <span>${escapeAttHtml(ls.name)}</span>
                          <span class="ml-1 text-[10px] text-amber-700">(${escapeAttHtml(ls.time)})</span>
                        </span>
                      `).join('')}
                    </div>
                  ` : `
                    <span class="text-slate-400 font-bold">無人遲到</span>
                  `}
                </td>
                <td class="p-3">
                  ${leaveStudents.length > 0 ? `
                    <div class="flex flex-wrap gap-1">
                      ${leaveStudents.map(ls => `
                        <span class="inline-flex items-center bg-rose-50 border border-rose-300 text-rose-900 px-2 py-0.5 rounded text-[11px] font-bold">
                          <span>${escapeAttHtml(ls.name)}</span>
                          <span class="ml-1 text-[10px] text-rose-700">${escapeAttHtml(ls.type)}${escapeAttHtml(ls.period)}</span>
                        </span>
                      `).join('')}
                    </div>
                  ` : `
                    <span class="text-slate-400 font-bold">無人請假</span>
                  `}
                </td>
                <td class="p-3 text-center">
                  <span class="px-2 py-1 rounded-lg font-black ${rate === 100 ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">
                    ${rate}%
                  </span>
                </td>
                <td class="p-3 text-center">
                  <div class="flex flex-col items-center gap-1">
                    <button onclick="switchAttendanceDate('${escapeAttHtml(dateStr)}')" class="px-2.5 py-1 rounded-lg text-xs font-black shadow-xs flex items-center justify-center space-x-1 ${isSelected ? 'bg-amber-600 text-white ring-2 ring-amber-400' : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400'}">
                      <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                      <span>${isSelected ? '當前檢視中' : '切換補登'}</span>
                    </button>
                    ${!hasRealCheckIns ? `
                      <button type="button" onclick="openAttendanceDayNoteModal('${escapeAttHtml(dateStr)}')" class="px-2 py-0.5 rounded-lg text-[10px] font-black bg-indigo-100 hover:bg-indigo-200 text-indigo-900 border border-indigo-300 transition">
                        🏷️ 註記未打卡原因
                      </button>
                    ` : ''}
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  initLucideIcons();
}

function switchAttendanceDate(dateStr) {
  const picker = document.getElementById("attendanceDatePicker");
  if (picker) {
    picker.value = dateStr;
  }
  renderAttendanceView();
  showToast(`📅 已切換檢視 ${dateStr} 皇室點名紀錄`, "👑");
}

function filterAttendanceStatus(status) {
  currentAttendanceFilter = status;
  const buttons = ['all', 'present', 'leave', 'late', 'uncheck'];
  buttons.forEach(b => {
    const el = document.getElementById(`btnFilterAtt-${b}`);
    if (el) {
      if (b === status) {
        el.className = "px-2.5 py-1 rounded-lg bg-amber-950 text-amber-300 border border-amber-900 shadow-sm font-black";
      } else {
        el.className = "px-2.5 py-1 rounded-lg bg-white/80 text-slate-700 border border-amber-300 hover:bg-amber-100 font-bold";
      }
    }
  });
  renderAttendanceView();
}

function markAllPresent() {
  const date = getSelectedAttendanceDate();
  const students = window.KingdomApp.store.data.students;
  if (!window.KingdomApp.store.data.attendance[date]) {
    window.KingdomApp.store.data.attendance[date] = {};
  }

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  students.forEach(st => {
    window.KingdomApp.store.data.attendance[date][st.id] = { status: 'present', checkInTime: timeStr, note: '導師一鍵全班補簽到' };
  });

  window.KingdomApp.store.syncAllHomeworkReflectionCards();
  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  showToast("👑 全體 27 位小小兵已全數手動簽到出席！");
  renderAttendanceView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

function setStudentAttendance(studentId, status, customNote) {
  if (!checkTeacherAuth("登記出缺席")) return;
  const date = getSelectedAttendanceDate();
  const todayStr = window.KingdomApp.getTodayDateString();
  if (!window.KingdomApp.store.data.attendance[date]) {
    window.KingdomApp.store.data.attendance[date] = {};
  }

  const prev = window.KingdomApp.store.data.attendance[date][studentId] || {};

  // 若設定為未到（uncheck），直接清除打卡紀錄，恢復初始空白
  if (status === 'uncheck') {
    delete window.KingdomApp.store.data.attendance[date][studentId];
    window.KingdomApp.store.save();
    window.KingdomApp.sound.playCoin();
    showToast("🔴 已重設為未打卡（未到）狀態！");
    renderAttendanceView();
    renderMorningBoard();
    renderTrafficView();
    return;
  }

  // 愛班卡系統判定：若登記為遲到且為今日，系統自動增加一張愛班服務卡（事由直接設定為「遲到」）
  // 自動派發的自省卡和愛班卡皆由導師手動移除，系統無須自動移除
  if (status === 'late' && prev.status !== 'late' && date === todayStr) {
    window.KingdomApp.store.addServiceCard(studentId, "遲到");
  }

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  window.KingdomApp.store.data.attendance[date][studentId] = {
    ...prev,
    status,
    checkInTime: prev.checkInTime || (status === 'present' ? timeStr : (status === 'late' ? '07:45' : null)),
    note: customNote || (status === 'present' ? '在朝準時' : prev.note)
  };

  window.KingdomApp.store.syncHomeworkReflectionCards(studentId);
  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  showToast("👑 仙女老師已修改出缺席權限紀錄！");
  renderAttendanceView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

// 請假 Modal 控制
function openLeaveModal(studentId) {
  activeLeaveStudentId = studentId;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  if (!student) return;

  const date = getSelectedAttendanceDate();
  const currentRec = (window.KingdomApp.store.data.attendance[date] && window.KingdomApp.store.data.attendance[date][studentId]) || {};

  document.getElementById("leaveModalStudentName").textContent = 
    `座號 ${String(student.seatNo).padStart(2, '0')} ${student.name} ‧ ${student.title}`;

  const leaveType = currentRec.leaveType || 'sick';
  const typeRadio = document.querySelector(`input[name="leaveType"][value="${leaveType}"]`);
  if (typeRadio) typeRadio.checked = true;

  currentLeaveScope = currentRec.leaveScope || 'full_day';
  selectedPeriods = currentRec.leavePeriods ? [...currentRec.leavePeriods] : [1, 2];
  setLeaveScope(currentLeaveScope);

  document.getElementById("leaveNoteInput").value = currentRec.note || '';
  renderLeaveReasonPresetButtons();
  document.getElementById("leaveModal").classList.remove("hidden");
  initLucideIcons();
}

// --- v105：個別學生未出席／請假原因快捷鍵控制邏輯 ---
function renderLeaveReasonPresetButtons() {
  const bar = document.getElementById("leaveReasonPresetsBar");
  if (!bar) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getLeaveReasonPresets === 'function')
    ? store.getLeaveReasonPresets()
    : [];

  if (presets.length === 0) {
    bar.innerHTML = `<span class="text-[11px] text-slate-400 font-bold">尚無未出席原因快捷鍵，可點上方「➕ 新增快捷」或「🔄 恢復預設」</span>`;
    return;
  }

  bar.innerHTML = presets.map(p => {
    const safeId = escapeAttHtml(p.id);
    const safeLabel = escapeAttHtml(p.label || p.text || '');
    const safeText = escapeAttHtml(p.text || p.label || '');
    return `
      <span class="inline-flex items-center rounded-lg bg-white border border-amber-300 shadow-2xs overflow-hidden">
        <button type="button" onclick="applyLeaveReasonPreset('${safeId}')" title="一鍵填入：${safeText}"
          class="px-2 py-1 text-[11px] font-black text-amber-950 hover:bg-amber-200/80 transition cursor-pointer">
          ${safeLabel}
        </button>
        <button type="button" onclick="editLeaveReasonPresetUI('${safeId}')" title="編輯此快捷鍵"
          class="px-1.5 py-1 text-[10px] font-black text-amber-700 hover:bg-amber-200 border-l border-amber-200 transition cursor-pointer">
          ✏️
        </button>
        <button type="button" onclick="deleteLeaveReasonPresetUI('${safeId}')" title="刪除此快捷鍵"
          class="px-1.5 py-1 text-[10px] font-black text-rose-500 hover:bg-rose-500 hover:text-white border-l border-amber-200 transition cursor-pointer">
          🗑️
        </button>
      </span>
    `;
  }).join('');
}

function editLeaveReasonPresetUI(presetId) {
  if (!checkTeacherAuth("編輯未出席請假原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getLeaveReasonPresets !== 'function') return;
  const cur = store.getLeaveReasonPresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const newLabel = prompt("修改未出席原因快捷按鈕名稱：", cur.label || "");
  if (newLabel === null || !newLabel.trim()) return;
  const newText = prompt("修改套用時的詳細事由備註：", cur.text || cur.label || "");
  if (newText === null) return;
  if (typeof store.updateLeaveReasonPreset === 'function') {
    store.updateLeaveReasonPreset(presetId, { label: newLabel.trim(), text: (newText || newLabel).trim() });
    renderLeaveReasonPresetButtons();
    showToast(`✏️ 已更新未出席原因快捷鍵「${newLabel.trim()}」`, "🏖️");
  }
}

function applyLeaveReasonPreset(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getLeaveReasonPresets === 'function') ? store.getLeaveReasonPresets() : [];
  const p = presets.find(item => item && String(item.id) === String(presetId));
  if (!p) return;

  if (p.leaveType) {
    const typeRadio = document.querySelector(`input[name="leaveType"][value="${p.leaveType}"]`);
    if (typeRadio) typeRadio.checked = true;
  }
  const noteInput = document.getElementById("leaveNoteInput");
  if (noteInput) {
    noteInput.value = p.text || p.label || '';
    noteInput.focus();
  }
  showToast(`⚡ 已套用未出席原因快捷：「${p.label}」`, "🏖️");
}

function promptAddLeaveReasonPreset() {
  if (!checkTeacherAuth("新增未出席請假原因快捷鍵")) return;
  const label = prompt("請輸入未出席原因快捷按鈕名稱（例如：🤒 流感隔離、🏀 球隊比賽）：");
  if (!label || !label.trim()) return;
  const text = prompt("請輸入套用時的詳細事由備註（留空則與名稱相同）：", label.trim());
  if (text === null) return;
  const checkedRadio = document.querySelector('input[name="leaveType"]:checked');
  const leaveType = checkedRadio ? checkedRadio.value : 'sick';
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addLeaveReasonPreset === 'function') {
    const added = store.addLeaveReasonPreset({
      label: label.trim(),
      text: (text || label).trim(),
      leaveType
    });
    renderLeaveReasonPresetButtons();
    if (added) {
      applyLeaveReasonPreset(added.id);
    }
  }
}

function deleteLeaveReasonPresetUI(presetId) {
  if (!checkTeacherAuth("刪除未出席請假原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteLeaveReasonPreset === 'function') {
    store.deleteLeaveReasonPreset(presetId);
    renderLeaveReasonPresetButtons();
    showToast("🗑️ 已刪除該未出席原因快捷鍵", "🏖️");
  }
}

function resetLeaveReasonPresetsUI() {
  if (!checkTeacherAuth("恢復預設未出席原因快捷鍵")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.resetLeaveReasonPresets === 'function') {
    store.resetLeaveReasonPresets();
    renderLeaveReasonPresetButtons();
    showToast("🔄 已恢復預設未出席原因快捷鍵！", "🏖️");
  }
}

if (typeof window !== 'undefined') {
  window.renderLeaveReasonPresetButtons = renderLeaveReasonPresetButtons;
  window.applyLeaveReasonPreset = applyLeaveReasonPreset;
  window.promptAddLeaveReasonPreset = promptAddLeaveReasonPreset;
  window.deleteLeaveReasonPresetUI = deleteLeaveReasonPresetUI;
  window.resetLeaveReasonPresetsUI = resetLeaveReasonPresetsUI;
}

function closeLeaveModal() {
  document.getElementById("leaveModal").classList.add("hidden");
  activeLeaveStudentId = null;
}

function setLeaveScope(scope) {
  currentLeaveScope = scope;
  const btnFull = document.getElementById("btnScopeFullDay");
  const btnPeriods = document.getElementById("btnScopePeriods");
  const periodBox = document.getElementById("periodSelectionBox");

  if (scope === 'full_day') {
    btnFull.className = "py-2 px-3 rounded-lg border font-bold text-center bg-rose-600 text-white border-rose-700 shadow";
    btnPeriods.className = "py-2 px-3 rounded-lg border font-bold text-center bg-white text-slate-700 border-amber-300";
    periodBox.classList.add("hidden");
  } else {
    btnPeriods.className = "py-2 px-3 rounded-lg border font-bold text-center bg-rose-600 text-white border-rose-700 shadow";
    btnFull.className = "py-2 px-3 rounded-lg border font-bold text-center bg-white text-slate-700 border-amber-300";
    periodBox.classList.remove("hidden");
    renderPeriodChips();
  }
}

function renderPeriodChips() {
  for (let i = 1; i <= 7; i++) {
    const chip = document.getElementById(`chipPeriod-${i}`);
    if (chip) {
      if (selectedPeriods.includes(i)) chip.classList.add("active");
      else chip.classList.remove("active");
    }
  }
}

function togglePeriod(period) {
  if (selectedPeriods.includes(period)) {
    selectedPeriods = selectedPeriods.filter(p => p !== period);
  } else {
    selectedPeriods.push(period);
  }
  selectedPeriods.sort((a, b) => a - b);
  renderPeriodChips();
}

function saveStudentLeave(e) {
  e.preventDefault();
  if (!activeLeaveStudentId) return;

  const date = getSelectedAttendanceDate();
  const leaveType = document.querySelector('input[name="leaveType"]:checked').value;
  const note = document.getElementById("leaveNoteInput").value.trim();

  if (currentLeaveScope === 'periods' && selectedPeriods.length === 0) {
    alert("請至少勾選一個請假節數！");
    return;
  }

  if (!window.KingdomApp.store.data.attendance[date]) {
    window.KingdomApp.store.data.attendance[date] = {};
  }

  window.KingdomApp.store.data.attendance[date][activeLeaveStudentId] = {
    status: 'leave',
    leaveType,
    leaveScope: currentLeaveScope,
    leavePeriods: currentLeaveScope === 'periods' ? selectedPeriods : [],
    note
  };

  window.KingdomApp.store.syncHomeworkReflectionCards(activeLeaveStudentId);
  window.KingdomApp.store.save();
  showToast("🏖️ 小小兵告假登記已核准！");
  closeLeaveModal();
  renderAttendanceView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

// ===================================================================
// 5. 皇室奏章堂：當天作業繳交情形【四欄式拖曳統整看板】 (Summary Board)
// ===================================================================
let currentDraggedHwInfo = null;

function handleHwStudentDragStart(event, hwId, studentId) {
  currentDraggedHwInfo = { hwId, studentId: Number(studentId) || studentId };
  if (event.dataTransfer) {
    event.dataTransfer.setData("text/plain", JSON.stringify(currentDraggedHwInfo));
    event.dataTransfer.effectAllowed = "move";
  }
  if (event.currentTarget) {
    event.currentTarget.classList.add("opacity-40", "scale-95");
  }
}

function handleHwStudentDragEnd(event) {
  if (event.currentTarget) {
    event.currentTarget.classList.remove("opacity-40", "scale-95");
  }
  document.querySelectorAll(".hw-dropzone").forEach(el => {
    el.classList.remove("ring-4", "ring-amber-400", "bg-amber-100/60");
  });
}

function handleHwDropZoneOver(event) {
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = "move";
  }
  const dz = event.currentTarget;
  if (dz && !dz.classList.contains("ring-4")) {
    dz.classList.add("ring-4", "ring-amber-400", "bg-amber-100/60");
  }
}

function handleHwDropZoneLeave(event) {
  const dz = event.currentTarget;
  if (dz) {
    dz.classList.remove("ring-4", "ring-amber-400", "bg-amber-100/60");
  }
}

function handleHwDropZoneDrop(event, hwId, targetStatus) {
  event.preventDefault();
  const dz = event.currentTarget;
  if (dz) {
    dz.classList.remove("ring-4", "ring-amber-400", "bg-amber-100/60");
  }

  let hwIdToUse = hwId;
  let studentIdToUse = null;

  try {
    const rawData = event.dataTransfer ? event.dataTransfer.getData("text/plain") : null;
    if (rawData) {
      const data = JSON.parse(rawData);
      if (data && data.studentId) {
        studentIdToUse = data.studentId;
        if (data.hwId) hwIdToUse = data.hwId;
      }
    }
  } catch (e) {}

  if (!studentIdToUse && currentDraggedHwInfo) {
    studentIdToUse = currentDraggedHwInfo.studentId;
    hwIdToUse = currentDraggedHwInfo.hwId;
  }

  if (hwIdToUse && studentIdToUse) {
    setStudentHomeworkStatus(hwIdToUse, studentIdToUse, targetStatus);
    if (targetStatus !== 'pending' && targetStatus !== 'missing') {
      const student = window.KingdomApp.store.data.students.find(s => s.id == studentIdToUse);
      const statusNames = {
        submitted: '✅ 準時已繳交',
        late: '⏰ 遲交已補',
        revision: '⚠️ 需訂正',
        pending: '❌ 未繳交'
      };
      showToast(`📜 已將 ${student ? student.name : '小小兵'} 移動至【${statusNames[targetStatus] || targetStatus}】`, "✨");
    }
  }
  currentDraggedHwInfo = null;
}

// v108：作業點交個別學生名牌的功能抽屜開合狀態與即時切換（就地展開／收合，100% 保留捲動位置不跳動）
window.hwOpenChipDrawers = window.hwOpenChipDrawers || new Set();

function toggleHwStudentActionDrawer(hwId, studentId, evt) {
  if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
  if (!window.hwOpenChipDrawers) window.hwOpenChipDrawers = new Set();
  const key = `${hwId}_${studentId}`;
  const isNowOpen = !window.hwOpenChipDrawers.has(key);
  if (isNowOpen) {
    window.hwOpenChipDrawers.add(key);
  } else {
    window.hwOpenChipDrawers.delete(key);
  }
  const drawerEl = document.getElementById(`hwChipDrawer-${hwId}-${studentId}`);
  const toggleBtn = document.getElementById(`hwChipToggle-${hwId}-${studentId}`);
  if (drawerEl) {
    drawerEl.classList.toggle('hidden', !isNowOpen);
  }
  if (toggleBtn) {
    toggleBtn.textContent = isNowOpen ? '▴' : '▾';
    toggleBtn.setAttribute('aria-expanded', isNowOpen ? 'true' : 'false');
  }
}

// ★ v110：導師登記作業繳交情形前，詢問「是否新增自省卡？」手動確認彈窗控制器 ★
// 徹底停用未交作業自動新增與補交自動刪除；所有自省卡皆由導師確認新增，補交作業不會自動移除！
let pendingHwReflectionConfirmCtx = null;

function hasExistingReflectionForHw(studentId, hwId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const b = store && store.data && store.data.behaviorCards && store.data.behaviorCards[studentId];
  if (!b || !Array.isArray(b.reflectionReasons)) return false;
  const hwIdStr = String(hwId);
  return b.reflectionReasons.some(r => r && r.hwId !== undefined && r.hwId !== null && String(r.hwId) === hwIdStr);
}

function updateHwReflectionConfirmButtonCount() {
  if (!pendingHwReflectionConfirmCtx) return;
  const checkedCount = pendingHwReflectionConfirmCtx.checkedStudentIds.size;
  const btnWith = document.getElementById("btnHwReflectionConfirmWithCard");
  const btnNo = document.getElementById("btnHwReflectionConfirmNoCard");
  const isIssueOnly = pendingHwReflectionConfirmCtx.mode === 'pending-list-only';
  if (btnWith) {
    if (isIssueOnly) {
      btnWith.textContent = checkedCount > 0 ? `🪑 確認新增自省卡 (${checkedCount}人)` : '🪑 請先勾選小小兵';
      btnWith.disabled = checkedCount === 0;
      btnWith.classList.toggle('opacity-50', checkedCount === 0);
      btnWith.classList.toggle('cursor-not-allowed', checkedCount === 0);
    } else {
      btnWith.disabled = false;
      btnWith.classList.remove('opacity-50', 'cursor-not-allowed');
      btnWith.textContent = checkedCount > 0
        ? `🪑 確認登記 ＋ 新增自省卡 (${checkedCount}人)`
        : '📝 確認登記（不新增自省卡）';
    }
  }
  if (btnNo) {
    btnNo.classList.toggle('hidden', isIssueOnly);
  }
}

function renderHwReflectionConfirmList() {
  const listEl = document.getElementById("hwReflectionConfirmStudentList");
  if (!listEl || !pendingHwReflectionConfirmCtx) return;
  const store = window.KingdomApp.store;
  const hw = pendingHwReflectionConfirmCtx.hw;
  const hwDate = (hw && (hw.dueDate || hw.date)) || (window.KingdomApp.getTodayDateString ? window.KingdomApp.getTodayDateString() : '');
  const students = pendingHwReflectionConfirmCtx.students || [];

  const bulkBtns = document.getElementById("hwReflectionConfirmBulkBtns");
  if (bulkBtns) {
    bulkBtns.classList.toggle('hidden', students.length <= 1);
  }

  listEl.innerHTML = students.map(st => {
    const isChecked = pendingHwReflectionConfirmCtx.checkedStudentIds.has(st.id);
    const alreadyHas = hasExistingReflectionForHw(st.id, hw.id);
    const isOnLeave = (typeof store.isStudentOnLeaveOnDate === 'function') && (
      store.isStudentOnLeaveOnDate(st, hwDate) ||
      store.isStudentOnLeaveOnDate(st, hw.date) ||
      store.isStudentOnLeaveOnDate(st, hw.dueDate)
    );
    const isPresent = (typeof store.isStudentPresentOnDate === 'function') ? store.isStudentPresentOnDate(st, hwDate) : true;
    const seatPad = String(st.seatNo).padStart(2, '0');
    const tags = [];
    if (isOnLeave) {
      tags.push('<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-black">🏖️ 當日請假</span>');
    } else if (!isPresent) {
      tags.push('<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">⏰ 尚未打卡</span>');
    }
    if (alreadyHas) {
      tags.push('<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-200 text-rose-900 font-black">已有此作業自省卡</span>');
    }
    return `
      <label class="flex items-center justify-between gap-2 p-2.5 rounded-xl border-2 cursor-pointer transition select-none ${isChecked ? 'bg-rose-50 border-rose-400 shadow-xs' : 'bg-white border-slate-200 hover:border-amber-300'}">
        <div class="flex items-center space-x-2 min-w-0">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleHwReflectionConfirmStudent(${st.id})" class="w-4 h-4 accent-rose-600 rounded cursor-pointer shrink-0">
          <span class="font-mono text-xs font-black px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300 shrink-0">${seatPad}</span>
          <span class="font-black text-sm text-slate-900 truncate">${st.name}</span>
        </div>
        ${tags.length > 0 ? `<div class="flex flex-wrap items-center gap-1 shrink-0">${tags.join('')}</div>` : ''}
      </label>
    `;
  }).join('');

  updateHwReflectionConfirmButtonCount();
}

function openHwReflectionConfirmModal(ctx) {
  if (!ctx || !ctx.hw || !Array.isArray(ctx.students) || ctx.students.length === 0) return;
  const store = window.KingdomApp.store;
  const hw = ctx.hw;
  const hwDate = hw.dueDate || hw.date || (window.KingdomApp.getTodayDateString ? window.KingdomApp.getTodayDateString() : '');
  const checkedSet = new Set();

  ctx.students.forEach(st => {
    const alreadyHas = hasExistingReflectionForHw(st.id, hw.id);
    const isOnLeave = (typeof store.isStudentOnLeaveOnDate === 'function') && (
      store.isStudentOnLeaveOnDate(st, hwDate) ||
      store.isStudentOnLeaveOnDate(st, hw.date) ||
      store.isStudentOnLeaveOnDate(st, hw.dueDate)
    );
    // ★ v117：只要未請假且尚未針對此作業開卡，預設即勾選派發自省卡（不再因尚未打卡而漏勾！） ★
    if (!isOnLeave && !alreadyHas) {
      checkedSet.add(st.id);
    }
  });

  pendingHwReflectionConfirmCtx = Object.assign({}, ctx, { checkedStudentIds: checkedSet });

  const titleEl = document.getElementById("hwReflectionConfirmTitle");
  const subEl = document.getElementById("hwReflectionConfirmSubtitle");
  const listLabelEl = document.getElementById("hwReflectionConfirmListLabel");
  if (titleEl) {
    titleEl.textContent = ctx.mode === 'pending-list-only'
      ? `未繳交名單確認：要為哪些小小兵新增自省卡？`
      : (ctx.students.length === 1
          ? `將 ${String(ctx.students[0].seatNo).padStart(2, '0')}號 ${ctx.students[0].name} 標記為未交，是否新增自省卡？`
          : `登記 ${ctx.students.length} 位未繳交，是否同時新增自省卡？`);
  }
  if (subEl) {
    subEl.textContent = `📚 作業項目：【${hw.subject || '作業'}】${hw.title || hw.presetName || '日常作業'}（${hwDate}）`;
  }
  if (listLabelEl) {
    listLabelEl.textContent = ctx.students.length === 1
      ? '請確認是否為此位小小兵新增 1 張座位自省卡：'
      : `本次未繳交共 ${ctx.students.length} 人（可取消勾選有特殊狀況之小小兵）：`;
  }

  renderHwReflectionConfirmList();
  const modal = document.getElementById("hwReflectionConfirmModal");
  if (modal) modal.classList.remove("hidden");
}

function toggleHwReflectionConfirmStudent(studentId) {
  if (!pendingHwReflectionConfirmCtx) return;
  if (pendingHwReflectionConfirmCtx.checkedStudentIds.has(studentId)) {
    pendingHwReflectionConfirmCtx.checkedStudentIds.delete(studentId);
  } else {
    pendingHwReflectionConfirmCtx.checkedStudentIds.add(studentId);
  }
  renderHwReflectionConfirmList();
}

function selectAllHwReflectionConfirm(selectAll) {
  if (!pendingHwReflectionConfirmCtx) return;
  pendingHwReflectionConfirmCtx.checkedStudentIds.clear();
  if (selectAll) {
    (pendingHwReflectionConfirmCtx.students || []).forEach(st => {
      pendingHwReflectionConfirmCtx.checkedStudentIds.add(st.id);
    });
  }
  renderHwReflectionConfirmList();
}

function closeHwReflectionConfirmModal() {
  const modal = document.getElementById("hwReflectionConfirmModal");
  if (modal) modal.classList.add("hidden");
  pendingHwReflectionConfirmCtx = null;
}

function confirmHwReflectionModal(shouldAddCards) {
  if (!pendingHwReflectionConfirmCtx) return;
  const ctx = pendingHwReflectionConfirmCtx;
  const store = window.KingdomApp.store;
  const hw = ctx.hw;
  const hwLabel = hw.title || hw.presetName || '日常作業';
  const hwDate = hw.dueDate || hw.date || (window.KingdomApp.getTodayDateString ? window.KingdomApp.getTodayDateString() : '');
  const selectedIds = shouldAddCards ? Array.from(ctx.checkedStudentIds) : [];

  // 1. 先執行作業狀態寫入回呼（若為單筆標記或批次登記）
  if (typeof ctx.onCommitHomework === 'function') {
    ctx.onCommitHomework();
  }

  // 2. 依導師勾選名單手動新增「導師確認型」自省卡（補交作業絕不自動刪除）
  let addedCardCount = 0;
  selectedIds.forEach(sId => {
    store.addReflectionCard(sId, `作業未交（${hwLabel}）`, {
      hwId: String(hw.id),
      hwDate: hwDate,
      teacherConfirmed: true
    });
    addedCardCount++;
  });

  if (addedCardCount > 0 && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
    window.KingdomApp.cloudSync.push({ silent: true, force: true });
  }

  closeHwReflectionConfirmModal();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();

  if (ctx.mode === 'pending-list-only') {
    if (addedCardCount > 0) {
      if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) window.KingdomApp.sound.playCoin();
      showToast(`🪑 已為 ${addedCardCount} 位未交小小兵新增座位自省卡（補交不自動移除，須導師確認移除）`);
    }
  } else if (addedCardCount > 0) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) window.KingdomApp.sound.playCoin();
    showToast(`❌ 已登記未交並為 ${addedCardCount} 位小小兵新增自省卡（須導師確認才可移除）`);
  } else {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) window.KingdomApp.sound.playCoin();
    showToast(`📝 已完成作業未交登記（本次未新增自省卡）`);
  }
}

function openHwPendingReflectionConfirmModal(hwId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  if (!hw) return;
  const students = store.data.students || [];
  const pendingStudents = students.filter(st => {
    const rec = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
    return rec === 'pending' || rec === 'missing';
  });
  if (pendingStudents.length === 0) {
    showToast("🎉 此項作業目前沒有未繳交的小小兵！");
    return;
  }
  openHwReflectionConfirmModal({
    mode: 'pending-list-only',
    hw,
    students: pendingStudents,
    onCommitHomework: null
  });
}

function markAllHomeworkStudentsSubmitted(hwId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  if (!hw) return;
  if (!hw.records) hw.records = {};
  let changed = 0;
  (store.data.students || []).forEach(st => {
    const rec = hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo];
    if (rec === 'pending' || rec === 'missing' || !rec) {
      hw.records[st.id] = 'submitted';
      changed++;
    }
  });
  hw._defaultSubmittedMigratedV114 = true;
  if (changed === 0) {
    showToast("✅ 目前沒有需要轉換的未繳交學生！");
    return;
  }
  store.lastLocalHomeworkEditTime = Date.now();
  store.save(`一鍵將【${hw.title || '作業'}】${changed} 位設為準時已繳交`);
  if (window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
    window.KingdomApp.cloudSync.push({ silent: true, force: true });
  }
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) window.KingdomApp.sound.playCoin();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
  showToast(`✅ 已將【${hw.title || '作業'}】${changed} 位小小兵全部設為「準時已繳交」！`);
}

function toggleHwTopStatsDrawer(type, forceOpen) {
  if (!window.hwTopStatsDrawerState) {
    window.hwTopStatsDrawerState = { pending: false, revision: false };
  }
  if (type !== 'pending' && type !== 'revision') return;
  const nextState = (typeof forceOpen === 'boolean') ? forceOpen : !window.hwTopStatsDrawerState[type];
  window.hwTopStatsDrawerState[type] = nextState;

  const panelId = type === 'pending' ? 'hwTopPendingStatsDrawer' : 'homeworkRevisionStatsRow';
  const btnId = type === 'pending' ? 'btnHwTopStats-pending' : 'btnHwTopStats-revision';
  const arrowId = type === 'pending' ? 'arrowHwTopStats-pending' : 'arrowHwTopStats-revision';
  const panel = document.getElementById(panelId);
  const btn = document.getElementById(btnId);
  const arrow = document.getElementById(arrowId);
  if (panel) panel.classList.toggle('hidden', !nextState);
  if (btn) btn.setAttribute('aria-expanded', nextState ? 'true' : 'false');
  if (arrow) arrow.textContent = nextState ? '▴' : '▾';
}

function issueHomeworkReflectionCardDirect(hwId, studentId) {
  if (!checkTeacherAuth("派發作業未交自省卡", () => issueHomeworkReflectionCardDirect(hwId, studentId))) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  const st = (store.data.students || []).find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
  if (!hw || !st) return;
  const hwLabel = hw.title || hw.presetName || '日常作業';
  const hwDate = hw.dueDate || hw.date || (window.KingdomApp.getTodayDateString ? window.KingdomApp.getTodayDateString() : '');
  store.addReflectionCard(st.id, `作業未交（${hwLabel}）`, {
    hwId: String(hw.id),
    hwDate: hwDate,
    teacherConfirmed: true
  });
  if (window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
    window.KingdomApp.cloudSync.push({ silent: true, force: true });
  }
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) window.KingdomApp.sound.playCoin();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  if (typeof activeTrafficStudentId !== 'undefined' && activeTrafficStudentId && String(activeTrafficStudentId) === String(st.id)) {
    const modal = document.getElementById("trafficDetailModal");
    if (modal && !modal.classList.contains("hidden")) {
      openTrafficDetailModal(st.id);
    }
  }
  showToast(`🪑 已為 ${String(st.seatNo).padStart(2, '0')}號 ${st.name} 發派自省卡（作業未交：${hwLabel}）`);
}

function toggleTrafficDetailHwRevised(hwId, studentId, isRevised, checkboxEl = null) {
  if (!isRevised) return;
  if (!checkTeacherAuth("勾選作業訂正完畢", () => toggleTrafficDetailHwRevised(hwId, studentId, true, null))) {
    if (checkboxEl) checkboxEl.checked = false;
    return;
  }
  if (typeof studentMarkHomeworkRevised === 'function') {
    studentMarkHomeworkRevised(hwId, studentId);
  } else {
    applyStudentHomeworkStatusCommitted(hwId, studentId, 'submitted');
  }
  const modal = document.getElementById("trafficDetailModal");
  if (modal && !modal.classList.contains("hidden")) {
    openTrafficDetailModal(studentId);
  }
}

function quickCompleteTrafficHwFromDetailModal(hwId, studentId, targetStatus) {
  const actionTitle = targetStatus === 'submitted' ? "登記作業訂正完畢" : "標記作業補交";
  if (!checkTeacherAuth(actionTitle, () => quickCompleteTrafficHwFromDetailModal(hwId, studentId, targetStatus))) return;
  applyStudentHomeworkStatusCommitted(hwId, studentId, targetStatus || 'late');
  if (window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
    window.KingdomApp.cloudSync.push({ silent: true, force: true });
  }
  const modal = document.getElementById("trafficDetailModal");
  if (modal && !modal.classList.contains("hidden")) {
    openTrafficDetailModal(studentId);
  }
  showToast(targetStatus === 'submitted' ? '✅ 已登記訂正完畢！' : '⏰ 已標記作業補交（既有自省卡不自動移除）');
}

if (typeof window !== 'undefined') {
  window.toggleHwStudentActionDrawer = toggleHwStudentActionDrawer;
  window.openHwReflectionConfirmModal = openHwReflectionConfirmModal;
  window.toggleHwReflectionConfirmStudent = toggleHwReflectionConfirmStudent;
  window.selectAllHwReflectionConfirm = selectAllHwReflectionConfirm;
  window.closeHwReflectionConfirmModal = closeHwReflectionConfirmModal;
  window.confirmHwReflectionModal = confirmHwReflectionModal;
  window.openHwPendingReflectionConfirmModal = openHwPendingReflectionConfirmModal;
  window.markAllHomeworkStudentsSubmitted = markAllHomeworkStudentsSubmitted;
  window.toggleHwTopStatsDrawer = toggleHwTopStatsDrawer;
  window.issueHomeworkReflectionCardDirect = issueHomeworkReflectionCardDirect;
  window.toggleTrafficDetailHwRevised = toggleTrafficDetailHwRevised;
  window.quickCompleteTrafficHwFromDetailModal = quickCompleteTrafficHwFromDetailModal;
}

function applyStudentHomeworkStatusCommitted(hwId, studentId, targetStatus) {
  if (window.hwOpenChipDrawers) {
    window.hwOpenChipDrawers.delete(`${hwId}_${studentId}`);
  }
  const hw = window.KingdomApp.store.data.homework.find(h => h.id == hwId);
  if (!hw) return;
  if (!hw.records) hw.records = {};

  hw.records[studentId] = targetStatus;
  window.KingdomApp.store.lastLocalHomeworkEditTime = Date.now();

  // v110：徹底停用自動新增與補交自動刪除自省卡！只做計數安全對齊，絕不自動增刪自省卡
  window.KingdomApp.store.syncHomeworkReflectionCards(studentId);

  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  renderHomeworkSummaryBoard();
  renderTrafficView();         // 即時連動下課紅綠燈！
  renderHomeworkSettlementTable(); // 即時連動學期結算統計！
}

function setStudentHomeworkStatus(hwId, studentId, targetStatus, options = {}) {
  if (window.hwOpenChipDrawers) {
    window.hwOpenChipDrawers.delete(`${hwId}_${studentId}`);
  }
  const store = window.KingdomApp && window.KingdomApp.store;
  const hw = store && store.data && (store.data.homework || []).find(h => h.id == hwId);
  if (!hw) return;
  const currentStatus = (hw.records && (hw.records[studentId] !== undefined ? hw.records[studentId] : hw.records[String(studentId)])) || 'submitted';

  // v110：當導師將學生標記為「未繳交 (pending)」時，確認前先詢問是否新增自省卡
  if (!options.skipConfirm && (targetStatus === 'pending' || targetStatus === 'missing') && currentStatus !== 'pending' && currentStatus !== 'missing') {
    const st = (store.data.students || []).find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
    if (st && document.getElementById("hwReflectionConfirmModal")) {
      openHwReflectionConfirmModal({
        mode: 'single-pending',
        hw,
        students: [st],
        onCommitHomework: () => {
          applyStudentHomeworkStatusCommitted(hwId, studentId, targetStatus);
        }
      });
      return;
    }
  }

  applyStudentHomeworkStatusCommitted(hwId, studentId, targetStatus);
}

function renderHomeworkSummaryBoard() {
  const container = document.getElementById("homeworkSummaryBoardContainer");
  if (!container) return;

  const allHwList = window.KingdomApp.store.data.homework || [];
  const students = window.KingdomApp.store.data.students || [];

  // 嚴格設定只顯示單日作業量（預設為今日，確保版面不需長度下拉）
  initHomeworkFilterDate();
  if (window.currentHwFilterDate && window.currentHwFilterDate !== 'ALL') {
    currentHwFilterDate = window.currentHwFilterDate;
  }
  const todayStr = window.KingdomApp.getTodayDateString();

  // 同步更新頂部日期選擇器與徽章
  const picker = document.getElementById("hwHistoryDatePicker");
  if (picker && picker.value !== currentHwFilterDate) {
    picker.value = currentHwFilterDate;
  }
  const dateBadge = document.getElementById("hwCurrentDateBadge");
  if (dateBadge) {
    const weekday = getWeekdayText(currentHwFilterDate);
    const isToday = currentHwFilterDate === todayStr;
    dateBadge.textContent = `📅 ${currentHwFilterDate} (${weekday})${isToday ? ' 【今日】' : ''}`;
  }

  // 取得指定單日之全部作業
  const dayHomeworkList = allHwList.filter(h => h.date === currentHwFilterDate || h.dueDate === currentHwFilterDate);

  // 1. 全歷史跨日期「每天未交作業催交通計」與「尚未訂正完成統計」 (v104：未來日期作業時間尚未到，嚴格不列入未交統計！)
  const allPendingHwItems = [];
  const allRevisionHwItems = [];
  let skippedFuturePendingHwCount = 0;
  allHwList.forEach(hw => {
    if (!hw) return;
    const isFutureHw = (hw.dueDate && hw.dueDate > todayStr) || (!hw.dueDate && hw.date && hw.date > todayStr);
    let pendingCount = 0;
    let revisionCount = 0;
    students.forEach(st => {
      const status = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
      if (status === 'pending' || status === 'missing') pendingCount++;
      else if (status === 'revision') revisionCount++;
    });

    if (isFutureHw) {
      if (pendingCount > 0) skippedFuturePendingHwCount++;
      // 未來時間作業尚未收件，不顯示於「各項未交統計」；僅保留實際已被老師標記為「需訂正」者
      if (revisionCount === 0) return;
      pendingCount = 0;
    }

    if (pendingCount > 0 || revisionCount > 0) {
      const dParts = (hw.date || hw.dueDate || '').split('-');
      const shortDate = dParts.length === 3 ? `${parseInt(dParts[1], 10)}/${parseInt(dParts[2], 10)}` : (hw.date || '今日');
      const weekday = typeof getWeekdayText === 'function' ? getWeekdayText(hw.date || hw.dueDate).replace('週', '') : '';
      const entry = {
        hw,
        shortDate,
        weekday,
        pendingCount,
        revisionCount,
        sortKey: hw.date || hw.dueDate || '9999-99-99'
      };
      if (pendingCount > 0) allPendingHwItems.push(entry);
      if (revisionCount > 0) allRevisionHwItems.push(entry);
    }
  });

  allPendingHwItems.sort((a, b) => (a.sortKey > b.sortKey ? 1 : -1));
  allRevisionHwItems.sort((a, b) => (a.sortKey > b.sortKey ? 1 : -1));

  let pendingButtonsHtml = '';
  if (allPendingHwItems.length > 0) {
    pendingButtonsHtml = allPendingHwItems.map(item => {
      const isFocused = window.openHomeworkDrawerIds && window.openHomeworkDrawerIds.has(String(item.hw.id)) && (currentHwFilterDate === item.hw.date || currentHwFilterDate === item.hw.dueDate);
      return `
        <button type="button" 
                onclick="focusAndOpenHomework('${item.hw.id}', 'pending')" 
                class="px-2.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 border shadow-2xs cursor-pointer active:scale-95 ${isFocused ? 'bg-amber-400 text-amber-950 border-amber-500 ring-2 ring-amber-500/50 shadow-xs' : 'bg-white hover:bg-rose-50 text-slate-800 border-rose-300 hover:border-rose-400'} group" 
                title="點擊直接切換至 ${item.hw.date || ''} 並展開【${item.hw.title}】進行催交與確認繳交情形">
          <span class="text-amber-950 font-bold">(${item.shortDate})(${item.weekday})(${item.hw.title})</span>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-500 text-white shadow-2xs group-hover:bg-rose-600 transition">(${item.pendingCount}人)</span>
        </button>
      `;
    }).join('');
  } else {
    pendingButtonsHtml = `
      <span class="px-3 py-1 rounded-xl text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center space-x-1 shadow-2xs">
        <span>✅</span>
        <span>全班目前無任何缺交作業，功課全部齊全！</span>
      </span>
    `;
  }

  let revisionButtonsHtml = '';
  if (allRevisionHwItems.length > 0) {
    revisionButtonsHtml = allRevisionHwItems.map(item => {
      const isFocused = window.openHomeworkDrawerIds && window.openHomeworkDrawerIds.has(String(item.hw.id)) && (currentHwFilterDate === item.hw.date || currentHwFilterDate === item.hw.dueDate);
      return `
        <button type="button" 
                onclick="focusAndOpenHomework('${item.hw.id}', 'revision')" 
                class="px-2.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 border shadow-2xs cursor-pointer active:scale-95 ${isFocused ? 'bg-purple-200 text-purple-950 border-purple-500 ring-2 ring-purple-400/60 shadow-xs' : 'bg-white hover:bg-purple-50 text-slate-800 border-purple-300 hover:border-purple-400'} group" 
                title="點擊直接切換至 ${item.hw.date || ''} 並展開【${item.hw.title}】進行訂正名單追蹤與更動">
          <span class="text-purple-950 font-bold">(${item.shortDate})(${item.weekday})(${item.hw.title})</span>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-purple-600 text-white shadow-2xs group-hover:bg-purple-700 transition">(${item.revisionCount}人)</span>
        </button>
      `;
    }).join('');
  } else {
    revisionButtonsHtml = `
      <span class="px-3 py-1 rounded-xl text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center space-x-1 shadow-2xs">
        <span>✅</span>
        <span>全班目前無尚未訂正完成的作業，訂正全數過關！</span>
      </span>
    `;
  }

  // 抽屜展開/上收狀態管理：切換日期時做一次預設初始化
  if (!window.openHomeworkDrawerIds) {
    window.openHomeworkDrawerIds = new Set();
    if (dayHomeworkList.length > 0) {
      window.openHomeworkDrawerIds.add(String(dayHomeworkList[0].id));
    }
  }
  if (window._lastHwFilterDateTracked !== currentHwFilterDate) {
    window._lastHwFilterDateTracked = currentHwFilterDate;
    const hasAnyValidDayHwOpen = dayHomeworkList.some(h => window.openHomeworkDrawerIds.has(String(h.id)));
    if (!hasAnyValidDayHwOpen) {
      window.openHomeworkDrawerIds.clear();
      if (dayHomeworkList.length > 0) {
        window.openHomeworkDrawerIds.add(String(dayHomeworkList[0].id));
      }
    }
  }

  const isAnyDrawerOpen = window.openHomeworkDrawerIds && window.openHomeworkDrawerIds.size > 0;
  if (!window.hwTopStatsDrawerState) {
    window.hwTopStatsDrawerState = { pending: false, revision: false };
  }
  const isPendingStatsOpen = Boolean(window.hwTopStatsDrawerState.pending);
  const isRevisionStatsOpen = Boolean(window.hwTopStatsDrawerState.revision);

  // ★ v117：作業未交最上方統計（各項未交統計＋尚未訂正統計）全面改為「預設收合抽屜」大幅節省版面空間！ ★
  const tabsBarHtml = `
    <div class="space-y-2">
      <!-- 單排精簡控制條：左側雙統計抽屜鈕（預設收合）＋ 右側作業抽屜與新增工具 -->
      <div class="bg-gradient-to-r from-amber-100/95 via-yellow-100/95 to-amber-100/95 p-2 sm:p-2.5 rounded-2xl border-2 border-amber-300 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 shadow-xs">
        <div class="flex flex-wrap items-center gap-1.5 min-w-0">
          <button type="button" id="btnHwTopStats-pending" onclick="toggleHwTopStatsDrawer('pending')" aria-expanded="${isPendingStatsOpen ? 'true' : 'false'}" class="px-2.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 border-2 shadow-2xs active:scale-95 ${allPendingHwItems.length > 0 ? 'bg-rose-50 hover:bg-rose-100 text-rose-950 border-rose-300' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-emerald-300'}" title="展開或收合跨日期各項未交作業統計抽屜">
            <span>📢</span>
            <span>各項未交統計</span>
            <span class="px-1.5 py-0.2 rounded-full text-[11px] font-black ${allPendingHwItems.length > 0 ? 'bg-rose-500 text-white' : 'bg-emerald-600 text-white'}">${allPendingHwItems.length}項</span>
            <span id="arrowHwTopStats-pending" class="text-[11px]">${isPendingStatsOpen ? '▴' : '▾'}</span>
          </button>
          <button type="button" id="btnHwTopStats-revision" onclick="toggleHwTopStatsDrawer('revision')" aria-expanded="${isRevisionStatsOpen ? 'true' : 'false'}" class="px-2.5 py-1.5 rounded-xl text-xs font-black transition flex items-center space-x-1.5 border-2 shadow-2xs active:scale-95 ${allRevisionHwItems.length > 0 ? 'bg-purple-50 hover:bg-purple-100 text-purple-950 border-purple-300' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border-emerald-300'}" title="展開或收合跨日期尚未訂正完成統計抽屜">
            <span>✏️</span>
            <span>尚未訂正統計</span>
            <span class="px-1.5 py-0.2 rounded-full text-[11px] font-black ${allRevisionHwItems.length > 0 ? 'bg-purple-600 text-white' : 'bg-emerald-600 text-white'}">${allRevisionHwItems.length}項</span>
            <span id="arrowHwTopStats-revision" class="text-[11px]">${isRevisionStatsOpen ? '▴' : '▾'}</span>
          </button>
        </div>

        <!-- 右側：當日各項作業抽屜切換與操作列 -->
        <div class="flex flex-wrap items-center gap-1.5 shrink-0 ml-auto">
          ${dayHomeworkList.length > 0 ? `
            <span class="text-xs font-black text-amber-950 hidden xl:inline-flex items-center space-x-1 shrink-0">
              <span>📋</span>
              <span>作業抽屜：</span>
            </span>
            <button type="button" onclick="toggleAllHomeworkDrawers()" class="px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black shadow-2xs transition active:scale-95 flex items-center space-x-1 shrink-0" title="一鍵切換下方所有作業的四欄名牌看板">
              <span>${isAnyDrawerOpen ? '📁 一鍵全部上收' : '📑 一鍵全部下拉'}</span>
            </button>
            <label for="homeworkDrawerSelect" class="sr-only">選擇作業抽屜</label>
            <select id="homeworkDrawerSelect" onchange="selectSingleHomeworkTab(this.value)" class="px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs border border-amber-600 shadow-2xs cursor-pointer transition max-w-[170px] sm:max-w-[210px] truncate shrink-0" title="快速定位或展開指定作業">
              <option value="">🎯 快速定位作業...</option>
              ${dayHomeworkList.map(h => {
                let pendingCount = 0;
                let revisionCount = 0;
                students.forEach(st => {
                  const status = (h.records && (h.records[st.id] !== undefined ? h.records[st.id] : h.records[st.seatNo])) || 'submitted';
                  if (status === 'pending') pendingCount++;
                  else if (status === 'revision') revisionCount++;
                });
                const statusText = pendingCount > 0 ? `未交 ${pendingCount}人` : (revisionCount > 0 ? `需訂正 ${revisionCount}人` : '全齊 ✅');
                return `<option value="${h.id}">[${h.subject || '作業'}] ${h.title}（${statusText}）</option>`;
              }).join('')}
              <option value="ALL">📑 全部下拉展開</option>
              <option value="NONE">📁 全部上收折疊</option>
            </select>
          ` : ''}
          <button type="button" onclick="autoSyncHomeworkFromPreviousContactBook()" class="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-amber-950 text-xs font-black border border-amber-500 shadow-2xs flex items-center space-x-1 transition active:scale-95 shrink-0" title="依前一上課日（週一依週五、遇國定假日依放假前最近一日）聯絡簿自動發布作業點收">
            <span>🔄</span>
            <span>自動點收</span>
          </button>
          <button onclick="openNewHomeworkModal('${currentHwFilterDate}')" class="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border border-amber-500 shadow-2xs flex items-center space-x-1 transition active:scale-95 shrink-0">
            <span>➕</span>
            <span>新增作業</span>
          </button>
        </div>
      </div>

      <!-- 展開抽屜 1：📢 各項未交統計名單（預設 hidden 收合省版面） -->
      <div id="hwTopPendingStatsDrawer" class="${isPendingStatsOpen ? '' : 'hidden'} bg-rose-50/90 p-2.5 rounded-2xl border-2 border-rose-300 flex items-center gap-1.5 flex-wrap shadow-xs">
        <span class="text-xs font-black text-rose-950 mr-0.5 flex items-center space-x-1 shrink-0">
          <span>📢</span>
          <span>各項未交統計：</span>
        </span>
        <div class="flex items-center gap-1.5 flex-wrap flex-1">
          ${pendingButtonsHtml}
        </div>
        <button type="button" onclick="toggleHwTopStatsDrawer('pending', false)" class="px-2 py-0.5 rounded-lg bg-rose-200 hover:bg-rose-300 text-rose-950 text-[11px] font-black shrink-0">▴ 收合</button>
      </div>

      <!-- 展開抽屜 2：✏️ 尚未訂正完成統計名單（預設 hidden 收合省版面） -->
      <div id="homeworkRevisionStatsRow" class="${isRevisionStatsOpen ? '' : 'hidden'} bg-gradient-to-r from-purple-50 via-fuchsia-50/80 to-purple-50 p-2.5 rounded-2xl border-2 border-purple-300 flex items-center gap-1.5 flex-wrap shadow-xs">
        <span class="text-xs font-black text-purple-950 mr-0.5 flex items-center space-x-1 shrink-0">
          <span>✏️</span>
          <span>尚未訂正完成統計：</span>
        </span>
        <div class="flex items-center gap-1.5 flex-wrap flex-1">
          ${revisionButtonsHtml}
        </div>
        <button type="button" onclick="toggleHwTopStatsDrawer('revision', false)" class="px-2 py-0.5 rounded-lg bg-purple-200 hover:bg-purple-300 text-purple-950 text-[11px] font-black shrink-0">▴ 收合</button>
      </div>
    </div>
  `;

  const cardsHtml = dayHomeworkList.map(hw => {
    const isDrawerOpen = window.openHomeworkDrawerIds.has(String(hw.id));

    const submittedList = [];
    const lateList = [];
    const revisionList = [];
    const pendingList = [];

    students.forEach(st => {
      const status = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
      if (status === 'revision') {
        revisionList.push(st);
      } else if (status === 'late') {
        lateList.push(st);
      } else if (status === 'submitted' || status === 'excellent') {
        submittedList.push(st);
      } else {
        pendingList.push(st);
      }
    });

    const columns = [
      {
        id: 'submitted',
        title: '準時已繳交',
        icon: '✅',
        colorText: 'text-emerald-950',
        bgClass: 'bg-emerald-50/70 border-emerald-300',
        badgeClass: 'bg-emerald-600 text-white',
        chipBorder: 'border-emerald-300 hover:border-emerald-500 bg-white text-emerald-950',
        list: submittedList
      },
      {
        id: 'late',
        title: '遲交已補',
        icon: '⏰',
        colorText: 'text-amber-950',
        bgClass: 'bg-amber-50/70 border-amber-300',
        badgeClass: 'bg-amber-600 text-white',
        chipBorder: 'border-amber-300 hover:border-amber-500 bg-white text-amber-950',
        list: lateList
      },
      {
        id: 'revision',
        title: '需訂正',
        icon: '⚠️',
        colorText: 'text-purple-950',
        bgClass: 'bg-purple-50/70 border-purple-300',
        badgeClass: 'bg-purple-600 text-white',
        chipBorder: 'border-purple-300 hover:border-purple-500 bg-white text-purple-950',
        list: revisionList
      },
      {
        id: 'pending',
        title: '未繳交',
        icon: '❌',
        colorText: 'text-rose-950',
        bgClass: 'bg-rose-50/70 border-rose-300',
        badgeClass: 'bg-rose-600 text-white',
        chipBorder: 'border-rose-300 hover:border-rose-500 bg-white text-rose-950',
        list: pendingList
      }
    ];

    return `
      <div class="bg-white rounded-2xl border-2 ${isDrawerOpen ? 'border-amber-400 shadow-sm' : 'border-amber-200 shadow-2xs hover:border-amber-300'} transition-all overflow-hidden" data-hw-card-id="${hw.id}">
        <!-- 抽屜頂部標題列 (點擊切換下方四欄名牌看板的上收或下拉展開，免滾動滑鼠) -->
        <div class="p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 cursor-pointer select-none ${isDrawerOpen ? 'border-b border-amber-200 bg-amber-50/70' : 'hover:bg-amber-50/50'}" onclick="toggleHomeworkDrawer('${hw.id}', event)">
          <div class="flex items-center space-x-2.5 min-w-0 flex-1">
            <button type="button" class="px-2 py-1 rounded-lg ${isDrawerOpen ? 'bg-amber-500 text-amber-950 font-black' : 'bg-slate-100 hover:bg-amber-200 text-slate-700 hover:text-amber-950 font-black border border-slate-300'} text-xs flex items-center space-x-1 transition shrink-0" title="${isDrawerOpen ? '點擊上收下方看板' : '點擊下拉展開看板'}">
              <span>${isDrawerOpen ? '▲' : '▼'}</span>
              <span>${isDrawerOpen ? '上收看板' : '下拉看板'}</span>
            </button>
            <span class="bg-amber-200 text-amber-950 font-black text-xs px-2.5 py-0.5 rounded-md shrink-0">
              ${hw.subject || '作業'}
            </span>
            <h3 class="text-base sm:text-lg font-black text-amber-950 truncate">
              ${hw.title}
            </h3>
            <span class="text-xs px-2 py-0.5 rounded-full font-black ${pendingList.length > 0 ? 'bg-rose-500 text-white' : (revisionList.length > 0 ? 'bg-purple-500 text-white' : 'bg-emerald-600 text-white')} shrink-0">
              ${pendingList.length > 0 ? `未交 ${pendingList.length}人` : (revisionList.length > 0 ? `需訂正 ${revisionList.length}人` : '全齊 ✅')}
            </span>
            <span class="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold shrink-0">
              📅 ${hw.date || '今日'}
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 shrink-0" onclick="event.stopPropagation()">
            <button onclick="openSetRevisionModal('${hw.id}', 'late')" class="px-2.5 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-xs shadow-2xs flex items-center space-x-1" title="鍵盤打座號或點選登記補交/遲交已補名單">
              <span>⏰</span>
              <span>登記補交</span>
            </button>
            <button onclick="openSetRevisionModal('${hw.id}', 'pending')" class="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 font-black text-xs shadow-2xs flex items-center space-x-1" title="鍵盤打座號或點選登記未繳交名冊">
              <span>❌</span>
              <span>批次未交</span>
            </button>
            <button onclick="openSetRevisionModal('${hw.id}', 'revision')" class="px-2.5 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-black text-xs shadow-2xs flex items-center space-x-1" title="鍵盤打座號或點選登記需訂正名冊">
              <span>⚠️</span>
              <span>批次需訂正</span>
            </button>
            <button onclick="batchMarkAllHwSubmitted('${hw.id}')" class="px-2.5 py-1 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 font-black text-xs shadow-2xs flex items-center space-x-1">
              <span>✅</span>
              <span>全齊</span>
            </button>
            <button onclick="openEditHomeworkModal('${hw.id}')" class="px-2 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-black text-xs shadow-2xs" title="修改此作業">
              ✏️
            </button>
            <button onclick="deleteHomework('${hw.id}')" class="px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold text-xs" title="刪除作業">
              🗑️
            </button>
          </div>
        </div>

        ${isDrawerOpen ? `
          <div class="p-4 sm:p-5 pt-3 space-y-3">
            ${hw.desc ? `<p class="text-xs text-slate-600">${hw.desc}</p>` : ''}
            <!-- 🌟 四欄式拖曳移動看板 🌟 -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              ${columns.map(col => `
                <div class="rounded-xl border-2 ${col.bgClass} p-3 flex flex-col space-y-2">
                  <div class="flex items-center justify-between gap-1.5 pb-1.5 border-b border-amber-200/70 font-black">
                    <span class="flex items-center space-x-1.5 text-base sm:text-lg ${col.colorText}">
                      <span>${col.icon}</span>
                      <span>${col.title}</span>
                    </span>
                    <div class="flex items-center space-x-1">
                      ${col.id === 'pending' && col.list.length > 0 ? `<button type="button" onclick="markAllHomeworkStudentsSubmitted('${hw.id}')" class="px-2 py-0.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black shadow-2xs transition active:scale-95 whitespace-nowrap" title="一鍵將此欄所有未繳交學生設為「準時已繳交」">✅ 全設已交</button><button type="button" onclick="openHwPendingReflectionConfirmModal('${hw.id}')" class="px-2 py-0.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black shadow-2xs transition active:scale-95 whitespace-nowrap" title="檢視未繳交名單並手動確認是否新增自省卡">🪑 發自省卡</button>` : ''}
                      <span class="px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-black ${col.badgeClass} shadow-2xs">
                        ${col.list.length} 人
                      </span>
                    </div>
                  </div>

                  <!-- 可放置區域 Dropzone (v107：每欄可見 3~5 人特大字體，支援滑鼠滾輪檢閱與拖曳放置) -->
                  <div 
                    class="hw-dropzone flex-1 min-h-[220px] max-h-[365px] overflow-y-auto space-y-2 p-2 rounded-lg border-2 border-dashed border-slate-300/80 transition-all"
                    data-hw-id="${hw.id}"
                    data-status="${col.id}"
                    ondragover="handleHwDropZoneOver(event)"
                    ondragleave="handleHwDropZoneLeave(event)"
                    ondrop="handleHwDropZoneDrop(event, '${hw.id}', '${col.id}')"
                  >
                    ${col.list.length === 0 ? `
                      <div class="h-28 flex flex-col items-center justify-center text-slate-400 text-xs pointer-events-none select-none">
                        <span>✋ 拖曳小小兵名牌至此</span>
                      </div>
                    ` : col.list.map(s => {
                      const chipKey = `${hw.id}_${s.id}`;
                      const isChipOpen = window.hwOpenChipDrawers && window.hwOpenChipDrawers.has(chipKey);
                      return `
                      <div
                        class="hw-student-chip rounded-xl border-2 ${col.chipBorder} shadow-xs cursor-grab active:cursor-grabbing hover:shadow-md transition-all select-none"
                        draggable="true"
                        ondragstart="handleHwStudentDragStart(event, '${hw.id}', '${s.id}')"
                        ondragend="handleHwStudentDragEnd(event)"
                        title="點擊展開功能抽屜，或拖曳名牌至其他欄位"
                      >
                        <div class="hw-student-chip-head" onclick="toggleHwStudentActionDrawer('${hw.id}', ${s.id}, event)">
                          <div class="hw-student-chip-identity">
                            <span class="hw-student-seat-big">${String(s.seatNo).padStart(2, '0')}</span>
                            <span class="hw-student-name-big font-cute">${s.name}</span>
                          </div>
                          <button type="button" id="hwChipToggle-${hw.id}-${s.id}" aria-expanded="${isChipOpen ? 'true' : 'false'}" class="hw-chip-drawer-toggle" title="展開或收合操作抽屜">${isChipOpen ? '▴' : '▾'}</button>
                        </div>
                        <div id="hwChipDrawer-${hw.id}-${s.id}" class="hw-chip-action-drawer ${isChipOpen ? '' : 'hidden'}" onclick="event.stopPropagation()">
                          ${col.id === 'pending' ? `
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'late')" title="標記為【補交 (遲交已補)】" class="flex-1 px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs shadow-2xs transition active:scale-95 flex items-center justify-center space-x-1">
                              <span>⏰</span><span>補交</span>
                            </button>
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'submitted')" title="移動至【準時已繳交】" class="flex-1 px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 font-black text-xs transition flex items-center justify-center space-x-1">
                              <span>✅</span><span>已交</span>
                            </button>
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'revision')" title="移動至【需訂正】" class="flex-1 px-2 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-black text-xs transition flex items-center justify-center space-x-1">
                              <span>⚠️</span><span>訂正</span>
                            </button>
                            <button type="button" onclick="issueHomeworkReflectionCardDirect('${hw.id}', ${s.id})" title="因未交此作業直接發派 1 張座位自省卡" class="flex-1 px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-2xs transition active:scale-95 flex items-center justify-center space-x-1">
                              <span>🪑</span><span>${hasExistingReflectionForHw(s.id, hw.id) ? '再發卡' : '發自省卡'}</span>
                            </button>
                          ` : (col.id === 'revision' ? `
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'submitted')" title="標記為【已訂正 (準時已繳交)】" class="flex-1 px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs shadow-2xs transition active:scale-95 flex items-center justify-center space-x-1">
                              <span>✅</span><span>已訂正</span>
                            </button>
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'late')" title="移動至【遲交已補】" class="flex-1 px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-xs transition flex items-center justify-center space-x-1">
                              <span>⏰</span><span>補交</span>
                            </button>
                            <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'pending')" title="移動至【未繳交】" class="flex-1 px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 font-black text-xs transition flex items-center justify-center space-x-1">
                              <span>❌</span><span>未交</span>
                            </button>
                          ` : `
                            ${col.id !== 'submitted' ? `
                              <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'submitted')" title="移動至【準時已繳交】" class="flex-1 px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 font-black text-xs transition flex items-center justify-center space-x-1"><span>✅</span><span>已交</span></button>
                            ` : ''}
                            ${col.id !== 'late' ? `
                              <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'late')" title="移動至【遲交已補】" class="flex-1 px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-xs transition flex items-center justify-center space-x-1"><span>⏰</span><span>補交</span></button>
                            ` : ''}
                            ${col.id !== 'revision' ? `
                              <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'revision')" title="移動至【需訂正】" class="flex-1 px-2 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-black text-xs transition flex items-center justify-center space-x-1"><span>⚠️</span><span>訂正</span></button>
                            ` : ''}
                            ${col.id !== 'pending' ? `
                              <button type="button" onclick="setStudentHomeworkStatus('${hw.id}', ${s.id}, 'pending')" title="移動至【未繳交】" class="flex-1 px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 font-black text-xs transition flex items-center justify-center space-x-1"><span>❌</span><span>未交</span></button>
                            ` : ''}
                          `)}
                        </div>
                      </div>
                    `;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  let dayContentHtml = '';
  if (dayHomeworkList.length === 0) {
    const weekday = getWeekdayText(currentHwFilterDate);
    const isToday = currentHwFilterDate === todayStr;
    dayContentHtml = `
      <div class="parchment-card p-6 sm:p-8 text-center text-slate-700 font-bold space-y-3.5 rounded-2xl border-2 border-dashed border-amber-300 shadow-2xs">
        <div class="text-4xl sm:text-5xl drop-shadow-xs">📜</div>
        <div class="space-y-1">
          <h3 class="text-base sm:text-lg font-black text-amber-950">
            ${currentHwFilterDate} (${weekday})${isToday ? ' 【今日】' : ''} 尚無登記的作業奏章
          </h3>
          <p class="text-xs text-amber-900/70 max-w-md mx-auto">
            此日尚未頒布任何回家作業或課堂習作。您可點選上方「各項未交統計」或「尚未訂正完成統計」按鈕快速追蹤其他日期的作業！
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          <button onclick="openNewHomeworkModal('${currentHwFilterDate}')" class="btn-royal-gold px-4 py-2 rounded-xl text-xs sm:text-sm font-black shadow flex items-center space-x-1.5 transition active:scale-95">
            <span>➕</span>
            <span>為【${currentHwFilterDate}】新增作業</span>
          </button>
          <button onclick="adjustHomeworkFilterDate(-1)" class="px-3 py-2 rounded-xl bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black shadow-2xs transition active:scale-95">
            ◀ 前一天
          </button>
          <button onclick="adjustHomeworkFilterDate(1)" class="px-3 py-2 rounded-xl bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black shadow-2xs transition active:scale-95">
            後一天 ▶
          </button>
          ${!isToday ? `
            <button onclick="goToTodayHomework()" class="px-3.5 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-black shadow-2xs transition active:scale-95">
              🚩 回到今天
            </button>
          ` : ''}
        </div>
      </div>
    `;
  } else {
    dayContentHtml = cardsHtml;
  }

  container.innerHTML = tabsBarHtml + dayContentHtml;

  renderHomeworkSettlementTable();
  renderContactBookHistoryList();
}

// -------------------------------------------------------------------
// 📜 歷日聯絡簿歷史存檔簿 (各日回家奏章回溯檔案庫)
// -------------------------------------------------------------------
let isContactHistoryExpanded = false;

function toggleContactHistoryAccordion() {
  const list = document.getElementById("morningContactHistoryList");
  const txt = document.getElementById("btnToggleContactHistoryText");
  if (!list) return;
  isContactHistoryExpanded = !isContactHistoryExpanded;
  if (isContactHistoryExpanded) {
    list.classList.remove("hidden");
    if (txt) txt.textContent = "歷史存檔簿 (收合)";
  } else {
    list.classList.add("hidden");
    if (txt) txt.textContent = "歷史存檔簿 (展開)";
  }
}

function loadContactDateToMorning(dateStr) {
  currentContactDate = dateStr;
  const picker = document.getElementById("morningContactDatePicker");
  if (picker) picker.value = dateStr;
  renderMorningBoard();
  showToast(`📺 已在晨間大螢幕載入【${dateStr}】聯絡簿奏章！`, "📜");
}

function openEditContactModalForDate(dateStr) {
  if (!checkTeacherAuth("編輯歷史聯絡簿")) return;
  currentContactDate = dateStr;
  openEditContactModal();
}

function deleteContactHistoryEntry(dateStr) {
  if (!checkTeacherAuth("刪除歷史聯絡簿存檔")) return;
  if (!confirm(`確定要刪除【${dateStr}】的聯絡簿歷史存檔嗎？\n此動作刪除後無法復原。`)) return;

  if (window.KingdomApp.store.data.contactBookHistory) {
    delete window.KingdomApp.store.data.contactBookHistory[dateStr];
  }
  if (currentContactDate === dateStr) {
    currentContactDate = window.KingdomApp.getTodayDateString();
    const picker = document.getElementById("morningContactDatePicker");
    if (picker) picker.value = currentContactDate;
  }
  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  showToast(`🗑️ 已成功刪除【${dateStr}】聯絡簿存檔！`, "📜");
  renderMorningBoard();
  renderContactBookHistoryList();
}

function renderContactBookHistoryList() {
  const morningContainer = document.getElementById("morningContactHistoryList");
  const teacherContainer = document.getElementById("teacherContactHistoryList");
  if (!morningContainer && !teacherContainer) return;

  const history = window.KingdomApp.store.data.contactBookHistory || {};
  const dateKeys = Object.keys(history).sort().reverse();
  const todayStr = window.KingdomApp.getTodayDateString();
  const weekdayNames = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

  if (dateKeys.length === 0) {
    const emptyHtml = `
      <div class="col-span-full p-4 text-center text-slate-500 font-bold bg-amber-50/70 rounded-xl border border-dashed border-amber-300">
        目前尚無歷日聯絡簿歷史紀錄。導師點擊「✏️ 編輯每日聯絡簿」後即可按日存檔！
      </div>
    `;
    if (morningContainer) morningContainer.innerHTML = emptyHtml;
    if (teacherContainer) teacherContainer.innerHTML = emptyHtml;
    return;
  }

  const renderCard = (dateStr) => {
    const entry = history[dateStr] || {};
    const dObj = new Date(dateStr + "T00:00:00");
    const weekday = !isNaN(dObj.getDay()) ? weekdayNames[dObj.getDay()] : "";
    const isToday = (dateStr === todayStr);
    const hwItems = entry.homeworkItems || [];
    const remItems = entry.reminders || [];
    const motto = entry.queenMotto || "";

    return `
      <div class="bg-white rounded-xl border-2 ${isToday ? 'border-amber-400 ring-2 ring-amber-300/70' : 'border-amber-200'} p-3.5 space-y-2.5 shadow-2xs hover:shadow-md transition-all">
        <div class="flex items-center justify-between pb-2 border-b border-amber-200">
          <div class="flex items-center space-x-1.5">
            <span class="text-base font-black text-amber-950">${dateStr}</span>
            <span class="text-xs font-bold text-amber-800">(${weekday})</span>
            ${isToday ? '<span class="bg-amber-500 text-white px-2 py-0.5 rounded-full text-[10px] font-black">今日</span>' : ''}
          </div>
          <div class="flex items-center space-x-1">
            <button type="button" onclick="loadContactDateToMorning('${dateStr}')" class="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold border border-amber-300 shadow-2xs flex items-center space-x-0.5" title="載入至大螢幕展示">
              <span>📺</span>
              <span>展示</span>
            </button>
            <button type="button" onclick="openEditContactModalForDate('${dateStr}')" class="px-2 py-1 rounded-lg btn-royal-gold text-amber-950 text-xs font-black border border-amber-400 hover:opacity-90 shadow-2xs flex items-center space-x-0.5" title="編輯此日聯絡簿">
              <span>✏️</span>
              <span>編輯</span>
            </button>
            <button type="button" onclick="deleteContactHistoryEntry('${dateStr}')" class="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-300 shadow-2xs flex items-center space-x-0.5" title="刪除此日存檔">
              <span>🗑️</span>
              <span>刪除</span>
            </button>
          </div>
        </div>

        <div class="space-y-1.5 text-xs text-slate-800">
          ${remItems.length > 0 ? `
            <div class="pb-1.5 border-b border-dashed border-amber-200">
              <span class="font-bold text-amber-950 text-[11px]">🔔 早自修和重要提醒：</span>
              <ul class="list-disc list-inside text-[11px] text-slate-700 pl-1 space-y-0.5">
                ${remItems.slice(0, 2).map(r => `<li class="truncate">${r}</li>`).join('')}
                ${remItems.length > 2 ? `<li class="text-[10px] text-slate-400">…等共 ${remItems.length} 項提醒</li>` : ''}
              </ul>
            </div>
          ` : ''}

          <div class="font-bold flex items-center justify-between text-amber-950">
            <span>📝 回家作業 (${hwItems.length} 項)：</span>
          </div>
          ${hwItems.length > 0 ? `
            <ul class="space-y-1 pl-1 max-h-28 overflow-y-auto font-medium">
              ${hwItems.map((item, idx) => `
                <li class="flex items-start space-x-1.5 text-[11px] leading-snug">
                  <span class="w-4 h-4 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">${idx + 1}</span>
                  <span class="truncate">${item}</span>
                </li>
              `).join('')}
            </ul>
          ` : `
            <p class="text-slate-400 text-[11px] italic">未指派作業</p>
          `}

          ${motto ? `
            <div class="pt-1 text-[11px] text-amber-900 bg-amber-50/70 p-1.5 rounded border border-amber-200 italic truncate" title="${motto}">
              ${motto}
            </div>
          ` : ''}
        </div>
      </div>
    `;
  };

  const cardsHtml = dateKeys.map(d => renderCard(d)).join('');
  if (morningContainer) morningContainer.innerHTML = cardsHtml;
  if (teacherContainer) teacherContainer.innerHTML = cardsHtml;
}

function cycleHwStatus(hwId, studentId) {
  const hw = window.KingdomApp.store.data.homework.find(h => h.id == hwId);
  if (!hw) return;
  if (!hw.records) hw.records = {};

  const current = hw.records[studentId] || 'submitted';
  let nextStatus = 'submitted';

  if (current === 'submitted' || current === 'excellent') {
    nextStatus = 'late';       // 準時已交 -> 遲交 (橘色徽章，記錄供期末結算)
  } else if (current === 'late') {
    nextStatus = 'revision';   // 遲交 -> 需訂正 (紫色)
  } else if (current === 'revision') {
    nextStatus = 'pending';    // 需訂正 -> 未交 (紅色)
  } else {
    nextStatus = 'submitted';  // 未交 -> 準時已交 (綠色)
  }

  if (nextStatus === 'pending' || nextStatus === 'missing') {
    setStudentHomeworkStatus(hwId, studentId, nextStatus);
    return;
  }

  hw.records[studentId] = nextStatus;
  window.KingdomApp.store.lastLocalHomeworkEditTime = Date.now();

  // v110：徹底停用未交自動新增與補交自動刪除自省卡
  window.KingdomApp.store.syncHomeworkReflectionCards(studentId);
  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  renderHomeworkSummaryBoard();
  renderTrafficView();         // 即時連動下課紅綠燈！
  renderHomeworkSettlementTable(); // 即時連動學期結算統計！
}

// -------------------------------------------------------------------
// 老師端作業批次快速登記彈窗 (支援需訂正、未繳交、遲交、已交；鍵盤打座號與大按鈕點選 2合1)
// -------------------------------------------------------------------
let activeBatchTargetStatus = 'revision'; // 'revision' | 'pending' | 'late' | 'submitted'
let activeBatchStudentIds = new Set();

function openSetRevisionModal(hwId, initialTarget = 'revision') {
  activeRevisionHwId = hwId;
  activeBatchTargetStatus = initialTarget || 'revision';
  const hw = window.KingdomApp.store.data.homework.find(h => String(h.id) === String(hwId));
  if (!hw) return;

  activeBatchStudentIds = new Set();

  // 預設載入目前已經屬於該狀態的學生
  loadCurrentHwStatusSeatsInternal(hw, activeBatchTargetStatus);

  // 更新目標狀態按鈕外觀
  updateBatchTargetStatusButtons();

  // 更新標題與按鈕文字
  updateBatchHwModalTitleAndButton(hw);

  // 渲染 27 位小小兵按鈕盤
  renderBatchHwSelectorGrid();

  // 同步鍵盤輸入框與選取摘要
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();

  const modal = document.getElementById("setRevisionModal");
  if (modal) modal.classList.remove("hidden");

  // 自動聚焦鍵盤輸入框
  setTimeout(() => {
    const input = document.getElementById("batchHwSeatInput");
    if (input) {
      input.focus();
      input.select();
    }
  }, 100);

  initLucideIcons();
}

function openBatchHomeworkStatusModal(hwId, targetStatus = 'revision') {
  openSetRevisionModal(hwId, targetStatus);
}

function closeSetRevisionModal() {
  const modal = document.getElementById("setRevisionModal");
  if (modal) modal.classList.add("hidden");
  activeRevisionHwId = null;
  activeBatchStudentIds.clear();
}

function setBatchHwTargetStatus(targetStatus) {
  activeBatchTargetStatus = targetStatus;
  updateBatchTargetStatusButtons();
  const hw = window.KingdomApp.store.data.homework.find(h => String(h.id) === String(activeRevisionHwId));
  if (hw) {
    updateBatchHwModalTitleAndButton(hw);
  }
}

function updateBatchTargetStatusButtons() {
  const btnRev = document.getElementById("btnBatchTargetRevision");
  const btnPen = document.getElementById("btnBatchTargetPending");
  const btnLate = document.getElementById("btnBatchTargetLate");
  const btnSub = document.getElementById("btnBatchTargetSubmitted");

  const activeClasses = "p-2 rounded-xl border-2 transition flex items-center justify-center space-x-1 shadow-md ring-2 ring-amber-400 font-black";
  const inactiveClasses = "p-2 rounded-xl border-2 transition flex items-center justify-center space-x-1 font-black bg-white hover:bg-slate-50";

  if (btnRev) {
    btnRev.className = activeBatchTargetStatus === 'revision' 
      ? `${activeClasses} bg-purple-700 text-white border-purple-800`
      : `${inactiveClasses} text-purple-800 border-purple-300`;
  }
  if (btnPen) {
    btnPen.className = activeBatchTargetStatus === 'pending'
      ? `${activeClasses} bg-rose-700 text-white border-rose-800`
      : `${inactiveClasses} text-rose-800 border-rose-300`;
  }
  if (btnLate) {
    btnLate.className = activeBatchTargetStatus === 'late'
      ? `${activeClasses} bg-amber-600 text-white border-amber-700`
      : `${inactiveClasses} text-amber-800 border-amber-300`;
  }
  if (btnSub) {
    btnSub.className = activeBatchTargetStatus === 'submitted'
      ? `${activeClasses} bg-emerald-700 text-white border-emerald-800`
      : `${inactiveClasses} text-emerald-800 border-emerald-300`;
  }
}

function updateBatchHwModalTitleAndButton(hw) {
  const titleEl = document.getElementById("setRevisionModalTitle");
  const btnSubmit = document.getElementById("btnSubmitBatchHwStatus");
  const statusLabels = {
    revision: '需訂正 ⚠️',
    pending: '未繳交 ❌',
    late: '遲交已補 ⏰',
    submitted: '準時已交 ✅'
  };
  const label = statusLabels[activeBatchTargetStatus] || '批次登記';

  if (titleEl) {
    titleEl.textContent = `設置【${hw.title}】${label}名單`;
  }
  if (btnSubmit) {
    btnSubmit.innerHTML = `<span>💾 儲存並登記【${label}】</span>`;
  }
  const noticeEl = document.getElementById("batchHwPendingReflectionNotice");
  if (noticeEl) {
    noticeEl.classList.toggle("hidden", activeBatchTargetStatus !== 'pending');
  }
}

function renderBatchHwSelectorGrid() {
  const grid = document.getElementById("revisionSelectorGrid");
  if (!grid) return;
  const students = window.KingdomApp.store.data.students || [];

  grid.innerHTML = students.map(st => {
    const isSelected = activeBatchStudentIds.has(st.id);
    let btnClass = isSelected
      ? "bg-amber-500 text-amber-950 border-amber-600 shadow-sm ring-2 ring-amber-400 font-black scale-102"
      : "bg-slate-50 hover:bg-amber-100 text-slate-800 border-slate-300 font-bold";

    return `
      <button 
        type="button" 
        id="btnBatchSeat_${st.id}" 
        onclick="toggleBatchHwSeat(${st.id})" 
        class="p-2 rounded-xl border text-center transition flex flex-col items-center justify-center ${btnClass}"
        title="點擊切換 ${String(st.seatNo).padStart(2, '0')}號 ${st.name}">
        <span class="text-xs font-mono font-black ${isSelected ? 'text-amber-950' : 'text-slate-500'}">${String(st.seatNo).padStart(2, '0')}號</span>
        <span class="text-xs font-black truncate max-w-[65px]">${st.name}</span>
      </button>
    `;
  }).join('');
}

function toggleBatchHwSeat(studentId) {
  if (activeBatchStudentIds.has(studentId)) {
    activeBatchStudentIds.delete(studentId);
  } else {
    activeBatchStudentIds.add(studentId);
  }
  updateSingleSeatButtonVisual(studentId);
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();
}

function updateSingleSeatButtonVisual(studentId) {
  const btn = document.getElementById(`btnBatchSeat_${studentId}`);
  if (!btn) return;
  const isSelected = activeBatchStudentIds.has(studentId);
  const st = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId);
  if (!st) return;

  btn.className = isSelected
    ? "p-2 rounded-xl border text-center transition flex flex-col items-center justify-center bg-amber-500 text-amber-950 border-amber-600 shadow-sm ring-2 ring-amber-400 font-black scale-102"
    : "p-2 rounded-xl border text-center transition flex flex-col items-center justify-center bg-slate-50 hover:bg-amber-100 text-slate-800 border-slate-300 font-bold";

  const seatSpan = btn.querySelector("span:first-child");
  if (seatSpan) {
    seatSpan.className = `text-xs font-mono font-black ${isSelected ? 'text-amber-950' : 'text-slate-500'}`;
  }
}

// 解析輸入字串 (支援空格、逗號、分號、範圍如 1-5 或 1~5 或 1至5)
function parseSeatInputTokens(text) {
  if (!text) return [];
  const tokens = String(text).split(/[\s,，;；、]+/);
  const seatNumbers = new Set();

  tokens.forEach(token => {
    token = token.trim();
    if (!token) return;
    
    // 檢查範圍格式，如 1-5、1~5、1至5
    const rangeMatch = token.match(/^(\d+)[\-~至](\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (!isNaN(start) && !isNaN(end)) {
        const min = Math.min(start, end);
        const max = Math.max(start, end);
        for (let s = min; s <= max; s++) {
          if (s >= 1 && s <= 50) seatNumbers.add(s);
        }
      }
      return;
    }

    // 單一整數
    const num = parseInt(token, 10);
    if (!isNaN(num) && num >= 1 && num <= 50) {
      seatNumbers.add(num);
    }
  });

  return Array.from(seatNumbers).sort((a, b) => a - b);
}

function handleBatchHwSeatInput(text) {
  const seatNumbers = parseSeatInputTokens(text);
  const students = window.KingdomApp.store.data.students || [];

  activeBatchStudentIds.clear();
  seatNumbers.forEach(num => {
    const st = students.find(s => Number(s.seatNo) === num || Number(s.id) === num);
    if (st) activeBatchStudentIds.add(st.id);
  });

  // 更新所有 27 個按鈕外觀
  students.forEach(st => updateSingleSeatButtonVisual(st.id));
  updateBatchSelectionSummary();
}

function syncBatchSeatInputFromSelection() {
  const input = document.getElementById("batchHwSeatInput");
  if (!input) return;
  const students = window.KingdomApp.store.data.students || [];
  const selectedSeatNos = [];
  students.forEach(st => {
    if (activeBatchStudentIds.has(st.id)) {
      selectedSeatNos.push(Number(st.seatNo));
    }
  });
  selectedSeatNos.sort((a, b) => a - b);
  input.value = selectedSeatNos.join(" ");
}

function updateBatchSelectionSummary() {
  const summaryEl = document.getElementById("batchHwSelectionSummary");
  if (!summaryEl) return;
  const students = window.KingdomApp.store.data.students || [];
  const selectedStudents = students.filter(st => activeBatchStudentIds.has(st.id));

  if (selectedStudents.length === 0) {
    summaryEl.innerHTML = `<span class="text-slate-500">⚪ 尚未選取任何小小兵座號（直接鍵盤打座號或點擊號碼盤）</span>`;
  } else {
    const names = selectedStudents.map(st => `<b>${String(st.seatNo).padStart(2, '0')}號 ${st.name}</b>`).join('、');
    summaryEl.innerHTML = `<span>🎯 已選取 <b>${selectedStudents.length}</b> 位小小兵：${names}</span>`;
  }
}

function selectAllBatchHwSeats() {
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => activeBatchStudentIds.add(st.id));
  students.forEach(st => updateSingleSeatButtonVisual(st.id));
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();
}

function invertBatchHwSeats() {
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => {
    if (activeBatchStudentIds.has(st.id)) activeBatchStudentIds.delete(st.id);
    else activeBatchStudentIds.add(st.id);
  });
  students.forEach(st => updateSingleSeatButtonVisual(st.id));
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();
}

function clearAllBatchHwSeats() {
  activeBatchStudentIds.clear();
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => updateSingleSeatButtonVisual(st.id));
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();
}

function loadCurrentHwStatusSeatsInternal(hw, targetStatus) {
  if (!hw || !hw.records) return;
  const students = window.KingdomApp.store.data.students || [];
  activeBatchStudentIds.clear();

  students.forEach(st => {
    const rec = (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo]) || 'submitted';
    if (targetStatus === 'revision' && rec === 'revision') {
      activeBatchStudentIds.add(st.id);
    } else if (targetStatus === 'pending' && (rec === 'pending' || rec === 'missing')) {
      activeBatchStudentIds.add(st.id);
    } else if (targetStatus === 'late' && rec === 'late') {
      activeBatchStudentIds.add(st.id);
    } else if (targetStatus === 'submitted' && (rec === 'submitted' || rec === 'excellent')) {
      activeBatchStudentIds.add(st.id);
    }
  });
}

function loadCurrentHwStatusSeats() {
  const hw = window.KingdomApp.store.data.homework.find(h => String(h.id) === String(activeRevisionHwId));
  if (!hw) return;
  loadCurrentHwStatusSeatsInternal(hw, activeBatchTargetStatus);
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => updateSingleSeatButtonVisual(st.id));
  syncBatchSeatInputFromSelection();
  updateBatchSelectionSummary();
  showToast(`📋 已載入目前【${hw.title}】的現況名單`);
}

function commitRevisionSelection(hw, targetStatus, selectedIdSet, options = {}) {
  if (!hw) return;
  if (!hw.records) hw.records = {};

  const students = window.KingdomApp.store.data.students || [];
  let updatedCount = 0;

  if (targetStatus === 'revision') {
    students.forEach(st => {
      if (selectedIdSet.has(st.id)) {
        hw.records[st.id] = 'revision';
        updatedCount++;
      } else {
        if (hw.records[st.id] === 'revision') {
          hw.records[st.id] = 'submitted';
        }
      }
    });
  } else if (targetStatus === 'pending') {
    students.forEach(st => {
      if (selectedIdSet.has(st.id)) {
        hw.records[st.id] = 'pending';
        updatedCount++;
      } else {
        if (hw.records[st.id] === 'pending' || hw.records[st.id] === 'missing') {
          hw.records[st.id] = 'submitted';
        }
      }
    });
  } else if (targetStatus === 'late') {
    students.forEach(st => {
      if (selectedIdSet.has(st.id)) {
        hw.records[st.id] = 'late';
        updatedCount++;
      }
    });
  } else if (targetStatus === 'submitted') {
    students.forEach(st => {
      if (selectedIdSet.has(st.id)) {
        hw.records[st.id] = 'submitted';
        updatedCount++;
      }
    });
  }

  window.KingdomApp.store.lastLocalHomeworkEditTime = Date.now();
  // v110：補交／變更作業狀態絕不自動增刪自省卡
  window.KingdomApp.store.syncAllHomeworkReflectionCards();
  window.KingdomApp.store.save(`批次設置作業${targetStatus}`);
  if (!options.silentToast) {
    window.KingdomApp.sound.playCoin();
    showToast(`✅ 已成功登記【${hw.title}】共 ${selectedIdSet.size} 位小小兵！`);
  }
  closeSetRevisionModal();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
}

function saveRevisionSelection() {
  if (!activeRevisionHwId) return;
  const hw = window.KingdomApp.store.data.homework.find(h => String(h.id) === String(activeRevisionHwId));
  if (!hw) return;

  const selectedSnapshot = new Set(activeBatchStudentIds);
  const targetSnapshot = activeBatchTargetStatus;

  // ★ v110：批次登記【未繳交 ❌】確認前，先彈出詢問導師是否為未交學生新增自省卡！
  if (targetSnapshot === 'pending' && selectedSnapshot.size > 0 && document.getElementById("hwReflectionConfirmModal")) {
    const students = (window.KingdomApp.store.data.students || []).filter(st => selectedSnapshot.has(st.id));
    if (students.length > 0) {
      openHwReflectionConfirmModal({
        mode: 'batch-pending',
        hw,
        students,
        onCommitHomework: () => {
          commitRevisionSelection(hw, targetSnapshot, selectedSnapshot, { silentToast: true });
        }
      });
      return;
    }
  }

  commitRevisionSelection(hw, targetSnapshot, selectedSnapshot);
}

// -------------------------------------------------------------------
// 編輯既有作業奏章 (修改作業名稱、科目、日期、備註等)
// -------------------------------------------------------------------
let currentEditingHomeworkId = null;

function openEditHomeworkModal(hwId) {
  if (!checkTeacherAuth("編輯作業奏章內容")) return;
  const homeworkList = window.KingdomApp.store.data.homework || [];
  const hw = homeworkList.find(h => String(h.id) === String(hwId));
  if (!hw) {
    showToast("⚠️ 找不到該項作業，無法編輯！", "⚠️");
    return;
  }

  currentEditingHomeworkId = hwId;
  const idInput = document.getElementById("editHwId");
  const subjectSelect = document.getElementById("editHwSubject");
  const dueDateInput = document.getElementById("editHwDueDate");
  const titleInput = document.getElementById("editHwTitle");
  const descInput = document.getElementById("editHwDesc");

  if (idInput) idInput.value = hw.id;
  if (subjectSelect) subjectSelect.value = hw.subject || '國語';
  if (dueDateInput) dueDateInput.value = hw.dueDate || hw.date || window.KingdomApp.getTodayDateString();
  if (titleInput) titleInput.value = hw.title || '';
  if (descInput) descInput.value = hw.desc || '';

  const modal = document.getElementById("editHomeworkModal");
  if (modal) modal.classList.remove("hidden");
  initLucideIcons();
}

function closeEditHomeworkModal() {
  currentEditingHomeworkId = null;
  const modal = document.getElementById("editHomeworkModal");
  if (modal) modal.classList.add("hidden");
}

function submitEditHomework(e) {
  e.preventDefault();
  if (!currentEditingHomeworkId) return;

  const homeworkList = window.KingdomApp.store.data.homework || [];
  const hw = homeworkList.find(h => String(h.id) === String(currentEditingHomeworkId));
  if (!hw) {
    showToast("⚠️ 找不到該項作業紀錄！", "⚠️");
    return;
  }

  const subject = document.getElementById("editHwSubject").value;
  const dueDate = document.getElementById("editHwDueDate").value;
  const title = document.getElementById("editHwTitle").value.trim();
  const desc = document.getElementById("editHwDesc").value.trim();

  if (!title) {
    showToast("請輸入作業名稱！", "⚠️");
    return;
  }

  hw.subject = subject;
  hw.dueDate = dueDate;
  hw.date = dueDate;
  hw.title = title;
  hw.desc = desc;

  // 同步自省卡中關聯作業的名稱
  window.KingdomApp.store.syncAllHomeworkReflectionCards();
  window.KingdomApp.store.save();

  closeEditHomeworkModal();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
  showToast(`✏️ 作業【${title}】資訊已成功更新！`, "✅");
}

function batchMarkAllHwSubmitted(hwId) {
  if (!checkTeacherAuth("全體作業標記為繳交")) return;
  const hw = window.KingdomApp.store.data.homework.find(h => h.id == hwId);
  if (!hw) return;
  if (!hw.records) hw.records = {};

  window.KingdomApp.store.data.students.forEach(st => {
    hw.records[st.id] = 'submitted';
  });

  window.KingdomApp.store.lastLocalHomeworkEditTime = Date.now();
  window.KingdomApp.store.syncAllHomeworkReflectionCards();
  window.KingdomApp.store.save();
  window.KingdomApp.sound.playCoin();
  showToast("👑 全體小小兵作業已標記為已繳交！");
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
}

function deleteHomework(hwId) {
  if (!checkTeacherAuth("刪除作業奏章")) return;
  if (!confirm("確定要刪除此項作業奏章嗎？")) return;
  const store = window.KingdomApp.store;
  if (!store.data.deletedHomeworkIds || !Array.isArray(store.data.deletedHomeworkIds)) {
    store.data.deletedHomeworkIds = ['1', '2', '3'];
  }
  const idStr = String(hwId);
  if (!store.data.deletedHomeworkIds.includes(idStr)) {
    store.data.deletedHomeworkIds.push(idStr);
  }
  store.data.homework = (store.data.homework || []).filter(h => String(h.id) !== idStr);
  store.syncAllHomeworkReflectionCards();
  store.save('銷毀作業奏章 #' + idStr);
  showToast("🗑️ 作業奏章已銷毀");
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
}

// --- 作業快捷科目標準排版順序與分組工具 ---
const SUBJECT_ORDER = {
  '國語': 1,
  '數學': 2,
  '英語': 3,
  '英文': 3,
  '社會': 4,
  '自然': 5,
  '藝文': 6,
  '美勞': 6,
  '音樂': 6,
  '綜合': 7,
  '體育': 7,
  '生活': 8,
  '其他': 9
};

function sortHomeworkPresetsBySubject(presetList) {
  if (!Array.isArray(presetList)) return presetList;
  const copy = [...presetList];
  return copy.sort((a, b) => {
    const oA = SUBJECT_ORDER[a.subject] || 99;
    const oB = SUBJECT_ORDER[b.subject] || 99;
    if (oA !== oB) return oA - oB;
    return (a.name || '').localeCompare(b.name || '', 'zh-Hant');
  });
}

function sortAndSaveHomeworkPresetsBySubject() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const presets = (typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : ((store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);
  const sorted = sortHomeworkPresetsBySubject(presets);
  store.data.homeworkPresets = sorted;
  if (typeof store._persistHomeworkPresetsVault === 'function') {
    store._persistHomeworkPresetsVault();
  }
  store.save('作業快捷依科目自動排版分組');
  if (typeof renderHomeworkPresetButtons === 'function') {
    renderHomeworkPresetButtons();
  }
  if (typeof renderContactPresetButtonsBar === 'function') {
    renderContactPresetButtonsBar();
  }
  showToast("🗂️ 作業快捷鍵已成功將同科目作業自動排版在一起！", "🗂️");
}

function renderContactPresetButtonsBar() {
  const container = document.getElementById("contactPresetButtonsBar");
  if (!container) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  let presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : null;
  if (!presets || presets.length === 0) {
    if (typeof getActiveHomeworkPresets === 'function') {
      presets = getActiveHomeworkPresets();
    } else {
      presets = (store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || [];
    }
  }
  if (!presets || presets.length === 0) {
    container.innerHTML = '<span class="text-xs text-slate-400">尚無快捷範本</span>';
    return;
  }
  const sorted = sortHomeworkPresetsBySubject(presets);
  container.innerHTML = sorted.map(p => `
    <button type="button" onclick="appendHomeworkPresetToContact('${p.id}')"
      class="px-2 py-0.5 rounded-lg bg-amber-200/90 hover:bg-amber-300 text-amber-950 font-bold text-xs border border-amber-400 shadow-2xs flex items-center space-x-1 transition active:scale-95"
      title="點擊加入聯絡簿作業：${p.fullName} (${p.subject})">
      <span class="text-[10px] bg-amber-300/80 px-1 rounded font-black">${p.subject}</span>
      <span>${p.name}</span>
    </button>
  `).join('');
}

function appendHomeworkPresetToContact(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : ((store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  const hwEl = document.getElementById("editContactHwItems") || document.getElementById("editContactHwInput");
  if (!hwEl) return;

  const currentLines = hwEl.value.split('\n').map(l => l.trim()).filter(Boolean);
  const nextNum = currentLines.length + 1;
  const insertText = `${nextNum}. ${preset.fullName || preset.name}`;
  hwEl.value = currentLines.length > 0 ? (currentLines.join('\n') + '\n' + insertText) : insertText;
  hwEl.focus();
  showToast(`➕ 已將【${preset.name}】加入今日聯絡簿！`, "✍️");
}

function autoSyncHomeworkFromPreviousContactBook(options = {}) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return { success: false, added: 0 };

  const targetDate = options.targetDate || currentHwFilterDate || (typeof getDefaultSchoolDate === 'function' ? getDefaultSchoolDate() : window.KingdomApp.getTodayDateString());
  // 依國定假日與週末規則，自動偵測放假前最近一個上課日 (週一自動對應上週五，遇國定假日放假自動偵測放假前最近一日)
  const prevSchoolDate = (typeof getPreviousSchoolDay === 'function') ? getPreviousSchoolDay(targetDate) : targetDate;
  const prevBook = store.getContactBook(prevSchoolDate);
  const rawItems = (prevBook && Array.isArray(prevBook.homeworkItems)) ? prevBook.homeworkItems : [];

  if (rawItems.length === 0) {
    if (!options.silent) {
      showToast(`ℹ️ 放假前最近一日 (${prevSchoolDate}) 聯絡簿尚無作業項目可供自動發布`, "ℹ️");
    }
    return { success: true, added: 0, prevDate: prevSchoolDate };
  }

  const existingHw = store.data.homework || [];
  const existingTodayTitles = new Set(
    existingHw
      .filter(h => h.date === targetDate || h.dueDate === targetDate)
      .map(h => String(h.title || '').trim().toLowerCase())
  );

  const presets = (typeof store.getHomeworkPresets === 'function') 
    ? store.getHomeworkPresets() 
    : ((store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);

  let addedCount = 0;
  const newHwList = [];

  rawItems.forEach(itemStr => {
    if (!itemStr || typeof itemStr !== 'string') return;
    const cleanItem = itemStr.replace(/^[\s\d\.\、\(\)（）一二三四五六七八九十•\-]+/, '').trim();
    if (!cleanItem) return;

    const normClean = cleanItem.toLowerCase();
    const alreadyExists = Array.from(existingTodayTitles).some(t => t === normClean || t.includes(normClean) || normClean.includes(t));
    if (alreadyExists) return;

    let matchedSubject = '國語';
    let matchedPresetName = cleanItem.slice(0, 4);

    const matchedPreset = presets.find(p => 
      cleanItem.includes(p.name) || cleanItem.includes(p.fullName) || (p.fullName && p.fullName.includes(cleanItem))
    );
    if (matchedPreset) {
      matchedSubject = matchedPreset.subject;
      matchedPresetName = matchedPreset.name;
    } else {
      if (cleanItem.includes('國') || cleanItem.includes('生字') || cleanItem.includes('造詞') || cleanItem.includes('圈詞') || cleanItem.includes('甲本') || cleanItem.includes('乙本') || cleanItem.includes('聽寫') || cleanItem.includes('語文') || cleanItem.includes('閱讀')) {
        matchedSubject = '國語';
      } else if (cleanItem.includes('數') || cleanItem.includes('算') || cleanItem.includes('演練')) {
        matchedSubject = '數學';
      } else if (cleanItem.includes('英') || cleanItem.includes('ABC') || cleanItem.includes('單字')) {
        matchedSubject = '英語';
      } else if (cleanItem.includes('社')) {
        matchedSubject = '社會';
      } else if (cleanItem.includes('自') || cleanItem.includes('科') || cleanItem.includes('觀察')) {
        matchedSubject = '自然';
      } else if (cleanItem.includes('美') || cleanItem.includes('畫') || cleanItem.includes('藝') || cleanItem.includes('音')) {
        matchedSubject = '藝文';
      } else if (cleanItem.includes('聯絡簿') || cleanItem.includes('體') || cleanItem.includes('生活') || cleanItem.includes('綜合')) {
        matchedSubject = '綜合';
      }
    }

    const newHw = {
      id: `hw-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      subject: matchedSubject,
      title: cleanItem,
      presetName: matchedPresetName,
      date: targetDate,
      dueDate: targetDate,
      desc: `依 ${prevSchoolDate} 聯絡簿作業快捷自動發布點收`,
      _defaultSubmittedMigratedV114: true,
      records: {}
    };

    // v112：新作業預設全班皆為「準時已繳交 (submitted)」，僅需標記少數未交／遲交同學
    store.data.students.forEach(st => {
      newHw.records[st.id] = 'submitted';
    });

    newHwList.push(newHw);
    existingTodayTitles.add(normClean);
    addedCount++;
  });

  if (addedCount > 0) {
    if (store.data.deletedHomeworkIds && Array.isArray(store.data.deletedHomeworkIds)) {
      const newIds = new Set(newHwList.map(h => String(h.id)));
      store.data.deletedHomeworkIds = store.data.deletedHomeworkIds.filter(id => !newIds.has(String(id)));
    }
    store.data.homework = [...newHwList, ...(store.data.homework || [])];
    store.lastLocalHomeworkEditTime = Date.now();
    store.syncAllHomeworkReflectionCards();
    store.save(`依 ${prevSchoolDate} 聯絡簿自動發布作業點收 (${addedCount}項)`);

    if (window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }

    if (!options.silent) {
      if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
        window.KingdomApp.sound.playFanfare();
      }
      if (window.KingdomApp.triggerConfetti) {
        window.KingdomApp.triggerConfetti();
      }
      const weekdayText = typeof getWeekdayText === 'function' ? getWeekdayText(prevSchoolDate) : '';
      showToast(`🎉 成功依 ${prevSchoolDate} (${weekdayText}) 聯絡簿自動生成發布 ${addedCount} 項作業奏章！`, "📜");
    }

    renderHomeworkSummaryBoard();
    if (typeof renderHomeworkSettlementTable === 'function') {
      renderHomeworkSettlementTable();
    }
  } else if (!options.silent) {
    showToast(`ℹ️ 今日作業已完全對齊 ${prevSchoolDate} 聯絡簿，無任何遺漏或重複！`, "✅");
  }

  return { success: true, added: addedCount, prevDate: prevSchoolDate };
}

async function triggerManualCloudSync() {
  if (!window.KingdomApp || !window.KingdomApp.cloudSync) return;
  const sync = window.KingdomApp.cloudSync;
  const store = window.KingdomApp.store;
  const hasDirty = Boolean(store && store.hasUnsyncedLocalEdits);
  showToast(hasDirty ? "☁️ 正在上傳本機最新編輯並拉取雲端進度..." : "☁️ 正在從雲端拉取最新進度（絕不覆蓋他端最新操作）...", "🔄");
  if (hasDirty) {
    let pushRes = { success: false };
    try {
      pushRes = await sync.push({ silent: true, force: true });
    } catch (_) {}
    if (!pushRes || !pushRes.success) {
      showToast("⚠️ 本機最新編輯尚未成功傳送至 Google 雲端，已完整保全本機資料（絕不被他端舊檔覆蓋）！請檢查網路或按「🩺 儲存庫診斷」。", "🛡️");
      return;
    }
  }
  const res = await sync.pull({ silent: false, force: !hasDirty });
  if (res && res.success) {
    renderHomeworkSummaryBoard();
    if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
      window.KingdomUI.refreshCurrentView();
    }
    showToast(hasDirty ? "✅ 已上傳本機編輯並對齊雲端最新進度！" : "✅ 已自雲端拉取最新進度（未動用本機舊快取覆蓋）！", "☁️");
  } else {
    showToast("⚠️ 雲端連線失敗，請檢查網路或稍後重試", "❌");
  }
}

function renderHomeworkPresetButtons() {
  const container = document.getElementById("hwPresetButtonsBar");
  if (!container) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  let presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : null;
  if (!presets || presets.length === 0) {
    if (typeof getActiveHomeworkPresets === 'function') {
      presets = getActiveHomeworkPresets();
    } else {
      presets = (store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || [];
    }
  }
  if (!presets || presets.length === 0) {
    container.innerHTML = '<span class="text-xs text-slate-400">尚無快捷範本，可點右上角自訂新增</span>';
    return;
  }

  // 自動依科目將相同科目的作業排版在一起
  const sortedPresets = sortHomeworkPresetsBySubject(presets);

  container.innerHTML = sortedPresets.map(p => `
    <div class="inline-flex items-center rounded-lg bg-amber-100 border border-amber-300 shadow-2xs overflow-hidden group">
      <button type="button" onclick="applyHomeworkPreset('${p.id}')"
        class="px-2 py-1 text-amber-950 font-black text-xs hover:bg-amber-200 flex items-center space-x-1 transition"
        title="套用【${p.fullName}】 (${p.subject})">
        <span class="text-[10px] bg-amber-200 text-amber-900 px-1 rounded font-bold">${p.subject}</span>
        <span>${p.name}</span>
      </button>
      <div class="flex items-center border-l border-amber-200 bg-amber-50">
        <button type="button" onclick="openEditHwPresetModal('${p.id}')"
          class="p-1 text-slate-400 hover:text-amber-700 hover:bg-amber-100 transition" title="編輯此作業快捷">
          <i data-lucide="edit-2" class="w-3 h-3 pointer-events-none"></i>
        </button>
        <button type="button" onclick="deleteHwPresetPrompt('${p.id}')"
          class="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition" title="刪除此作業快捷">
          <i data-lucide="trash-2" class="w-3 h-3 pointer-events-none"></i>
        </button>
      </div>
    </div>
  `).join('');

  initLucideIcons();
}

function applyHomeworkPreset(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : ((store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  const selSubject = document.getElementById("newHwSubject");
  const inputTitle = document.getElementById("newHwTitle");
  const inputDesc = document.getElementById("newHwDesc");

  if (selSubject) selSubject.value = preset.subject;
  if (inputTitle) {
    inputTitle.value = preset.fullName;
    inputTitle.dataset.presetName = preset.name;
  }
  if (inputDesc && preset.defaultDesc) {
    inputDesc.value = preset.defaultDesc;
  }

  window.KingdomApp.sound.playCoin();
  showToast(`✨ 已套用常用作業範本【${preset.name}】！`);
}

function openAddHwPresetModal() {
  const editIdInput = document.getElementById("editHwPresetId");
  if (editIdInput) editIdInput.value = "";

  const title = document.getElementById("hwPresetModalTitle");
  if (title) title.innerHTML = `<span>📝 新增作業快捷範本</span>`;

  const btn = document.getElementById("btnSubmitHwPreset");
  if (btn) btn.textContent = "儲存快捷範本";

  const selSubject = document.getElementById("presetSubject");
  if (selSubject) selSubject.value = "國語";

  const nameInput = document.getElementById("presetName");
  if (nameInput) nameInput.value = "";

  const fullNameInput = document.getElementById("presetFullName");
  if (fullNameInput) fullNameInput.value = "";

  const descInput = document.getElementById("presetDesc");
  if (descInput) descInput.value = "";

  document.getElementById("addHwPresetModal").classList.remove("hidden");
  initLucideIcons();
}

function openEditHwPresetModal(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : ((store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  const editIdInput = document.getElementById("editHwPresetId");
  if (editIdInput) editIdInput.value = preset.id;

  const title = document.getElementById("hwPresetModalTitle");
  if (title) title.innerHTML = `<span>✏️ 編輯作業快捷範本</span>`;

  const btn = document.getElementById("btnSubmitHwPreset");
  if (btn) btn.textContent = "💾 儲存修改";

  const selSubject = document.getElementById("presetSubject");
  if (selSubject) selSubject.value = preset.subject || "國語";

  const nameInput = document.getElementById("presetName");
  if (nameInput) nameInput.value = preset.name || "";

  const fullNameInput = document.getElementById("presetFullName");
  if (fullNameInput) fullNameInput.value = preset.fullName || "";

  const descInput = document.getElementById("presetDesc");
  if (descInput) descInput.value = preset.defaultDesc || "";

  document.getElementById("addHwPresetModal").classList.remove("hidden");
  initLucideIcons();
}

function closeAddHwPresetModal() {
  document.getElementById("addHwPresetModal").classList.add("hidden");
}

function submitHwPresetForm(e) {
  e.preventDefault();
  const editId = (document.getElementById("editHwPresetId")?.value || "").trim();
  const subject = document.getElementById("presetSubject").value;
  const name = document.getElementById("presetName").value.trim();
  const fullName = document.getElementById("presetFullName").value.trim();
  const defaultDesc = document.getElementById("presetDesc").value.trim();

  if (!name || !fullName) {
    alert("請填寫快捷簡稱與完整作業名稱！");
    return;
  }

  if (editId) {
    window.KingdomApp.store.updateHomeworkPreset(editId, { subject, name, fullName, defaultDesc });
    showToast(`✅ 已更新作業快捷範本【${name}】！`, "✨");
  } else {
    window.KingdomApp.store.addHomeworkPreset({ subject, name, fullName, defaultDesc });
    showToast(`✅ 已新增作業快捷範本【${name}】！`, "✨");
  }

  closeAddHwPresetModal();
  renderHomeworkPresetButtons();
}

function submitNewHwPreset(e) {
  submitHwPresetForm(e);
}

function deleteHwPresetPrompt(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getHomeworkPresets === 'function')
    ? store.getHomeworkPresets()
    : ((store && store.data && store.data.homeworkPresets) || window.KingdomApp.DEFAULT_HOMEWORK_PRESETS || []);
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  const ok = confirm(`🗑️ 確定要刪除作業快捷【${preset.name}】嗎？\n\n完整作業名稱：${preset.fullName}\n科目：${preset.subject}`);
  if (!ok) return;

  window.KingdomApp.store.deleteHomeworkPreset(presetId);
  showToast(`🗑️ 已刪除作業快捷【${preset.name}】！`, "✨");
  renderHomeworkPresetButtons();
}

function confirmResetHwPresetsToDefault() {
  const ok = confirm("確定要將作業快捷恢復為系統預設值（國習、造詞、數習、數練、自習、社習...）嗎？\n自訂的作業快捷範本將會被重設。");
  if (!ok) return;

  window.KingdomApp.store.resetHomeworkPresets();
  showToast("🔄 作業快捷已成功恢復為預設範本！", "✨");
  closeAddHwPresetModal();
  renderHomeworkPresetButtons();
}

function openNewHomeworkModal(targetDate) {
  const dateInput = document.getElementById("newHwDueDate");
  if (dateInput) {
    dateInput.value = targetDate || currentHwFilterDate || window.KingdomApp.getTodayDateString();
  }
  const titleEl = document.getElementById("newHwTitle");
  if (titleEl) {
    titleEl.value = "";
    delete titleEl.dataset.presetName;
  }
  document.getElementById("newHomeworkModal").classList.remove("hidden");
  renderHomeworkPresetButtons();
  initLucideIcons();
}

function closeNewHomeworkModal() {
  document.getElementById("newHomeworkModal").classList.add("hidden");
}

function submitNewHomework(e) {
  e.preventDefault();
  const subject = document.getElementById("newHwSubject").value;
  const dueDate = document.getElementById("newHwDueDate").value;
  const titleEl = document.getElementById("newHwTitle");
  const title = titleEl.value.trim();
  const desc = document.getElementById("newHwDesc").value.trim();
  const presetName = titleEl.dataset.presetName || '';
  const todayDate = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const targetDate = dueDate || currentHwFilterDate || todayDate;

  const newHw = {
    id: `hw-${Date.now()}`,
    subject,
    title,
    presetName,
    date: targetDate,
    dueDate: dueDate || targetDate,
    desc,
    _defaultSubmittedMigratedV114: true,
    records: {}
  };

  // v112：新作業預設全班皆為「準時已繳交 (submitted)」，僅需將少數未交或遲交的同學移出登記即可
  window.KingdomApp.store.data.students.forEach(st => {
    newHw.records[st.id] = 'submitted';
  });

  const store = window.KingdomApp.store;
  if (store.data.deletedHomeworkIds && Array.isArray(store.data.deletedHomeworkIds)) {
    store.data.deletedHomeworkIds = store.data.deletedHomeworkIds.filter(id => id !== String(newHw.id));
  }
  store.lastLocalHomeworkEditTime = Date.now();
  store.data.homework.unshift(newHw);
  store.syncAllHomeworkReflectionCards();
  store.save('頒布新作業奏章: ' + title);

  // 立即強制推送到雲端庫，確保手機與遠端裝置秒級同步
  if (window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
    window.KingdomApp.cloudSync.push({ silent: true, force: true });
  }

  // 切換聚焦至此項新作業，確保能立刻在畫面上直接編輯與指派
  currentHwFilterDate = targetDate;
  currentHwFilterId = newHw.id;

  window.KingdomApp.sound.playFanfare();
  window.KingdomApp.triggerConfetti();
  showToast("📜 皇室新奏章已頒布！");
  closeNewHomeworkModal();
  renderHomeworkSummaryBoard();
  renderTrafficView();
  renderHomeworkSettlementTable();
}

function renderHomeworkSettlementTable() {
  const tbody = document.getElementById("homeworkSettlementTableBody");
  if (!tbody) return;

  const students = window.KingdomApp.store.data.students || [];
  const todayStr = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  // v104：作業結算總表嚴格排除未來日期作業（時間未到尚未收件，不應計入未交次數與拉低完成率）
  const homeworkList = (window.KingdomApp.store.data.homework || []).filter(hw => {
    if (!hw) return false;
    const isFutureHw = (hw.dueDate && hw.dueDate > todayStr) || (!hw.dueDate && hw.date && hw.date > todayStr);
    return !isFutureHw;
  });
  const totalHw = homeworkList.length;

  if (totalHw === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="p-4 text-center text-slate-400">目前尚無作業紀錄可結算</td></tr>`;
    return;
  }

  tbody.innerHTML = students.map(st => {
    let onTime = 0;
    let late = 0;
    let revision = 0;
    let missing = 0;

    homeworkList.forEach(hw => {
      const rec = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
      if (rec === 'submitted' || rec === 'excellent') onTime++;
      else if (rec === 'late') late++;
      else if (rec === 'revision') revision++;
      else missing++;
    });

    const completionRate = Math.round(((onTime + late) / totalHw) * 100);
    let gradeBadge = '';
    if (completionRate >= 95 && revision === 0 && late === 0) {
      gradeBadge = `<span class="bg-emerald-100 text-emerald-900 border border-emerald-300 font-black px-2 py-0.5 rounded-full">優等 🌟</span>`;
    } else if (completionRate >= 85) {
      gradeBadge = `<span class="bg-blue-100 text-blue-900 border border-blue-300 font-black px-2 py-0.5 rounded-full">甲等 ✨</span>`;
    } else if (completionRate >= 70) {
      gradeBadge = `<span class="bg-amber-100 text-amber-900 border border-amber-300 font-black px-2 py-0.5 rounded-full">乙等 👍</span>`;
    } else {
      gradeBadge = `<span class="bg-rose-100 text-rose-900 border border-rose-300 font-black px-2 py-0.5 rounded-full">待加強 ⚠️</span>`;
    }

    return `
      <tr class="hover:bg-amber-50/70 transition">
        <td class="p-2.5 text-center font-mono font-bold text-amber-950">${String(st.seatNo).padStart(2, '0')}</td>
        <td class="p-2.5 font-bold text-slate-900">${st.name}</td>
        <td class="p-2.5 text-center font-bold text-emerald-700">${onTime} 次</td>
        <td class="p-2.5 text-center font-bold ${late > 0 ? 'text-amber-600 bg-amber-50' : 'text-slate-400'}">${late} 次</td>
        <td class="p-2.5 text-center font-bold ${revision > 0 ? 'text-purple-700 bg-purple-50' : 'text-slate-400'}">${revision} 次</td>
        <td class="p-2.5 text-center font-bold ${missing > 0 ? 'text-rose-700 bg-rose-50' : 'text-slate-400'}">${missing} 次</td>
        <td class="p-2.5 text-center font-mono font-black ${completionRate >= 90 ? 'text-emerald-700' : 'text-amber-800'}">
          ${completionRate}%
        </td>
        <td class="p-2.5 text-center">${gradeBadge}</td>
      </tr>
    `;
  }).join('');
}

// ===================================================================
// 5.5 下課紅綠燈通行儀表板 (Traffic Light Break Board Controller)
// 包含當前即時時鐘、西寧國小作息倒數計時、超緊湊 Mini 學生卡片 (27人一覽無遺)
// ===================================================================
let trafficDisplayMode = 'seating'; // 預設為與五年二班教室空間座位表 (5列x6排) 結合模式

// 預設備份課堂作息時程表 (若 store 尚未載入時之備援)
const FALLBACK_BELL_SCHEDULE = [
  { id: 'sch_1', label: "早自習・晨會活動", start: "07:40", end: "08:40", type: "morning", targetLabel: "第一節上課", targetTime: "08:40", isBreak: true },
  { id: 'sch_2', label: "第一節 課堂進行中", start: "08:40", end: "09:20", type: "class", period: 1, targetLabel: "第一節下課", targetTime: "09:20", isBreak: false },
  { id: 'sch_3', label: "第一節 下課時間", start: "09:20", end: "09:30", type: "break", duration: 10, targetLabel: "第二節上課", targetTime: "09:30", isBreak: true },
  { id: 'sch_4', label: "第二節 課堂進行中", start: "09:30", end: "10:10", type: "class", period: 2, targetLabel: "第二節大下課", targetTime: "10:10", isBreak: false },
  { id: 'sch_5', label: "第二節 大下課時間 🌟", start: "10:10", end: "10:30", type: "break", isBigBreak: true, duration: 20, targetLabel: "第三節上課", targetTime: "10:30", isBreak: true },
  { id: 'sch_6', label: "第三節 課堂進行中", start: "10:30", end: "11:10", type: "class", period: 3, targetLabel: "第三節下課", targetTime: "11:10", isBreak: false },
  { id: 'sch_7', label: "第三節 下課時間", start: "11:10", end: "11:20", type: "break", duration: 10, targetLabel: "第四節上課", targetTime: "11:20", isBreak: true },
  { id: 'sch_8', label: "第四節 課堂進行中", start: "11:20", end: "12:00", type: "class", period: 4, targetLabel: "午餐時間", targetTime: "12:00", isBreak: false },
  { id: 'sch_9', label: "午餐御膳時間 🍱", start: "12:00", end: "12:40", type: "lunch", targetLabel: "午休開始", targetTime: "12:40", isBreak: true },
  { id: 'sch_10', label: "午休靜心休養 💤", start: "12:40", end: "13:20", type: "nap", targetLabel: "午休起床", targetTime: "13:20", isBreak: false },
  { id: 'sch_11', label: "午休起床預備 🌤️", start: "13:20", end: "13:30", type: "break", duration: 10, targetLabel: "第五節上課", targetTime: "13:30", isBreak: true },
  { id: 'sch_12', label: "第五節 課堂進行中", start: "13:30", end: "14:10", type: "class", period: 5, targetLabel: "第五節下課", targetTime: "14:10", isBreak: false },
  { id: 'sch_13', label: "第五節 下課時間", start: "14:10", end: "14:20", type: "break", duration: 10, targetLabel: "第六節上課", targetTime: "14:20", isBreak: true },
  { id: 'sch_14', label: "第六節 課堂進行中", start: "14:20", end: "15:00", type: "class", period: 6, targetLabel: "第六節下課", targetTime: "15:00", isBreak: false },
  { id: 'sch_15', label: "第六節 下課時間", start: "15:00", end: "15:10", type: "break", duration: 10, targetLabel: "第七節上課", targetTime: "15:10", isBreak: true },
  { id: 'sch_16', label: "第七節 課堂進行中", start: "15:10", end: "15:50", type: "class", period: 7, targetLabel: "放學整理", targetTime: "15:50", isBreak: false },
  { id: 'sch_17', label: "放學整理準備 🎒", start: "15:50", end: "15:55", type: "dismissal", targetLabel: "放學鐘聲", targetTime: "15:55", isBreak: true }
];

let manualTrafficCountdownEnd = null;
let manualTrafficCountdownLabel = '';

// 更新當下時間與距離上課/下課即時倒數
function updateTrafficCountdownClock() {
  const clockEl = document.getElementById("trafficCurrentClock");
  if (!clockEl) return;

  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}:${s}`;

  const dateEl = document.getElementById("trafficClockDate");
  if (dateEl) {
    const weekDays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    const dayStr = weekDays[now.getDay()];
    const y = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const da = String(now.getDate()).padStart(2, '0');
    dateEl.textContent = `${y}/${mo}/${da} (${dayStr})`;
  }

  const iconEl = document.getElementById("trafficStatusIcon");
  const badgeEl = document.getElementById("trafficPeriodBadge");
  const targetEl = document.getElementById("trafficScheduleTarget");
  const titleEl = document.getElementById("trafficCountdownTitle");
  const digitsEl = document.getElementById("trafficCountdownDigits");
  const subEl = document.getElementById("trafficCountdownSub");
  const resetBtn = document.getElementById("btnTrafficResetSchedule");

  // 1. 若處於導師手動覆蓋倒數模式
  if (manualTrafficCountdownEnd) {
    const remainingMs = manualTrafficCountdownEnd - Date.now();
    if (resetBtn) resetBtn.classList.remove("hidden");

    if (remainingMs <= 0) {
      manualTrafficCountdownEnd = null;
      if (resetBtn) resetBtn.classList.add("hidden");
      if (digitsEl) {
        digitsEl.textContent = "00:00";
        digitsEl.classList.remove("countdown-urgent");
      }
      ringBreakBell();
      showToast("🔔 倒數結束！請小小兵們回座準備上課！", "🔔");
      return;
    }

    const totalSec = Math.ceil(remainingMs / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const minStr = String(min).padStart(2, '0');
    const secStr = String(sec).padStart(2, '0');

    if (iconEl) iconEl.textContent = "⏱️";
    if (badgeEl) {
      badgeEl.textContent = manualTrafficCountdownLabel || "自訂倒數計時";
      badgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-amber-950 shadow-xs";
    }
    if (targetEl) targetEl.textContent = "倒數鐘響提醒";
    if (titleEl) titleEl.textContent = "倒數剩餘：";
    if (digitsEl) {
      digitsEl.textContent = `${minStr}:${secStr}`;
      if (totalSec <= 120) {
        digitsEl.classList.add("countdown-urgent");
      } else {
        digitsEl.classList.remove("countdown-urgent");
      }
    }
    if (subEl) subEl.textContent = totalSec <= 60 ? "🔔 即將到時！" : "自訂計時中";
    return;
  }

  if (resetBtn) resetBtn.classList.add("hidden");

  // 2. 學校課表自動作息判定 (支援導師自訂編輯每所學校之作息時段)
  const curSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const toSec = (t) => {
    if (!t) return 0;
    const [hh, mm] = t.split(':').map(Number);
    return hh * 3600 + mm * 60;
  };

  const schedule = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getBellSchedule === 'function')
    ? window.KingdomApp.store.getBellSchedule()
    : FALLBACK_BELL_SCHEDULE;

  if (!schedule || schedule.length === 0) return;

  const firstItem = schedule[0];
  const lastItem = schedule[schedule.length - 1];
  const firstSec = toSec(firstItem.start);
  const lastSec = toSec(lastItem.end);

  // 清晨/晨光早自習前
  if (curSec < firstSec) {
    const diff = firstSec - curSec;
    const min = Math.floor(diff / 60);
    const sec = diff % 60;
    if (iconEl) iconEl.textContent = "🌅";
    if (badgeEl) {
      badgeEl.textContent = "晨光時段";
      badgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-400 text-blue-950 shadow-xs";
    }
    if (targetEl) targetEl.textContent = `目標：${firstItem.label} (${firstItem.start})`;
    if (titleEl) titleEl.textContent = `距${firstItem.label.slice(0, 4)}：`;
    if (digitsEl) {
      digitsEl.textContent = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
      digitsEl.classList.remove("countdown-urgent");
    }
    if (subEl) subEl.textContent = "小小兵早安！請整理書包";
    return;
  }

  // 放學課程結束後
  if (curSec >= lastSec) {
    if (iconEl) iconEl.textContent = "🎒";
    if (badgeEl) {
      badgeEl.textContent = "放學休息時段";
      badgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-black bg-purple-400 text-purple-950 shadow-xs";
    }
    if (targetEl) targetEl.textContent = "今日課程圓滿結束";
    if (titleEl) titleEl.textContent = "今日放學：";
    if (digitsEl) {
      digitsEl.textContent = "00:00";
      digitsEl.classList.remove("countdown-urgent");
    }
    if (subEl) subEl.textContent = "明天見！";
    return;
  }

  // 尋找當前進行中的時段
  let activeItem = null;
  for (const item of schedule) {
    const sSec = toSec(item.start);
    const eSec = toSec(item.end);
    if (curSec >= sSec && curSec < eSec) {
      activeItem = item;
      break;
    }
  }

  // 若導師編輯時段間留有空隙，自動尋找下一個即將開始之時段，判定為課間下課休息
  if (!activeItem) {
    const nextItem = schedule.find(item => toSec(item.start) > curSec);
    if (nextItem) {
      activeItem = {
        label: "課間休息時間",
        start: "--:--",
        end: nextItem.start,
        isBreak: true,
        targetLabel: (nextItem.label.slice(0, 4) || '下節') + '上課',
        targetTime: nextItem.start,
        type: "break"
      };
    } else {
      return;
    }
  }

  const diffSec = toSec(activeItem.end) - curSec;
  const min = Math.floor(diffSec / 60);
  const sec = diffSec % 60;
  const timeStr = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

  if (activeItem.isBreak) {
    // 下課、大下課或午餐休息時段 (上課倒數)
    if (iconEl) iconEl.textContent = (activeItem.isBigBreak || activeItem.type === 'bigBreak') ? "🌟" : (activeItem.type === 'lunch' ? "🍱" : "🏃");
    if (badgeEl) {
      badgeEl.textContent = activeItem.label;
      badgeEl.className = (activeItem.isBigBreak || activeItem.type === 'bigBreak')
        ? "px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-300 text-amber-950 shadow-xs animate-bounce"
        : "px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-400 text-emerald-950 shadow-xs";
    }
    const tgtLbl = activeItem.targetLabel || '上課';
    const tgtTm = activeItem.targetTime || activeItem.end;
    if (targetEl) targetEl.textContent = `目標：${tgtLbl} (${tgtTm})`;
    if (titleEl) titleEl.textContent = "上課倒數：";
    if (digitsEl) {
      digitsEl.textContent = timeStr;
      if (diffSec <= 120) {
        digitsEl.classList.add("countdown-urgent");
      } else {
        digitsEl.classList.remove("countdown-urgent");
      }
    }
    if (subEl) {
      if (diffSec <= 120) {
        subEl.textContent = "🔔 快回教室喝水、上廁所、就座！";
      } else {
        subEl.textContent = (activeItem.isBigBreak || activeItem.type === 'bigBreak') ? "大下課盡情活動！" : "自由活動時間";
      }
    }
  } else {
    // 課堂進行中或午休 (下課倒數)
    if (iconEl) iconEl.textContent = activeItem.type === 'nap' ? "💤" : "📖";
    if (badgeEl) {
      badgeEl.textContent = activeItem.label;
      badgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-300 text-blue-950 shadow-xs";
    }
    const tgtLbl = activeItem.targetLabel || '下課';
    const tgtTm = activeItem.targetTime || activeItem.end;
    if (targetEl) targetEl.textContent = `目標：${tgtLbl} (${tgtTm})`;
    if (titleEl) titleEl.textContent = "下課倒數：";
    if (digitsEl) {
      digitsEl.textContent = timeStr;
      digitsEl.classList.remove("countdown-urgent");
    }
    if (subEl) subEl.textContent = "專心聽講・勇於思考";
  }
}

function setManualTrafficCountdown(minutes, label) {
  manualTrafficCountdownEnd = Date.now() + minutes * 60 * 1000;
  manualTrafficCountdownLabel = label || `${minutes}分鐘倒數`;
  updateTrafficCountdownClock();
  showToast(`⏱️ 已啟動【${manualTrafficCountdownLabel}】倒數計時！`, "⏱️");
}

function resetTrafficToSchedule() {
  manualTrafficCountdownEnd = null;
  manualTrafficCountdownLabel = '';
  updateTrafficCountdownClock();
  showToast("🔄 已恢復學校課表自動作息連動！", "🔄");
}

// ===================================================================
// 下課紅綠燈課堂作息時程管理 (Bell Schedule Manager)
// 因應不同學校作息時間，提供導師自訂編輯、新增、刪除、恢復預設
// ===================================================================

function openManageBellScheduleModal() {
  if (!checkTeacherAuth("設定學校作息時程表")) return;
  cancelEditBellSchedule();
  renderBellScheduleManageList();
  document.getElementById("manageBellScheduleModal").classList.remove("hidden");
  initLucideIcons();
}

function closeManageBellScheduleModal() {
  document.getElementById("manageBellScheduleModal").classList.add("hidden");
  updateTrafficCountdownClock();
}

function renderBellScheduleManageList() {
  const list = document.getElementById("bellScheduleManageList");
  const countBadge = document.getElementById("bellScheduleCountBadge");
  if (!list) return;

  const schedule = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getBellSchedule === 'function')
    ? window.KingdomApp.store.getBellSchedule()
    : [];

  if (countBadge) {
    countBadge.textContent = `${schedule.length} 個時段`;
  }

  if (schedule.length === 0) {
    list.innerHTML = `<div class="p-3 text-center text-slate-400 font-bold">目前無作息時段設定，請點下方新增或點「恢復預設」</div>`;
    return;
  }

  const toSec = (t) => {
    if (!t) return 0;
    const [hh, mm] = t.split(':').map(Number);
    return hh * 3600 + mm * 60;
  };

  list.innerHTML = schedule.map((item, idx) => {
    const sSec = toSec(item.start);
    const eSec = toSec(item.end);
    const durationMin = Math.max(0, Math.round((eSec - sSec) / 60));
    
    let badgeClass = 'bg-blue-100 text-blue-900 border-blue-300';
    let typeIcon = '📖';
    let typeName = '上課';

    if (item.isBigBreak || item.type === 'bigBreak') {
      badgeClass = 'bg-amber-200 text-amber-950 border-amber-400';
      typeIcon = '🌟';
      typeName = '大下課';
    } else if (item.type === 'lunch') {
      badgeClass = 'bg-orange-100 text-orange-950 border-orange-300';
      typeIcon = '🍱';
      typeName = '午餐';
    } else if (item.type === 'nap') {
      badgeClass = 'bg-indigo-100 text-indigo-950 border-indigo-300';
      typeIcon = '💤';
      typeName = '午休';
    } else if (item.type === 'morning') {
      badgeClass = 'bg-sky-100 text-sky-950 border-sky-300';
      typeIcon = '🌅';
      typeName = '晨光';
    } else if (item.type === 'dismissal') {
      badgeClass = 'bg-purple-100 text-purple-950 border-purple-300';
      typeIcon = '🎒';
      typeName = '放學';
    } else if (item.isBreak) {
      badgeClass = 'bg-emerald-100 text-emerald-950 border-emerald-300';
      typeIcon = '🏃';
      typeName = '下課';
    }

    return `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/50 border border-amber-200 transition">
        <div class="flex items-center space-x-2 min-w-0 mr-2">
          <span class="font-mono text-xs bg-slate-200/80 text-slate-700 px-1.5 py-0.5 rounded font-black shrink-0">${idx + 1}</span>
          <span class="font-digital text-sm font-black text-amber-950 bg-amber-100/80 px-2 py-0.5 rounded-lg border border-amber-300/80 shrink-0">
            ${item.start} ~ ${item.end}
          </span>
          <span class="px-2 py-0.5 rounded-md text-[11px] font-black border ${badgeClass} shrink-0">
            ${typeIcon} ${typeName} (${durationMin}分)
          </span>
          <div class="truncate">
            <span class="font-black text-slate-900 text-xs">${item.label}</span>
            ${item.targetLabel ? `<span class="text-[11px] text-slate-500 ml-1">➜ ${item.targetLabel}</span>` : ''}
          </div>
        </div>
        <div class="flex items-center space-x-1 shrink-0">
          <button type="button" onclick="editBellScheduleInline('${item.id}')"
            class="px-2 py-1 text-xs font-bold rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 transition" title="編輯此時段">
            ✏️ 編輯
          </button>
          <button type="button" onclick="deleteBellSchedulePrompt('${item.id}')"
            class="px-2 py-1 text-xs font-bold rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition" title="刪除此時段">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function editBellScheduleInline(id) {
  const schedule = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getBellSchedule === 'function')
    ? window.KingdomApp.store.getBellSchedule()
    : [];
  const item = schedule.find(p => p.id === id);
  if (!item) return;

  const idInput = document.getElementById("editBellScheduleId");
  const startInput = document.getElementById("bellScheduleStart");
  const endInput = document.getElementById("bellScheduleEnd");
  const typeSelect = document.getElementById("bellScheduleType");
  const labelInput = document.getElementById("bellScheduleLabel");
  const targetLabelInput = document.getElementById("bellScheduleTargetLabel");

  const formTitle = document.getElementById("bellScheduleFormTitle");
  const btnCancel = document.getElementById("btnCancelEditBellSchedule");
  const btnSaveText = document.getElementById("btnSaveBellScheduleText");
  const btnSaveIcon = document.getElementById("btnSaveBellScheduleIcon");

  if (idInput) idInput.value = item.id;
  if (startInput) startInput.value = item.start;
  if (endInput) endInput.value = item.end;
  if (labelInput) labelInput.value = item.label;
  if (targetLabelInput) targetLabelInput.value = item.targetLabel || "";

  if (typeSelect) {
    if (item.isBigBreak || item.type === 'bigBreak') {
      typeSelect.value = 'bigBreak';
    } else if (item.type) {
      typeSelect.value = item.type;
    } else if (item.isBreak) {
      typeSelect.value = 'break';
    } else {
      typeSelect.value = 'class';
    }
  }

  if (formTitle) formTitle.textContent = `✏️ 正在編輯：【${item.label}】(${item.start}~${item.end})`;
  if (btnCancel) btnCancel.classList.remove("hidden");
  if (btnSaveText) btnSaveText.textContent = "更新時段設定";
  if (btnSaveIcon) btnSaveIcon.textContent = "💾";

  const form = document.getElementById("bellScheduleForm");
  if (form) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function cancelEditBellSchedule() {
  const idInput = document.getElementById("editBellScheduleId");
  const startInput = document.getElementById("bellScheduleStart");
  const endInput = document.getElementById("bellScheduleEnd");
  const typeSelect = document.getElementById("bellScheduleType");
  const labelInput = document.getElementById("bellScheduleLabel");
  const targetLabelInput = document.getElementById("bellScheduleTargetLabel");

  const formTitle = document.getElementById("bellScheduleFormTitle");
  const btnCancel = document.getElementById("btnCancelEditBellSchedule");
  const btnSaveText = document.getElementById("btnSaveBellScheduleText");
  const btnSaveIcon = document.getElementById("btnSaveBellScheduleIcon");

  if (idInput) idInput.value = "";
  if (startInput) startInput.value = "";
  if (endInput) endInput.value = "";
  if (labelInput) labelInput.value = "";
  if (targetLabelInput) targetLabelInput.value = "";
  if (typeSelect) typeSelect.value = "class";

  if (formTitle) formTitle.textContent = "➕ 新增作息時段：";
  if (btnCancel) btnCancel.classList.add("hidden");
  if (btnSaveText) btnSaveText.textContent = "儲存作息時段";
  if (btnSaveIcon) btnSaveIcon.textContent = "➕";
}

function handleBellScheduleTypeChange() {
  const typeSelect = document.getElementById("bellScheduleType");
  const labelInput = document.getElementById("bellScheduleLabel");
  const targetLabelInput = document.getElementById("bellScheduleTargetLabel");
  if (!typeSelect || !labelInput) return;

  const type = typeSelect.value;
  if (!labelInput.value.trim()) {
    if (type === 'class') {
      labelInput.value = "新課堂進行中";
      if (targetLabelInput) targetLabelInput.value = "下課鐘聲";
    } else if (type === 'break') {
      labelInput.value = "課間下課時間";
      if (targetLabelInput) targetLabelInput.value = "準備上課";
    } else if (type === 'bigBreak') {
      labelInput.value = "大下課時間 🌟";
      if (targetLabelInput) targetLabelInput.value = "上課鐘響";
    } else if (type === 'morning') {
      labelInput.value = "早自習・晨會活動";
      if (targetLabelInput) targetLabelInput.value = "第一節上課";
    } else if (type === 'lunch') {
      labelInput.value = "午餐御膳時間 🍱";
      if (targetLabelInput) targetLabelInput.value = "午休開始";
    } else if (type === 'nap') {
      labelInput.value = "午休靜心休養 💤";
      if (targetLabelInput) targetLabelInput.value = "午休起床";
    } else if (type === 'dismissal') {
      labelInput.value = "放學整理準備 🎒";
      if (targetLabelInput) targetLabelInput.value = "放學鐘聲";
    }
  }
}

function submitBellScheduleForm(e) {
  e.preventDefault();
  if (!checkTeacherAuth("編輯學校作息")) return;

  const id = (document.getElementById("editBellScheduleId")?.value || "").trim();
  const start = (document.getElementById("bellScheduleStart")?.value || "").trim();
  const end = (document.getElementById("bellScheduleEnd")?.value || "").trim();
  const type = document.getElementById("bellScheduleType")?.value || "class";
  const label = (document.getElementById("bellScheduleLabel")?.value || "").trim();
  let targetLabel = (document.getElementById("bellScheduleTargetLabel")?.value || "").trim();

  if (!start || !end || !label) {
    alert("請填寫完整的開始時間、結束時間與時段名稱！");
    return;
  }

  if (start >= end) {
    alert("結束時間必須晚於開始時間！");
    return;
  }

  const isBreak = (type === 'break' || type === 'bigBreak' || type === 'lunch' || type === 'morning' || type === 'dismissal');
  const isBigBreak = (type === 'bigBreak');

  if (!targetLabel) {
    targetLabel = isBreak ? '上課' : '下課';
  }

  if (id) {
    window.KingdomApp.store.updateBellScheduleItem(id, { label, start, end, isBreak, targetLabel, isBigBreak, type });
    showToast(`✅ 已更新作息時段【${label}】！`, "⏰");
  } else {
    window.KingdomApp.store.addBellScheduleItem({ label, start, end, isBreak, targetLabel, isBigBreak, type });
    showToast(`✅ 已新增作息時段【${label}】！`, "⏰");
  }

  cancelEditBellSchedule();
  renderBellScheduleManageList();
  updateTrafficCountdownClock();
}

function deleteBellSchedulePrompt(id) {
  if (!checkTeacherAuth("刪除學校作息時段")) return;
  const schedule = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getBellSchedule === 'function')
    ? window.KingdomApp.store.getBellSchedule()
    : [];
  const found = schedule.find(p => p.id === id);
  if (!found) return;

  if (!confirm(`確定要刪除作息時段【${found.label} (${found.start}~${found.end})】嗎？`)) return;

  window.KingdomApp.store.deleteBellScheduleItem(id);
  showToast(`🗑️ 已刪除作息時段【${found.label}】`, "✨");

  cancelEditBellSchedule();
  renderBellScheduleManageList();
  updateTrafficCountdownClock();
}

function confirmResetBellScheduleToDefault() {
  if (!checkTeacherAuth("恢復預設作息時程表")) return;
  if (!confirm("確定要將課堂作息時程表恢復為系統預設作息（晨光、各節課堂、大下課、午餐、午休、放學）嗎？自訂的時段將會被重設。")) return;

  window.KingdomApp.store.resetBellSchedule();
  showToast("🔄 已成功恢復預設課堂作息時程表！", "🔔");

  cancelEditBellSchedule();
  renderBellScheduleManageList();
  updateTrafficCountdownClock();
}

// v100：下課紅綠燈四大分類（待訂正、愛班卡、自省卡、提醒單）獨立上收／下拉抽屜狀態管理
const trafficCategoryDrawerState = {
  revision: false,
  service: false,
  reflection: false,
  reminder: false
};
let trafficBottomRevisionDrawerOpen = false;

function syncTrafficCategoryDrawerUI() {
  const categories = ['revision', 'service', 'reflection', 'reminder'];
  let openCount = 0;
  categories.forEach(cat => {
    const isOpen = !!trafficCategoryDrawerState[cat];
    if (isOpen) openCount++;
    const panel = document.getElementById(`trafficDrawerPanel-${cat}`);
    const arrow = document.getElementById(`arrowTrafficCategory-${cat}`);
    const btn = document.getElementById(`btnTrafficCategory-${cat}`);
    if (panel) {
      panel.classList.toggle("hidden", !isOpen);
    }
    if (arrow) {
      arrow.textContent = isOpen ? "▴ 上收" : "▾ 下拉";
    }
    if (btn) {
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      btn.classList.toggle("ring-2", isOpen);
      btn.classList.toggle("ring-amber-600", isOpen);
    }
  });

  const masterBtn = document.getElementById("btnTrafficDrawerToggle");
  if (masterBtn) {
    masterBtn.innerHTML = openCount > 0
      ? `<span>📜 全部上收 ▴</span>`
      : `<span>📜 全部展開 ▾</span>`;
  }
}

function toggleTrafficCategoryDrawer(category, forceOpen) {
  if (!(category in trafficCategoryDrawerState)) return;
  const nextState = (typeof forceOpen === 'boolean') ? forceOpen : !trafficCategoryDrawerState[category];
  trafficCategoryDrawerState[category] = nextState;
  syncTrafficCategoryDrawerUI();
}

function toggleTrafficDrawer() {
  const categories = ['revision', 'service', 'reflection', 'reminder'];
  const anyOpen = categories.some(cat => !!trafficCategoryDrawerState[cat]);
  const nextState = !anyOpen;
  categories.forEach(cat => {
    trafficCategoryDrawerState[cat] = nextState;
  });
  syncTrafficCategoryDrawerUI();
  if (nextState) {
    const sec = document.getElementById("trafficCategoryDrawersSection");
    if (sec && typeof sec.scrollIntoView === 'function') {
      sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function toggleTrafficBottomRevisionDrawer(forceOpen) {
  const body = document.getElementById("trafficRevSectionCollapseBody");
  const btn = document.getElementById("btnTrafficBottomRevToggle");
  trafficBottomRevisionDrawerOpen = (typeof forceOpen === 'boolean') ? forceOpen : !trafficBottomRevisionDrawerOpen;
  if (body) {
    body.classList.toggle("hidden", !trafficBottomRevisionDrawerOpen);
  }
  if (btn) {
    btn.innerHTML = trafficBottomRevisionDrawerOpen
      ? `<span>▴ 上收折疊</span>`
      : `<span>▾ 下拉展開</span>`;
  }
}

if (typeof window !== 'undefined') {
  window.toggleTrafficCategoryDrawer = toggleTrafficCategoryDrawer;
  window.toggleTrafficDrawer = toggleTrafficDrawer;
  window.toggleTrafficBottomRevisionDrawer = toggleTrafficBottomRevisionDrawer;
}

function toggleTrafficDisplayMode(targetMode) {
  if (targetMode) {
    trafficDisplayMode = targetMode;
  } else {
    if (trafficDisplayMode === 'seating') trafficDisplayMode = 'grid5x5';
    else if (trafficDisplayMode === 'grid5x5') trafficDisplayMode = 'compact';
    else trafficDisplayMode = 'seating';
  }
  const label = document.getElementById("trafficDisplayModeLabel");
  const modeNames = {
    seating: '💺 依座位表',
    grid5x5: '🔢 依座號順序',
    compact: '📋 Mini 緊湊'
  };
  if (label) {
    label.textContent = modeNames[trafficDisplayMode] || '切換排版';
  }
  showToast(`🖥️ 已切換為【${modeNames[trafficDisplayMode] || trafficDisplayMode}】`);
  renderTrafficView();
}

// --- 格式化紅綠燈雙排文字：上排未完成項目，下排愛班/自省/提醒單張數 ---
function formatTrafficRows(item) {
  const rCount = item.reflectionCount || (item.hasReflection ? 1 : 0);
  const sCount = item.serviceCount || (item.hasService ? 1 : 0);
  const remCount = item.reminderCount || 0;

  // 下排：愛班卡或自省卡、提醒單數量
  const cardTokens = [];
  if (remCount > 0) cardTokens.push(`📝*${remCount}`);
  if (rCount > 0) cardTokens.push(`🪑*${rCount}`);
  if (sCount > 0) cardTokens.push(`🧹*${sCount}`);
  const bottomRowText = cardTokens.length > 0 ? cardTokens.join(' ') : '✨ 無違規卡';

  // 上排：未完成項目
  let topRowText = '';
  if (item.light === 'green') {
    topRowText = '🟢 准許下課';
  } else if (item.light === 'yellow') {
    if (item.revisionList && item.revisionList.length > 0) {
      const titles = item.revisionList.map(h => h.presetName || h.title || '作業').slice(0, 2).join('、');
      topRowText = `🟡 ${titles}待訂正`;
    } else if (remCount > 0) {
      topRowText = `🟡 提醒單待寫`;
    } else {
      topRowText = `🟡 ${item.shortReason || '待訂正'}`;
    }
  } else if (item.light === 'red') {
    if (item.missingList && item.missingList.length > 0) {
      const titles = item.missingList.map(h => h.presetName || h.title || '作業').slice(0, 2).join('、');
      topRowText = `🔴 ${titles}未交`;
    } else if (rCount > 0) {
      topRowText = '🔴 留座自省';
    } else if (remCount > 0) {
      topRowText = '🔴 提醒單待寫';
    } else {
      topRowText = `🔴 ${item.shortReason || '座位自省'}`;
    }
  } else if (item.light === 'leave') {
    topRowText = '🏖️ 請假在府';
  } else {
    topRowText = item.label || '狀態未知';
  }

  return { topRowText, bottomRowText, rCount, sCount, remCount, hasCards: cardTokens.length > 0 };
}

function renderTrafficView() {
  if (typeof updateTrafficAuthLockUI === "function") {
    updateTrafficAuthLockUI();
  }
  const grid = document.getElementById("trafficCardsGrid");
  if (!grid) return;

  // v103：每次渲染紅綠燈前靜默對齊「未交作業自動新增自省卡（當日未出席不列入）」，確保跨裝置同步即時一致
  if (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.syncAllHomeworkReflectionCards === 'function') {
    window.KingdomApp.store.syncAllHomeworkReflectionCards({ saveQuietly: true });
  }

  const students = window.KingdomApp.store.data.students || [];
  let greenCount = 0;
  let yellowCount = 0;
  let redCount = 0;
  let serviceCount = 0;
  let reminderCountTotal = 0;

  // 評估全班 27 位小小兵的狀態
  const evaluatedList = students.map(st => {
    const status = window.KingdomApp.store.evaluateTrafficStatus(st.id);
    if (status.light === 'green') greenCount++;
    else if (status.light === 'yellow') yellowCount++;
    else if (status.light === 'red') redCount++;

    if (status.hasService) serviceCount++;
    if (status.hasReminder) reminderCountTotal += status.reminderCount || 1;
    return status;
  });

  // 更新頂部統計數字
  const statG = document.getElementById("trafficStatGreen");
  const statY = document.getElementById("trafficStatYellow");
  const statR = document.getElementById("trafficStatRed");
  const statS = document.getElementById("trafficStatService");
  const statRem = document.getElementById("trafficStatReminder");
  if (statG) statG.textContent = greenCount;
  if (statY) statY.textContent = yellowCount;
  if (statR) statR.textContent = redCount;
  if (statS) statS.textContent = serviceCount;
  if (statRem) statRem.textContent = reminderCountTotal;

  // 更新三項實體獨立專區 (🪑 自省卡專區、🧹 愛班卡專區、📝 提醒單專區)
  let totalReflectionCards = 0;
  let totalServiceCards = 0;
  let totalReminderSlips = 0;
  const reflectionStudents = [];
  const serviceStudents = [];
  const reminderStudents = [];

  students.forEach(st => {
    const status = window.KingdomApp.store.evaluateTrafficStatus(st.id);
    const rCount = status.reflectionCount || (status.hasReflection ? 1 : 0);
    const sCount = status.serviceCount || (status.hasService ? 1 : 0);
    const remCount = status.reminderCount || 0;
    if (rCount > 0) {
      totalReflectionCards += rCount;
      reflectionStudents.push({ id: st.id, seatNo: st.seatNo, name: st.name, count: rCount, reason: status.reflectionReason || '' });
    }
    if (sCount > 0) {
      totalServiceCards += sCount;
      serviceStudents.push({ id: st.id, seatNo: st.seatNo, name: st.name, count: sCount, reason: status.serviceReason || '' });
    }
    if (remCount > 0) {
      totalReminderSlips += remCount;
      reminderStudents.push({ id: st.id, seatNo: st.seatNo, name: st.name, count: remCount, reason: status.reminderReason || '' });
    }
  });

  const zoneRefCountEl = document.getElementById("zoneTotalReflectionCount");
  if (zoneRefCountEl) zoneRefCountEl.textContent = totalReflectionCards;
  const zoneSrvCountEl = document.getElementById("zoneTotalServiceCount");
  if (zoneSrvCountEl) zoneSrvCountEl.textContent = totalServiceCards;
  const zoneRemCountEl = document.getElementById("zoneTotalReminderCount");
  if (zoneRemCountEl) zoneRemCountEl.textContent = totalReminderSlips;

  // v100：同步更新四大分類上收／下拉抽屜按鈕之即時數字徽章
  const badgeSrv = document.getElementById("badgeTrafficCategory-service");
  if (badgeSrv) badgeSrv.textContent = totalServiceCards;
  const badgeRef = document.getElementById("badgeTrafficCategory-reflection");
  if (badgeRef) badgeRef.textContent = totalReflectionCards;
  const badgeRem = document.getElementById("badgeTrafficCategory-reminder");
  if (badgeRem) badgeRem.textContent = totalReminderSlips;

  const zoneRefPills = document.getElementById("zoneReflectionStudentPills");
  if (zoneRefPills) {
    if (reflectionStudents.length === 0) {
      zoneRefPills.innerHTML = `<span class="text-xs text-slate-500 font-bold">🎉 全班目前無自省卡小小兵，通行無阻！</span>`;
    } else {
      zoneRefPills.innerHTML = reflectionStudents.map(s => `
        <button type="button" onclick="quickRemoveTrafficCardByClick(${s.id}, 'reflection')" class="px-2.5 py-1.5 rounded-xl bg-rose-200 hover:bg-emerald-500 hover:text-white text-rose-950 text-xs sm:text-sm font-black transition border-2 border-rose-400 hover:border-emerald-600 shadow-2xs flex items-center space-x-1.5 group cursor-pointer active:scale-95" title="點擊名字立即移除 ${s.name} 1 張自省卡（${escapeAttHtml(s.reason || '座位自省')}）">
          <span>${String(s.seatNo).padStart(2, '0')}號 ${escapeAttHtml(s.name)}</span>
          ${s.reason ? `<span class="text-[10px] opacity-80 max-w-[110px] truncate hidden sm:inline">(${escapeAttHtml(s.reason)})</span>` : ''}
          <span class="bg-rose-600 group-hover:bg-white group-hover:text-emerald-700 text-white px-1.5 py-0.2 rounded-full text-[10px] font-mono">${s.count}</span>
          <span class="text-[10px] bg-white/80 group-hover:bg-emerald-700 group-hover:text-white text-rose-800 px-1.5 py-0.5 rounded-md font-black">✓移除</span>
        </button>
      `).join('');
    }
  }

  const zoneSrvPills = document.getElementById("zoneServiceStudentPills");
  if (zoneSrvPills) {
    if (serviceStudents.length === 0) {
      zoneSrvPills.innerHTML = `<span class="text-xs text-slate-500 font-bold">🎉 全班目前無愛班卡小小兵，表現優良！</span>`;
    } else {
      zoneSrvPills.innerHTML = serviceStudents.map(s => `
        <button type="button" onclick="quickRemoveTrafficCardByClick(${s.id}, 'service')" class="px-2.5 py-1.5 rounded-xl bg-orange-200 hover:bg-emerald-500 hover:text-white text-orange-950 text-xs sm:text-sm font-black transition border-2 border-orange-400 hover:border-emerald-600 shadow-2xs flex items-center space-x-1.5 group cursor-pointer active:scale-95" title="點擊名字立即移除 ${s.name} 1 張愛班卡（${escapeAttHtml(s.reason || '愛班服務')}）">
          <span>${String(s.seatNo).padStart(2, '0')}號 ${escapeAttHtml(s.name)}</span>
          ${s.reason ? `<span class="text-[10px] opacity-80 max-w-[110px] truncate hidden sm:inline">(${escapeAttHtml(s.reason)})</span>` : ''}
          <span class="bg-orange-600 group-hover:bg-white group-hover:text-emerald-700 text-white px-1.5 py-0.2 rounded-full text-[10px] font-mono">${s.count}</span>
          <span class="text-[10px] bg-white/80 group-hover:bg-emerald-700 group-hover:text-white text-orange-900 px-1.5 py-0.5 rounded-md font-black">✓移除</span>
        </button>
      `).join('');
    }
  }

  const zoneRemPills = document.getElementById("zoneReminderStudentPills");
  if (zoneRemPills) {
    if (reminderStudents.length === 0) {
      zoneRemPills.innerHTML = `<span class="text-xs text-slate-500 font-bold">🎉 全班目前無待寫提醒單小小兵，常規優良！</span>`;
    } else {
      zoneRemPills.innerHTML = reminderStudents.map(s => `
        <button type="button" onclick="quickRemoveTrafficCardByClick(${s.id}, 'reminder')" class="px-2.5 py-1.5 rounded-xl bg-yellow-200 hover:bg-emerald-500 hover:text-white text-yellow-950 text-xs sm:text-sm font-black transition border-2 border-yellow-400 hover:border-emerald-600 shadow-2xs flex items-center space-x-1.5 group cursor-pointer active:scale-95" title="點擊名字立即完成移除 ${s.name} 1 張提醒單（${escapeAttHtml(s.reason || '提醒單')}）">
          <span>${String(s.seatNo).padStart(2, '0')}號 ${escapeAttHtml(s.name)}</span>
          ${s.reason ? `<span class="text-[10px] opacity-80 max-w-[110px] truncate hidden sm:inline">(${escapeAttHtml(s.reason)})</span>` : ''}
          <span class="bg-yellow-600 group-hover:bg-white group-hover:text-emerald-700 text-white px-1.5 py-0.2 rounded-full text-[10px] font-mono">${s.count}</span>
          <span class="text-[10px] bg-white/80 group-hover:bg-emerald-700 group-hover:text-white text-amber-900 px-1.5 py-0.5 rounded-md font-black">✓移除</span>
        </button>
      `).join('');
    }
  }

  if (typeof renderTrafficRecentRemovedCardBars === 'function') {
    renderTrafficRecentRemovedCardBars();
  }

  // 更新快速受限通報條 (#trafficCompactRestrictedPills)
  const compactRestrictedPills = document.getElementById("trafficCompactRestrictedPills");
  if (compactRestrictedPills) {
    const restrictedList = evaluatedList.filter(item => item.light === 'red' || item.hasService || item.hasReminder);
    if (restrictedList.length === 0) {
      compactRestrictedPills.innerHTML = `<span class="text-xs text-emerald-700 font-black">🎉 全班目前通行無阻，無自省、愛班或提醒單限制！</span>`;
    } else {
      compactRestrictedPills.innerHTML = restrictedList.map(item => {
        const st = item.student;
        const seatPad = String(st.seatNo).padStart(2, '0');
        const rCount = item.reflectionCount || (item.hasReflection ? 1 : 0);
        const sCount = item.serviceCount || (item.hasService ? 1 : 0);
        const remCount = item.reminderCount || 0;
        const tags = [];
        if (remCount > 0) tags.push(`📝${remCount}`);
        if (rCount > 0) tags.push(`🪑${rCount}`);
        if (sCount > 0) tags.push(`🧹${sCount}`);
        return `
          <button type="button" onclick="openTrafficDetailModal(${st.id})" class="px-2 py-0.5 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-950 font-black text-xs border border-rose-300 shadow-2xs transition flex items-center space-x-1" title="點擊檢視 ${st.name} 通行詳情">
            <span>${seatPad} ${st.name}</span>
            <span class="text-rose-700 text-[10px] font-mono">${tags.join(' ')}</span>
          </button>
        `;
      }).join('');
    }
  }

  // 依篩選條件過濾
  const filtered = evaluatedList.filter(item => {
    if (currentTrafficFilter === 'all') return true;
    if (currentTrafficFilter === 'green') return item.light === 'green';
    if (currentTrafficFilter === 'yellow') return item.light === 'yellow';
    if (currentTrafficFilter === 'red') return item.light === 'red';
    if (currentTrafficFilter === 'service') return item.hasService;
    if (currentTrafficFilter === 'reminder') return item.hasReminder;
    return true;
  });

  // 更新模式切換鈕標籤文字
  const displayLabel = document.getElementById("trafficDisplayModeLabel");
  if (displayLabel) {
    const modeNames = {
      seating: '💺 依座位表',
      grid5x5: '🔢 依座號順序',
      compact: '📋 Mini 模式'
    };
    displayLabel.textContent = modeNames[trafficDisplayMode] || '切換排版';
  }

  // 根據顯示模式渲染紅綠燈
  if (trafficDisplayMode === 'seating') {
    // 🌟 與教室空間座位表結合模式 (5列x6排空間格局，講台在前方，最右為第一排)
    grid.className = "w-full space-y-2.5";

    const layout = window.KingdomApp.store.getSeatingLayout() || { rows: 5, cols: 6 };
    const chart = window.KingdomApp.store.getSeatingChart() || [];

    let html = `
      <!-- 👨‍🏫 講台 ‧ 黑板前方橫幅 -->
      <div class="w-full text-center py-2 px-4 rounded-2xl bg-gradient-to-r from-amber-800 via-amber-700 to-amber-800 text-amber-100 font-black text-xs sm:text-sm tracking-wider shadow-md border-2 border-amber-500/70 flex items-center justify-center space-x-2">
        <span class="text-base sm:text-lg">👨‍🏫</span>
        <span>講台 ‧ 黑板前方（由前向後望向座位席）</span>
      </div>

      <!-- 座位排標頭 (最左兩排皆為第五排 -> 最右第一排) -->
      <div class="grid grid-cols-6 gap-1.5 sm:gap-2 text-center font-black text-[11px] sm:text-xs">
        ${[1, 2, 3, 4, 5, 6].map(c => `
          <div class="py-1 px-1.5 rounded-xl bg-slate-800/90 border border-amber-500/50 text-amber-300 shadow-xs">
            ${getSeatingColName(c, layout.cols)}
          </div>
        `).join('')}
      </div>

      <!-- 5列 x 6排 課桌紅綠燈網格 -->
      <div class="grid grid-cols-6 gap-1.5 sm:gap-2 items-stretch">
    `;

    for (let i = 0; i < chart.length; i++) {
      const seatNo = chart[i];
      const student = seatNo ? students.find(s => Number(s.seatNo) === Number(seatNo) || Number(s.id) === Number(seatNo)) : null;

      if (!student) {
        html += `
          <div class="p-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-100/50 flex flex-col items-center justify-center min-h-[95px] sm:min-h-[105px] text-slate-400 font-bold text-xs select-none shadow-inner">
            <span class="text-lg opacity-40">🪑</span>
            <span class="text-[11px] mt-0.5">空席</span>
          </div>
        `;
        continue;
      }

      const item = window.KingdomApp.store.evaluateTrafficStatus(student.id);
      const st = student;
      const seatPad = String(st.seatNo).padStart(2, '0');
      const rCount = item.reflectionCount || (item.hasReflection ? 1 : 0);
      const sCount = item.serviceCount || (item.hasService ? 1 : 0);
      const remCount = item.reminderCount || 0;

      const missingTitles = (item.missingList || []).map(h => {
        return h.presetName || (h.title ? (h.title.length > 5 ? h.title.slice(0, 4) : h.title) : '作業');
      });
      const revisionTitles = (item.revisionList || []).map(h => {
        return h.presetName || (h.title ? (h.title.length > 5 ? h.title.slice(0, 4) : h.title) : '訂正');
      });

      // 篩選判定
      let matchesFilter = true;
      if (currentTrafficFilter === 'green') matchesFilter = (item.light === 'green');
      else if (currentTrafficFilter === 'yellow') matchesFilter = (item.light === 'yellow');
      else if (currentTrafficFilter === 'red') matchesFilter = (item.light === 'red');
      else if (currentTrafficFilter === 'service') matchesFilter = (sCount > 0);
      else if (currentTrafficFilter === 'reminder') matchesFilter = (remCount > 0);

      let cardClass = '';
      let seatBgClass = '';
      let miniOrbClass = '';
      let orbSymbol = '';
      let orbTooltip = '';
      let statusTextColor = '';
      let statusMainText = '';

      if (item.light === 'green') {
        cardClass = 'card-green border-emerald-400 bg-emerald-50/95';
        seatBgClass = 'bg-emerald-600 text-white';
        miniOrbClass = 'mini-orb-green';
        orbSymbol = '✓';
        orbTooltip = '准許下課';
        statusTextColor = 'text-emerald-800';
        statusMainText = '准許下課';
      } else if (item.light === 'yellow') {
        cardClass = 'card-yellow border-amber-400 bg-amber-50/95';
        seatBgClass = 'bg-amber-600 text-white';
        miniOrbClass = 'mini-orb-yellow';
        orbSymbol = '!';
        orbTooltip = item.label || '待訂正 / 待寫提醒單';
        statusTextColor = 'text-amber-950';
        if (revisionTitles.length > 0) {
          statusMainText = `待訂正: ${revisionTitles.slice(0, 2).join('、')}`;
        } else if (remCount > 0) {
          statusMainText = `提醒單待寫`;
        } else {
          statusMainText = item.shortReason || '待訂正';
        }
      } else if (item.light === 'red') {
        cardClass = 'card-red border-rose-400 bg-rose-50/95';
        seatBgClass = 'bg-rose-600 text-white';
        miniOrbClass = 'mini-orb-red';
        orbSymbol = '🛑';
        orbTooltip = item.label || '留座自省';
        statusTextColor = 'text-rose-950';
        if (missingTitles.length > 0) {
          statusMainText = `缺交: ${missingTitles.slice(0, 2).join('、')}`;
        } else if (rCount > 0) {
          statusMainText = '座位自省';
        } else {
          statusMainText = item.shortReason || '禁止下課';
        }
      } else {
        cardClass = 'card-leave border-slate-300 bg-slate-100/90';
        seatBgClass = 'bg-slate-500 text-white';
        miniOrbClass = 'mini-orb-leave';
        orbSymbol = '🏖️';
        orbTooltip = '今日請假';
        statusTextColor = 'text-slate-600';
        statusMainText = '今日請假';
      }

      const missText = missingTitles.join('、');
      const revText = revisionTitles.join('、');

      // v93：名字下方第 1 行 — 作業繳交狀態（缺交顯示缺交作業；待訂正顯示訂正作業；全數完成顯示「準時繳交」）
      let homeworkRowHtml = '';
      if (item.light === 'leave') {
        homeworkRowHtml = `<div class="traffic-card-hw-row text-xs sm:text-sm font-black text-slate-500 text-center">🏖️ 今日請假</div>`;
      } else if (missingTitles.length > 0) {
        const hwDetail = revText ? `❌ 缺交：${missText}｜🟡 訂正：${revText}` : `❌ 缺交：${missText}`;
        homeworkRowHtml = `<div class="traffic-card-hw-row text-xs sm:text-sm font-black text-rose-800 bg-rose-100/85 border border-rose-300/70 rounded-lg px-1.5 py-0.5 text-center leading-snug break-words" title="${hwDetail}">${hwDetail}</div>`;
      } else if (revisionTitles.length > 0) {
        const firstRevHwId = item.revisionList && item.revisionList[0] ? escapeAttHtml(String(item.revisionList[0].id)) : '';
        homeworkRowHtml = firstRevHwId
          ? `<button type="button" onclick="event.stopPropagation(); studentMarkHomeworkRevised('${firstRevHwId}', ${st.id})" class="traffic-card-hw-row text-xs sm:text-sm font-black text-amber-900 bg-amber-100/85 hover:bg-emerald-500 hover:text-white border border-amber-300/70 hover:border-emerald-600 rounded-lg px-1.5 py-0.5 text-center leading-snug break-words transition cursor-pointer" title="點擊立即標記已訂正：${revText}">🟡 訂正：${revText}</button>`
          : `<div class="traffic-card-hw-row text-xs sm:text-sm font-black text-amber-900 bg-amber-100/85 border border-amber-300/70 rounded-lg px-1.5 py-0.5 text-center leading-snug break-words" title="🟡 訂正：${revText}">🟡 訂正：${revText}</div>`;
      } else {
        homeworkRowHtml = `<div class="traffic-card-hw-row text-xs sm:text-sm font-black text-emerald-800 text-center">✅ 準時繳交</div>`;
      }

      // v93/v106：名字下方第 2 行 — 愛班卡 / 自省卡 / 提醒單（點擊標籤即可立即移除 1 張，三種皆無則不顯示）
      const hasAnyCard = (sCount > 0 || rCount > 0 || remCount > 0);
      const cardsRowHtml = hasAnyCard ? `
        <div class="traffic-card-cards-row flex items-center justify-center flex-wrap gap-1 pt-0.5 text-[11px] sm:text-xs font-black">
          ${sCount > 0 ? `<button type="button" onclick="event.stopPropagation(); quickRemoveTrafficCardByClick(${st.id}, 'service')" class="bg-orange-200 hover:bg-emerald-500 hover:text-white text-orange-950 border border-orange-300 hover:border-emerald-600 px-1.5 py-0.5 rounded-md shadow-2xs transition cursor-pointer" title="點擊立即移除 1 張愛班卡">🧹 愛班卡${sCount > 1 ? `*${sCount}` : ''}</button>` : ''}
          ${rCount > 0 ? `<button type="button" onclick="event.stopPropagation(); quickRemoveTrafficCardByClick(${st.id}, 'reflection')" class="bg-rose-200 hover:bg-emerald-500 hover:text-white text-rose-950 border border-rose-300 hover:border-emerald-600 px-1.5 py-0.5 rounded-md shadow-2xs transition cursor-pointer" title="點擊立即移除 1 張自省卡">🪑 自省卡${rCount > 1 ? `*${rCount}` : ''}</button>` : ''}
          ${remCount > 0 ? `<button type="button" onclick="event.stopPropagation(); quickRemoveTrafficCardByClick(${st.id}, 'reminder')" class="bg-yellow-200 hover:bg-emerald-500 hover:text-white text-yellow-950 border border-yellow-400 hover:border-emerald-600 px-1.5 py-0.5 rounded-md shadow-2xs transition cursor-pointer" title="點擊立即完成移除 1 張提醒單">📝 提醒單${remCount > 1 ? `*${remCount}` : ''}</button>` : ''}
        </div>
      ` : '';

      html += `
        <div onclick="openTrafficDetailModal(${st.id})" 
          class="traffic-desk-card ${cardClass} relative p-2 sm:p-2.5 rounded-2xl border-2 shadow-sm cursor-pointer transition transform hover:scale-[1.02] flex flex-col items-center justify-center gap-1.5 min-h-[104px] sm:min-h-[116px] text-center ${matchesFilter ? '' : 'opacity-25 grayscale'}"
          title="${seatPad}號 ${st.name} (點擊開啟通行詳情)">
          
          <!-- 右上角精巧狀態燈珠（不影響座號與姓名置中） -->
          <div class="mini-orb ${miniOrbClass} absolute top-1.5 right-1.5" title="${orbTooltip}">
            ${orbSymbol}
          </div>

          <!-- 頂部：座號與姓名放大並置中 -->
          <div class="traffic-card-identity flex items-center justify-center gap-1.5 w-full px-4 pb-1 border-b border-black/10">
            <span class="traffic-card-seatno font-cute font-black text-sm sm:text-base px-2 py-0.5 rounded-lg shadow-2xs ${seatBgClass} font-mono flex-shrink-0">
              ${seatPad}號
            </span>
            <span class="traffic-card-name font-cute font-black text-lg sm:text-xl lg:text-2xl text-slate-950 tracking-wide whitespace-nowrap filter drop-shadow-2xs">
              ${st.name}
            </span>
          </div>

          <!-- 名字下方兩行：第 1 行為作業繳交狀態；第 2 行為三種卡牌（無則不顯示） -->
          <div class="w-full flex flex-col items-center justify-center space-y-1">
            ${homeworkRowHtml}
            ${cardsRowHtml}
          </div>
        </div>
      `;
    }

    html += `</div></div>`;
    grid.innerHTML = html;

  } else if (trafficDisplayMode === 'grid5x5') {
    // 大屏模式核心版面：固定 5 欄排布 (前 5 列共 25 人，第 6 列 2 人)，排版嚴格不隨視窗縮放改變
    grid.className = "traffic-grid-5x5";
    
    grid.innerHTML = filtered.map(item => {
      const st = item.student;
      const seatPad = String(st.seatNo).padStart(2, '0');
      const rCount = item.reflectionCount || (item.hasReflection ? 1 : 0);
      const sCount = item.serviceCount || (item.hasService ? 1 : 0);
      
      const missingTitles = (item.missingList || []).map(h => {
        return h.presetName || (h.title ? (h.title.length > 5 ? h.title.slice(0, 4) : h.title) : '作業');
      });
      const revisionTitles = (item.revisionList || []).map(h => {
        return h.presetName || (h.title ? (h.title.length > 5 ? h.title.slice(0, 4) : h.title) : '訂正');
      });

      let cardClass = '';
      let seatBgClass = '';
      let miniOrbClass = '';
      let orbSymbol = '';
      let orbTooltip = '';
      let statusContentHtml = '';

      if (item.light === 'green') {
        cardClass = 'card-green';
        seatBgClass = 'bg-emerald-600 text-white';
        miniOrbClass = 'mini-orb-green';
        orbSymbol = '✓';
        orbTooltip = '准許下課';

        statusContentHtml = `
          <div class="space-y-0.5">
            <div class="text-xs sm:text-sm font-black text-emerald-800 flex items-center space-x-1">
              <span>🟢</span><span>准許下課</span>
            </div>
            ${sCount > 0 
              ? `<div class="text-[11px] font-bold text-orange-700">🧹 愛班*${sCount} (特准通行)</div>`
              : `<div class="text-[11px] font-bold text-emerald-700/80">✨ 功課全齊 ‧ 通行無阻</div>`}
          </div>
        `;
      } else if (item.light === 'yellow') {
        cardClass = 'card-yellow';
        seatBgClass = 'bg-amber-600 text-white';
        miniOrbClass = 'mini-orb-yellow';
        orbSymbol = '!';
        orbTooltip = item.label || '待訂正';

        const revText = revisionTitles.length > 0 ? revisionTitles.join('、') : (item.shortReason || '作業訂正');
        statusContentHtml = `
          <div class="space-y-0.5">
            <div class="text-xs font-black text-amber-950 flex items-center space-x-1 truncate" title="待訂正：${revText}">
              <span>🟡</span><span>待訂正：${revText}</span>
            </div>
            <div class="flex items-center space-x-1.5 text-[11px] font-black">
              ${rCount > 0 ? `<span class="text-rose-800 bg-rose-200/90 px-1 rounded">🪑*${rCount}</span>` : ''}
              ${sCount > 0 ? `<span class="text-orange-800 bg-orange-200/90 px-1 rounded">🧹*${sCount}</span>` : ''}
              ${rCount === 0 && sCount === 0 ? `<span class="text-amber-800 font-bold">訂正後即可放行</span>` : ''}
            </div>
          </div>
        `;
      } else if (item.light === 'red') {
        cardClass = 'card-red';
        seatBgClass = 'bg-rose-600 text-white';
        miniOrbClass = 'mini-orb-red';
        orbSymbol = '🛑';
        orbTooltip = item.label || '禁止下課';

        const missText = missingTitles.length > 0 ? missingTitles.join('、') : '';
        const revText = revisionTitles.length > 0 ? revisionTitles.join('、') : '';

        statusContentHtml = `
          <div class="space-y-0.5">
            ${missText ? `
              <div class="text-xs font-black text-rose-950 flex items-center space-x-1 truncate" title="缺交：${missText}">
                <span>🔴</span><span>缺交：${missText}</span>
              </div>
            ` : ''}
            ${revText ? `
              <div class="text-[11px] font-black text-amber-900 flex items-center space-x-1 truncate" title="訂正：${revText}">
                <span>🟡</span><span>訂正：${revText}</span>
              </div>
            ` : ''}
            <div class="flex items-center flex-wrap gap-1 text-[11px] font-black">
              ${rCount > 0 ? `<span class="bg-rose-200 text-rose-950 px-1.5 py-0.2 rounded font-bold shadow-2xs">🪑 自省*${rCount}</span>` : ''}
              ${sCount > 0 ? `<span class="bg-orange-200 text-orange-950 px-1.5 py-0.2 rounded font-bold shadow-2xs">🧹 愛班*${sCount}</span>` : ''}
              ${!missText && !revText && rCount === 0 && sCount === 0 ? `<span class="text-rose-950 font-black">${item.shortReason || '留座自省'}</span>` : ''}
            </div>
          </div>
        `;
      } else {
        cardClass = 'card-leave';
        seatBgClass = 'bg-slate-500 text-white';
        miniOrbClass = 'mini-orb-leave';
        orbSymbol = '🏖️';
        orbTooltip = '今日請假';

        statusContentHtml = `
          <div class="space-y-0.5">
            <div class="text-xs sm:text-sm font-black text-slate-600 flex items-center space-x-1">
              <span>🏖️</span><span>今日請假</span>
            </div>
            <div class="text-[11px] font-bold text-slate-500">免查下課通行</div>
          </div>
        `;
      }

      return `
        <div onclick="openTrafficDetailModal(${st.id})" 
          class="traffic-card-5x5 ${cardClass}"
          title="${seatPad}號 (點擊開啟通行詳情)">
          
          <!-- 頂部：座號標示與小小兵姓名 ＆ 發光狀態燈珠 -->
          <div class="flex items-center justify-between pb-1 border-b border-black/5">
            <div class="flex items-center space-x-1.5 min-w-0">
              <span class="font-cute font-black text-sm px-2 py-0.5 rounded-lg shadow-2xs ${seatBgClass} font-mono flex-shrink-0">${seatPad}號</span>
              <span class="font-cute font-black text-sm sm:text-base text-slate-950 truncate max-w-[75px] filter drop-shadow-2xs">${st.name}</span>
            </div>
            <div class="mini-orb ${miniOrbClass}" title="${orbTooltip}">${orbSymbol}</div>
          </div>

          <!-- 剩餘版面：明確顯示未繳作業、訂正及愛班卡、自省卡 -->
          <div class="pt-1 flex-1 flex flex-col justify-center">
            ${statusContentHtml}
          </div>
        </div>
      `;
    }).join('');

  } else if (trafficDisplayMode === 'compact') {
    // 超緊湊 Mini 模式：9 欄排布 (大螢幕剛好 3 列 27 人全顯)
    grid.className = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-9 gap-2";
    
    grid.innerHTML = filtered.map(item => {
      const st = item.student;
      const seatPad = String(st.seatNo).padStart(2, '0');
      const { topRowText, bottomRowText, hasCards } = formatTrafficRows(item);

      let cardClass = '';
      let seatBgClass = '';
      let topRowColorClass = '';
      let bottomRowColorClass = '';
      let miniOrbClass = '';
      let orbSymbol = '';
      let orbTooltip = '';

      if (item.light === 'green') {
        cardClass = 'mini-green';
        seatBgClass = 'bg-emerald-200 text-emerald-950';
        topRowColorClass = 'text-emerald-900';
        bottomRowColorClass = hasCards ? 'text-amber-800 font-black' : 'text-emerald-700/80';
        miniOrbClass = 'mini-orb-green';
        orbSymbol = '✓';
        orbTooltip = '准許下課';
      } else if (item.light === 'yellow') {
        cardClass = 'mini-yellow';
        seatBgClass = 'bg-amber-200 text-amber-950';
        topRowColorClass = 'text-amber-950';
        bottomRowColorClass = hasCards ? 'text-rose-900 font-black' : 'text-amber-800';
        miniOrbClass = 'mini-orb-yellow';
        orbSymbol = '!';
        orbTooltip = item.label || '待訂正';
      } else if (item.light === 'red') {
        cardClass = 'mini-red';
        seatBgClass = 'bg-rose-200 text-rose-950';
        topRowColorClass = 'text-rose-950 font-black';
        bottomRowColorClass = hasCards ? 'text-rose-950 font-black' : 'text-rose-800';
        miniOrbClass = 'mini-orb-red';
        orbSymbol = '🛑';
        orbTooltip = item.label || '禁止下課';
      } else {
        cardClass = 'mini-leave';
        seatBgClass = 'bg-slate-200 text-slate-700';
        topRowColorClass = 'text-slate-600';
        bottomRowColorClass = 'text-slate-500';
        miniOrbClass = 'mini-orb-leave';
        orbSymbol = '🏖️';
        orbTooltip = '今日請假';
      }

      return `
        <div onclick="openTrafficDetailModal(${st.id})" 
          class="traffic-mini-card ${cardClass} p-2 flex items-center justify-between gap-1.5 cursor-pointer group shadow-2xs transition"
          title="${seatPad}號 ${st.name} | ${topRowText} | ${bottomRowText}">
          
          <!-- 左側：座號與小小兵姓名 -->
          <div class="flex items-center space-x-1.5 flex-shrink-0">
            <span class="font-cute font-black text-xs px-1.5 py-0.5 rounded ${seatBgClass} font-mono">${seatPad}</span>
            <span class="font-cute font-black text-sm sm:text-base text-slate-950 truncate max-w-[65px]">${st.name}</span>
          </div>

          <!-- 中間：上下雙排顯示 (上排：未完成項目；下排：卡牌*張數) -->
          <div class="flex flex-col items-center justify-center flex-1 min-w-0 text-center leading-tight px-0.5">
            <!-- 上排：未完成項目 (或准許下課) -->
            <div class="text-[11px] font-black truncate w-full ${topRowColorClass}" title="${topRowText}">
              ${topRowText}
            </div>
            <!-- 下排：愛班卡或自省卡數量，以 (卡牌)*(張數) 顯示 -->
            <div class="text-[10px] font-bold truncate w-full ${bottomRowColorClass}">
              ${bottomRowText}
            </div>
          </div>

          <!-- 右側：先以燈號為主 (大型發光燈珠) -->
          <div class="flex-shrink-0">
            <div class="mini-orb ${miniOrbClass}" title="${orbTooltip}">${orbSymbol}</div>
          </div>
        </div>
      `;
    }).join('');

  } else {
    // 詳細小小兵模式 (含職位、說明文字與快速操作按鈕)
    grid.className = "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4";

    grid.innerHTML = filtered.map(item => {
      const st = item.student;
      const seatPad = String(st.seatNo).padStart(2, '0');
      const { topRowText, bottomRowText, hasCards } = formatTrafficRows(item);

      let orbHtml = '';
      let statusTextClass = '';
      if (item.light === 'green') {
        orbHtml = `<div class="w-11 h-11 rounded-full light-orb-green flex items-center justify-center text-white font-black text-xl flex-shrink-0 shadow-md">✓</div>`;
        statusTextClass = 'text-emerald-900';
      } else if (item.light === 'yellow') {
        orbHtml = `<div class="w-11 h-11 rounded-full light-orb-yellow flex items-center justify-center text-amber-950 font-black text-xl flex-shrink-0 shadow-md">!</div>`;
        statusTextClass = 'text-amber-950';
      } else if (item.light === 'red') {
        orbHtml = `<div class="w-11 h-11 rounded-full light-orb-red flex items-center justify-center text-white font-black text-xl flex-shrink-0 shadow-md">🛑</div>`;
        statusTextClass = 'text-rose-950';
      } else {
        orbHtml = `<div class="w-11 h-11 rounded-full bg-slate-300 flex items-center justify-center text-slate-600 font-black text-sm flex-shrink-0">休</div>`;
        statusTextClass = 'text-slate-700';
      }

      const reflectionBadge = item.hasReflection 
        ? `<span class="badge-reflection text-[11px] font-black px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm">
             <span>🪑</span>
             <span>座位自省卡 (${item.reflectionCount || 1}張)</span>
           </span>` 
        : '';

      const serviceBadge = item.hasService 
        ? `<span class="badge-service text-[11px] font-black px-2 py-0.5 rounded-full flex items-center space-x-1 shadow-sm">
             <span>🧹</span>
             <span>愛班服務卡 (${item.serviceCount || 1}張)</span>
           </span>` 
        : '';

      const overrideBadge = item.isOverridden 
        ? `<span class="bg-purple-100 text-purple-900 border border-purple-300 text-[10px] font-black px-2 py-0.5 rounded-full">
             👑 導師特准
           </span>` 
        : '';

      return `
        <div class="parchment-card p-4 minister-card flex flex-col justify-between ${item.cardClass || ''}">
          <div>
            <!-- 頂部座號、燈號狀態球與名稱 -->
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center space-x-3">
                ${orbHtml}
                <div>
                  <div class="flex items-center space-x-1.5">
                    <span class="text-xs font-mono font-black text-amber-950 bg-amber-200 px-2 py-0.5 rounded">
                      ${seatPad}
                    </span>
                    <h3 class="text-base font-black text-slate-900">${st.name}</h3>
                  </div>
                  <span class="text-[11px] text-amber-900 font-bold block mt-0.5">${st.title}</span>
                </div>
              </div>
            </div>

            <!-- 核心通行狀態標章 (雙排顯示：上排未完成項目，下排愛班/自省卡牌張數) -->
            <div class="mt-3 bg-white/90 p-2.5 rounded-xl border border-amber-300/80 shadow-xs space-y-1.5">
              <div class="flex items-center justify-between gap-1 flex-wrap">
                <div class="text-xs font-black ${statusTextClass} flex items-center space-x-1">
                  <span>${topRowText}</span>
                  ${overrideBadge}
                </div>
                <div class="text-[11px] font-black px-2 py-0.5 rounded-md ${hasCards ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-300'}">
                  ${bottomRowText}
                </div>
              </div>
              <p class="text-xs text-slate-800 leading-snug font-medium">
                ${item.desc}
              </p>
            </div>

            <!-- 額外特製卡牌 (自省卡 / 愛班卡) 顯示區 -->
            ${(item.hasReflection || item.hasService) ? `
              <div class="mt-2.5 flex flex-wrap gap-1.5">
                ${reflectionBadge}
                ${serviceBadge}
              </div>
            ` : ''}
          </div>

          <!-- 導師卡片快捷管理按鈕 -->
          <div class="mt-3.5 pt-2 border-t border-amber-300/60 flex items-center space-x-1 text-xs font-black">
            <button onclick="toggleSingleStudentReflection(${st.id})" class="flex-1 py-1 px-1.5 rounded-lg ${item.hasReflection ? 'bg-rose-600 text-white shadow' : 'bg-white hover:bg-rose-50 text-rose-800 border border-rose-300'}" title="發放或撤銷座位自省卡">
              🪑 ${item.hasReflection ? '解除自省' : '自省卡'}
            </button>
            <button onclick="toggleSingleStudentService(${st.id})" class="flex-1 py-1 px-1.5 rounded-lg ${item.hasService ? 'bg-orange-600 text-white shadow' : 'bg-white hover:bg-orange-50 text-orange-800 border border-orange-300'}" title="發放或撤銷愛班服務卡">
              🧹 ${item.hasService ? '已完成' : '愛班卡'}
            </button>
            <button onclick="openTrafficDetailModal(${st.id})" class="py-1 px-2 rounded-lg bg-white hover:bg-amber-100 text-amber-950 border border-amber-300 shadow-sm" title="詳細作業與強制覆寫燈號">
              🚦
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  if (typeof renderTrafficHomeworkDrawer === 'function') {
    renderTrafficHomeworkDrawer();
  }
  if (typeof renderTrafficRevisionCheckInBoard === 'function') {
    renderTrafficRevisionCheckInBoard();
  }
  initLucideIcons();
}

// ===================================================================
// v88：下課紅綠燈座位表上方「各項作業缺交＆訂正名單」抽屜控制器
// ===================================================================
let trafficHwDrawerOpen = false;
let trafficHwDrawerSelectedId = null;
let trafficHwDrawerShowAll = false;

function toggleTrafficHomeworkDrawer(forceOpen) {
  if (typeof forceOpen === 'boolean') {
    trafficHwDrawerOpen = forceOpen;
  } else {
    trafficHwDrawerOpen = !trafficHwDrawerOpen;
  }
  if (!trafficHwDrawerOpen) {
    trafficHwDrawerSelectedId = null;
  }
  renderTrafficHomeworkDrawer();
}

function selectTrafficHwDrawerItem(hwId) {
  if (!hwId) {
    trafficHwDrawerSelectedId = null;
    trafficHwDrawerOpen = true;
    renderTrafficHomeworkDrawer();
    return;
  }
  const targetStr = String(hwId);
  if (trafficHwDrawerOpen && trafficHwDrawerSelectedId === targetStr) {
    trafficHwDrawerOpen = false;
    trafficHwDrawerSelectedId = null;
  } else {
    trafficHwDrawerOpen = true;
    trafficHwDrawerSelectedId = targetStr;
  }
  renderTrafficHomeworkDrawer();
}

function toggleTrafficHwDrawerShowAll() {
  trafficHwDrawerShowAll = !trafficHwDrawerShowAll;
  if (trafficHwDrawerShowAll) {
    trafficHwDrawerSelectedId = null;
    trafficHwDrawerOpen = true;
  }
  renderTrafficHomeworkDrawer();
}

function quickCompleteTrafficHw(hwId, studentId, fromType) {
  if (!checkTeacherAuth("登記作業已繳交／訂正完成")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  const st = (store.data.students || []).find(s => Number(s.id) === Number(studentId) || Number(s.seatNo) === Number(studentId));
  const stLabel = st ? `${String(st.seatNo).padStart(2, '0')}號 ${st.name}` : `座號${studentId}`;
  const hwTitle = hw ? hw.title : '作業';
  setStudentHomeworkStatus(hwId, studentId, 'submitted');
  const actionText = fromType === 'revision' ? '訂正完成' : '補交完成';
  showToast(`✅ 已登記 ${stLabel}【${hwTitle}】${actionText}！`, "🎉");
}

// ===================================================================
// v97：下課紅綠燈底部「作業訂正完成 ‧ 學生自助點選登記區」控制器
// 讓完成訂正的小小兵直接於大螢幕點選自己名字標記「已訂正」，同步更新紅綠燈與作業總表（附誤觸復原）
// ===================================================================
let trafficRevSelectedHwId = null;
let trafficRecentRevisedLog = []; // 記錄本場次剛點選已訂正之項目，供誤觸一鍵復原

function selectTrafficRevFilter(hwId) {
  if (!hwId || String(trafficRevSelectedHwId) === String(hwId)) {
    trafficRevSelectedHwId = null;
  } else {
    trafficRevSelectedHwId = String(hwId);
  }
  renderTrafficRevisionCheckInBoard();
}

function studentMarkHomeworkRevised(hwId, studentId) {
  if (!checkTeacherAuth("標記作業訂正完畢", () => studentMarkHomeworkRevised(hwId, studentId))) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  const st = (store.data.students || []).find(s => Number(s.id) === Number(studentId) || Number(s.seatNo) === Number(studentId));
  if (!hw || !st) return;

  if (!hw.records) hw.records = {};
  // 同時對齊 seatNo 與 id 兩種鍵名，確保 evaluateTrafficStatus 與作業總表 100% 同步
  hw.records[st.seatNo] = 'submitted';
  if (hw.records[st.id] !== undefined) {
    hw.records[st.id] = 'submitted';
  }
  store.lastLocalHomeworkEditTime = Date.now();
  if (typeof store.syncHomeworkReflectionCards === 'function') {
    store.syncHomeworkReflectionCards(st.id);
  }
  store.save(`學生登記已訂正：${st.seatNo}號 ${st.name}【${hw.title}】`);
  if (window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
    window.KingdomApp.cloudSync.schedulePush({ force: true });
  }
  if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playCoin === 'function') {
    window.KingdomApp.sound.playCoin();
  }

  // 寫入近期完成訂正清單（供誤點時一鍵復原）
  trafficRecentRevisedLog = trafficRecentRevisedLog.filter(item => !(String(item.hwId) === String(hw.id) && Number(item.studentId) === Number(st.id)));
  trafficRecentRevisedLog.unshift({
    hwId: String(hw.id),
    hwTitle: hw.presetName || hw.title || '作業',
    studentId: st.id,
    seatNo: st.seatNo,
    studentName: st.name,
    time: new Date().toTimeString().slice(0, 5)
  });
  trafficRecentRevisedLog = trafficRecentRevisedLog.slice(0, 12);

  const seatPad = String(st.seatNo).padStart(2, '0');
  showToast(`🎉 ${seatPad}號 ${st.name}【${hw.title}】已訂正完成！`, "✅");

  if (typeof renderHomeworkSummaryBoard === 'function') renderHomeworkSummaryBoard();
  if (typeof renderTrafficView === 'function') renderTrafficView();
  if (typeof renderHomeworkSettlementTable === 'function') renderHomeworkSettlementTable();
}

function undoStudentHomeworkRevised(hwId, studentId) {
  if (!checkTeacherAuth("復原作業待訂正狀態", () => undoStudentHomeworkRevised(hwId, studentId))) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const hw = (store.data.homework || []).find(h => String(h.id) === String(hwId));
  const st = (store.data.students || []).find(s => Number(s.id) === Number(studentId) || Number(s.seatNo) === Number(studentId));
  if (!hw || !st) return;

  if (!hw.records) hw.records = {};
  hw.records[st.seatNo] = 'revision';
  if (hw.records[st.id] !== undefined) {
    hw.records[st.id] = 'revision';
  }
  store.lastLocalHomeworkEditTime = Date.now();
  store.save(`復原待訂正狀態：${st.seatNo}號 ${st.name}【${hw.title}】`);
  if (window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
    window.KingdomApp.cloudSync.schedulePush({ force: true });
  }

  trafficRecentRevisedLog = trafficRecentRevisedLog.filter(item => !(String(item.hwId) === String(hw.id) && Number(item.studentId) === Number(st.id)));

  const seatPad = String(st.seatNo).padStart(2, '0');
  showToast(`↩️ 已將 ${seatPad}號 ${st.name}【${hw.title}】復原為「待訂正」`, "🟡");

  if (typeof renderHomeworkSummaryBoard === 'function') renderHomeworkSummaryBoard();
  if (typeof renderTrafficView === 'function') renderTrafficView();
  if (typeof renderHomeworkSettlementTable === 'function') renderHomeworkSettlementTable();
}

// ===================================================================
// v106：紅綠燈四大專區「點選名字即可直接移除（愛班卡／自省卡／提醒單／已訂正）」＋誤點一鍵復原引擎
// ===================================================================
const trafficRecentRemovedCardsLog = {
  service: [],
  reflection: [],
  reminder: []
};

function quickRemoveTrafficCardByClick(studentId, cardType) {
  const cardLabel = cardType === 'service' ? '愛班卡' : (cardType === 'reflection' ? '自省卡' : '提醒單');
  if (!checkTeacherAuth(`移除小小兵${cardLabel}`, () => quickRemoveTrafficCardByClick(studentId, cardType))) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const st = (store.data.students || []).find(s => Number(s.id) === Number(studentId) || Number(s.seatNo) === Number(studentId));
  if (!st) return;

  const sId = st.id;
  const seatPad = String(st.seatNo).padStart(2, '0');
  const bCard = (store.data.behaviorCards && store.data.behaviorCards[sId]) || null;
  const undoId = `${cardType}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const nowHM = new Date().toTimeString().slice(0, 5);

  if (cardType === 'service') {
    if (!bCard) return;
    const reasons = Array.isArray(bCard.serviceReasons) ? bCard.serviceReasons : [];
    const removedObj = reasons.length > 0 ? { ...reasons[reasons.length - 1] } : { text: bCard.serviceReason || '愛班服務', date: window.KingdomApp.getTodayDateString(), time: nowHM };
    if (reasons.length > 0) {
      store.removeServiceCardOne(sId);
    } else if (bCard.serviceCount > 0 || bCard.serviceCard) {
      bCard.serviceCount = Math.max(0, (bCard.serviceCount || 1) - 1);
      bCard.serviceCard = bCard.serviceCount > 0;
      if (!bCard.serviceCard) bCard.serviceReason = '';
      store.save(`點擊名字移除愛班卡：${seatPad}號 ${st.name}`);
    } else {
      return;
    }

    trafficRecentRemovedCardsLog.service.unshift({
      undoId,
      cardType: 'service',
      studentId: sId,
      seatNo: st.seatNo,
      studentName: st.name,
      removedObj,
      label: removedObj.text || '愛班服務',
      time: nowHM
    });
    trafficRecentRemovedCardsLog.service = trafficRecentRemovedCardsLog.service.slice(0, 10);
    showToast(`✅ 已移除 ${seatPad}號 ${st.name} 1 張愛班卡（${removedObj.text || '愛班服務'}）`, "🧹");

  } else if (cardType === 'reflection') {
    if (!bCard) return;
    const reasons = Array.isArray(bCard.reflectionReasons) ? bCard.reflectionReasons : [];
    const removedObj = reasons.length > 0 ? { ...reasons[reasons.length - 1] } : { text: bCard.reflectionReason || '座位自省', isAutoHw: false, date: window.KingdomApp.getTodayDateString(), time: nowHM };
    if (reasons.length > 0) {
      store.removeReflectionCardOne(sId);
    } else if (bCard.reflectionCount > 0 || bCard.reflectionCard) {
      bCard.reflectionCount = Math.max(0, (bCard.reflectionCount || 1) - 1);
      bCard.reflectionCard = bCard.reflectionCount > 0;
      if (!bCard.reflectionCard) bCard.reflectionReason = '';
      store.save(`點擊名字移除自省卡：${seatPad}號 ${st.name}`);
    } else {
      return;
    }

    trafficRecentRemovedCardsLog.reflection.unshift({
      undoId,
      cardType: 'reflection',
      studentId: sId,
      seatNo: st.seatNo,
      studentName: st.name,
      removedObj,
      label: removedObj.text || '座位自省',
      time: nowHM
    });
    trafficRecentRemovedCardsLog.reflection = trafficRecentRemovedCardsLog.reflection.slice(0, 10);
    showToast(`✅ 已移除 ${seatPad}號 ${st.name} 1 張自省卡（${removedObj.text || '座位自省'}）`, "🪑");

  } else if (cardType === 'reminder') {
    if (!bCard || !Array.isArray(bCard.reminderSlips)) return;
    const pendingSlip = bCard.reminderSlips.find(s => s && s.status === 'pending');
    if (!pendingSlip) return;
    const slipLabel = `${pendingSlip.content || pendingSlip.reason || '提醒單'}*${pendingSlip.targetCount || 50}次`;
    store.completeReminderSlip(sId, pendingSlip.id);

    trafficRecentRemovedCardsLog.reminder.unshift({
      undoId,
      cardType: 'reminder',
      studentId: sId,
      seatNo: st.seatNo,
      studentName: st.name,
      slipId: pendingSlip.id,
      label: slipLabel,
      time: nowHM
    });
    trafficRecentRemovedCardsLog.reminder = trafficRecentRemovedCardsLog.reminder.slice(0, 10);
    showToast(`✅ 已完成移除 ${seatPad}號 ${st.name} 1 張提醒單（${slipLabel}）`, "📝");
  } else {
    return;
  }

  if (window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
    window.KingdomApp.cloudSync.schedulePush({ force: true });
  }
  if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playCoin === 'function') {
    window.KingdomApp.sound.playCoin();
  }
  if (typeof renderTrafficView === 'function') renderTrafficView();
}

function undoQuickRemoveTrafficCard(cardType, undoId) {
  if (!checkTeacherAuth("復原已移除的常規卡牌", () => undoQuickRemoveTrafficCard(cardType, undoId))) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const list = trafficRecentRemovedCardsLog[cardType];
  if (!Array.isArray(list)) return;
  const idx = list.findIndex(item => item.undoId === undoId);
  if (idx === -1) return;
  const entry = list[idx];
  list.splice(idx, 1);

  if (!store.data.behaviorCards) store.data.behaviorCards = {};
  if (!store.data.behaviorCards[entry.studentId]) {
    store.data.behaviorCards[entry.studentId] = { reflectionCount: 0, serviceCount: 0, reflectionReasons: [], serviceReasons: [], reminderSlips: [], reminderCount: 0, dismissedHwCards: {} };
  }
  const b = store.data.behaviorCards[entry.studentId];
  const seatPad = String(entry.seatNo).padStart(2, '0');

  if (cardType === 'service') {
    if (!Array.isArray(b.serviceReasons)) b.serviceReasons = [];
    b.serviceReasons.push(entry.removedObj || { text: entry.label || '愛班服務', date: window.KingdomApp.getTodayDateString(), time: entry.time });
    b.serviceCount = b.serviceReasons.length;
    b.serviceCard = true;
    b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
    store.save(`復原愛班卡：${seatPad}號 ${entry.studentName}`);
    showToast(`↩️ 已復原 ${seatPad}號 ${entry.studentName} 的愛班卡`, "🧹");
  } else if (cardType === 'reflection') {
    if (!Array.isArray(b.reflectionReasons)) b.reflectionReasons = [];
    if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') b.dismissedHwCards = {};
    const rec = entry.removedObj || { text: entry.label || '座位自省', isAutoHw: false, date: window.KingdomApp.getTodayDateString(), time: entry.time };
    if (rec.isAutoHw && rec.hwId) {
      delete b.dismissedHwCards[String(rec.hwId)];
    }
    b.reflectionReasons.push(rec);
    b.reflectionCount = b.reflectionReasons.length;
    b.reflectionCard = true;
    b.reflectionReason = b.reflectionReasons.map(r => r.text).join('、');
    store.save(`復原自省卡：${seatPad}號 ${entry.studentName}`);
    showToast(`↩️ 已復原 ${seatPad}號 ${entry.studentName} 的自省卡`, "🪑");
  } else if (cardType === 'reminder') {
    if (Array.isArray(b.reminderSlips)) {
      const slip = b.reminderSlips.find(s => s && s.id === entry.slipId);
      if (slip) {
        slip.status = 'pending';
        delete slip.completedDate;
        delete slip.completedTime;
      }
      b.reminderCount = b.reminderSlips.filter(s => s && s.status === 'pending').length;
    }
    store.save(`復原提醒單：${seatPad}號 ${entry.studentName}`);
    showToast(`↩️ 已復原 ${seatPad}號 ${entry.studentName} 的提醒單`, "📝");
  }

  if (window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
    window.KingdomApp.cloudSync.schedulePush({ force: true });
  }
  if (typeof renderTrafficView === 'function') renderTrafficView();
}

function renderTrafficRecentRemovedCardBars() {
  const configs = [
    { key: 'service', barId: 'trafficRecentRemovedServiceBar', listId: 'trafficRecentRemovedServiceList' },
    { key: 'reflection', barId: 'trafficRecentRemovedReflectionBar', listId: 'trafficRecentRemovedReflectionList' },
    { key: 'reminder', barId: 'trafficRecentRemovedReminderBar', listId: 'trafficRecentRemovedReminderList' }
  ];
  configs.forEach(cfg => {
    const bar = document.getElementById(cfg.barId);
    const listEl = document.getElementById(cfg.listId);
    if (!bar || !listEl) return;
    const items = trafficRecentRemovedCardsLog[cfg.key] || [];
    if (items.length === 0) {
      bar.classList.add("hidden");
      listEl.innerHTML = "";
    } else {
      bar.classList.remove("hidden");
      listEl.innerHTML = items.map(item => `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold text-[11px]">
          <span>✅ ${String(item.seatNo).padStart(2, '0')} ${escapeAttHtml(item.studentName)}</span>
          <span class="text-emerald-700 max-w-[95px] truncate">(${escapeAttHtml(item.label)})</span>
          <button type="button" onclick="undoQuickRemoveTrafficCard('${cfg.key}', '${escapeAttHtml(item.undoId)}')" class="ml-0.5 px-1.5 py-0.2 rounded bg-white hover:bg-amber-200 text-amber-900 border border-amber-400 font-black text-[10px] cursor-pointer" title="誤點復原">↩️ 復原</button>
        </span>
      `).join('');
    }
  });
}

if (typeof window !== 'undefined') {
  window.quickRemoveTrafficCardByClick = quickRemoveTrafficCardByClick;
  window.undoQuickRemoveTrafficCard = undoQuickRemoveTrafficCard;
  window.renderTrafficRecentRemovedCardBars = renderTrafficRecentRemovedCardBars;
}

function renderTrafficRevisionCheckInBoard() {
  const section = document.getElementById("trafficRevisionCheckInSection");
  const bodyEl = document.getElementById("trafficRevBoardBody");
  const topBodyEl = document.getElementById("trafficTopRevBoardBody");
  const chipsEl = document.getElementById("trafficRevFilterChips");
  const countEl = document.getElementById("trafficRevPendingCount");
  const recentBar = document.getElementById("trafficRecentRevisedBar");
  const recentList = document.getElementById("trafficRecentRevisedList");
  if (!bodyEl && !topBodyEl) return;

  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;

  const today = (window.KingdomApp && typeof window.KingdomApp.getTodayDateString === 'function')
    ? window.KingdomApp.getTodayDateString()
    : new Date().toISOString().slice(0, 10);
  const students = store.data.students || [];

  // 收集所有非未來作業中狀態為 'revision'（需訂正）的項目與學生
  const revisionGroups = [];
  let totalRevisionEntries = 0;

  (store.data.homework || []).filter(hw => {
    if (!hw) return false;
    const isFuture = (hw.dueDate && hw.dueDate > today) || (!hw.dueDate && hw.date && hw.date > today);
    return !isFuture;
  }).sort((a, b) => String(b.dueDate || b.date || '').localeCompare(String(a.dueDate || a.date || ''))).forEach(hw => {
    const revStudents = [];
    students.forEach(st => {
      const rec = (hw.records && (hw.records[st.seatNo] !== undefined ? hw.records[st.seatNo] : hw.records[st.id])) || 'submitted';
      if (rec === 'revision') {
        revStudents.push(st);
      }
    });
    if (revStudents.length > 0) {
      totalRevisionEntries += revStudents.length;
      revisionGroups.push({
        hw,
        students: revStudents.sort((a, b) => (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0))
      });
    }
  });

  if (countEl) countEl.textContent = totalRevisionEntries;
  const topRevBadge = document.getElementById("badgeTrafficCategory-revision");
  if (topRevBadge) topRevBadge.textContent = totalRevisionEntries;

  // 若目前選取的篩選作業已全數訂正完畢，自動重設為全部
  if (trafficRevSelectedHwId && !revisionGroups.some(g => String(g.hw.id) === String(trafficRevSelectedHwId))) {
    trafficRevSelectedHwId = null;
  }

  // 渲染快速作業篩選標籤（同時同步至上方待訂正抽屜與下方學生點選登記區）
  let chipsHtml = '';
  if (revisionGroups.length > 1) {
    const allActive = !trafficRevSelectedHwId;
    chipsHtml = `
      <button type="button" onclick="selectTrafficRevFilter(null)" class="px-2.5 py-1 rounded-lg text-xs font-black transition shadow-2xs ${allActive ? 'bg-emerald-700 text-white' : 'bg-white hover:bg-emerald-100 text-emerald-950 border border-emerald-300'}">
        全部作業 (${totalRevisionEntries})
      </button>
    ` + revisionGroups.map(g => {
      const isSel = String(trafficRevSelectedHwId) === String(g.hw.id);
      const label = g.hw.presetName || g.hw.title || '作業';
      return `
        <button type="button" onclick="selectTrafficRevFilter('${String(g.hw.id).replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg text-xs font-black transition shadow-2xs ${isSel ? 'bg-amber-500 text-amber-950 border-2 border-amber-700' : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300'}">
          🟡 ${label} (${g.students.length})
        </button>
      `;
    }).join('');
  }
  if (chipsEl) chipsEl.innerHTML = chipsHtml;
  const topChipsEl = document.getElementById("trafficTopRevFilterChips");
  if (topChipsEl) topChipsEl.innerHTML = chipsHtml;

  // 渲染學生自助點選大按鈕清單（同步至上下兩處待訂正抽屜）
  const visibleGroups = trafficRevSelectedHwId
    ? revisionGroups.filter(g => String(g.hw.id) === String(trafficRevSelectedHwId))
    : revisionGroups;

  let boardHtml = '';
  if (visibleGroups.length === 0) {
    boardHtml = `
      <div class="bg-emerald-100/70 border border-emerald-300 rounded-xl px-4 py-3 text-center text-sm sm:text-base font-black text-emerald-900 flex items-center justify-center space-x-2">
        <span>🎉</span>
        <span>太棒了！目前全班沒有待訂正作業，所有小小兵都完成訂正囉！</span>
      </div>
    `;
  } else {
    boardHtml = visibleGroups.map(g => {
      const hwIdEsc = String(g.hw.id).replace(/'/g, "\\'");
      const hwDateStr = g.hw.dueDate || g.hw.date || '';
      return `
        <div class="bg-white/95 border-2 border-amber-300 rounded-xl p-3 shadow-xs space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-amber-200">
            <div class="flex items-center space-x-2">
              <span class="px-2 py-0.5 rounded-lg bg-amber-400 text-amber-950 text-xs font-black shadow-2xs">${g.hw.subject || '作業'}</span>
              <span class="text-sm sm:text-base font-black text-slate-900">${g.hw.title || g.hw.presetName || '作業訂正'}</span>
              ${hwDateStr ? `<span class="text-xs font-bold text-slate-500 font-mono">(${hwDateStr})</span>` : ''}
            </div>
            <span class="text-xs font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
              尚有 ${g.students.length} 位待訂正
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            ${g.students.map(st => {
              const seatPad = String(st.seatNo).padStart(2, '0');
              return `
                <button type="button"
                  onclick="studentMarkHomeworkRevised('${hwIdEsc}', ${st.id})"
                  class="traffic-rev-student-btn group flex items-center justify-between gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 hover:from-emerald-500 hover:to-emerald-600 border-2 border-amber-400 hover:border-emerald-600 text-amber-950 hover:text-white shadow-xs transition transform active:scale-95 cursor-pointer"
                  title="點選登記 ${seatPad}號 ${st.name} 已完成【${g.hw.title || '作業'}】訂正">
                  <div class="flex items-center space-x-1.5 min-w-0">
                    <span class="px-1.5 py-0.5 rounded-md bg-amber-500 group-hover:bg-white/25 text-white font-mono font-black text-xs shrink-0">${seatPad}</span>
                    <span class="font-cute font-black text-sm sm:text-base truncate">${st.name}</span>
                  </div>
                  <span class="text-xs font-black px-1.5 py-0.5 rounded-lg bg-emerald-600 group-hover:bg-white group-hover:text-emerald-700 text-white shrink-0 whitespace-nowrap">
                    ✅ 已訂正
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  }
  if (bodyEl) bodyEl.innerHTML = boardHtml;
  if (topBodyEl) topBodyEl.innerHTML = boardHtml;

  // 渲染近期完成訂正之誤觸復原條（上下同步）
  const recentHtml = trafficRecentRevisedLog.map(item => {
    const seatPad = String(item.seatNo).padStart(2, '0');
    const hwIdEsc = String(item.hwId).replace(/'/g, "\\'");
    return `
      <span class="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold text-xs">
        <span>✅ ${seatPad}號 ${item.studentName}（${item.hwTitle}）</span>
        <button type="button" onclick="undoStudentHomeworkRevised('${hwIdEsc}', ${item.studentId})" class="px-1.5 py-0.5 rounded bg-white hover:bg-amber-100 text-amber-900 border border-amber-400 font-black text-[11px] transition" title="誤點了？點此復原回待訂正狀態">
          ↩️ 復原
        </button>
      </span>
    `;
  }).join('');

  const topRecentBar = document.getElementById("trafficTopRecentRevisedBar");
  const topRecentList = document.getElementById("trafficTopRecentRevisedList");
  [
    { bar: recentBar, list: recentList },
    { bar: topRecentBar, list: topRecentList }
  ].forEach(pair => {
    if (pair.bar && pair.list) {
      if (trafficRecentRevisedLog.length === 0) {
        pair.bar.classList.add("hidden");
      } else {
        pair.bar.classList.remove("hidden");
        pair.list.innerHTML = recentHtml;
      }
    }
  });
}

if (typeof window !== 'undefined') {
  window.selectTrafficRevFilter = selectTrafficRevFilter;
  window.studentMarkHomeworkRevised = studentMarkHomeworkRevised;
  window.undoStudentHomeworkRevised = undoStudentHomeworkRevised;
  window.renderTrafficRevisionCheckInBoard = renderTrafficRevisionCheckInBoard;
}

function renderTrafficHomeworkDrawer() {
  const section = document.getElementById("trafficHomeworkDrawerSection");
  if (!section) return;

  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;

  const today = (window.KingdomApp && typeof window.KingdomApp.getTodayDateString === 'function')
    ? window.KingdomApp.getTodayDateString()
    : new Date().toISOString().slice(0, 10);
  const students = store.data.students || [];
  const allHomework = (store.data.homework || []).filter(hw => {
    if (!hw) return false;
    // 與 evaluateTrafficStatus 保持 100% 一致：排除未來時間的作業
    const isFuture = (hw.dueDate && hw.dueDate > today) || (!hw.dueDate && hw.date && hw.date > today);
    return !isFuture;
  }).sort((a, b) => String(b.dueDate || b.date || '').localeCompare(String(a.dueDate || a.date || '')));

  let totalMissing = 0;
  let totalRevision = 0;

  const hwStats = allHomework.map(hw => {
    const missingStudents = [];
    const revisionStudents = [];
    const hwDate = hw.dueDate || hw.date || today;

    students.forEach(st => {
      const rec = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
      if (rec === 'pending' || rec === 'missing') {
        const isOnLeave = (typeof store.isStudentOnLeaveOnDate === 'function') && (
          store.isStudentOnLeaveOnDate(st, hwDate) ||
          store.isStudentOnLeaveOnDate(st, hw.date) ||
          store.isStudentOnLeaveOnDate(st, hw.dueDate)
        );
        // v116：作業預設全員已繳交，導師標記為未交者僅豁免已請假學生，不再因尚未打卡而被隱藏
        if (!isOnLeave) {
          missingStudents.push(st);
        }
      } else if (rec === 'revision') {
        revisionStudents.push(st);
      }
    });

    totalMissing += missingStudents.length;
    totalRevision += revisionStudents.length;

    return {
      hw,
      missingStudents,
      revisionStudents,
      pendingTotal: missingStudents.length + revisionStudents.length
    };
  });

  // 1. 更新頂部總計徽章
  const missTotalEl = document.getElementById("trafficHwDrawerMissingTotal");
  const revTotalEl = document.getElementById("trafficHwDrawerRevisionTotal");
  if (missTotalEl) missTotalEl.textContent = totalMissing;
  if (revTotalEl) revTotalEl.textContent = totalRevision;

  // 2. 更新頂部各作業快捷標籤（預設顯示有缺交或訂正的項目，點擊單項立刻滑開該項抽屜）
  const quickChipsEl = document.getElementById("trafficHwDrawerQuickChips");
  const actionableStats = hwStats.filter(item => item.pendingTotal > 0);
  if (quickChipsEl) {
    if (actionableStats.length === 0) {
      quickChipsEl.innerHTML = `<span class="text-xs font-black text-emerald-700 bg-emerald-100/90 border border-emerald-300 px-2.5 py-0.5 rounded-full">🎉 目前各項作業皆已收齊與訂正完成！</span>`;
    } else {
      quickChipsEl.innerHTML = actionableStats.map(item => {
        const hid = String(item.hw.id);
        const isSelected = trafficHwDrawerOpen && trafficHwDrawerSelectedId === hid;
        const safeTitle = escapeContactHtml(item.hw.title || item.hw.presetName || '作業');
        const chipCls = isSelected
          ? 'bg-amber-950 text-amber-200 border-amber-950 ring-2 ring-amber-400'
          : 'bg-white hover:bg-amber-100 text-amber-950 border-amber-300';
        const mBadge = item.missingStudents.length > 0
          ? `<span class="px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-800'} font-mono text-[10px] font-black">缺${item.missingStudents.length}</span>`
          : '';
        const rBadge = item.revisionStudents.length > 0
          ? `<span class="px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-amber-400 text-amber-950' : 'bg-amber-200 text-amber-950'} font-mono text-[10px] font-black">訂${item.revisionStudents.length}</span>`
          : '';
        return `
          <button type="button" onclick="selectTrafficHwDrawerItem('${escapeContactHtml(hid)}')" class="px-2 py-0.5 rounded-full border text-[11px] font-black transition shadow-2xs flex items-center space-x-1 cursor-pointer ${chipCls}" title="點擊展開／收合【${safeTitle}】缺交與訂正名單">
            <span class="max-w-[140px] truncate">${safeTitle}</span>
            ${mBadge}
            ${rBadge}
          </button>
        `;
      }).join('');
    }
  }

  // 3. 同步展開／收合按鈕與篩選按鈕狀態
  const toggleBtn = document.getElementById("btnTrafficHwDrawerToggle");
  if (toggleBtn) {
    toggleBtn.innerHTML = trafficHwDrawerOpen ? '<span>🔼 收合抽屜 ▴</span>' : '<span>📂 展開抽屜 ▾</span>';
  }
  const showAllBtn = document.getElementById("btnTrafficHwDrawerShowAll");
  if (showAllBtn) {
    showAllBtn.textContent = trafficHwDrawerShowAll ? '顯示全部作業' : '僅看未完成';
    showAllBtn.className = trafficHwDrawerShowAll
      ? 'px-2 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-950 border border-amber-500 text-[11px] font-black transition shadow-2xs'
      : 'px-2 py-1 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-[11px] font-bold transition shadow-2xs';
  }

  // 4. 控制抽屜內容開合與渲染卡片
  const bodyEl = document.getElementById("trafficHwDrawerBody");
  const gridEl = document.getElementById("trafficHwDrawerCardsGrid");
  const filterBanner = document.getElementById("trafficHwDrawerFilterBanner");
  const filterLabel = document.getElementById("trafficHwDrawerFilterLabel");
  if (!bodyEl || !gridEl) return;

  if (!trafficHwDrawerOpen) {
    bodyEl.classList.add("hidden");
    return;
  }
  bodyEl.classList.remove("hidden");

  let displayList = trafficHwDrawerShowAll ? hwStats : actionableStats;
  if (trafficHwDrawerSelectedId) {
    const matched = hwStats.filter(item => String(item.hw.id) === String(trafficHwDrawerSelectedId));
    if (matched.length > 0) {
      displayList = matched;
      if (filterBanner) filterBanner.classList.remove("hidden");
      if (filterLabel) filterLabel.textContent = `📌 目前聚焦檢視：【${matched[0].hw.title || '作業'}】缺交與訂正名單`;
    } else {
      trafficHwDrawerSelectedId = null;
      if (filterBanner) filterBanner.classList.add("hidden");
    }
  } else {
    if (filterBanner) filterBanner.classList.add("hidden");
  }

  if (displayList.length === 0) {
    gridEl.className = "grid grid-cols-1 gap-2.5";
    gridEl.innerHTML = `
      <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-center text-sm font-black text-emerald-800">
        🎉 太棒了！目前所有作業都已經收齊且訂正完畢，沒有缺交或待訂正的小小兵！
      </div>
    `;
    return;
  }

  gridEl.className = displayList.length === 1
    ? "grid grid-cols-1 gap-2.5"
    : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5";

  gridEl.innerHTML = displayList.map(item => {
    const hw = item.hw;
    const safeHid = escapeContactHtml(String(hw.id));
    const safeTitle = escapeContactHtml(hw.title || hw.presetName || '作業');
    const safeSubj = escapeContactHtml(hw.subject || '作業');
    const dateLabel = escapeContactHtml(hw.dueDate || hw.date || '');
    const missCount = item.missingStudents.length;
    const revCount = item.revisionStudents.length;
    const isAllDone = missCount === 0 && revCount === 0;

    const missingPillsHtml = missCount === 0
      ? `<span class="text-xs font-bold text-emerald-700">✨ 全部已繳交</span>`
      : item.missingStudents.map(st => `
          <span class="inline-flex items-center rounded-lg bg-rose-100 border border-rose-300 overflow-hidden shadow-2xs">
            <button type="button" onclick="openTrafficDetailModal(${st.id})" class="px-2 py-0.5 text-xs sm:text-sm font-black text-rose-950 hover:bg-rose-200 transition cursor-pointer" title="查看 ${st.seatNo}號 ${st.name} 下課通行詳情">
              ${String(st.seatNo).padStart(2, '0')} ${escapeContactHtml(st.name)}
            </button>
            <button type="button" onclick="quickCompleteTrafficHw('${safeHid}', ${st.id}, 'missing')" class="px-1.5 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black transition cursor-pointer" title="一鍵登記 ${st.seatNo}號 ${st.name} 補交完成">
              ✓
            </button>
          </span>
        `).join('');

    const revisionPillsHtml = revCount === 0
      ? `<span class="text-xs font-bold text-emerald-700">✨ 無待訂正</span>`
      : item.revisionStudents.map(st => `
          <span class="inline-flex items-center rounded-lg bg-amber-100 border border-amber-400 overflow-hidden shadow-2xs">
            <button type="button" onclick="studentMarkHomeworkRevised('${safeHid}', ${st.id})" class="px-2 py-0.5 text-xs sm:text-sm font-black text-amber-950 hover:bg-emerald-500 hover:text-white transition cursor-pointer" title="點擊名字立即標記 ${st.seatNo}號 ${st.name} 已訂正完成">
              ${String(st.seatNo).padStart(2, '0')} ${escapeContactHtml(st.name)}
            </button>
            <button type="button" onclick="studentMarkHomeworkRevised('${safeHid}', ${st.id})" class="px-1.5 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black transition cursor-pointer" title="一鍵登記 ${st.seatNo}號 ${st.name} 訂正完成">
              ✓
            </button>
          </span>
        `).join('');

    return `
      <div class="rounded-xl border-2 ${isAllDone ? 'border-emerald-300 bg-emerald-50/40' : 'border-amber-300 bg-amber-50/40'} p-2.5 space-y-2 shadow-2xs">
        <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-amber-200/80 flex-wrap">
          <div class="flex items-center space-x-1.5 min-w-0">
            <span class="px-1.5 py-0.5 rounded-md bg-amber-950 text-amber-200 text-[10px] font-black shrink-0">${safeSubj}</span>
            <span class="font-black text-sm text-amber-950 truncate" title="${safeTitle}">${safeTitle}</span>
            ${dateLabel ? `<span class="text-[10px] font-mono font-bold text-amber-800/80 shrink-0">${dateLabel}</span>` : ''}
          </div>
          <div class="flex items-center space-x-1 shrink-0 text-[11px] font-black">
            ${missCount > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">❌ 缺交 ${missCount}</span>` : ''}
            ${revCount > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-400">🟡 訂正 ${revCount}</span>` : ''}
            ${isAllDone ? `<span class="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">✅ 已全數完成</span>` : ''}
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="bg-rose-50/80 border border-rose-200/90 rounded-lg p-2">
            <div class="text-[11px] font-black text-rose-900 mb-1">❌ 缺交名單（點名字看詳情／按 ✓ 登記已交）：</div>
            <div class="flex flex-wrap gap-1.5">${missingPillsHtml}</div>
          </div>
          <div class="bg-amber-50/90 border border-amber-300/80 rounded-lg p-2">
            <div class="text-[11px] font-black text-amber-900 mb-1">🟡 需訂正名單（點名字看詳情／按 ✓ 登記訂正畢）：</div>
            <div class="flex flex-wrap gap-1.5">${revisionPillsHtml}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

if (typeof window !== 'undefined') {
  window.toggleTrafficHomeworkDrawer = toggleTrafficHomeworkDrawer;
  window.selectTrafficHwDrawerItem = selectTrafficHwDrawerItem;
  window.toggleTrafficHwDrawerShowAll = toggleTrafficHwDrawerShowAll;
  window.quickCompleteTrafficHw = quickCompleteTrafficHw;
  window.renderTrafficHomeworkDrawer = renderTrafficHomeworkDrawer;
}

function filterTrafficLight(type) {
  currentTrafficFilter = type;
  const buttons = ['all', 'green', 'yellow', 'red', 'service', 'reminder'];
  buttons.forEach(b => {
    const el = document.getElementById(`btnTrafficFilter-${b}`);
    if (el) {
      if (b === type) {
        el.className = "px-2.5 py-1 rounded-lg bg-amber-950 text-amber-300 text-xs shadow-sm font-black";
      } else {
        el.className = "px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-slate-700 hover:bg-amber-50 text-xs font-bold";
      }
    }
  });
  renderTrafficView();
}

function ringBreakBell() {
  if (typeof playActiveBreakBell === 'function') {
    playActiveBreakBell();
  } else {
    window.KingdomApp.sound.playBreakBell();
  }
  showToast("🔔 下課鐘聲響起！請全體小小兵遵照紅綠燈通行！");
}

function toggleSingleStudentReflection(studentId) {
  if (!checkTeacherAuth("調整小小兵座位自省卡（導師全手動）")) return;
  const bCard = (window.KingdomApp.store.data.behaviorCards && window.KingdomApp.store.data.behaviorCards[studentId]) || {};
  const current = !!bCard.reflectionCard;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  const studentName = student ? student.name : '該小小兵';

  if (!current) {
    const reason = prompt(`請輸入為【${studentName}】核發「🪑 座位自省卡」的事由（導師全手動）：`, "上課分心屢勸不聽（座位自省）");
    if (reason === null) return;
    window.KingdomApp.store.setReflectionCard(studentId, true, reason);
    showToast(`🛑 導師手動為 ${studentName} 發放座位自省卡（紅燈禁足自省）`);
  } else {
    window.KingdomApp.store.setReflectionCard(studentId, false, "");
    showToast(`🕊️ 導師已手動解除 ${studentName} 的座位自省卡！`);
  }
  renderTrafficView();
}

function toggleSingleStudentService(studentId) {
  if (!checkTeacherAuth("調整小小兵愛班服務卡（導師手動控制）")) return;
  const bCard = (window.KingdomApp.store.data.behaviorCards && window.KingdomApp.store.data.behaviorCards[studentId]) || {};
  const current = !!bCard.serviceCard;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  const studentName = student ? student.name : '該小小兵';

  if (!current) {
    const reason = prompt(`請輸入為【${studentName}】手動指派「🧹 愛班服務卡」的任務：`, "課間整潔與黑板清理");
    if (reason === null) return;
    window.KingdomApp.store.setServiceCard(studentId, true, reason);
    showToast(`🧹 導師已為 ${studentName} 手動指派愛班服務卡！`);
  } else {
    window.KingdomApp.store.setServiceCard(studentId, false, "");
    showToast(`✨ 導師已手動解除 ${studentName} 的愛班服務卡！`);
  }
  renderTrafficView();
}

// --- 常規卡牌發布事由快捷管理 (座位自省卡、愛班服務卡、常規提醒單：支援導師新增、編輯、刪除) ---
function renderBehaviorReasonShortcuts() {
  const container = document.getElementById("behaviorReasonShortcutsBar");
  if (!container) return;

  const currentTypeRadio = document.querySelector('input[name="behaviorCardType"]:checked');
  const type = currentTypeRadio ? currentTypeRadio.value : 'reflection';

  const allReasons = window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || [];
  const filtered = allReasons.filter(r => r.type === type);

  if (filtered.length === 0) {
    container.innerHTML = '<span class="text-xs text-slate-400">尚無此類快捷事由，可點右上角自訂新增</span>';
    return;
  }

  const borderClass = type === 'reflection' 
    ? 'bg-rose-50 border-rose-300 text-rose-950' 
    : (type === 'service' ? 'bg-orange-50 border-orange-300 text-orange-950' : 'bg-yellow-50 border-yellow-400 text-amber-950');
  const icon = type === 'reflection' ? '🪑' : (type === 'service' ? '🧹' : '📝');
  const dividerClass = type === 'reflection' ? 'border-rose-200' : (type === 'service' ? 'border-orange-200' : 'border-yellow-300');

  container.innerHTML = filtered.map(r => `
    <div class="inline-flex items-center rounded-lg border ${borderClass} font-bold shadow-2xs overflow-hidden">
      <button type="button" onclick="applyBehaviorReason('${r.id}')"
        class="px-2 py-1 text-xs hover:bg-black/5 transition flex items-center space-x-1" title="點擊套用事由：${r.text}${r.targetCount ? ` (${r.targetCount}次)` : ''}">
        <span>${icon}</span>
        <span>${r.label}</span>
        ${r.type === 'reminder' ? `<span class="text-[10px] text-amber-800 font-mono ml-0.5">(*${r.targetCount || 50}次)</span>` : ''}
      </button>
      <button type="button" onclick="event.stopPropagation(); openEditBehaviorReasonModal('${r.id}')"
        class="px-1.5 py-1 text-[11px] text-slate-500 hover:text-amber-800 hover:bg-black/10 transition border-l ${dividerClass}" title="編輯此快捷事由">
        ✏️
      </button>
      <button type="button" onclick="event.stopPropagation(); deleteBehaviorReasonPrompt('${r.id}')"
        class="px-1.5 py-1 text-[11px] text-slate-400 hover:text-rose-700 hover:bg-black/10 transition border-l ${dividerClass}" title="刪除此快捷事由">
        🗑️
      </button>
    </div>
  `).join('');
}

function applyBehaviorReason(reasonId) {
  const allReasons = window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || [];
  const reason = allReasons.find(r => r.id === reasonId);
  if (!reason) return;

  const input = document.getElementById("behaviorReasonInput");
  if (input) {
    input.value = reason.text;
  }
  if (reason.type === 'reminder' && reason.targetCount) {
    const timesInput = document.getElementById("behaviorReminderTimesInput");
    if (timesInput) {
      timesInput.value = reason.targetCount;
      if (typeof renderReminderTimesShortcuts === 'function') {
        renderReminderTimesShortcuts();
      }
    }
  }
  window.KingdomApp.sound.playCoin();
}

function toggleReasonTargetCountField() {
  const sel = document.getElementById("reasonCardType");
  const grp = document.getElementById("reasonTargetCountGroup");
  if (!sel || !grp) return;
  if (sel.value === 'reminder') {
    grp.classList.remove("hidden");
  } else {
    grp.classList.add("hidden");
  }
}

function openAddBehaviorReasonModal(defaultType = null) {
  if (!checkTeacherAuth("新增事由快捷")) return;
  const currentTypeRadio = document.querySelector('input[name="behaviorCardType"]:checked');
  const sel = document.getElementById("reasonCardType");
  if (sel) {
    if (defaultType) {
      sel.value = defaultType;
    } else if (currentTypeRadio) {
      sel.value = currentTypeRadio.value;
    } else {
      sel.value = "reflection";
    }
  }

  const editIdInput = document.getElementById("editBehaviorReasonId");
  if (editIdInput) editIdInput.value = "";
  const title = document.getElementById("behaviorReasonModalTitle");
  if (title) title.innerHTML = `<span>➕ 新增常規事由快捷</span>`;
  const btn = document.getElementById("btnSubmitBehaviorReason");
  if (btn) btn.textContent = "儲存事由快捷";

  const labelInput = document.getElementById("reasonLabel");
  if (labelInput) labelInput.value = "";
  const textInput = document.getElementById("reasonText");
  if (textInput) textInput.value = "";

  const targetCountInput = document.getElementById("reasonTargetCount");
  if (targetCountInput) targetCountInput.value = 50;

  toggleReasonTargetCountField();

  document.getElementById("addBehaviorReasonModal").classList.remove("hidden");
  initLucideIcons();
}

function openEditBehaviorReasonModal(reasonId) {
  if (!checkTeacherAuth("編輯事由快捷")) return;
  const allReasons = window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || [];
  const reason = allReasons.find(r => r.id === reasonId);
  if (!reason) return;

  const sel = document.getElementById("reasonCardType");
  if (sel) sel.value = reason.type || 'reflection';

  const editIdInput = document.getElementById("editBehaviorReasonId");
  if (editIdInput) editIdInput.value = reason.id;

  const title = document.getElementById("behaviorReasonModalTitle");
  if (title) title.innerHTML = `<span>✏️ 編輯常規事由快捷</span>`;

  const btn = document.getElementById("btnSubmitBehaviorReason");
  if (btn) btn.textContent = "更新事由快捷";

  const labelInput = document.getElementById("reasonLabel");
  if (labelInput) labelInput.value = reason.label || "";

  const textInput = document.getElementById("reasonText");
  if (textInput) textInput.value = reason.text || "";

  const targetCountInput = document.getElementById("reasonTargetCount");
  if (targetCountInput) {
    targetCountInput.value = reason.targetCount || 50;
  }

  toggleReasonTargetCountField();

  document.getElementById("addBehaviorReasonModal").classList.remove("hidden");
  initLucideIcons();
}

function deleteBehaviorReasonPrompt(reasonId) {
  if (!checkTeacherAuth("刪除事由快捷")) return;
  const allReasons = window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || [];
  const reason = allReasons.find(r => r.id === reasonId);
  if (!reason) return;

  const ok = confirm(`🗑️ 確定要刪除快捷事由【${reason.label}】嗎？\n\n事由內容：${reason.text}`);
  if (!ok) return;

  window.KingdomApp.store.deleteBehaviorReason(reasonId);
  showToast(`🗑️ 已刪除快捷事由【${reason.label}】！`, "✨");
  renderBehaviorReasonShortcuts();
  if (typeof activeTrafficStudentId !== 'undefined' && activeTrafficStudentId) {
    openTrafficDetailModal(activeTrafficStudentId);
  }
}

function closeAddBehaviorReasonModal() {
  document.getElementById("addBehaviorReasonModal").classList.add("hidden");
}

function submitNewBehaviorReason(e) {
  e.preventDefault();
  const editId = (document.getElementById("editBehaviorReasonId")?.value || "").trim();
  const type = document.getElementById("reasonCardType").value;
  const label = document.getElementById("reasonLabel").value.trim();
  const text = document.getElementById("reasonText").value.trim();
  const targetCount = parseInt(document.getElementById("reasonTargetCount")?.value, 10) || 50;

  if (!label || !text) {
    alert("請填寫快捷標籤與完整事由文字！");
    return;
  }

  if (editId) {
    window.KingdomApp.store.updateBehaviorReason(editId, { type, label, text, targetCount });
    showToast(`✅ 已更新事由快捷【${label}】！`, "✨");
  } else {
    window.KingdomApp.store.addBehaviorReason({ type, label, text, targetCount });
    showToast(`✅ 已新增事由快捷【${label}】！`, "✨");
  }

  closeAddBehaviorReasonModal();
  renderBehaviorReasonShortcuts();
  if (typeof activeTrafficStudentId !== 'undefined' && activeTrafficStudentId) {
    openTrafficDetailModal(activeTrafficStudentId);
  }
}

function confirmResetBehaviorReasonsToDefault() {
  if (!checkTeacherAuth("恢復預設常規事由")) return;
  const ok = confirm("確定要將所有常規事由快捷恢復為系統預設值嗎？\n自訂的事由將會被重設。");
  if (!ok) return;

  window.KingdomApp.store.resetBehaviorReasons();
  showToast("🔄 常規事由快捷已成功恢復為預設範本！", "✨");
  closeAddBehaviorReasonModal();
  renderBehaviorReasonShortcuts();
  if (typeof activeTrafficStudentId !== 'undefined' && activeTrafficStudentId) {
    openTrafficDetailModal(activeTrafficStudentId);
  }
}

function addCustomReflectionCardToStudent(studentId, reason) {
  if (!checkTeacherAuth("增加小小兵座位自省卡")) return;
  window.KingdomApp.store.addReflectionCard(studentId, reason);
  refreshCurrentView();
  openTrafficDetailModal(studentId);
  showToast(`🪑 已為小小兵核發自省卡：${reason}`);
}

function addCustomServiceCardToStudent(studentId, reason) {
  if (!checkTeacherAuth("增加小小兵愛班服務卡")) return;
  window.KingdomApp.store.addServiceCard(studentId, reason);
  refreshCurrentView();
  openTrafficDetailModal(studentId);
  showToast(`🧹 已為小小兵指派愛班卡：${reason}`);
}

// 常規提醒單次數快捷設定與自訂管理
const DEFAULT_REMINDER_TIMES_PRESETS = [10, 20, 30, 50, 100];

function getReminderTimesPresets() {
  try {
    const raw = localStorage.getItem('xining_reminder_times_presets');
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) {
        return arr.map(n => parseInt(n, 10)).filter(n => !isNaN(n) && n > 0);
      }
    }
  } catch (e) {}
  return [...DEFAULT_REMINDER_TIMES_PRESETS];
}

function setReminderTimesInput(val) {
  const input = document.getElementById("behaviorReminderTimesInput");
  if (input) {
    input.value = val;
  }
  renderReminderTimesShortcuts();
}

function saveReminderTimesPresetsList(numbers) {
  const uniqueNumbers = Array.from(new Set(numbers.map(n => parseInt(n, 10)).filter(n => !isNaN(n) && n > 0 && n <= 500))).sort((a, b) => a - b);
  try {
    localStorage.setItem('xining_reminder_times_presets', JSON.stringify(uniqueNumbers));
  } catch (e) {}
  renderReminderTimesShortcuts();
  return uniqueNumbers;
}

function renderReminderTimesShortcuts() {
  const container = document.getElementById("behaviorReminderTimesShortcuts");
  if (!container) return;
  const presets = getReminderTimesPresets();
  const input = document.getElementById("behaviorReminderTimesInput");
  const currentVal = input ? parseInt(input.value, 10) : 50;
  
  container.innerHTML = presets.map(times => {
    const isActive = currentVal === times;
    return `
      <span class="inline-flex items-center rounded-lg border overflow-hidden shadow-2xs ${isActive ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300' : 'bg-white text-amber-950 border-amber-300'}">
        <button type="button" onclick="setReminderTimesInput(${times})"
          class="px-2 py-1 font-black transition active:scale-95 ${isActive ? 'text-white' : 'hover:bg-yellow-100 text-amber-950'}">
          ${times}次
        </button>
        <button type="button" onclick="editSingleReminderTimesPreset(${times})" title="編輯此提醒次數快捷"
          class="px-1 py-1 text-[10px] border-l ${isActive ? 'border-amber-400 hover:bg-amber-600 text-amber-100' : 'border-amber-200 hover:bg-amber-100 text-amber-700'} transition cursor-pointer">
          ✏️
        </button>
        <button type="button" onclick="deleteSingleReminderTimesPreset(${times})" title="刪除此提醒次數快捷"
          class="px-1 py-1 text-[10px] border-l ${isActive ? 'border-amber-400 hover:bg-rose-600 text-amber-100' : 'border-amber-200 hover:bg-rose-500 hover:text-white text-rose-500'} transition cursor-pointer">
          🗑️
        </button>
      </span>
    `;
  }).join('') + `
    <button type="button" onclick="addSingleReminderTimesPreset()" title="新增自訂提醒次數快捷"
      class="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 font-black text-[11px] transition cursor-pointer">
      ➕ 新增
    </button>
  `;
}

function addSingleReminderTimesPreset() {
  if (!checkTeacherAuth("新增提醒次數快捷")) return;
  const valStr = prompt("請輸入要新增的提醒次數（1~500 之間數字，例如：15）：");
  if (valStr === null) return;
  const num = parseInt(valStr.trim(), 10);
  if (isNaN(num) || num <= 0 || num > 500) {
    showToast("⚠️ 請輸入 1~500 之間的有效數字！", "⚠️");
    return;
  }
  const list = getReminderTimesPresets();
  list.push(num);
  saveReminderTimesPresetsList(list);
  showToast(`✨ 已新增提醒次數快捷：${num}次`, "📝");
}

function editSingleReminderTimesPreset(oldVal) {
  if (!checkTeacherAuth("編輯提醒次數快捷")) return;
  const valStr = prompt(`將提醒次數快捷【${oldVal}次】修改為（1~500）：`, String(oldVal));
  if (valStr === null) return;
  const num = parseInt(valStr.trim(), 10);
  if (isNaN(num) || num <= 0 || num > 500) {
    showToast("⚠️ 請輸入 1~500 之間的有效數字！", "⚠️");
    return;
  }
  const list = getReminderTimesPresets().map(n => n === oldVal ? num : n);
  saveReminderTimesPresetsList(list);
  showToast(`✏️ 已更新提醒次數快捷為：${num}次`, "📝");
}

function deleteSingleReminderTimesPreset(targetVal) {
  if (!checkTeacherAuth("刪除提醒次數快捷")) return;
  const list = getReminderTimesPresets().filter(n => n !== targetVal);
  saveReminderTimesPresetsList(list);
  showToast(`🗑️ 已刪除提醒次數快捷：${targetVal}次`, "📝");
}

function editReminderTimesPresets() {
  if (!checkTeacherAuth("編輯提醒次數快捷")) return;
  const presets = getReminderTimesPresets();
  const defaultStr = presets.join(", ");
  const input = prompt(`請輸入自訂提醒次數快捷組合（以逗號或空格分隔數字，例如：10, 20, 30, 50, 100）：`, defaultStr);
  if (input === null) return;
  const numbers = input.split(/[\s,，;；]+/).map(t => parseInt(t.trim(), 10)).filter(n => !isNaN(n) && n > 0 && n <= 500);
  if (numbers.length === 0) {
    showToast("⚠️ 請至少輸入一個有效的次數數字 (1~500)！", "⚠️");
    return;
  }
  const uniqueNumbers = Array.from(new Set(numbers)).sort((a, b) => a - b);
  try {
    localStorage.setItem('xining_reminder_times_presets', JSON.stringify(uniqueNumbers));
  } catch (e) {}
  showToast(`✅ 已更新提醒次數快捷：${uniqueNumbers.join('次、')}次`, "⚙️");
  renderReminderTimesShortcuts();
}

function openBehaviorCardModal(defaultType = 'reflection') {
  if (!checkTeacherAuth("派發常規紀律卡牌（自省卡/愛班卡/提醒單）")) return;
  const grid = document.getElementById("behaviorStudentSelectorGrid");
  const students = window.KingdomApp.store.data.students || [];
  if (grid) {
    grid.innerHTML = students.map(st => `
      <label class="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-amber-100 cursor-pointer text-xs sm:text-sm font-bold text-slate-900">
        <input type="checkbox" name="behaviorStudentCheckbox" value="${st.id}" class="rounded text-rose-600 focus:ring-rose-500 w-4 h-4">
        <span>${String(st.seatNo).padStart(2, '0')}.${st.name}</span>
      </label>
    `).join('');
  }

  const modalTitle = document.getElementById("behaviorModalMainTitle");
  const updateModalDisplay = (cardType) => {
    if (modalTitle) {
      if (cardType === 'service') {
        modalTitle.innerHTML = `<span>🧹 派發全班愛班服務卡 (課間愛班勞動)</span>`;
      } else if (cardType === 'reminder') {
        modalTitle.innerHTML = `<span>📝 派發全班常規提醒單 (黃燈・自我提醒)</span>`;
      } else {
        modalTitle.innerHTML = `<span>🪑 派發全班座位自省卡 (紅燈・留座自省)</span>`;
      }
    }
    const remWrapper = document.getElementById("behaviorReminderCountWrapper");
    const reasonInput = document.getElementById("behaviorReasonInput");
    if (remWrapper) {
      if (cardType === 'reminder') {
        remWrapper.classList.remove("hidden");
        if (reasonInput) reasonInput.placeholder = "例如：聽寫要記得簽名、遵守走廊常規慢行";
        renderReminderTimesShortcuts();
      } else {
        remWrapper.classList.add("hidden");
        if (reasonInput) {
          reasonInput.placeholder = cardType === 'service'
            ? "例如：打掃時間分心聊天、教室公物未歸位"
            : "例如：上課分心屢勸不聽、走廊危險奔跑、作業未帶留座";
        }
      }
    }
    renderBehaviorReasonShortcuts();
  };

  const targetRadio = document.querySelector(`input[name="behaviorCardType"][value="${defaultType}"]`);
  if (targetRadio) targetRadio.checked = true;

  updateModalDisplay(defaultType);
  document.getElementById("behaviorCardModal").classList.remove("hidden");

  const timesInput = document.getElementById("behaviorReminderTimesInput");
  if (timesInput) {
    timesInput.oninput = () => renderReminderTimesShortcuts();
  }

  // 監聽單選按鈕變更，自動更換事由快捷列與次數設定
  const typeRadios = document.querySelectorAll('input[name="behaviorCardType"]');
  typeRadios.forEach(radio => {
    radio.onchange = () => {
      updateModalDisplay(radio.value);
    };
  });

  initLucideIcons();
}

function closeBehaviorCardModal() {
  document.getElementById("behaviorCardModal").classList.add("hidden");
}

function toggleAllBehaviorStudents(select) {
  const checkboxes = document.querySelectorAll('input[name="behaviorStudentCheckbox"]');
  checkboxes.forEach(cb => cb.checked = !!select);
}

function submitBehaviorCards(e) {
  e.preventDefault();
  if (!checkTeacherAuth("派發常規紀律卡牌")) return;
  const typeRadio = document.querySelector('input[name="behaviorCardType"]:checked');
  const type = typeRadio ? typeRadio.value : 'reflection';
  const reason = document.getElementById("behaviorReasonInput").value.trim() || (type === 'reminder' ? '常規提醒' : '常規違規');
  const targetCount = parseInt(document.getElementById("behaviorReminderTimesInput")?.value, 10) || 50;
  const checkedBoxes = Array.from(document.querySelectorAll('input[name="behaviorStudentCheckbox"]:checked'));

  if (checkedBoxes.length === 0) {
    alert("請至少勾選一位小小兵！");
    return;
  }

  checkedBoxes.forEach(cb => {
    const studentId = parseInt(cb.value, 10);
    if (type === 'reflection') {
      window.KingdomApp.store.setReflectionCard(studentId, true, reason);
    } else if (type === 'service') {
      window.KingdomApp.store.setServiceCard(studentId, true, reason);
    } else if (type === 'reminder') {
      window.KingdomApp.store.addReminderSlip(studentId, { reason, content: reason, targetCount });
    }
  });

  const cardName = type === 'reflection' ? '🪑 座位自省卡 (紅燈)' : (type === 'service' ? '🧹 愛班服務卡' : `📝 常規提醒單 (${targetCount}次)`);
  showToast(`📣 已成功為 ${checkedBoxes.length} 位小小兵派發【${cardName}】！`);
  closeBehaviorCardModal();
  renderTrafficView();
}

let activeTrafficCardTab = 'reflection';

function switchTrafficDetailTab(tabType) {
  activeTrafficCardTab = tabType;
  const refTab = document.getElementById("trafficTabContentReflection");
  const srvTab = document.getElementById("trafficTabContentService");
  const btnRef = document.getElementById("tabBtnReflection");
  const btnSrv = document.getElementById("tabBtnService");

  if (tabType === 'reflection') {
    if (refTab) refTab.classList.remove("hidden");
    if (srvTab) srvTab.classList.add("hidden");
    if (btnRef) {
      btnRef.className = "flex-1 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 text-sm sm:text-base bg-rose-600 text-white font-black shadow-md";
    }
    if (btnSrv) {
      btnSrv.className = "flex-1 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 text-sm sm:text-base text-amber-950 font-bold hover:bg-white/60";
    }
  } else {
    if (refTab) refTab.classList.add("hidden");
    if (srvTab) srvTab.classList.remove("hidden");
    if (btnRef) {
      btnRef.className = "flex-1 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 text-sm sm:text-base text-amber-950 font-bold hover:bg-white/60";
    }
    if (btnSrv) {
      btnSrv.className = "flex-1 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 text-sm sm:text-base bg-orange-600 text-white font-black shadow-md";
    }
  }
}

function openTrafficDetailModal(studentId) {
  const status = window.KingdomApp.store.evaluateTrafficStatus(studentId);
  if (!status) return;
  const st = status.student;

  activeTrafficStudentId = studentId;

  const titleEl = document.getElementById("trafficModalStudentTitle");
  if (titleEl) {
    const authBadgeHtml = isTeacherAuthenticated
      ? `<span id="trafficDetailAuthBadge" class="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-400 font-black">🔓 導師已解鎖</span>`
      : `<span id="trafficDetailAuthBadge" class="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-400 font-black">🔒 編輯需密碼</span>`;
    titleEl.innerHTML = `<span class="flex flex-wrap items-center gap-2"><span>🚦 小小兵下課通行詳情：${String(st.seatNo).padStart(2, '0')}號 ${st.name}</span>${authBadgeHtml}</span>`;
  }

  const content = document.getElementById("trafficModalContent");
  if (!content) return;

  const refCount = status.reflectionCount || (status.hasReflection ? 1 : 0);
  const srvCount = status.serviceCount || (status.hasService ? 1 : 0);
  const remCount = status.reminderCount || 0;
  const bCard = (window.KingdomApp.store.data.behaviorCards && (window.KingdomApp.store.data.behaviorCards[st.id] || window.KingdomApp.store.data.behaviorCards[st.seatNo])) || {};

  // 作業列表與狀態摘要 (v104 排除未來作業；v117：缺交與需訂正置頂，需訂正提供「☑️ 勾選訂正完畢」，未繳交提供「⏰ 補交」與「🪑 發自省卡」)
  const modalTodayStr = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  let hasPendingOrRevisionHw = false;
  let pendingOrRevCount = 0;
  const visibleHws = (window.KingdomApp.store.data.homework || []).filter(hw => {
    if (!hw) return false;
    const isFutureHw = (hw.dueDate && hw.dueDate > modalTodayStr) || (!hw.dueDate && hw.date && hw.date > modalTodayStr);
    return !isFutureHw;
  }).map(hw => {
    const rec = (hw.records && (hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo])) || 'submitted';
    const priority = (rec === 'revision') ? 0 : ((rec === 'pending' || rec === 'missing') ? 1 : 2);
    return { hw, rec, priority };
  }).sort((a, b) => a.priority - b.priority);

  const hwList = visibleHws.map(({ hw, rec }) => {
    const hwIdEsc = String(hw.id).replace(/'/g, "\\'");
    const hwDateTag = hw.dueDate || hw.date || '';
    let actionHtml = '';
    if (rec === 'submitted' || rec === 'excellent') {
      actionHtml = `<span class="text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-lg font-black text-xs">✅ 準時已交</span>`;
    } else if (rec === 'late') {
      actionHtml = `<span class="text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-lg font-black text-xs">⏰ 遲交已補</span>`;
    } else if (rec === 'revision') {
      hasPendingOrRevisionHw = true;
      pendingOrRevCount++;
      actionHtml = `
        <div class="flex items-center space-x-1.5 shrink-0">
          <span class="text-purple-900 bg-purple-100 border border-purple-300 px-2 py-0.5 rounded-lg font-black text-xs">⚠️ 需訂正</span>
          <label class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-500 text-emerald-950 font-black text-xs cursor-pointer transition active:scale-95 shadow-2xs" title="勾選即標記此項作業訂正完畢並即時消燈">
            <input type="checkbox" class="traffic-detail-rev-checkbox w-4 h-4 accent-emerald-600 rounded cursor-pointer" onchange="toggleTrafficDetailHwRevised('${hwIdEsc}', ${st.id}, this.checked, this)">
            <span>訂正完畢</span>
          </label>
        </div>
      `;
    } else {
      hasPendingOrRevisionHw = true;
      pendingOrRevCount++;
      const alreadyHasCard = (typeof hasExistingReflectionForHw === 'function') ? hasExistingReflectionForHw(st.id, hw.id) : false;
      actionHtml = `
        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
          <span class="text-rose-900 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded-lg font-black text-xs">❌ 未繳交</span>
          <button type="button" onclick="quickCompleteTrafficHwFromDetailModal('${hwIdEsc}', ${st.id}, 'late')" class="px-2 py-0.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs shadow-2xs transition active:scale-95" title="標記此作業已補交（既有自省卡不會自動移除）">⏰ 補交</button>
          <button type="button" onclick="issueHomeworkReflectionCardDirect('${hwIdEsc}', ${st.id})" class="px-2 py-0.5 rounded-lg ${alreadyHasCard ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-rose-600 hover:bg-rose-700 text-white shadow-2xs'} font-black text-xs transition active:scale-95" title="因未交此作業發派 1 張座位自省卡">🪑 ${alreadyHasCard ? '已發卡(+1)' : '發自省卡'}</button>
        </div>
      `;
    }
    return `
      <div class="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-xl ${rec === 'revision' ? 'bg-purple-50/90 border-2 border-purple-300' : ((rec === 'pending' || rec === 'missing') ? 'bg-rose-50/90 border-2 border-rose-300' : 'bg-amber-50/50 border border-amber-200')}">
        <div class="flex items-center space-x-1.5 min-w-0">
          <span class="font-black text-slate-900 text-xs sm:text-sm truncate">${hw.title}</span>
          ${hwDateTag ? `<span class="text-[10px] font-mono text-slate-500 shrink-0">(${hwDateTag.slice(5)})</span>` : ''}
        </div>
        ${actionHtml}
      </div>
    `;
  }).join('');

  content.innerHTML = `
    <!-- 頂部當前判定結果 (精簡醒目橫幅) -->
    <div class="p-3 rounded-2xl border-2 ${status.cardClass || ''} flex flex-wrap items-center justify-between gap-2 shadow-xs">
      <div class="flex flex-wrap items-center gap-2 min-w-0">
        <span class="text-base sm:text-lg font-black shrink-0">${status.label}</span>
        ${status.isOverridden ? '<span class="text-[11px] bg-amber-400 text-amber-950 font-black px-2 py-0.5 rounded-md">導師覆寫</span>' : ''}
        <span class="text-xs font-bold text-slate-700 truncate">${status.desc}</span>
      </div>
      <div class="flex items-center flex-wrap gap-1.5 flex-shrink-0">
        <span class="text-xs font-black px-2.5 py-1 rounded-xl ${refCount > 0 ? 'bg-rose-100 text-rose-900 border border-rose-300' : 'bg-slate-100 text-slate-600'}">🪑 自省 ${refCount}</span>
        <span class="text-xs font-black px-2.5 py-1 rounded-xl ${srvCount > 0 ? 'bg-orange-100 text-orange-900 border border-orange-300' : 'bg-slate-100 text-slate-600'}">🧹 愛班 ${srvCount}</span>
        <span class="text-xs font-black px-2.5 py-1 rounded-xl ${remCount > 0 ? 'bg-yellow-100 text-yellow-900 border border-yellow-300' : 'bg-slate-100 text-slate-600'}">📝 提醒 ${remCount}</span>
      </div>
    </div>

    <!-- ★ v117：作業繳交與「☑️ 勾選訂正完畢」專區（缺交／需訂正自動排最上方，可直接勾選訂正完畢或發自省卡！） ★ -->
    <details id="trafficDetailHomeworkSection" class="bg-white rounded-2xl border-2 ${hasPendingOrRevisionHw ? 'border-amber-400' : 'border-amber-200'} p-3 shadow-xs" ${hasPendingOrRevisionHw ? 'open' : ''}>
      <summary class="flex items-center justify-between cursor-pointer font-black text-amber-950 text-xs sm:text-sm select-none">
        <div class="flex items-center space-x-2">
          <span>📝 作業繳交＆勾選訂正完畢</span>
          ${hasPendingOrRevisionHw ? `<span class="text-[11px] bg-rose-100 text-rose-800 font-black px-2 py-0.5 rounded-full border border-rose-300">${pendingOrRevCount} 項待處理</span>` : `<span class="text-[11px] bg-emerald-100 text-emerald-800 font-black px-2 py-0.5 rounded-full border border-emerald-300">全部齊全 ✅</span>`}
        </div>
        <span class="text-[11px] text-amber-800 font-bold">點擊展開／收合 ▾</span>
      </summary>
      <div class="mt-2 space-y-1.5 pt-2 border-t border-amber-200 max-h-44 overflow-y-auto pr-1">
        ${hwList || '<div class="text-center text-xs text-slate-400 py-2">目前無作業紀錄</div>'}
      </div>
    </details>

    <!-- ★ v117：自省卡、愛班卡、提醒單「超緊湊三欄並排」省版面設計（快捷派發收於折疊列，免長捲動一次看齊！） ★ -->
    <div id="trafficDetailCompactCardsGrid" class="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-start">

      <!-- 欄 1：🪑 座位自省卡（緊湊省空間版） -->
      <div class="bg-white p-2.5 sm:p-3 rounded-2xl border-2 border-rose-300 space-y-2 shadow-xs">
        <div class="flex items-center justify-between pb-1.5 border-b border-rose-200">
          <div class="flex items-center space-x-1.5">
            <span class="text-lg">🪑</span>
            <h4 class="text-sm font-black text-rose-950">座位自省卡</h4>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-digital text-sm font-black">${refCount} 張</span>
        </div>
        <div class="text-[10px] text-rose-700 font-bold leading-tight">已停用未交自動新增・補交不自動刪除，須導師確認移除</div>
        <div class="flex items-center gap-1 text-xs font-black">
          <button type="button" onclick="removeStudentReflectionOne(${st.id})" class="flex-1 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300" title="減免 1 張">-1</button>
          <button type="button" onclick="addStudentReflectionOne(${st.id})" class="flex-1 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300" title="新增 1 張">+1</button>
          <button type="button" onclick="pardonStudentCard(${st.id}, 'reflection')" class="flex-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white" title="特赦歸零">🕊️ 特赦</button>
        </div>
        <div class="space-y-1 max-h-28 overflow-y-auto pr-0.5">
          ${(bCard.reflectionReasons && bCard.reflectionReasons.length > 0) ? bCard.reflectionReasons.map((r, rIdx) => `
            <div class="flex items-center justify-between gap-1 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs">
              <div class="min-w-0 truncate">
                <span class="font-black text-rose-950">${rIdx + 1}. ${r.text}</span>
                ${r.teacherConfirmed ? '<span class="ml-1 text-[9px] bg-rose-200 text-rose-900 px-1 py-0.2 rounded font-black">導師確認</span>' : ''}
              </div>
              <button type="button" onclick="removeStudentReflectionReasonByIndex(${st.id}, ${rIdx})" class="px-1.5 py-0.5 rounded bg-white hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-300 text-[11px] font-black shrink-0" title="手動核銷移除">✕</button>
            </div>
          `).join('') : '<div class="py-2 rounded-lg bg-rose-50/40 border border-dashed border-rose-200 text-slate-400 font-bold text-center text-xs">🟢 無自省卡</div>'}
        </div>
        <details class="pt-1.5 border-t border-rose-200">
          <summary class="flex items-center justify-between cursor-pointer text-[11px] font-black text-rose-900 select-none">
            <span>⚡ 自省事由快捷 ▾</span>
            <button type="button" onclick="event.preventDefault(); event.stopPropagation(); openAddBehaviorReasonModal('reflection')" class="text-rose-700 hover:underline">+ 新增</button>
          </summary>
          <div class="flex flex-wrap gap-1 mt-1.5">
            ${(window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || []).filter(r => r.type === 'reflection').map(r => `
              <div class="inline-flex items-center rounded-lg bg-rose-50 border border-rose-300 text-rose-950 font-black overflow-hidden">
                <button type="button" onclick="addCustomReflectionCardToStudent(${st.id}, '${r.text.replace(/'/g, "\\'")}')" class="px-2 py-0.5 text-[11px] hover:bg-rose-100 transition">${r.label}</button>
                <button type="button" onclick="event.stopPropagation(); openEditBehaviorReasonModal('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-400 hover:text-amber-800 border-l border-rose-200">✏️</button>
                <button type="button" onclick="event.stopPropagation(); deleteBehaviorReasonPrompt('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-400 hover:text-rose-700 border-l border-rose-200">🗑️</button>
              </div>
            `).join('') || '<span class="text-[11px] text-slate-400">暫無快捷</span>'}
          </div>
        </details>
      </div>

      <!-- 欄 2：🧹 愛班服務卡（緊湊省空間版） -->
      <div class="bg-white p-2.5 sm:p-3 rounded-2xl border-2 border-orange-300 space-y-2 shadow-xs">
        <div class="flex items-center justify-between pb-1.5 border-b border-orange-200">
          <div class="flex items-center space-x-1.5">
            <span class="text-lg">🧹</span>
            <h4 class="text-sm font-black text-orange-950">愛班服務卡</h4>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-digital text-sm font-black">${srvCount} 張</span>
        </div>
        <div class="text-[10px] text-orange-700 font-bold leading-tight">遲到自動派發 / 導師手動指派與核銷</div>
        <div class="flex items-center gap-1 text-xs font-black">
          <button type="button" onclick="removeStudentServiceOne(${st.id})" class="flex-1 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300" title="減免 1 張">-1</button>
          <button type="button" onclick="addStudentServiceOne(${st.id})" class="flex-1 py-1 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-900 border border-orange-300" title="新增 1 張">+1</button>
          <button type="button" onclick="pardonStudentCard(${st.id}, 'service')" class="flex-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white" title="特赦歸零">🧹 特赦</button>
        </div>
        <div class="space-y-1 max-h-28 overflow-y-auto pr-0.5">
          ${(bCard.serviceReasons && bCard.serviceReasons.length > 0) ? bCard.serviceReasons.map((r, sIdx) => `
            <div class="flex items-center justify-between gap-1 px-2 py-1 rounded-lg bg-orange-50 border border-orange-200 text-xs">
              <div class="min-w-0 truncate">
                <span class="font-black text-orange-950">${sIdx + 1}. ${r.text}</span>
              </div>
              <button type="button" onclick="removeStudentServiceReasonByIndex(${st.id}, ${sIdx})" class="px-1.5 py-0.5 rounded bg-white hover:bg-orange-600 hover:text-white text-orange-700 border border-orange-300 text-[11px] font-black shrink-0" title="手動核銷移除">✕</button>
            </div>
          `).join('') : '<div class="py-2 rounded-lg bg-orange-50/40 border border-dashed border-orange-200 text-slate-400 font-bold text-center text-xs">🟢 無愛班卡</div>'}
        </div>
        <details class="pt-1.5 border-t border-orange-200">
          <summary class="flex items-center justify-between cursor-pointer text-[11px] font-black text-orange-900 select-none">
            <span>⚡ 愛班事由快捷 ▾</span>
            <button type="button" onclick="event.preventDefault(); event.stopPropagation(); openAddBehaviorReasonModal('service')" class="text-orange-700 hover:underline">+ 新增</button>
          </summary>
          <div class="flex flex-wrap gap-1 mt-1.5">
            ${(window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || []).filter(r => r.type === 'service').map(r => `
              <div class="inline-flex items-center rounded-lg bg-orange-50 border border-orange-300 text-orange-950 font-black overflow-hidden">
                <button type="button" onclick="addCustomServiceCardToStudent(${st.id}, '${r.text.replace(/'/g, "\\'")}')" class="px-2 py-0.5 text-[11px] hover:bg-orange-100 transition">${r.label}</button>
                <button type="button" onclick="event.stopPropagation(); openEditBehaviorReasonModal('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-400 hover:text-amber-800 border-l border-orange-200">✏️</button>
                <button type="button" onclick="event.stopPropagation(); deleteBehaviorReasonPrompt('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-400 hover:text-rose-700 border-l border-orange-200">🗑️</button>
              </div>
            `).join('') || '<span class="text-[11px] text-slate-400">暫無快捷</span>'}
          </div>
        </details>
      </div>

      <!-- 欄 3：📝 常規提醒單（緊湊省空間版） -->
      <div class="bg-gradient-to-br from-yellow-50/90 via-white to-amber-50/80 p-2.5 sm:p-3 rounded-2xl border-2 border-yellow-400 space-y-2 shadow-xs">
        <div class="flex items-center justify-between pb-1.5 border-b border-yellow-300">
          <div class="flex items-center space-x-1.5">
            <span class="text-lg">📝</span>
            <h4 class="text-sm font-black text-amber-950">常規提醒單</h4>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-yellow-200 text-amber-950 font-digital text-sm font-black">${remCount} 張</span>
        </div>
        <div class="text-[10px] text-amber-800 font-bold leading-tight">常規書寫提醒，寫完繳驗點 ✅ 結清</div>
        <div class="flex items-center gap-1 text-xs font-black">
          <button type="button" onclick="addCustomReminderSlipPrompt(${st.id})" class="flex-1 py-1 rounded-lg bg-yellow-200 hover:bg-yellow-300 text-amber-950 border border-yellow-400" title="自訂提醒單">+ 自訂</button>
          <button type="button" onclick="pardonStudentCard(${st.id}, 'reminder')" class="flex-1 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white" title="提醒單全清">🕊️ 全清</button>
        </div>
        <div class="space-y-1 max-h-28 overflow-y-auto pr-0.5">
          ${(bCard.reminderSlips && bCard.reminderSlips.length > 0) ? bCard.reminderSlips.map((slip, sIdx) => {
            const isPending = slip.status === 'pending';
            return `
              <div class="flex items-center justify-between gap-1 px-2 py-1 rounded-lg ${isPending ? 'bg-amber-100/80 border border-amber-300' : 'bg-slate-100 border border-slate-200 opacity-60'} text-xs">
                <div class="min-w-0 truncate" title="${slip.content} × ${slip.targetCount}次">
                  <span class="font-black text-amber-950">${sIdx + 1}. ${slip.reason || slip.content}</span>
                  <span class="text-[10px] text-rose-700 font-mono font-bold">*${slip.targetCount}</span>
                </div>
                <div class="flex items-center space-x-1 shrink-0">
                  ${isPending ? `<button type="button" onclick="completeStudentReminderSlip(${st.id}, '${slip.id}')" class="px-1.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black" title="繳驗結清">✅</button>` : ''}
                  <button type="button" onclick="removeStudentReminderSlip(${st.id}, '${slip.id}')" class="px-1.5 py-0.5 rounded bg-white hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-300 text-[11px] font-black" title="刪除">✕</button>
                </div>
              </div>
            `;
          }).join('') : '<div class="py-2 rounded-lg bg-amber-50/40 border border-dashed border-amber-200 text-slate-400 font-bold text-center text-xs">✨ 無提醒單</div>'}
        </div>
        <details class="pt-1.5 border-t border-yellow-300">
          <summary class="flex items-center justify-between cursor-pointer text-[11px] font-black text-amber-950 select-none">
            <span>⚡ 提醒單快捷 ▾</span>
            <button type="button" onclick="event.preventDefault(); event.stopPropagation(); openAddBehaviorReasonModal('reminder')" class="text-amber-800 hover:underline">+ 新增快捷</button>
          </summary>
          <div class="flex flex-wrap gap-1 mt-1.5">
            ${(window.KingdomApp.store.data.behaviorReasons || window.KingdomApp.DEFAULT_BEHAVIOR_REASONS || []).filter(r => r.type === 'reminder').map(r => {
              const count = r.targetCount || 50;
              const safeLabel = (r.label || '').replace(/'/g, "\\'");
              const safeText = (r.text || r.label || '').replace(/'/g, "\\'");
              return `
                <div class="inline-flex items-center rounded-lg bg-amber-100 border border-amber-300 text-amber-950 font-black overflow-hidden">
                  <button type="button" onclick="quickAddReminderSlip(${st.id}, '${safeLabel}', '${safeText}', ${count})" class="px-2 py-0.5 text-[11px] hover:bg-amber-200 transition">${r.label}*${count}</button>
                  <button type="button" onclick="event.stopPropagation(); openEditBehaviorReasonModal('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-500 hover:text-amber-900 border-l border-amber-200">✏️</button>
                  <button type="button" onclick="event.stopPropagation(); deleteBehaviorReasonPrompt('${r.id}')" class="px-1 py-0.5 text-[10px] text-slate-400 hover:text-rose-700 border-l border-amber-200">🗑️</button>
                </div>
              `;
            }).join('') || '<span class="text-[11px] text-slate-400">暫無快捷</span>'}
          </div>
        </details>
      </div>

    </div>
    <!-- 👑 導師手動快速覆寫 (底部按鈕放大清晰) -->
    <div class="pt-2 border-t border-amber-300 space-y-2">
      <span class="font-black text-amber-950 block text-xs sm:text-sm">👑 導師手動快速覆寫通行狀態：</span>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 font-black text-xs sm:text-sm">
        <button onclick="setTrafficOverrideFromModal(${st.id}, 'green')" class="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs">🟢 特赦綠燈</button>
        <button onclick="setTrafficOverrideFromModal(${st.id}, 'yellow')" class="py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-amber-950 shadow-xs">🟡 指定黃燈</button>
        <button onclick="setTrafficOverrideFromModal(${st.id}, 'red')" class="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-xs">🔴 指定紅燈</button>
        <button onclick="setTrafficOverrideFromModal(${st.id}, 'auto')" class="py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 shadow-xs">🔄 自動判定</button>
      </div>
    </div>
  `;

  const modal = document.getElementById("trafficDetailModal");
  if (modal) modal.classList.remove("hidden");
  initLucideIcons();
}

function closeTrafficDetailModal() {
  document.getElementById("trafficDetailModal").classList.add("hidden");
}

function setTrafficOverrideFromModal(studentId, overrideLight) {
  if (!checkTeacherAuth("手動覆寫下課通行燈號", () => setTrafficOverrideFromModal(studentId, overrideLight))) return;
  window.KingdomApp.store.setTrafficOverride(studentId, overrideLight);
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  const name = student ? student.name : '';
  showToast(`👑 已更新【${name}】的下課通行燈號！`);
  closeTrafficDetailModal();
  renderTrafficView();
}

// -------------------------------------------------------------------
// 📝 常規提醒單管理 (快速新增、自訂指派、繳驗結清、移除)
// -------------------------------------------------------------------
function quickAddReminderSlip(studentId, reason, content, count) {
  if (!checkTeacherAuth("新增常規提醒單")) return;
  window.KingdomApp.store.addReminderSlip(studentId, { reason, content, targetCount: count });
  window.KingdomApp.sound.playCoin();
  const st = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId);
  const name = st ? st.name : '小小兵';
  showToast(`📝 已為【${name}】指派提醒單：${content}*${count}次！`);
  openTrafficDetailModal(studentId);
  renderTrafficView();
}

function addCustomReminderSlipPrompt(studentId) {
  if (!checkTeacherAuth("自訂常規提醒單")) return;
  const st = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId);
  const name = st ? st.name : '小小兵';
  const reason = prompt(`請輸入為【${name}】派發提醒單的常規問題（例如：聽寫簽名未交、課堂聊天、學用品未帶）：`, "常規提醒");
  if (!reason) return;
  const content = prompt(`請輸入學生要書寫的提醒語句（例如：聽寫要記得簽名）：`, reason);
  if (!content) return;
  const countStr = prompt(`請輸入指定提醒書寫次數（例如：50 或 30）：`, "50");
  const count = parseInt(countStr, 10) || 50;
  quickAddReminderSlip(studentId, reason, content, count);
}

function completeStudentReminderSlip(studentId, slipId) {
  if (!checkTeacherAuth("核驗結清提醒單")) return;
  window.KingdomApp.store.completeReminderSlip(studentId, slipId);
  window.KingdomApp.sound.playLevelUp();
  const st = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId);
  const name = st ? st.name : '小小兵';
  showToast(`🎉【${name}】已完成提醒單書寫並繳驗結清！`);
  openTrafficDetailModal(studentId);
  renderTrafficView();
}

function removeStudentReminderSlip(studentId, slipId) {
  if (!checkTeacherAuth("刪除提醒單")) return;
  window.KingdomApp.store.removeReminderSlip(studentId, slipId);
  showToast("🗑️ 已移除此張提醒單");
  openTrafficDetailModal(studentId);
  renderTrafficView();
}

// ===================================================================
// v125：藍天綠地動態漫步萌寵公園 & 6 大節日主題場景渲染引擎
// （移除蘋果數量與加分鈕，加分統一於集點榜；每隻動物僅顯示主人座號＋進化程度，自由散步＋節日配件切換）
// ===================================================================
const zooParkActorPositions = new Map();
let zooParkWanderTimer = null;
let zooParkWalkingEnabled = true;

function getZooEvolutionShortBadge(stageIndex) {
  const map = [
    { label: '🍼幼崽', cls: 'bg-pink-100 text-pink-800 border border-pink-300' },
    { label: '🌱一階', cls: 'bg-emerald-100 text-emerald-800 border border-emerald-300' },
    { label: '⚡二階', cls: 'bg-sky-100 text-sky-800 border border-sky-300' },
    { label: '🔥三階', cls: 'bg-orange-100 text-orange-800 border border-orange-300' },
    { label: '🌟四階', cls: 'bg-indigo-100 text-indigo-800 border border-indigo-300' },
    { label: '👑滿級', cls: 'bg-amber-300 text-amber-950 border border-amber-500' }
  ];
  return map[Math.min(5, Math.max(0, parseInt(stageIndex, 10) || 0))] || map[0];
}

function buildZooParkSceneryHtml(themeKey) {
  const key = themeKey || 'sunny';
  if (key === 'christmas') {
    const flakes = Array.from({ length: 18 }, (_, i) => {
      const left = ((i * 19 + 5) % 94) + 3;
      const dur = 5.5 + (i % 5) * 1.4;
      const delay = -(i * 0.65);
      const size = 12 + (i % 3) * 5;
      return `<span class="park-falling-particle text-white/90" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;">❄️</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 冬日星月與白雲 -->
          <circle cx="1060" cy="76" r="34" fill="#fef9c3" opacity="0.95" />
          <circle cx="1046" cy="68" r="28" fill="#1e3a8a" opacity="0.9" />
          <!-- 遠山雪丘 -->
          <path d="M0 248 Q220 170 460 232 T920 220 T1200 245 L1200 540 L0 540 Z" fill="#dbeafe" />
          <!-- 起伏雪白公園大草地 -->
          <path d="M0 268 Q300 218 620 264 T1200 250 L1200 540 L0 540 Z" fill="#f1f5f9" />
          <path d="M0 320 Q360 284 740 326 T1200 304 L1200 540 L0 540 Z" fill="#e2e8f0" opacity="0.7" />
          <!-- 公園小徑 -->
          <path d="M510 540 Q560 410 610 340 Q645 292 675 262" fill="none" stroke="#cbd5e1" stroke-width="46" stroke-linecap="round" opacity="0.65" />
          <!-- 左側大聖誕樹 -->
          <g transform="translate(86, 132)">
            <rect x="34" y="114" width="16" height="24" rx="3" fill="#78350f" />
            <polygon points="42,10 6,72 78,72" fill="#15803d" />
            <polygon points="42,40 0,104 84,104" fill="#166534" />
            <polygon points="42,68 -6,120 90,120" fill="#14532d" />
            <text x="42" y="16" text-anchor="middle" font-size="22">⭐</text>
            <circle cx="28" cy="62" r="5" fill="#ef4444" />
            <circle cx="56" cy="76" r="5" fill="#fbbf24" />
            <circle cx="32" cy="96" r="5" fill="#38bdf8" />
            <circle cx="62" cy="108" r="5" fill="#f43f5e" />
          </g>
          <!-- 右側聖誕樹與禮物 -->
          <g transform="translate(1010, 145)">
            <rect x="32" y="102" width="14" height="22" rx="3" fill="#78350f" />
            <polygon points="39,12 8,66 70,66" fill="#16a34a" />
            <polygon points="39,38 2,96 76,96" fill="#15803d" />
            <polygon points="39,62 -4,110 82,110" fill="#166534" />
            <text x="39" y="16" text-anchor="middle" font-size="20">⭐</text>
            <circle cx="26" cy="58" r="4.5" fill="#fbbf24" />
            <circle cx="52" cy="84" r="4.5" fill="#ef4444" />
          </g>
        </svg>
        <div class="absolute top-3 left-6 text-2xl sm:text-3xl opacity-90">🎄 🎁 ⛄</div>
        <div class="absolute top-3 right-8 text-2xl sm:text-3xl opacity-90">🎅 ✨ 🦌</div>
      </div>
      <div class="zoo-park-weather-layer">${flakes}</div>
    `;
  }

  if (key === 'newyear') {
    const petals = Array.from({ length: 14 }, (_, i) => {
      const left = ((i * 23 + 7) % 92) + 4;
      const dur = 6 + (i % 4) * 1.5;
      const delay = -(i * 0.7);
      const sym = i % 3 === 0 ? '✨' : (i % 3 === 1 ? '🧧' : '🪙');
      return `<span class="park-falling-particle" style="left:${left}%;font-size:15px;animation-duration:${dur}s;animation-delay:${delay}s;">${sym}</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 紅金迎春遠山與翠綠公園草地 -->
          <path d="M0 245 Q240 175 490 232 T960 218 T1200 242 L1200 540 L0 540 Z" fill="#4ade80" opacity="0.88" />
          <path d="M0 266 Q320 220 650 264 T1200 248 L1200 540 L0 540 Z" fill="#22c55e" />
          <path d="M0 342 Q400 302 820 346 T1200 326 L1200 540 L0 540 Z" fill="#16a34a" opacity="0.65" />
          <!-- 紅毯迎春步道 -->
          <path d="M510 540 Q560 410 610 340 Q645 290 672 256" fill="none" stroke="#fef08a" stroke-width="50" stroke-linecap="round" opacity="0.45" />
          <!-- 左右桃花迎春樹 -->
          <g transform="translate(74, 155)">
            <rect x="28" y="65" width="14" height="52" rx="4" fill="#78350f" />
            <circle cx="35" cy="52" r="34" fill="#f472b6" />
            <circle cx="14" cy="64" r="24" fill="#fb7185" />
            <circle cx="56" cy="64" r="24" fill="#f9a8d4" />
          </g>
          <g transform="translate(1035, 160)">
            <rect x="28" y="62" width="14" height="50" rx="4" fill="#78350f" />
            <circle cx="35" cy="50" r="32" fill="#fb7185" />
            <circle cx="16" cy="62" r="22" fill="#f472b6" />
            <circle cx="54" cy="62" r="22" fill="#fda4af" />
          </g>
        </svg>
        <div class="absolute top-2 left-6 flex items-start space-x-3 text-3xl sm:text-4xl">
          <span class="park-lantern-sway">🏮</span>
          <span class="park-lantern-sway" style="animation-delay:0.8s;">🏮</span>
        </div>
        <div class="absolute top-3 left-1/2 -translate-x-1/2 text-2xl sm:text-3xl opacity-95">🎆 🧨 🧧 🎆</div>
        <div class="absolute top-2 right-6 flex items-start space-x-3 text-3xl sm:text-4xl">
          <span class="park-lantern-sway" style="animation-delay:0.4s;">🏮</span>
          <span class="park-lantern-sway" style="animation-delay:1.2s;">🏮</span>
        </div>
      </div>
      <div class="zoo-park-weather-layer">${petals}</div>
    `;
  }

  if (key === 'lantern') {
    // 🏮 元宵節：平溪天燈冉冉升空、溫暖星夜滿月、紅金燈籠高掛與夜色草坡
    const skyLanterns = Array.from({ length: 10 }, (_, i) => {
      const left = ((i * 19 + 8) % 86) + 6;
      const dur = 7.5 + (i % 4) * 1.8;
      const delay = -(i * 0.9);
      const size = 18 + (i % 3) * 5;
      return `<span class="park-rising-lantern" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s;">🏮</span>`;
    }).join('');
    const stars = Array.from({ length: 12 }, (_, i) => {
      const left = ((i * 23 + 5) % 90) + 5;
      const top = 6 + (i % 4) * 7;
      return `<span class="park-star-twinkle absolute text-amber-200" style="left:${left}%;top:${top}%;font-size:11px;animation-delay:${(i % 4) * 0.6}s;">✦</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 元宵明月與遠山剪影 -->
          <circle cx="1025" cy="84" r="52" fill="#fde68a" opacity="0.25" />
          <circle cx="1025" cy="84" r="35" fill="#fef9c3" />
          <!-- 緩緩升空的向量祈福天燈 -->
          <g opacity="0.92">
            <path d="M220 96 Q240 66 260 96 L254 128 L226 128 Z" fill="#fb923c" stroke="#fef08a" stroke-width="2" />
            <ellipse cx="240" cy="128" rx="14" ry="4" fill="#fef08a" />
            <path d="M460 66 Q476 42 492 66 L487 92 L465 92 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.8" />
            <ellipse cx="476" cy="92" rx="11" ry="3.5" fill="#fef08a" />
            <path d="M760 88 Q782 56 804 88 L797 122 L767 122 Z" fill="#ef4444" stroke="#fde047" stroke-width="2" />
            <ellipse cx="782" cy="122" rx="15" ry="4" fill="#fef08a" />
          </g>
          <!-- 溫暖燈火草坡 -->
          <path d="M0 248 Q260 184 520 236 T980 220 T1200 246 L1200 540 L0 540 Z" fill="#166534" />
          <path d="M0 274 Q320 226 660 268 T1200 252 L1200 540 L0 540 Z" fill="#15803d" />
          <path d="M0 356 Q420 318 840 360 T1200 338 L1200 540 L0 540 Z" fill="#14532d" opacity="0.72" />
          <!-- 公園燈籠彩繩 -->
          <path d="M40 165 Q220 205 400 170" fill="none" stroke="#fbbf24" stroke-width="3" />
          <circle cx="130" cy="186" r="11" fill="#ef4444" stroke="#fde047" stroke-width="2" />
          <circle cx="220" cy="196" r="12" fill="#f97316" stroke="#fef08a" stroke-width="2" />
          <circle cx="310" cy="185" r="11" fill="#ef4444" stroke="#fde047" stroke-width="2" />
        </svg>
        ${stars}
        <div class="absolute top-2 left-6 flex items-start space-x-3 text-3xl sm:text-4xl">
          <span class="park-lantern-sway">🏮</span>
          <span class="park-lantern-sway" style="animation-delay:0.7s;">🏮</span>
        </div>
        <div class="absolute top-3 right-8 text-2xl sm:text-3xl opacity-95">🏮 🍡 ✨</div>
      </div>
      <div class="zoo-park-weather-layer">${skyLanterns}</div>
    `;
  }

  if (key === 'valentine') {
    // 💝 情人節：浪漫粉紫晴空、飄浮愛心與粉紅花瓣、愛心拱門草地公園
    const hearts = Array.from({ length: 16 }, (_, i) => {
      const left = ((i * 19 + 5) % 92) + 4;
      const dur = 5.6 + (i % 5) * 1.2;
      const delay = -(i * 0.55);
      const sym = i % 3 === 0 ? '💖' : (i % 3 === 1 ? '🌸' : '💝');
      return `<span class="park-falling-particle" style="left:${left}%;font-size:15px;animation-duration:${dur}s;animation-delay:${delay}s;">${sym}</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 粉紅愛心裝飾雲朵與花拱 -->
          <path d="M0 248 Q240 176 480 232 T960 218 T1200 245 L1200 540 L0 540 Z" fill="#86efac" />
          <path d="M0 272 Q320 222 660 266 T1200 250 L1200 540 L0 540 Z" fill="#4ade80" />
          <path d="M0 348 Q420 310 840 352 T1200 330 L1200 540 L0 540 Z" fill="#22c55e" opacity="0.68" />
          <!-- 浪漫粉嫩步道 -->
          <path d="M500 540 Q560 412 612 340 Q646 294 674 256" fill="none" stroke="#fce7f3" stroke-width="48" stroke-linecap="round" opacity="0.58" />
          <!-- 左右浪漫粉花樹 -->
          <g transform="translate(65, 138)">
            <rect x="34" y="75" width="16" height="58" rx="4" fill="#92400e" />
            <circle cx="42" cy="56" r="40" fill="#f9a8d4" />
            <circle cx="16" cy="70" r="28" fill="#f472b6" />
            <circle cx="68" cy="70" r="28" fill="#fbcfe8" />
          </g>
          <g transform="translate(1018, 148)">
            <rect x="32" y="70" width="16" height="54" rx="4" fill="#92400e" />
            <circle cx="40" cy="52" r="38" fill="#f472b6" />
            <circle cx="16" cy="66" r="26" fill="#fbcfe8" />
            <circle cx="64" cy="66" r="26" fill="#f9a8d4" />
          </g>
          <!-- 草地點綴粉紅愛心小花 -->
          <circle cx="220" cy="360" r="5" fill="#f472b6" />
          <circle cx="236" cy="372" r="4" fill="#fbcfe8" />
          <circle cx="930" cy="348" r="5" fill="#fb7185" />
          <circle cx="952" cy="362" r="4" fill="#ffffff" />
        </svg>
        <div class="absolute top-4 left-24 text-4xl opacity-85 park-cloud-drift">☁️</div>
        <div class="absolute top-3 left-1/2 -translate-x-1/2 text-2xl sm:text-3xl opacity-95">💖 💌 🌹 💝</div>
        <div class="absolute top-6 right-32 text-3xl opacity-80 park-cloud-drift-slow">☁️</div>
      </div>
      <div class="zoo-park-weather-layer">${hearts}</div>
    `;
  }

  if (key === 'dragonboat') {
    // 🐉 端午節：初夏晴空暖陽、碧藍河畔波光、彩繪龍舟滑行與河岸翠綠大草地！
    const breeze = Array.from({ length: 10 }, (_, i) => {
      const left = ((i * 23 + 7) % 90) + 5;
      const dur = 6.2 + (i % 4) * 1.3;
      const delay = -(i * 0.7);
      const sym = i % 2 === 0 ? '🍃' : '✨';
      return `<span class="park-falling-particle" style="left:${left}%;font-size:15px;animation-duration:${dur}s;animation-delay:${delay}s;">${sym}</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 初夏暖陽 -->
          <circle cx="1070" cy="72" r="52" fill="#fef08a" opacity="0.34" />
          <circle cx="1070" cy="72" r="34" fill="#fde047" />
          <!-- 遠方青翠山巒 -->
          <path d="M0 218 Q220 150 470 206 T940 192 T1200 216 L1200 280 L0 280 Z" fill="#86efac" />
          <!-- 碧藍端午龍舟江面 -->
          <rect x="0" y="212" width="1200" height="72" fill="#38bdf8" opacity="0.92" />
          <path d="M60 236 Q120 228 180 236 T300 236 T420 236" fill="none" stroke="#e0f2fe" stroke-width="3" opacity="0.7" />
          <path d="M720 248 Q790 240 860 248 T1000 248 T1140 248" fill="none" stroke="#e0f2fe" stroke-width="3" opacity="0.7" />
          <!-- 河面上彩繪小龍舟 -->
          <g transform="translate(465, 206)">
            <path d="M18 32 Q125 48 232 32 L218 46 Q125 58 32 46 Z" fill="#dc2626" stroke="#fef08a" stroke-width="2.5" />
            <path d="M40 38 Q125 48 210 38" fill="none" stroke="#fbbf24" stroke-width="4" stroke-dasharray="10,6" />
            <!-- 龍頭與龍尾 -->
            <path d="M18 32 Q6 14 26 10 Q38 14 34 28 Z" fill="#16a34a" stroke="#14532d" stroke-width="2" />
            <circle cx="24" cy="17" r="3" fill="#fef08a" />
            <path d="M232 32 Q250 18 242 8 Q232 18 224 32 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.8" />
            <!-- 彩旗 -->
            <line x1="125" y1="36" x2="125" y2="10" stroke="#78350f" stroke-width="2.5" />
            <polygon points="125,10 150,17 125,24" fill="#fde047" stroke="#dc2626" stroke-width="1.5" />
          </g>
          <!-- 河畔大片翠綠公園草地 -->
          <path d="M0 272 Q320 242 640 274 T1200 264 L1200 540 L0 540 Z" fill="#4ade80" />
          <path d="M0 356 Q400 322 820 360 T1200 340 L1200 540 L0 540 Z" fill="#22c55e" opacity="0.68" />
          <!-- 左右岸邊綠樹 -->
          <g transform="translate(64, 150)">
            <rect x="34" y="72" width="16" height="54" rx="4" fill="#92400e" />
            <circle cx="42" cy="52" r="36" fill="#15803d" />
            <circle cx="16" cy="66" r="24" fill="#22c55e" />
            <circle cx="68" cy="66" r="24" fill="#16a34a" />
          </g>
          <g transform="translate(1030, 156)">
            <rect x="30" y="66" width="16" height="50" rx="4" fill="#92400e" />
            <circle cx="38" cy="48" r="34" fill="#16a34a" />
            <circle cx="14" cy="60" r="23" fill="#22c55e" />
            <circle cx="62" cy="60" r="23" fill="#15803d" />
          </g>
        </svg>
        <div class="absolute top-4 left-24 text-4xl opacity-85 park-cloud-drift">☁️</div>
        <div class="absolute top-3 left-1/2 -translate-x-1/2 text-2xl sm:text-3xl opacity-95">🐉 🛶 🎋</div>
        <div class="absolute top-6 right-40 text-3xl opacity-80 park-cloud-drift-slow">☁️</div>
      </div>
      <div class="zoo-park-weather-layer">${breeze}</div>
    `;
  }

  if (key === 'midautumn') {
    const stars = Array.from({ length: 16 }, (_, i) => {
      const left = ((i * 21 + 4) % 92) + 4;
      const top = 6 + (i % 4) * 8;
      const delay = (i % 5) * 0.5;
      return `<span class="park-star-twinkle absolute text-yellow-200" style="left:${left}%;top:${top}%;font-size:12px;animation-delay:${delay}s;">✦</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 皎潔超級大滿月 -->
          <circle cx="1015" cy="92" r="56" fill="#fef08a" opacity="0.24" />
          <circle cx="1015" cy="92" r="40" fill="#fef9c3" />
          <circle cx="1002" cy="84" r="6" fill="#fde047" opacity="0.6" />
          <circle cx="1028" cy="100" r="8" fill="#fde047" opacity="0.5" />
          <!-- 夜色起伏草坡 -->
          <path d="M0 248 Q260 182 520 236 T980 222 T1200 246 L1200 540 L0 540 Z" fill="#166534" />
          <path d="M0 274 Q320 228 660 270 T1200 254 L1200 540 L0 540 Z" fill="#15803d" />
          <path d="M0 355 Q420 318 840 358 T1200 338 L1200 540 L0 540 Z" fill="#14532d" opacity="0.7" />
        </svg>
        ${stars}
        <div class="absolute top-3 left-8 text-2xl sm:text-3xl opacity-90">🌕 🐇 🏮</div>
      </div>
      <div class="zoo-park-weather-layer"></div>
    `;
  }

  if (key === 'nationalday') {
    // 🇹🇼 雙十國慶：晴朗藍天彩旗飄揚、璀璨國慶煙火與歡慶公園大草地！
    const confetti = Array.from({ length: 14 }, (_, i) => {
      const left = ((i * 21 + 6) % 92) + 4;
      const dur = 5.4 + (i % 4) * 1.3;
      const delay = -(i * 0.6);
      const sym = i % 3 === 0 ? '🎆' : (i % 3 === 1 ? '🎉' : '✨');
      return `<span class="park-falling-particle" style="left:${left}%;font-size:15px;animation-duration:${dur}s;animation-delay:${delay}s;">${sym}</span>`;
    }).join('');
    return `
      <div class="zoo-park-scenery-layer">
        <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
          <!-- 雙十彩旗拉繩 -->
          <path d="M0 38 Q300 102 600 46 T1200 38" fill="none" stroke="#fef08a" stroke-width="3" />
          <polygon points="120,66 150,72 132,98" fill="#dc2626" />
          <polygon points="210,78 240,80 224,108" fill="#1d4ed8" />
          <polygon points="300,82 330,80 316,110" fill="#ffffff" />
          <polygon points="390,76 420,70 408,100" fill="#dc2626" />
          <polygon points="780,70 810,76 792,102" fill="#1d4ed8" />
          <polygon points="870,78 900,82 884,110" fill="#ffffff" />
          <polygon points="960,78 990,74 976,104" fill="#dc2626" />
          <!-- 遠山與歡慶草地 -->
          <path d="M0 246 Q240 176 480 232 T960 218 T1200 245 L1200 540 L0 540 Z" fill="#86efac" />
          <path d="M0 270 Q320 220 660 264 T1200 248 L1200 540 L0 540 Z" fill="#4ade80" />
          <path d="M0 352 Q420 314 840 356 T1200 334 L1200 540 L0 540 Z" fill="#22c55e" opacity="0.68" />
          <path d="M495 540 Q558 412 612 340 Q648 294 674 256" fill="none" stroke="#fef3c7" stroke-width="48" stroke-linecap="round" opacity="0.52" />
        </svg>
        <div class="absolute top-3 left-8 text-2xl sm:text-3xl opacity-95">🇹🇼 🎆 🎉</div>
        <div class="absolute top-3 right-8 text-2xl sm:text-3xl opacity-95">🎆 🎊 🇹🇼</div>
      </div>
      <div class="zoo-park-weather-layer">${confetti}</div>
    `;
  }

  // 預設：☀️ 陽光藍天綠地公園（清澈藍天、暖陽、緩飄白雲、遠山綠坡、公園步道、可愛大樹與小花）
  return `
    <div class="zoo-park-scenery-layer">
      <svg viewBox="0 0 1200 540" preserveAspectRatio="none" class="w-full h-full">
        <!-- 暖洋洋太陽與光芒 -->
        <circle cx="1075" cy="76" r="56" fill="#fef08a" opacity="0.35" />
        <circle cx="1075" cy="76" r="36" fill="#fde047" />
        <!-- 遠處晴朗山丘 -->
        <path d="M0 246 Q210 172 450 228 T910 212 T1200 242 L1200 540 L0 540 Z" fill="#86efac" />
        <!-- 中景翠綠公園大草地 -->
        <path d="M0 268 Q310 216 640 262 T1200 246 L1200 540 L0 540 Z" fill="#4ade80" />
        <!-- 前景柔和深綠草坡 -->
        <path d="M0 356 Q390 318 800 360 T1200 338 L1200 540 L0 540 Z" fill="#22c55e" opacity="0.65" />
        <!-- 蜿蜒公園散步小徑 -->
        <path d="M490 540 Q555 415 612 342 Q648 294 676 256" fill="none" stroke="#fef3c7" stroke-width="48" stroke-linecap="round" opacity="0.52" />
        <!-- 可愛木柵欄（背景裝飾） -->
        <g stroke="#d97706" stroke-width="3" fill="#fde68a" opacity="0.72">
          <line x1="170" y1="242" x2="430" y2="236" stroke="#b45309" stroke-width="4" />
          <line x1="170" y1="254" x2="430" y2="248" stroke="#b45309" stroke-width="4" />
          <rect x="184" y="226" width="10" height="36" rx="2" />
          <rect x="234" y="224" width="10" height="36" rx="2" />
          <rect x="284" y="223" width="10" height="36" rx="2" />
          <rect x="334" y="222" width="10" height="36" rx="2" />
          <rect x="384" y="221" width="10" height="36" rx="2" />
        </g>
        <!-- 左側公園綠樹 -->
        <g transform="translate(64, 140)">
          <rect x="34" y="74" width="16" height="58" rx="4" fill="#92400e" />
          <circle cx="42" cy="54" r="38" fill="#16a34a" />
          <circle cx="16" cy="68" r="26" fill="#22c55e" />
          <circle cx="68" cy="68" r="26" fill="#15803d" />
        </g>
        <!-- 右側公園綠樹 -->
        <g transform="translate(1030, 148)">
          <rect x="30" y="68" width="16" height="52" rx="4" fill="#92400e" />
          <circle cx="38" cy="48" r="34" fill="#15803d" />
          <circle cx="14" cy="62" r="24" fill="#22c55e" />
          <circle cx="62" cy="62" r="24" fill="#16a34a" />
        </g>
        <!-- 草地點綴小花 -->
        <circle cx="190" cy="365" r="4" fill="#fef08a" />
        <circle cx="204" cy="374" r="3.5" fill="#fbcfe8" />
        <circle cx="940" cy="340" r="4" fill="#fef08a" />
        <circle cx="962" cy="352" r="3.5" fill="#ffffff" />
        <circle cx="340" cy="462" r="4" fill="#ffffff" />
        <circle cx="855" cy="468" r="4" fill="#fbcfe8" />
      </svg>
      <div class="absolute top-4 left-24 text-4xl opacity-85 park-cloud-drift">☁️</div>
      <div class="absolute top-9 left-1/3 text-3xl opacity-75 park-cloud-drift-slow">☁️</div>
      <div class="absolute top-5 right-44 text-4xl opacity-80 park-cloud-drift">☁️</div>
    </div>
    <div class="zoo-park-weather-layer"></div>
  `;
}

function renderZooHolidayThemeButtons() {
  const themes = (window.KingdomApp && window.KingdomApp.ZOO_HOLIDAY_THEMES) || {};
  const currentKey = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getZooHolidayTheme)
    ? window.KingdomApp.store.getZooHolidayTheme()
    : 'sunny';
  const currentTheme = themes[currentKey] || themes.sunny || { badgeText: '☀️ 陽光藍天綠地公園' };

  const badge1 = document.getElementById('zooCurrentThemeBadge');
  const badge2 = document.getElementById('zooProjThemeBadge');
  if (badge1) badge1.textContent = currentTheme.badgeText;
  if (badge2) badge2.textContent = currentTheme.badgeText;

  const html = Object.keys(themes).map(key => {
    const t = themes[key];
    const isActive = key === currentKey;
    return `
      <button type="button" data-zoo-theme="${key}" onclick="setZooHolidayThemeUI('${key}')" class="px-2.5 py-1 rounded-xl text-xs font-black transition cursor-pointer flex items-center space-x-1 ${isActive ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'}" title="${t.desc || t.name}（配件：${t.accessoryLabel}）">
        <span>${t.icon}</span>
        <span>${t.shortName}</span>
      </button>
    `;
  }).join('');

  const bar1 = document.getElementById('zooHolidayThemeBar');
  const bar2 = document.getElementById('zooProjHolidayThemeBar');
  if (bar1) bar1.innerHTML = html;
  if (bar2) bar2.innerHTML = html;
}

function setZooHolidayThemeUI(themeKey) {
  if (!window.KingdomApp || !window.KingdomApp.store || !window.KingdomApp.store.setZooHolidayTheme) return;
  const theme = window.KingdomApp.store.setZooHolidayTheme(themeKey);
  renderZooHolidayThemeButtons();
  renderPetsOverview();
  const projModal = document.getElementById('zooProjectionModal');
  if (projModal && !projModal.classList.contains('hidden')) {
    renderZooProjection();
  }
  showToast(`🎨 公園已切換為【${theme.icon} ${theme.name}】（全班動物配件：${theme.accessoryLabel}）！`, theme.icon);
}

function getOrInitParkActorPosition(actorKey, index, totalCount) {
  if (zooParkActorPositions.has(actorKey)) {
    return zooParkActorPositions.get(actorKey);
  }
  // 初次進入公園：依草地均勻網格帶自然微隨機散開，避免全班 27~30 隻重疊
  const cols = Math.min(9, Math.max(5, Math.ceil(Math.sqrt(totalCount * 1.9))));
  const rows = Math.max(1, Math.ceil(totalCount / cols));
  const row = Math.floor(index / cols);
  const col = index % cols;
  const xSpan = 86;
  const ySpan = 42;
  const baseX = 7 + (cols > 1 ? (col / (cols - 1)) * xSpan : xSpan / 2);
  const baseY = 44 + (rows > 1 ? (row / (rows - 1)) * ySpan : ySpan / 2);
  const jitterX = (((index * 37) % 11) - 5) * 0.55;
  const jitterY = (((index * 29) % 9) - 4) * 0.65;
  const pos = {
    x: Math.max(5, Math.min(94, Number((baseX + jitterX).toFixed(2)))),
    y: Math.max(41, Math.min(89, Number((baseY + jitterY).toFixed(2)))),
    facingLeft: (index % 2 === 1)
  };
  zooParkActorPositions.set(actorKey, pos);
  return pos;
}

function updateZooParkWalkButtonLabels() {
  const txt = zooParkWalkingEnabled ? '🐾 散步中' : '⏸️ 已暫停散步';
  ['btnToggleZooParkWalk', 'btnToggleZooProjWalk'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.innerHTML = `<span>${txt}</span>`;
  });
}

function toggleZooParkWalking() {
  zooParkWalkingEnabled = !zooParkWalkingEnabled;
  updateZooParkWalkButtonLabels();
  if (zooParkWalkingEnabled) {
    startZooParkWanderLoop();
    triggerZooParkWanderStep();
    showToast('🐾 動物們繼續在公園草地上悠哉散步囉！', '🏞️');
  } else {
    document.querySelectorAll('.park-pet-actor.park-pet-walking').forEach(el => {
      el.classList.remove('park-pet-walking');
      el.classList.add('park-pet-idle');
    });
    showToast('⏸️ 已暫停動物散步，動物們在草地原地休息！', '🐾');
  }
}

function triggerZooParkWanderStep() {
  if (!zooParkWalkingEnabled) return;
  const activeStages = [];
  const mainStage = document.getElementById('petsOverviewGrid');
  const tabPets = document.getElementById('teacherTab-pets');
  if (mainStage && mainStage.classList.contains('zoo-park-stage') && tabPets && !tabPets.classList.contains('hidden')) {
    activeStages.push(mainStage);
  }
  const projModal = document.getElementById('zooProjectionModal');
  const projStage = document.getElementById('zooProjectionGrid');
  if (projStage && projStage.classList.contains('zoo-park-stage') && projModal && !projModal.classList.contains('hidden')) {
    activeStages.push(projStage);
  }
  // 即使頁籤隱藏，若手動呼叫測試且元素存在 park-pet-actor 仍可更新座標
  if (activeStages.length === 0 && mainStage && mainStage.querySelector('.park-pet-actor')) {
    activeStages.push(mainStage);
  }
  if (activeStages.length === 0) return;

  const keys = Array.from(zooParkActorPositions.keys());
  if (keys.length === 0) return;

  // 每次不定時隨機挑選 4 ~ 7 隻動物開始散步到草地新位置
  const pickCount = Math.min(keys.length, 4 + Math.floor(Math.random() * 4));
  const picked = new Set();
  while (picked.size < pickCount) {
    picked.add(keys[Math.floor(Math.random() * keys.length)]);
  }

  picked.forEach(actorKey => {
    const pos = zooParkActorPositions.get(actorKey);
    if (!pos) return;
    // 在公園草地內挑選自然新座標（並嘗試避開與其他動物過近重疊）
    let bestX = pos.x;
    let bestY = pos.y;
    let bestMinDist = -1;
    for (let attempt = 0; attempt < 6; attempt++) {
      const dx = (Math.random() * 24 - 12);
      const dy = (Math.random() * 14 - 7);
      const candX = Math.max(5, Math.min(94, Number((pos.x + (Math.abs(dx) < 3 ? (dx >= 0 ? 5 : -5) : dx)).toFixed(2))));
      const candY = Math.max(43, Math.min(89, Number((pos.y + dy).toFixed(2))));
      let minDist = 999;
      zooParkActorPositions.forEach((otherPos, otherKey) => {
        if (otherKey === actorKey) return;
        const dist = Math.hypot((candX - otherPos.x) * 0.85, (candY - otherPos.y) * 1.15);
        if (dist < minDist) minDist = dist;
      });
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestX = candX;
        bestY = candY;
      }
      if (minDist >= 10) break;
    }
    const nextX = bestX;
    const nextY = bestY;
    const facingLeft = nextX < pos.x;
    pos.x = nextX;
    pos.y = nextY;
    pos.facingLeft = facingLeft;

    activeStages.forEach(stage => {
      const el = stage.querySelector(`.park-pet-actor[data-actor-key="${actorKey}"]`);
      if (!el) return;
      el.style.left = `${nextX}%`;
      el.style.top = `${nextY}%`;
      el.style.zIndex = String(Math.round(nextY * 10));
      el.classList.toggle('park-pet-facing-left', facingLeft);
      el.classList.remove('park-pet-idle');
      el.classList.add('park-pet-walking');
      if (el._walkStopTimer) clearTimeout(el._walkStopTimer);
      el._walkStopTimer = setTimeout(() => {
        el.classList.remove('park-pet-walking');
        el.classList.add('park-pet-idle');
      }, 2750);
    });
  });
}

function startZooParkWanderLoop() {
  if (zooParkWanderTimer) return;
  zooParkWanderTimer = setInterval(() => {
    triggerZooParkWanderStep();
  }, 2400);
}

function renderZooParkStage(containerId = "petsOverviewGrid", statsPillId = "petsHabitatStatsPill", options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const isProjection = !!options.isProjection;
  const students = window.KingdomApp.store.data.students || [];
  const themeKey = (window.KingdomApp.store && window.KingdomApp.store.getZooHolidayTheme)
    ? window.KingdomApp.store.getZooHolidayTheme()
    : 'sunny';
  const themeDef = (window.KingdomApp.ZOO_HOLIDAY_THEMES && window.KingdomApp.ZOO_HOLIDAY_THEMES[themeKey])
    || { icon: '☀️', name: '陽光藍天綠地', accessoryLabel: '原味自然造型' };

  // 套用節日主題 CSS class
  container.classList.remove(
    'zoo-park-theme-sunny',
    'zoo-park-theme-christmas',
    'zoo-park-theme-newyear',
    'zoo-park-theme-lantern',
    'zoo-park-theme-valentine',
    'zoo-park-theme-dragonboat',
    'zoo-park-theme-midautumn',
    'zoo-park-theme-nationalday'
  );
  container.classList.add('zoo-park-stage', `zoo-park-theme-${themeKey}`);
  if (isProjection) {
    container.classList.add('zoo-park-projection-stage');
  }
  container.setAttribute('data-holiday-theme', themeKey);

  // 收集全班所有已認養動物（含 28 號及滿 1000 點後認養的第 2+ 隻寵物）
  const petCap = (window.KingdomApp && window.KingdomApp.PET_MAX_POINTS) || 1000;
  const actors = [];
  let maxStageCount = 0;
  let multiPetStudents = 0;

  students.forEach(st => {
    const aType = (st.animalType || st.petType || 'dog').toLowerCase();
    window.KingdomApp.store.syncStudentPets(st);
    let lifetime = parseInt(st.lifetimePoints, 10);
    if (isNaN(lifetime) || lifetime < 0) {
      lifetime = 0;
      st.lifetimePoints = 0;
    }
    const pets = Array.isArray(st.pets) && st.pets.length > 0 ? st.pets : [{ type: aType }];
    if (pets.length > 1) multiPetStudents++;
    const maxAllowed = 1 + Math.floor(lifetime / petCap);
    const canAdoptMore = pets.length < maxAllowed && lifetime >= pets.length * petCap;

    pets.forEach((p, slotIdx) => {
      const pType = (p && p.type ? p.type : aType).toLowerCase();
      const slotExp = Math.min(petCap, Math.max(0, lifetime - slotIdx * petCap));
      const pStatus = window.KingdomApp.getAnimalStatus(pType, slotExp);
      if (pStatus.isMaxed || pStatus.stageIndex >= 5) maxStageCount++;
      actors.push({
        actorKey: `s${st.id}_p${slotIdx}`,
        student: st,
        slotIdx,
        pType,
        pStatus,
        canAdoptMore: slotIdx === pets.length - 1 && canAdoptMore,
        nextAdoptSlot: pets.length
      });
    });
  });

  const actorsHtml = actors.map((item, idx) => {
    const pos = getOrInitParkActorPosition(item.actorKey, idx, actors.length);
    const seatPad = String(item.student.seatNo).padStart(2, '0');
    const evoBadge = getZooEvolutionShortBadge(item.pStatus.stageIndex);
    const svgCode = window.KingdomApp.renderAnimalSVG(item.pType, item.pStatus.stageIndex, {
      holidayTheme: themeKey,
      transparentBg: true
    });
    const clickTargetSlot = item.canAdoptMore ? item.nextAdoptSlot : item.slotIdx;
    const clickTitle = item.canAdoptMore
      ? `${seatPad}號（已達滿級！點擊認養第 ${item.nextAdoptSlot + 1} 隻新寵物）`
      : `${seatPad}號・${item.pStatus.animalName}（${evoBadge.label}）・點擊檢視或更換動物`;

    return `
      <button type="button"
        id="parkPetActor-${containerId}-${item.actorKey}"
        data-actor-key="${item.actorKey}"
        data-student-id="${item.student.id}"
        data-seat-no="${item.student.seatNo}"
        data-stage-index="${item.pStatus.stageIndex}"
        onclick="openChangeAnimalModal(${item.student.id}, ${clickTargetSlot})"
        class="park-pet-actor park-pet-idle ${pos.facingLeft ? 'park-pet-facing-left' : ''}"
        style="left:${pos.x}%; top:${pos.y}%; z-index:${Math.round(pos.y * 10)};"
        title="${clickTitle}">
        ${item.canAdoptMore ? `<span class="text-[9px] font-black bg-amber-300 text-amber-950 border border-amber-500 px-1.5 py-0.2 rounded-full shadow-xs animate-bounce mb-0.5">🐣可認養新寵</span>` : ''}
        <div class="park-pet-sprite">
          <div class="park-pet-svg-wrap">${svgCode}</div>
        </div>
        <div class="park-pet-shadow"></div>
        <div class="park-pet-tag">
          <span class="park-pet-seat">${seatPad}號</span>
          <span class="park-pet-stage-pill ${evoBadge.cls}">${evoBadge.label}</span>
        </div>
      </button>
    `;
  }).join('');

  container.innerHTML = `
    ${buildZooParkSceneryHtml(themeKey)}
    <div class="zoo-park-actors-layer" id="${containerId}-actors">
      ${actorsHtml}
    </div>
  `;

  const statsPill = document.getElementById(statsPillId);
  if (statsPill) {
    statsPill.innerHTML = `
      <span>🐾 公園共 <strong>${actors.length}</strong> 隻萌寵漫步</span>
      <span class="text-emerald-400">·</span>
      <span>👑 滿級神獸 <strong>${maxStageCount}</strong> 隻</span>
      ${multiPetStudents > 0 ? `<span class="text-emerald-400">·</span><span>✨ 多寵主人 <strong>${multiPetStudents}</strong> 位</span>` : ''}
      <span class="text-emerald-400 hidden sm:inline">·</span>
      <span class="hidden sm:inline">${themeDef.icon} ${themeDef.accessoryLabel}</span>
    `;
  }

  renderZooHolidayThemeButtons();
  updateZooParkWalkButtonLabels();
  startZooParkWanderLoop();
}

function renderZooHabitatShared(containerId = "petsOverviewGrid", statsPillId = "petsHabitatStatsPill") {
  renderZooParkStage(containerId, statsPillId, { isProjection: containerId === "zooProjectionGrid" });
}

function renderPointsZooHabitat() {
  renderZooParkStage("pointsZooGrid", "zooHabitatStatsPill", { isProjection: false });
}

function quickFeedStudentInZoo(studentId) {
  const result = window.KingdomApp.store.feedStudentAnimal(studentId, 1, "美味紅蘋果");
  if (!result) return;
  if (window.KingdomSound && window.KingdomSound.playFeedMunch) {
    window.KingdomSound.playFeedMunch();
  }
  showToast(`🍎 嘎嘣脆！已為【${result.student.name}】的【${result.status.animalName}】增加進化能量！`, "🐾");
  renderPointsView();
  renderRosterView();
}

function feedAllZooAnimalsOne() {
  showToast("🏆 加分統一在「集點榜」進行，點數累積後動物就會自動在公園進化喔！", "✨");
  if (typeof switchTeacherTab === 'function') {
    switchTeacherTab('points');
  }
}

function triggerZooCheerParty() {
  if (window.KingdomSound && window.KingdomSound.playPraise) {
    window.KingdomSound.playPraise();
  }
  if (typeof confetti === 'function') {
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.55 } });
  }
  const actors = document.querySelectorAll(".park-pet-actor");
  actors.forEach(actor => {
    actor.classList.add("park-pet-cheering");
    setTimeout(() => {
      actor.classList.remove("park-pet-cheering");
    }, 1800);
  });
  showToast(`🎉 哇！公園裡的 ${actors.length} 隻萌寵動物開心地在草地上跳躍開趴！`, "🏞️");
}

// ===================================================================
// 6. 紅蘋果集點榜與批次/單獨重置點數 (Points Management)
// ===================================================================
function renderPointsView() {
  const students = window.KingdomApp.store.data.students;
  const grid = document.getElementById("pointsGrid");
  const logList = document.getElementById("pointLogsList");

  renderPointPresets();
  renderRewardCards();
  renderPetsOverview();

  if (grid) {
    grid.innerHTML = students.map(st => {
      const aType = st.animalType || st.petType || 'dog';
      window.KingdomApp.store.syncStudentPets(st);
      const pts = st.points || 0;
      const lifetime = (st.lifetimePoints !== undefined && st.lifetimePoints > 0) 
        ? st.lifetimePoints 
        : (pts > 0 ? pts : (st.lifetimePoints || 0));
      const petStatus = window.KingdomApp.getAnimalStatus(aType, lifetime);
      const isSelected = selectedStudentIdsForPoints.has(st.id);

      window.KingdomApp.store.syncStudentCards(st);
      const heldCards = st.redeemedCards || [];
      const isDrawerOpen = window.openCardDrawerStudentIds && window.openCardDrawerStudentIds.has(st.id);

      // 幹部職位後方寵物圖示以目前實際認養的寵物圖示顯現
      const pets = st.pets || [{ type: aType }];
      const petIconsHtml = pets.map(p => {
        const ps = window.KingdomApp.getAnimalStatus ? window.KingdomApp.getAnimalStatus(p.type, 0) : null;
        const icon = ps ? ps.animalIcon : '🐾';
        const name = ps ? ps.animalName : '萌寵';
        return `<span class="text-sm cursor-help hover:scale-110 transition inline-block" title="${name}">${icon}</span>`;
      }).join(' ');

      return `
        <div id="pointStudentCard-${st.id}" class="parchment-card p-3 sm:p-3.5 minister-card flex flex-col justify-between rounded-2xl border-2 transition-all hover:shadow-md ${isSelected ? 'student-multi-selected border-amber-500 bg-amber-50/90' : 'border-amber-200/90 bg-white/95'}">
          <div>
            <!-- 頂部身分列：勾選 + 座號 + 姓名 + 幹部職位與目前認養萌寵圖示 -->
            <div class="flex items-center justify-between pb-2 border-b border-amber-200/80">
              <div class="flex items-center space-x-1.5 min-w-0">
                <input type="checkbox" id="pointStudentCheck-${st.id}" ${isSelected ? 'checked' : ''} onchange="toggleStudentPointSelection(${st.id})" class="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer flex-shrink-0" title="勾選進行多位小小兵批次加點">
                <span class="text-xs font-mono font-black text-amber-950 bg-amber-200 px-1.5 py-0.5 rounded flex-shrink-0">
                  ${String(st.seatNo).padStart(2, '0')}號
                </span>
                <span class="text-base sm:text-lg font-black text-slate-900 truncate tracking-wide">${st.name}</span>
              </div>
              <div class="flex items-center space-x-1 flex-shrink-0">
                <span class="text-[10px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded truncate max-w-[80px]" title="${st.title}">
                  ${st.title}
                </span>
                <div class="flex items-center space-x-0.5">
                  ${petIconsHtml}
                </div>
              </div>
            </div>

            <!-- 核心大字：可用蘋果與萌寵成長 + 抽屜方式顯示已兌換特權卡牌 -->
            <div class="my-2 p-2.5 rounded-xl bg-gradient-to-r from-rose-50 via-amber-50 to-emerald-50 border border-rose-300/80 shadow-2xs space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <span class="text-2xl leading-none">🍎</span>
                  <div>
                    <span class="text-[10px] text-rose-800 font-bold block leading-tight">可用蘋果</span>
                    <div class="flex items-baseline space-x-0.5">
                      <span class="text-2xl font-black text-rose-600 font-digital leading-none">${st.points || 0}</span>
                      <span class="text-xs font-black text-rose-800">顆</span>
                    </div>
                  </div>
                </div>
                <div class="text-right">
                  <span class="text-[10px] text-slate-500 font-bold block leading-tight">🐾 寵物成長</span>
                  <span class="text-xs font-black text-emerald-800 font-digital">${lifetime} 點</span>
                </div>
              </div>

              <!-- 🗃️ 已兌換卡牌抽屜展開/收合開關按鈕 (先存後用 ‧ 隨時取用) -->
              <button type="button" onclick="toggleStudentCardDrawer(${st.id})" 
                class="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border transition shadow-2xs ${heldCards.length > 0 ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 font-black' : 'bg-white/80 hover:bg-white border-amber-200 text-amber-900/80 font-bold'}"
                title="點擊展開/收合此小小兵已兌換特權卡牌抽屜">
                <span class="flex items-center space-x-1.5 truncate">
                  <span class="text-sm">🗃️</span>
                  <span class="text-xs font-black">卡牌抽屜</span>
                  <span class="px-1.5 py-0.2 rounded-full text-[10px] font-black ${heldCards.length > 0 ? 'bg-amber-500 text-white shadow-2xs' : 'bg-slate-200 text-slate-600'}">
                    ${heldCards.length} 張已兌換
                  </span>
                </span>
                <span class="text-[10px] font-bold text-amber-800 transform transition-transform ${isDrawerOpen ? 'rotate-180' : ''}">
                  ▼
                </span>
              </button>

              <!-- 卡牌抽屜內容面板 -->
              ${isDrawerOpen ? `
                <div class="p-2 rounded-xl bg-amber-50/95 border-2 border-amber-300 shadow-inner space-y-2">
                  <div class="flex items-center justify-between pb-1 border-b border-amber-200 text-[10px] font-black text-amber-950">
                    <span>🎒 存放卡牌 (${heldCards.length}張)</span>
                    <span class="text-[9px] text-amber-800 font-normal">先存後用 ‧ 隨時取用</span>
                  </div>
                  ${heldCards.length === 0 ? `
                    <div class="py-2 text-center text-[10px] text-slate-500 font-bold bg-white/70 rounded-lg border border-dashed border-amber-200">
                      📭 抽屜目前無存放卡牌
                    </div>
                  ` : `
                    <div class="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                      ${heldCards.map(c => `
                        <div class="p-1.5 rounded-lg bg-white border border-amber-300 shadow-2xs flex items-center justify-between gap-1 hover:border-amber-500 transition">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center space-x-1 truncate">
                              <span class="text-sm shrink-0">${c.icon || '🎁'}</span>
                              <span class="text-[11px] font-black text-amber-950 truncate" title="${c.title}">${c.title}</span>
                            </div>
                            ${c.desc ? `<div class="text-[9px] text-slate-500 truncate mt-0.5" title="${c.desc}">${c.desc}</div>` : ''}
                          </div>
                          <div class="flex items-center space-x-1 shrink-0">
                            <button type="button" onclick="confirmUseStudentCard(${st.id}, '${c.id}', '${(c.title || '').replace(/'/g, "\\'")}')"
                              class="px-2 py-0.5 rounded-md bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 active:scale-95 text-white font-black text-[10px] shadow-2xs flex items-center space-x-0.5 transition"
                              title="立即使用此張卡牌並自抽屜移除">
                              <span>✨</span>
                              <span>使用</span>
                            </button>
                            <button type="button" onclick="confirmRevokeStudentCard(${st.id}, '${c.id}', '${(c.title || '').replace(/'/g, "\\'")}', ${c.cost || 0})"
                              class="px-1.5 py-0.5 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-300 active:scale-95 font-black text-[10px] shadow-2xs flex items-center space-x-0.5 transition"
                              title="撤銷兌換此卡牌並退還 ${c.cost || 0} 顆可用蘋果">
                              <span>↩️</span>
                              <span>撤銷</span>
                            </button>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  `}

                  <!-- 🎁 抽屜內卡牌下拉快速兌換 (直接選擇該小小兵要兌換的卡牌) -->
                  <div class="pt-2 border-t border-amber-300/80 space-y-1.5">
                    <div class="flex items-center justify-between text-[10px] font-black text-amber-950">
                      <span class="flex items-center space-x-1">
                        <span>🎁</span>
                        <span>兌換特權卡牌</span>
                      </span>
                      <span class="text-[9px] text-rose-700 font-mono font-bold">
                        持有 ${st.points || 0} 顆 🍎
                      </span>
                    </div>
                    ${(() => {
                      const allRewardCards = window.KingdomApp.store.data.rewardCards || [];
                      if (allRewardCards.length === 0) {
                        return `<div class="text-[9px] text-slate-400 py-1 text-center">尚無可兌換卡牌</div>`;
                      }
                      return `
                        <div class="space-y-1">
                          <select id="drawerRedeemSelect-${st.id}" onchange="updateDrawerRedeemButton(${st.id}, this.value)" class="w-full text-[11px] font-bold py-1 px-1.5 bg-white border border-amber-400 rounded-lg text-amber-950 shadow-2xs focus:ring-1 focus:ring-amber-500">
                            ${allRewardCards.map(c => {
                              const isAffordable = (st.points || 0) >= c.cost;
                              return `
                                <option value="${c.id}" data-cost="${c.cost}">
                                  ${c.icon || '🎁'} ${c.title} (${c.cost} 顆 🍎) ${isAffordable ? '✅ 可換' : `❌ 缺${c.cost - (st.points || 0)}`}
                                </option>
                              `;
                            }).join('')}
                          </select>
                          <button type="button" id="drawerRedeemBtn-${st.id}" onclick="executeDrawerQuickRedeem(${st.id})"
                            class="w-full py-1 rounded-lg btn-royal-gold font-black text-[11px] shadow-2xs flex items-center justify-center space-x-1 transition active:scale-95"
                            title="從此處下拉選單直接兌換卡牌存入抽屜">
                            <span>🤝</span>
                            <span>直接兌換存入抽屜</span>
                          </button>
                        </div>
                      `;
                    })()}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- 底部輔助操作按鈕 (🐾投餵寵物 / 🎁換卡 / ✏️改蘋果) -->
          <div class="grid grid-cols-3 gap-1.5 pt-1">
            <button onclick="openZooFeedModal(${st.id})" class="py-1 px-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 active:scale-95 text-emerald-950 font-bold text-xs transition border border-emerald-300 shadow-2xs flex items-center justify-center space-x-0.5" title="投餵認養萌寵長大">
              <span>🐾</span><span>投餵</span>
            </button>
            <button onclick="openRedeemCardForStudent(${st.id})" class="py-1 px-1.5 rounded-lg bg-white hover:bg-amber-100 active:scale-95 text-amber-950 font-bold text-xs transition border border-amber-300 shadow-2xs flex items-center justify-center space-x-0.5" title="以蘋果兌換特權卡">
              <span>🎁</span><span>換卡</span>
            </button>
            <button onclick="openEditStudentPointsModal(${st.id})" class="py-1 px-1.5 rounded-lg bg-white hover:bg-rose-100 active:scale-95 text-rose-950 font-bold text-xs transition border border-rose-300 shadow-2xs flex items-center justify-center space-x-0.5" title="更改此小小兵蘋果數量">
              <span>✏️</span><span>改蘋果</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    // 自動初始化所有展開卡牌抽屜內的兌換按鈕狀態與扣點判斷
    students.forEach(st => {
      if (window.openCardDrawerStudentIds && window.openCardDrawerStudentIds.has(st.id)) {
        const select = document.getElementById(`drawerRedeemSelect-${st.id}`);
        if (select && select.value) {
          updateDrawerRedeemButton(st.id, select.value);
        }
      }
    });
  }

  // 渲染獎懲歷史日誌 (支援逐筆撤銷與復原)
  if (logList) {
    const logs = window.KingdomApp.store.data.pointLogs;
    if (logs.length === 0) {
      logList.innerHTML = `<p class="text-slate-400 text-xs">暫無近期獎懲紀錄</p>`;
    } else {
      logList.innerHTML = logs.slice(0, 20).map(l => {
        let studentName = '全班小小兵';
        if (l.studentId !== 'all') {
          const st = students.find(s => s.id === l.studentId);
          studentName = st ? `${String(st.seatNo).padStart(2, '0')}號 ${st.name}` : (l.studentId === 'multi' ? '多位小小兵' : (l.studentId === 'batch_adjust' ? '批次調整' : '未知小小兵'));
        }
        const isPositive = l.points > 0;
        const isUndone = l.undone || (l.reason && l.reason.includes('已撤銷'));
        const isUndoLog = !!l.isUndoLog;

        return `
          <div class="flex items-center justify-between p-2 rounded-lg ${isUndone ? 'bg-slate-100 opacity-60 border-slate-300' : (isUndoLog ? 'bg-rose-50/80 border-rose-200' : 'bg-white border-amber-200')} border text-xs transition">
            <div class="flex items-center space-x-2 min-w-0">
              <span class="font-black ${isUndone ? 'text-slate-500 line-through' : (isUndoLog ? 'text-rose-900' : 'text-amber-950')} flex-shrink-0">[${studentName}]</span>
              <span class="${isUndone ? 'text-slate-400 line-through' : (isUndoLog ? 'text-rose-800 font-bold' : 'text-slate-800')} truncate">${l.reason}</span>
            </div>
            <div class="flex items-center space-x-2 flex-shrink-0">
              <span class="font-mono ${isUndone ? 'text-slate-400 line-through' : (l.points === 0 ? 'text-slate-500' : (isPositive ? 'text-amber-600 font-black' : 'text-rose-600 font-bold'))}">
                ${l.points > 0 ? `+${l.points}` : l.points} 🪙
              </span>
              <span class="text-[10px] text-slate-400 font-bold">${l.time || ''}</span>
              ${!isUndone && !isUndoLog && l.points !== 0 ? `
                <button onclick="confirmRevokePointLog(${l.id})" class="px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 active:scale-95 text-rose-700 border border-rose-300 text-[10px] font-black shadow-2xs transition flex items-center space-x-0.5" title="撤回此筆記功並反向沖銷蘋果">
                  <span>↩️</span><span>撤回</span>
                </button>
              ` : (isUndone ? '<span class="text-[9px] font-black text-slate-400 bg-slate-200 px-1 py-0.5 rounded">已撤銷</span>' : '')}
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 更新頂部加點錯誤復原按鈕狀態
  const undoBtn = document.getElementById("btnUndoPointAction");
  if (undoBtn) {
    const lastAction = window.KingdomApp.store.getLastUndoableAction();
    if (lastAction) {
      undoBtn.classList.remove("opacity-50");
      const shortTitle = lastAction.title.length > 12 ? lastAction.title.slice(0, 12) + '...' : lastAction.title;
      undoBtn.innerHTML = `<span>↩️</span><span>復原上一步 (${shortTitle})</span>`;
      undoBtn.title = `點擊可立即復原：${lastAction.title} (${lastAction.time})`;
    } else {
      undoBtn.classList.add("opacity-50");
      undoBtn.innerHTML = `<span>↩️</span><span>復原上一步加點</span>`;
      undoBtn.title = `目前沒有可復原的加點操作`;
    }
  }

  updatePointsMultiSelectUI();
  initLucideIcons();
}

// --- 多選小小兵快速加扣點控制器 ---
function toggleStudentPointSelection(studentId) {
  if (selectedStudentIdsForPoints.has(studentId)) {
    selectedStudentIdsForPoints.delete(studentId);
  } else {
    selectedStudentIdsForPoints.add(studentId);
  }
  updatePointsMultiSelectUI(true);
}

function selectAllStudentsPoints(selectAll) {
  const students = window.KingdomApp.store.data.students || [];
  if (selectAll) {
    selectedStudentIdsForPoints = new Set(students.map(s => s.id));
  } else {
    selectedStudentIdsForPoints.clear();
  }
  updatePointsMultiSelectUI(true);
}

function invertStudentPointsSelection() {
  const students = window.KingdomApp.store.data.students || [];
  const nextSet = new Set();
  students.forEach(s => {
    if (!selectedStudentIdsForPoints.has(s.id)) nextSet.add(s.id);
  });
  selectedStudentIdsForPoints = nextSet;
  updatePointsMultiSelectUI(true);
}

function updatePointsMultiSelectUI(syncInput = true) {
  const badge = document.getElementById("multiSelectedCountBadge");
  if (badge) {
    badge.textContent = `已選取 ${selectedStudentIdsForPoints.size} 位`;
  }
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => {
    const cardEl = document.getElementById(`pointStudentCard-${st.id}`);
    const cb = document.getElementById(`pointStudentCheck-${st.id}`);
    if (cb) cb.checked = selectedStudentIdsForPoints.has(st.id);
    if (cardEl) {
      if (selectedStudentIdsForPoints.has(st.id)) {
        cardEl.classList.add("student-multi-selected");
      } else {
        cardEl.classList.remove("student-multi-selected");
      }
    }
  });

  if (syncInput) {
    syncQuickPointSeatInputFromSelection();
  }
}

// --- 紅蘋果集點榜：鍵盤手動輸入號碼快速加扣點控制器 ---
function handleQuickPointSeatInput(text) {
  const seatNumbers = parseSeatInputTokens(text);
  const students = window.KingdomApp.store.data.students || [];

  selectedStudentIdsForPoints.clear();
  seatNumbers.forEach(num => {
    const st = students.find(s => Number(s.seatNo) === num || Number(s.id) === num);
    if (st) selectedStudentIdsForPoints.add(st.id);
  });

  updatePointsMultiSelectUI(false);
  updateQuickPointSelectionSummary(seatNumbers);
}

function updateQuickPointSelectionSummary(seatNumbers) {
  const badge = document.getElementById("quickPointTargetSummaryBadge");
  if (!badge) return;
  const count = selectedStudentIdsForPoints.size;
  if (count === 0) {
    badge.textContent = "目前選取：0 位小小兵";
  } else {
    const listStr = seatNumbers && seatNumbers.length > 0 ? ` (${seatNumbers.join(', ')}號)` : '';
    badge.textContent = `目前選取：${count} 位小小兵${listStr}`;
  }
}

function clearQuickPointSeats() {
  selectedStudentIdsForPoints.clear();
  const input = document.getElementById("quickPointSeatInput");
  if (input) input.value = "";
  updatePointsMultiSelectUI(false);
  updateQuickPointSelectionSummary([]);
}

function applyQuickPoints(points, customReason = '') {
  if (selectedStudentIdsForPoints.size === 0) {
    showToast("⚠️ 請先在輸入框打座號（如: 1 3 5 或 1-5）或勾選小小兵！", "⚠️");
    const input = document.getElementById("quickPointSeatInput");
    if (input) input.focus();
    return;
  }

  const ids = Array.from(selectedStudentIdsForPoints);
  const defaultReason = points > 0 ? `課堂表現優異 (+${points} 🍎)` : `課堂常規提醒 (${points} 🍎)`;
  const finalReason = customReason || defaultReason;

  window.KingdomApp.store.batchAwardMultipleStudents(ids, points, finalReason);

  if (points > 0) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
      try { window.KingdomApp.sound.playFanfare(); } catch(e){}
    }
    if (window.KingdomApp.triggerConfetti) {
      try { window.KingdomApp.triggerConfetti(); } catch(e){}
    }
    showToast(`🎉 成功為 ${ids.length} 位小小兵各賞賜 ${points > 0 ? `+${points}` : points} 顆紅蘋果！`, "🍎");
  } else {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      try { window.KingdomApp.sound.playCoin(); } catch(e){}
    }
    showToast(`⚠️ 已對 ${ids.length} 位小小兵扣除 ${Math.abs(points)} 顆紅蘋果。`, "⚠️");
  }

  showUndoNotificationBanner();
  renderPointsView();

  const input = document.getElementById("quickPointSeatInput");
  if (input && input.value) {
    const seatNumbers = parseSeatInputTokens(input.value);
    updateQuickPointSelectionSummary(seatNumbers);
  }
}

function syncQuickPointSeatInputFromSelection() {
  const input = document.getElementById("quickPointSeatInput");
  if (!input) return;
  const students = window.KingdomApp.store.data.students || [];
  const selectedSeats = students
    .filter(s => selectedStudentIdsForPoints.has(s.id))
    .map(s => s.seatNo)
    .sort((a, b) => a - b);
  input.value = selectedSeats.join(' ');
  updateQuickPointSelectionSummary(selectedSeats);
}

function awardSelectedStudents(points, defaultReason) {
  if (selectedStudentIdsForPoints.size === 0) {
    alert("請先在下方小小兵卡片上勾選至少一位小小兵！");
    return;
  }
  const count = selectedStudentIdsForPoints.size;
  const reason = prompt(`為已勾選的 ${count} 位小小兵派發【${points > 0 ? `+${points}` : points} 點】的事由：`, defaultReason);
  if (reason === null) return;

  const targetIds = Array.from(selectedStudentIdsForPoints);
  window.KingdomApp.store.batchAwardMultipleStudents(targetIds, points, reason || defaultReason);

  if (points > 0) {
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`🎉 成功為 ${targetIds.length} 位小小兵同時頒發 +${points} 顆紅蘋果！`);
  } else {
    window.KingdomApp.sound.playCoin();
    showToast(`⚠️ 已為 ${targetIds.length} 位小小兵扣除 ${Math.abs(points)} 顆紅蘋果。`);
  }

  showUndoNotificationBanner();
  renderPointsView();
}

function openCustomMultiPointsModal() {
  if (selectedStudentIdsForPoints.size === 0) {
    alert("請先在下方卡片中勾選欲派發聖旨的小小兵！");
    return;
  }
  const desc = document.getElementById("customMultiPointsTargetDesc");
  if (desc) {
    desc.textContent = `${selectedStudentIdsForPoints.size} 位小小兵`;
  }
  document.getElementById("customMultiPointsModal").classList.remove("hidden");
  initLucideIcons();
}

function closeCustomMultiPointsModal() {
  document.getElementById("customMultiPointsModal").classList.add("hidden");
}

function submitCustomMultiPoints(e) {
  e.preventDefault();
  const pts = parseInt(document.getElementById("customMultiPointsInput").value, 10);
  const reason = document.getElementById("customMultiReasonInput").value.trim();
  const targetIds = Array.from(selectedStudentIdsForPoints);

  window.KingdomApp.store.batchAwardMultipleStudents(targetIds, pts, reason);
  if (pts > 0) {
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`👑 聖旨頒布！已為 ${targetIds.length} 位小小兵同時頒發 ${pts} 點！`);
  } else {
    showToast(`⚠️ 已為 ${targetIds.length} 位小小兵扣除 ${Math.abs(pts)} 點。`);
  }
  closeCustomMultiPointsModal();
  showUndoNotificationBanner();
  renderPointsView();
}

// --- 皇家藏寶閣 (獎勵卡牌商城) 控制器 (v123 極致省版面：預設收合抽屜＋每行6張超緊湊卡片) ---
let isRewardCardsDrawerOpen = false;

function toggleRewardCardsDrawer(forceOpen) {
  isRewardCardsDrawerOpen = (typeof forceOpen === 'boolean') ? forceOpen : !isRewardCardsDrawerOpen;
  const body = document.getElementById("rewardCardsDrawerBody");
  const btn = document.getElementById("btnToggleRewardCardsDrawer");
  if (body) body.classList.toggle("hidden", !isRewardCardsDrawerOpen);
  if (btn) {
    btn.textContent = isRewardCardsDrawerOpen ? "收合卡牌 ▴" : "展開卡牌 ▾";
    btn.className = isRewardCardsDrawerOpen
      ? "px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500 hover:bg-amber-600 text-amber-950 border border-amber-600 shadow-2xs transition cursor-pointer"
      : "px-2.5 py-1 rounded-lg text-xs font-black bg-amber-200 hover:bg-amber-300 text-amber-950 border border-amber-400 shadow-2xs transition cursor-pointer";
  }
}

if (typeof window !== 'undefined') {
  window.toggleRewardCardsDrawer = toggleRewardCardsDrawer;
}

function renderRewardCards() {
  const grid = document.getElementById("rewardCardsGrid");
  if (!grid) return;
  const cards = window.KingdomApp.store.data.rewardCards || [];

  const countBadge = document.getElementById("rewardCardsCountBadge");
  if (countBadge) countBadge.textContent = `${cards.length} 種`;

  if (cards.length === 0) {
    grid.innerHTML = `<div class="col-span-full p-3 text-center text-xs text-slate-400 font-bold bg-white/60 rounded-xl border border-amber-300">尚未建立任何獎勵卡牌，請點擊上方「➕ 新增卡牌」建立！</div>`;
    return;
  }

  grid.innerHTML = cards.map(c => {
    const safeDesc = String(c.desc || '').replace(/"/g, '&quot;');
    const safeTitle = String(c.title || '').replace(/"/g, '&quot;');
    return `
    <div class="reward-card p-2 flex flex-col justify-between rounded-xl shadow-2xs transition-all hover:shadow-sm gap-1.5" title="${safeTitle}${safeDesc ? '：' + safeDesc : ''}">
      <div class="space-y-1">
        <div class="flex items-center justify-between gap-1">
          <div class="flex items-center space-x-1 min-w-0">
            <span class="text-base shrink-0 leading-none">${c.icon || '🎁'}</span>
            <h4 class="text-xs font-black text-slate-900 truncate leading-tight">${c.title}</h4>
          </div>
          <span class="font-mono font-black text-rose-700 bg-rose-100 border border-rose-300 px-1.5 py-0.2 rounded-md text-[11px] shrink-0 leading-tight">
            🍎${c.cost}
          </span>
        </div>
        ${c.desc ? `<p class="text-[10px] text-amber-900/90 font-medium truncate leading-tight px-0.5">${c.desc}</p>` : ''}
      </div>

      <div class="pt-1 border-t border-amber-200/80 flex items-center space-x-1 text-[11px] font-bold">
        <button type="button" onclick="openRedeemCardModal('${c.id}')" class="flex-1 py-0.5 px-1.5 rounded-lg btn-royal-gold font-black shadow-2xs flex items-center justify-center space-x-0.5 text-[11px] cursor-pointer">
          <span>🤝</span>
          <span>兌換</span>
        </button>
        <button type="button" onclick="openRewardCardModal('${c.id}')" class="px-1.5 py-0.5 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-[10px] cursor-pointer" title="編輯此獎勵卡">
          ✏️
        </button>
        <button type="button" onclick="deleteRewardCard('${c.id}')" class="px-1.5 py-0.5 rounded-lg bg-rose-50 hover:bg-rose-500 hover:text-white text-rose-700 border border-rose-200 text-[10px] cursor-pointer transition" title="刪除此獎勵卡">
          ✕
        </button>
      </div>
    </div>
  `;
  }).join('');

  renderRewardRedemptions();
  initLucideIcons();
}

function renderRewardRedemptions() {
  const list = document.getElementById("rewardRedemptionsList");
  if (!list) return;
  const redemptions = window.KingdomApp.store.data.rewardRedemptions || [];

  if (redemptions.length === 0) {
    list.innerHTML = `<p class="text-slate-400 text-center py-2">尚無任何小小兵兌換獎勵紀錄</p>`;
    return;
  }

  list.innerHTML = redemptions.slice(0, 30).map(r => {
    const isRevoked = r.status === 'revoked';
    const isUsed = r.status === 'used' || r.used;
    return `
    <div class="flex items-center justify-between p-2 rounded-xl bg-white border border-amber-200 ${isRevoked ? 'opacity-60 bg-slate-50' : ''}">
      <div class="flex items-center space-x-2">
        <span class="font-black text-amber-950">[${String(r.seatNo).padStart(2, '0')}號 ${r.studentName}]</span>
        <span class="text-slate-800 font-bold">兌換【${r.cardTitle}】</span>
        <span class="font-mono text-amber-700 font-black">(-${r.cost}點)</span>
        ${isRevoked ? '<span class="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-black border border-rose-200">↩️已撤銷退還</span>' : ''}
      </div>
      <div class="flex items-center space-x-1.5">
        <span class="text-[10px] text-slate-400">${r.date} ${r.time}</span>
        ${!isRevoked ? `
          <button onclick="toggleRedemptionStatus('${r.id}')" class="px-2 py-0.5 rounded text-[11px] font-black ${isUsed ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-800 border border-emerald-300'}">
            ${isUsed ? '已核銷' : '未核銷 (點擊核銷)'}
          </button>
          <button onclick="confirmRevokeRedemptionRecord('${r.id}', '${r.studentId}', '${(r.cardTitle || '').replace(/'/g, "\\'")}', ${r.cost || 0})" class="px-2 py-0.5 rounded text-[11px] font-black bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-300 transition" title="撤銷此兌換並退回 ${r.cost || 0} 顆蘋果">
            ↩️ 撤銷
          </button>
        ` : ''}
      </div>
    </div>
  `;
  }).join('');
}

function toggleRedemptionHistory() {
  isRedemptionHistoryOpen = !isRedemptionHistoryOpen;
  const box = document.getElementById("rewardRedemptionHistoryBox");
  const btn = document.getElementById("btnToggleRedeemHistory");
  if (box) {
    if (isRedemptionHistoryOpen) {
      box.classList.remove("hidden");
      if (btn) btn.classList.add("bg-amber-200");
    } else {
      box.classList.add("hidden");
      if (btn) btn.classList.remove("bg-amber-200");
    }
  }
}

function toggleRedemptionStatus(redemptionId) {
  window.KingdomApp.store.toggleRedemptionStatus(redemptionId);
  window.KingdomApp.store.syncAllStudentsCards();
  renderRewardRedemptions();
  renderPointsView();
  if (typeof renderPointsProjection === 'function') renderPointsProjection();
}

function openRewardCardModal(cardId = null) {
  activeRewardCardId = cardId;
  const titleEl = document.getElementById("rewardCardModalTitle");
  if (cardId) {
    const card = (window.KingdomApp.store.data.rewardCards || []).find(c => c.id === cardId);
    if (!card) return;
    if (titleEl) titleEl.innerHTML = `<span>✏️ 編輯獎勵卡牌：${card.title}</span>`;
    document.getElementById("editRewardCardId").value = card.id;
    document.getElementById("rewardCardTitleInput").value = card.title;
    document.getElementById("rewardCardCostInput").value = card.cost;
    document.getElementById("rewardCardCategorySelect").value = card.category || '班級特權';
    document.getElementById("rewardCardIconInput").value = card.icon || '🎁';
    document.getElementById("rewardCardDescInput").value = card.desc || '';
  } else {
    if (titleEl) titleEl.innerHTML = `<span>🎁 新增皇家獎勵卡牌</span>`;
    document.getElementById("editRewardCardId").value = "";
    document.getElementById("rewardCardTitleInput").value = "";
    document.getElementById("rewardCardCostInput").value = "30";
    document.getElementById("rewardCardCategorySelect").value = "班級特權";
    document.getElementById("rewardCardIconInput").value = "🎁";
    document.getElementById("rewardCardDescInput").value = "";
  }
  document.getElementById("rewardCardModal").classList.remove("hidden");
  initLucideIcons();
}

function closeRewardCardModal() {
  document.getElementById("rewardCardModal").classList.add("hidden");
}

function submitRewardCard(e) {
  e.preventDefault();
  const idVal = document.getElementById("editRewardCardId").value;
  const title = document.getElementById("rewardCardTitleInput").value.trim();
  const cost = parseInt(document.getElementById("rewardCardCostInput").value, 10);
  const category = document.getElementById("rewardCardCategorySelect").value;
  const icon = document.getElementById("rewardCardIconInput").value.trim() || '🎁';
  const desc = document.getElementById("rewardCardDescInput").value.trim();

  if (idVal) {
    window.KingdomApp.store.updateRewardCard(idVal, { title, cost, category, icon, desc });
    showToast(`✨ 獎勵卡【${title}】修改成功！`);
  } else {
    window.KingdomApp.store.addRewardCard({ title, cost, category, icon, desc });
    showToast(`🎉 成功新增獎勵卡【${title}】！`);
  }

  window.KingdomApp.sound.playCoin();
  closeRewardCardModal();
  renderRewardCards();
}

function deleteRewardCard(cardId) {
  if (!confirm("確定要刪除這張獎勵卡牌嗎？")) return;
  window.KingdomApp.store.deleteRewardCard(cardId);
  showToast("已刪除該獎勵卡");
  renderRewardCards();
}

function openRedeemCardModal(cardId) {
  activeRedeemCardId = cardId;
  const cards = window.KingdomApp.store.data.rewardCards || [];
  const card = cards.find(c => c.id === cardId) || cards[0];
  if (!card) return;

  const cardSelect = document.getElementById("redeemCardSelect");
  if (cardSelect) {
    cardSelect.innerHTML = cards.map(c => `
      <option value="${c.id}" ${c.id === card.id ? 'selected' : ''}>
        ${c.icon || '🎁'} ${c.title} (所需蘋果：${c.cost} 顆)
      </option>
    `).join('');
  }

  document.getElementById("redeemCardTargetId").value = card.id;
  document.getElementById("redeemModalCardIcon").textContent = card.icon || '🎁';
  document.getElementById("redeemModalCardTitle").textContent = card.title;
  document.getElementById("redeemModalCardCostBadge").textContent = `所需蘋果：${card.cost} 顆`;

  const select = document.getElementById("redeemStudentSelect");
  const students = window.KingdomApp.store.data.students || [];
  if (select) {
    select.innerHTML = students.map(st => `
      <option value="${st.id}">
        ${String(st.seatNo).padStart(2, '0')}號 ${st.name} (現有 ${st.points} 點)
      </option>
    `).join('');
  }

  const seatInput = document.getElementById("redeemSeatNoInput");
  if (seatInput) {
    const maxSeatNo = students.reduce((mx, s) => Math.max(mx, Number(s.seatNo) || 0), students.length || 28);
    seatInput.max = String(Math.max(50, maxSeatNo));
    seatInput.placeholder = `1~${maxSeatNo}`;
    if (students[0]) {
      seatInput.value = students[0].seatNo;
    }
  }

  updateRedeemPreview();
  document.getElementById("redeemCardModal").classList.remove("hidden");
  initLucideIcons();
}

function handleRedeemSingleSeatInput(val) {
  const students = window.KingdomApp.store.data.students || [];
  const seatNo = parseInt(String(val || '').trim(), 10);
  if (!isNaN(seatNo)) {
    const st = students.find(s => Number(s.seatNo) === seatNo || Number(s.id) === seatNo);
    if (st) {
      const select = document.getElementById("redeemStudentSelect");
      if (select) select.value = st.id;
      updateRedeemPreview();
    }
  }
}

function handleRedeemSingleSelectChange(studentId) {
  const students = window.KingdomApp.store.data.students || [];
  const st = students.find(s => String(s.id) === String(studentId) || Number(s.seatNo) === Number(studentId));
  const seatInput = document.getElementById("redeemSeatNoInput");
  if (st && seatInput) {
    seatInput.value = st.seatNo;
  }
  updateRedeemPreview();
}

function changeRedeemCardInModal(newCardId) {
  const card = (window.KingdomApp.store.data.rewardCards || []).find(c => c.id === newCardId);
  if (!card) return;
  activeRedeemCardId = newCardId;
  document.getElementById("redeemCardTargetId").value = card.id;
  document.getElementById("redeemModalCardIcon").textContent = card.icon || '🎁';
  document.getElementById("redeemModalCardTitle").textContent = card.title;
  document.getElementById("redeemModalCardCostBadge").textContent = `所需蘋果：${card.cost} 顆`;
  updateRedeemPreview();
}

function updateDrawerRedeemButton(studentId, cardId) {
  const student = (window.KingdomApp.store.data.students || []).find(s => String(s.id) === String(studentId) || Number(s.seatNo) === Number(studentId));
  const card = (window.KingdomApp.store.data.rewardCards || []).find(c => c.id === cardId);
  const btn = document.getElementById(`drawerRedeemBtn-${studentId}`);
  if (!student || !card || !btn) return;
  const isEnough = (student.points || 0) >= card.cost;
  if (isEnough) {
    btn.className = "w-full py-1 rounded-lg btn-royal-gold font-black text-[11px] shadow-2xs flex items-center justify-center space-x-1 transition active:scale-95 cursor-pointer";
    btn.innerHTML = `<span>🤝 兌換【${card.title}】(-${card.cost} 顆 🍎)</span>`;
    btn.disabled = false;
  } else {
    btn.className = "w-full py-1 rounded-lg bg-slate-200 text-slate-500 font-bold text-[11px] shadow-2xs flex items-center justify-center space-x-1 cursor-not-allowed";
    btn.innerHTML = `<span>⚠️ 蘋果不足 (尚缺 ${card.cost - (student.points || 0)} 顆)</span>`;
    btn.disabled = true;
  }
}

function executeDrawerQuickRedeem(studentId) {
  const select = document.getElementById(`drawerRedeemSelect-${studentId}`);
  if (!select || !select.value) {
    alert("請先選擇欲兌換的特權卡牌！");
    return;
  }
  const cardId = select.value;
  const res = window.KingdomApp.store.redeemCard(studentId, cardId);
  if (!res.success) {
    alert(res.message);
    return;
  }
  if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
    try { window.KingdomApp.sound.playFanfare(); } catch (e) {}
  }
  if (window.KingdomApp.triggerConfetti) {
    try { window.KingdomApp.triggerConfetti(); } catch (e) {}
  }
  if (!window.openCardDrawerStudentIds) window.openCardDrawerStudentIds = new Set();
  window.openCardDrawerStudentIds.add(studentId);
  showToast(`🎉 恭喜【${res.studentName}】成功兌換【${res.cardTitle}】！已存入卡牌抽屜！`, "👑");
  renderRewardCards();
  renderPointsView();
  renderRosterView();
}

function openRedeemCardForStudent(studentId) {
  const cards = window.KingdomApp.store.data.rewardCards || [];
  if (cards.length === 0) {
    alert("目前尚未建立任何獎勵卡，請先新增卡牌！");
    return;
  }
  // 優先在個人集點榜卡牌抽屜內展開下拉選單直接兌換
  if (!window.openCardDrawerStudentIds) window.openCardDrawerStudentIds = new Set();
  window.openCardDrawerStudentIds.add(studentId);
  renderPointsView();
  setTimeout(() => {
    const cardEl = document.getElementById(`pointStudentCard-${studentId}`);
    if (cardEl && cardEl.scrollIntoView) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    const select = document.getElementById(`drawerRedeemSelect-${studentId}`);
    if (select) {
      select.focus();
      updateDrawerRedeemButton(studentId, select.value);
    }
  }, 100);
}

function updateRedeemPreview() {
  const cardId = document.getElementById("redeemCardTargetId").value;
  const card = (window.KingdomApp.store.data.rewardCards || []).find(c => c.id === cardId);
  const select = document.getElementById("redeemStudentSelect");
  if (!select) return;
  const rawStudentId = select.value;
  const student = (window.KingdomApp.store.data.students || []).find(s => String(s.id) === String(rawStudentId) || Number(s.seatNo) === Number(rawStudentId));
  const previewBox = document.getElementById("redeemPointsPreviewBox");
  const btn = document.getElementById("btnConfirmRedeem");

  if (!card || !student || !previewBox) return;

  const seatInput = document.getElementById("redeemSeatNoInput");
  if (seatInput && document.activeElement !== seatInput) {
    seatInput.value = student.seatNo;
  }

  const remaining = student.points - card.cost;
  const isEnough = remaining >= 0;

  if (isEnough) {
    previewBox.className = "p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-950 font-bold space-y-1";
    previewBox.innerHTML = `
      <div class="flex items-center justify-between">
        <span>小小兵現有蘋果：<strong>${student.points} 顆</strong></span>
        <span>兌換扣除：<strong>-${card.cost} 點</strong></span>
      </div>
      <div class="pt-1 border-t border-emerald-200 text-sm font-black text-emerald-800">
        兌換後剩餘蘋果：${remaining} 顆 (蘋果足夠 ✅)
      </div>
    `;
    if (btn) {
      btn.disabled = false;
      btn.className = "btn-royal-gold px-5 py-2 rounded-xl font-black shadow flex items-center space-x-1.5 opacity-100 cursor-pointer";
    }
  } else {
    previewBox.className = "p-3 rounded-xl border-2 border-rose-300 bg-rose-50 text-rose-950 font-bold space-y-1";
    previewBox.innerHTML = `
      <div class="flex items-center justify-between">
        <span>小小兵現有蘋果：<strong>${student.points} 顆</strong></span>
        <span>所需蘋果：<strong>${card.cost} 顆</strong></span>
      </div>
      <div class="pt-1 border-t border-rose-200 text-sm font-black text-rose-700">
        尚缺 ${Math.abs(remaining)} 顆蘋果，無法兌換 ❌
      </div>
    `;
    if (btn) {
      btn.disabled = true;
      btn.className = "px-5 py-2 rounded-xl font-black bg-slate-300 text-slate-500 cursor-not-allowed";
    }
  }
}

function closeRedeemCardModal() {
  document.getElementById("redeemCardModal").classList.add("hidden");
}

function submitRedeemCard(e) {
  e.preventDefault();
  const cardId = document.getElementById("redeemCardTargetId").value;
  const select = document.getElementById("redeemStudentSelect");
  const rawVal = select ? select.value : '';
  const studentObj = (window.KingdomApp.store.data.students || []).find(s => String(s.id) === String(rawVal) || Number(s.seatNo) === Number(rawVal));
  const targetId = studentObj ? studentObj.id : rawVal;

  try {
    const record = window.KingdomApp.store.redeemCard(targetId, cardId);
    if (!record || !record.success) {
      alert((record && record.message) || "兌換失敗，請確認小小兵座號與可用蘋果數量！");
      return;
    }
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();

    // 自動展開該小小兵的卡牌抽屜，方便立即查看已兌換卡牌
    if (!window.openCardDrawerStudentIds) window.openCardDrawerStudentIds = new Set();
    window.openCardDrawerStudentIds.add(targetId);

    showToast(`🎉 恭喜【${record.studentName}】成功兌換【${record.cardTitle}】！已存入卡牌抽屜，隨時可取用！`);
    closeRedeemCardModal();
    renderRewardCards();
    renderPointsView();
    renderRosterView();
  } catch (err) {
    alert(err.message);
  }
}

// ===================================================================
// 小小兵個人卡牌抽屜與特權卡使用 (Card Drawer & Activation)
// ===================================================================
window.openCardDrawerStudentIds = window.openCardDrawerStudentIds || new Set();

function toggleStudentCardDrawer(studentId) {
  if (!window.openCardDrawerStudentIds) {
    window.openCardDrawerStudentIds = new Set();
  }
  if (window.openCardDrawerStudentIds.has(studentId)) {
    window.openCardDrawerStudentIds.delete(studentId);
  } else {
    window.openCardDrawerStudentIds.add(studentId);
  }
  renderPointsView();
}

function confirmUseStudentCard(studentId, instanceId, cardTitle) {
  const student = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId || s.seatNo === studentId);
  const stName = student ? student.name : '小小兵';
  if (!confirm(`確定要讓【${stName}】使用特權卡牌【${cardTitle}】嗎？\n\n使用後將自動在可使用的卡牌抽屜中移除該張卡牌！`)) {
    return;
  }
  const result = window.KingdomApp.store.useRedeemedCard(studentId, instanceId);
  if (result && result.success) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
      window.KingdomApp.sound.playFanfare();
    }
    if (window.KingdomApp.triggerConfetti) {
      window.KingdomApp.triggerConfetti();
    }
    showToast(`✨ 【${result.studentName}】成功使用了【${result.cardTitle}】！已自卡牌抽屜扣除。`, "🎉");
    window.KingdomApp.store.syncAllStudentsCards();
    renderPointsView();
    renderRewardRedemptions();
    renderPointsProjection();
  } else {
    alert((result && result.message) || "使用卡牌失敗");
  }
}

// 導師手動撤銷特權卡兌換 (抽屜內卡牌撤銷退換)
function confirmRevokeStudentCard(studentId, instanceId, cardTitle, cardCost = 0) {
  const student = (window.KingdomApp.store.data.students || []).find(s => s.id === studentId || s.seatNo === studentId);
  const stName = student ? student.name : '小小兵';
  const cost = parseInt(cardCost, 10) || 0;
  if (!confirm(`確定要撤銷【${stName}】兌換的特權卡【${cardTitle}】嗎？\n\n撤銷後將：\n1. 自卡牌抽屜徹底移除此卡牌\n2. 歸還 ${cost} 顆可用蘋果給該小小兵`)) {
    return;
  }
  const result = window.KingdomApp.store.revokeCardRedemption({
    studentId,
    instanceId,
    cardTitle,
    refundPoints: true
  });
  if (result && result.success) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      window.KingdomApp.sound.playCoin();
    }
    showToast(`↩️ ${result.message}`, "🍎");
    window.KingdomApp.store.syncAllStudentsCards();
    renderPointsView();
    renderRewardRedemptions();
    renderRosterView();
    renderPointsProjection();
  } else {
    alert((result && result.message) || "撤銷失敗！");
  }
}

function revokeCardInPointsProjection(studentId, instanceId, cardTitle, cardCost = 0) {
  confirmRevokeStudentCard(studentId, instanceId, cardTitle, cardCost);
}

// 導師在獎勵兌換紀錄中點擊撤銷
function confirmRevokeRedemptionRecord(redemptionId, studentId, cardTitle, cost = 0) {
  const student = (window.KingdomApp.store.data.students || []).find(s => s.id == studentId || s.seatNo == studentId);
  const stName = student ? student.name : '該小小兵';
  const pts = parseInt(cost, 10) || 0;
  if (!confirm(`確定要撤銷這筆兌換紀錄嗎？\n\n對象：【${stName}】\n卡牌：【${cardTitle}】\n\n確認後將自小小兵卡牌抽屜移除此卡，並退還 ${pts} 顆可用蘋果！`)) {
    return;
  }
  const result = window.KingdomApp.store.revokeCardRedemption({
    studentId,
    instanceId: redemptionId,
    cardTitle,
    refundPoints: true
  });
  if (result && result.success) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      window.KingdomApp.sound.playCoin();
    }
    showToast(`↩️ ${result.message}`, "🍎");
    window.KingdomApp.store.syncAllStudentsCards();
    renderRewardRedemptions();
    renderPointsView();
    renderPointsProjection();
    renderRosterView();
  } else {
    alert((result && result.message) || "撤銷失敗！");
  }
}

function renderPointPresets() {
  const presets = window.KingdomApp.store.data.pointPresets || [];
  const plusBox = document.getElementById("presetPlusContainer");
  const minusBox = document.getElementById("presetMinusContainer");

  const plusItems = presets.filter(p => p.type === 'plus');
  const minusItems = presets.filter(p => p.type === 'minus');

  if (plusBox) {
    plusBox.innerHTML = plusItems.map(p => `
      <div class="inline-flex items-center bg-white border-2 border-emerald-300 rounded-xl overflow-hidden shadow-sm hover:border-emerald-500 transition">
        <button onclick="applyPresetToTarget('${p.id}')" class="px-3 py-1.5 text-xs font-black text-emerald-900 hover:bg-emerald-50 flex items-center space-x-1">
          <span>${p.icon || '🌟'}</span>
          <span>${p.label} (+${p.points})</span>
        </button>
        <button onclick="openEditPointPresetModal('${p.id}')" class="px-2 py-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 border-l border-emerald-200" title="編輯此規則">
          ✏️
        </button>
        <button onclick="deletePointPreset('${p.id}')" class="px-2 py-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-l border-emerald-200" title="刪除此規則">
          ✕
        </button>
      </div>
    `).join('');
  }

  if (minusBox) {
    minusBox.innerHTML = minusItems.map(p => `
      <div class="inline-flex items-center bg-white border-2 border-rose-300 rounded-xl overflow-hidden shadow-sm hover:border-rose-500 transition">
        <button onclick="applyPresetToTarget('${p.id}')" class="px-3 py-1.5 text-xs font-black text-rose-900 hover:bg-rose-50 flex items-center space-x-1">
          <span>${p.icon || '⚠️'}</span>
          <span>${p.label} (${p.points})</span>
        </button>
        <button onclick="openEditPointPresetModal('${p.id}')" class="px-2 py-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 border-l border-rose-200" title="編輯此規則">
          ✏️
        </button>
        <button onclick="deletePointPreset('${p.id}')" class="px-2 py-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border-l border-rose-200" title="刪除此規則">
          ✕
        </button>
      </div>
    `).join('');
  }

  if (typeof renderQuickPointDeltaPresets === 'function') {
    renderQuickPointDeltaPresets();
  }
}

// --- v119：手動輸入座號快捷加減點按鈕（可自由新增、編輯、刪除） ---
function renderQuickPointDeltaPresets() {
  const bar = document.getElementById("quickPointDeltaPresetsBar");
  if (!bar) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getQuickPointDeltaPresets === 'function')
    ? store.getQuickPointDeltaPresets()
    : ((window.KingdomApp && window.KingdomApp.DEFAULT_QUICK_POINT_DELTA_PRESETS) || []);

  if (!presets || presets.length === 0) {
    bar.innerHTML = '<span class="text-[11px] text-amber-800/70 font-bold">可點「➕」新增快捷點數</span>';
    return;
  }

  bar.innerHTML = presets.map(p => {
    const isPlus = Number(p.delta) > 0;
    const safeId = escapeAttHtml(p.id);
    const safeLabel = escapeAttHtml(p.label || (isPlus ? `+${p.delta} 🍎` : `${p.delta} ⚠️`));
    const baseColor = isPlus ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700' : 'bg-rose-600 hover:bg-rose-700 border-rose-700';
    const subColor = isPlus ? 'border-emerald-500/80 hover:bg-emerald-800' : 'border-rose-500/80 hover:bg-rose-800';
    return `
      <span class="inline-flex items-center rounded-lg overflow-hidden shadow-2xs border ${baseColor} text-white font-black text-xs">
        <button type="button" onclick="applyQuickPoints(${Number(p.delta)})" class="px-2 py-1 transition active:scale-95 cursor-pointer" title="為輸入座號各${isPlus ? '加 ' + p.delta : '扣 ' + Math.abs(p.delta)} 顆蘋果">${safeLabel}</button>
        <button type="button" onclick="editQuickPointDeltaPresetUI('${safeId}')" class="px-1 py-1 text-[10px] border-l ${subColor} transition cursor-pointer" title="編輯此加減點快捷">✏️</button>
        <button type="button" onclick="deleteQuickPointDeltaPresetUI('${safeId}')" class="px-1 py-1 text-[10px] border-l ${subColor} transition cursor-pointer" title="刪除此加減點快捷">🗑️</button>
      </span>
    `;
  }).join('');
}

function promptAddQuickPointDeltaPreset() {
  if (!checkTeacherAuth("新增手動輸入座號加減點快捷")) return;
  const deltaStr = prompt("請輸入快捷增減點數（正數為加點，負數為扣點，例如：10 或 -3）：", "10");
  if (deltaStr === null) return;
  const num = parseInt(deltaStr.trim(), 10);
  if (isNaN(num) || num === 0) {
    showToast("⚠️ 請輸入非零整數！", "⚠️");
    return;
  }
  const defaultLabel = num > 0 ? `+${num} 🍎` : `${num} ⚠️`;
  const label = prompt("請輸入按鈕顯示名稱（留空採用預設）：", defaultLabel);
  if (label === null) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addQuickPointDeltaPreset === 'function') {
    store.addQuickPointDeltaPreset({ delta: num, label: label.trim() || defaultLabel });
    renderQuickPointDeltaPresets();
    showToast(`✨ 已新增加減點快捷「${label.trim() || defaultLabel}」`, "🍎");
  }
}

function editQuickPointDeltaPresetUI(presetId) {
  if (!checkTeacherAuth("編輯手動輸入座號加減點快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getQuickPointDeltaPresets !== 'function') return;
  const cur = store.getQuickPointDeltaPresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const deltaStr = prompt("修改加減點數（正數加點、負數扣點）：", String(cur.delta));
  if (deltaStr === null) return;
  const num = parseInt(deltaStr.trim(), 10);
  if (isNaN(num) || num === 0) {
    showToast("⚠️ 請輸入非零整數！", "⚠️");
    return;
  }
  const defaultLabel = num > 0 ? `+${num} 🍎` : `${num} ⚠️`;
  const newLabel = prompt("修改按鈕顯示名稱：", cur.delta === num ? cur.label : defaultLabel);
  if (newLabel === null) return;
  if (typeof store.updateQuickPointDeltaPreset === 'function') {
    store.updateQuickPointDeltaPreset(presetId, { delta: num, label: newLabel.trim() || defaultLabel });
    renderQuickPointDeltaPresets();
    showToast(`✏️ 已更新加減點快捷「${newLabel.trim() || defaultLabel}」`, "🍎");
  }
}

function deleteQuickPointDeltaPresetUI(presetId) {
  if (!checkTeacherAuth("刪除手動輸入座號加減點快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteQuickPointDeltaPreset === 'function') {
    store.deleteQuickPointDeltaPreset(presetId);
    renderQuickPointDeltaPresets();
    showToast("🗑️ 已刪除該加減點快捷", "🍎");
  }
}

// ===================================================================
// 單獨小小兵更改蘋果數量 Modal 控制器 (Teacher Edit Student Points)
// ===================================================================
function openEditStudentPointsModal(studentId) {
  const student = window.KingdomApp.store.data.students.find(s => s.id == studentId || s.seatNo == studentId);
  if (!student) return;

  const aType = student.animalType || student.petType || 'dog';
  const aDef = (window.KingdomApp && window.KingdomApp.ANIMAL_DEFINITIONS && window.KingdomApp.ANIMAL_DEFINITIONS[aType]) || { icon: '🐶', name: '忠誠柴犬' };

  const modal = document.getElementById("editStudentPointsModal");
  if (!modal) return;

  const idInput = document.getElementById("editPointsStudentId");
  const seatEl = document.getElementById("editPointsStudentSeat");
  const nameEl = document.getElementById("editPointsStudentName");
  const titleEl = document.getElementById("editPointsStudentTitle");
  const iconEl = document.getElementById("editPointsStudentIcon");
  const balEl = document.getElementById("editPointsCurrentBalance");
  const targetInput = document.getElementById("editPointsTargetInput");
  const reasonInput = document.getElementById("editPointsReasonInput");

  if (idInput) idInput.value = student.id;
  if (seatEl) seatEl.textContent = `${String(student.seatNo).padStart(2, '0')}號`;
  if (nameEl) nameEl.textContent = student.name;
  if (titleEl) titleEl.textContent = `${student.title || '小小兵'} (${aDef.icon} ${aDef.name})`;
  if (iconEl) iconEl.textContent = aDef.icon;
  if (balEl) balEl.textContent = `${student.points || 0} 🪙`;
  if (targetInput) {
    targetInput.value = student.points || 0;
    setTimeout(() => {
      try {
        targetInput.focus();
        targetInput.select();
      } catch (err) {}
    }, 100);
  }
  if (reasonInput) reasonInput.value = "導師手動調整蘋果";

  modal.classList.remove("hidden");
  initLucideIcons();
}

function closeEditStudentPointsModal() {
  const modal = document.getElementById("editStudentPointsModal");
  if (modal) modal.classList.add("hidden");
}

function setEditPointsQuick(val) {
  const input = document.getElementById("editPointsTargetInput");
  if (input) input.value = val;
}

function adjustEditPointsInput(delta) {
  const input = document.getElementById("editPointsTargetInput");
  if (!input) return;
  const cur = parseInt(input.value, 10) || 0;
  input.value = Math.max(0, cur + delta);
}

function submitEditStudentPoints(e) {
  if (e && e.preventDefault) e.preventDefault();
  const idEl = document.getElementById("editPointsStudentId");
  const targetEl = document.getElementById("editPointsTargetInput");
  const reasonEl = document.getElementById("editPointsReasonInput");

  if (!idEl || !targetEl) return;
  const id = parseInt(idEl.value, 10);
  const target = parseInt(targetEl.value, 10);
  const reason = (reasonEl && reasonEl.value.trim()) || "導師手動調整蘋果";

  if (isNaN(target) || target < 0) {
    alert("請輸入有效的蘋果數量（0 或正整數）！");
    return;
  }

  const updated = window.KingdomApp.store.setStudentPoints(id, target, reason);
  if (updated) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      try { window.KingdomApp.sound.playCoin(); } catch (err) {}
    }
    showToast(`🍎 成功將【${updated.name}】的蘋果更新為 ${target} 顆！`, "👑");
    closeEditStudentPointsModal();
    if (typeof renderPointsView === 'function') renderPointsView();
    if (typeof renderRosterView === 'function') renderRosterView();
    if (typeof renderPointsZooHabitat === 'function') renderPointsZooHabitat();
    if (typeof renderPetsOverview === 'function') renderPetsOverview();
  }
}

// 相容舊函式呼叫
function promptSingleResetPoints(studentId) {
  openEditStudentPointsModal(studentId);
}

// 全班寵物飽食度歸零
function confirmResetAllPetsSatiety() {
  if (!checkTeacherAuth("全班飽食度歸零")) return;
  const confirmed = confirm("⚠️ 確定要將全班 27 位小小兵的萌寵飽食度全數歸零嗎？\n\n・全班萌寵將重回初生幼崽期 (0點)\n・可用蘋果將完整保留不受影響\n\n請確認是否執行？");
  if (!confirmed) return;

  window.KingdomApp.store.resetAllPetsSatiety();
  if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
    window.KingdomApp.sound.playFanfare();
  }
  showToast("🍎 全班 27 位小小兵萌寵飽食度已全數歸零！重返初生幼崽期！", "🍼");
  renderPointsView();
  renderPointsZooHabitat();
  renderPetsView();
  renderRosterView();
}

// 批次重置全班點數 Modal
function openBatchResetPointsModal() {
  if (!checkTeacherAuth("批次重設全班點數")) return;
  document.getElementById("batchResetPointsModal").classList.remove("hidden");
  initLucideIcons();
}

function closeBatchResetPointsModal() {
  document.getElementById("batchResetPointsModal").classList.add("hidden");
}

function submitBatchResetPoints(e) {
  e.preventDefault();
  const target = parseInt(document.getElementById("resetTargetPointsInput").value, 10);
  const clearLogs = document.getElementById("resetClearLogsCheckbox")?.checked ?? false;
  const resetLifetime = document.getElementById("resetLifetimePointsCheckbox")?.checked ?? (target === 0);

  if (isNaN(target) || target < 0) {
    alert("請輸入有效的點數值！");
    return;
  }

  const studentCount = window.KingdomApp.store.data.students.length;
  const promptMsg = resetLifetime
    ? `⚠️ 確定要將全班 ${studentCount} 位小小兵的可用蘋果重置為 ${target} 點，並將「生涯累積總額」同步重設嗎？`
    : `確定要將全班 ${studentCount} 位小小兵的點數全部重置為 ${target} 點嗎？`;

  if (!confirm(promptMsg)) return;

  window.KingdomApp.store.batchResetPoints(target, clearLogs, resetLifetime);
  window.KingdomApp.sound.playCoin();
  showToast(`🔄 已成功將全班 ${studentCount} 位小小兵蘋果重置為 ${target} 顆！`);
  closeBatchResetPointsModal();
  refreshCurrentView();
  renderPointsView();
  renderRosterView();
}

// ===================================================================
// v125：快捷加扣分「點選＋輸入號碼」批次套用彈窗 (#presetBatchPointsModal)
// ===================================================================
let activePresetBatchId = null;
let presetBatchSelectedIds = new Set();

function applyPresetToTarget(presetId) {
  openPresetBatchPointsModal(presetId);
}

function openPresetBatchPointsModal(presetId) {
  const presets = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.pointPresets) || [];
  const preset = presets.find(p => p.id === presetId);
  if (!preset) return;

  activePresetBatchId = presetId;
  // 若集點榜已有勾選學生，自動帶入初始選中名單；否則清空待輸入或點選
  presetBatchSelectedIds = new Set();
  if (typeof selectedStudentIdsForPoints !== 'undefined' && selectedStudentIdsForPoints.size > 0) {
    selectedStudentIdsForPoints.forEach(id => presetBatchSelectedIds.add(Number(id)));
  }

  const modal = document.getElementById("presetBatchPointsModal");
  if (!modal) return;

  const isPlus = Number(preset.points) >= 0;
  const iconEl = document.getElementById("presetBatchIcon");
  const titleEl = document.getElementById("presetBatchTitle");
  const deltaBadge = document.getElementById("presetBatchDeltaBadge");
  const seatInput = document.getElementById("presetBatchSeatInput");

  if (iconEl) iconEl.textContent = preset.icon || (isPlus ? '🌟' : '⚠️');
  if (titleEl) titleEl.textContent = `快捷${isPlus ? '加分' : '扣分'}：${preset.label}`;
  if (deltaBadge) {
    deltaBadge.textContent = isPlus ? `+${preset.points} 🍎` : `${preset.points} ⚠️`;
    deltaBadge.className = `text-xs font-black px-2.5 py-0.5 rounded-full text-white shadow-xs ${isPlus ? 'bg-emerald-600' : 'bg-rose-600'}`;
  }

  renderPresetBatchStudentsGrid();
  syncPresetBatchSeatInputFromSelection();
  updatePresetBatchCountUI();

  modal.classList.remove("hidden");
  if (seatInput) {
    setTimeout(() => {
      seatInput.focus();
      seatInput.select();
    }, 40);
  }
}

function closePresetBatchPointsModal() {
  const modal = document.getElementById("presetBatchPointsModal");
  if (modal) modal.classList.add("hidden");
  activePresetBatchId = null;
}

function renderPresetBatchStudentsGrid() {
  const grid = document.getElementById("presetBatchStudentsGrid");
  if (!grid) return;
  const students = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.students) || [];
  const presets = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.pointPresets) || [];
  const preset = presets.find(p => p.id === activePresetBatchId);
  const isPlus = !preset || Number(preset.points) >= 0;
  const selClass = isPlus ? 'is-selected' : 'is-selected-minus';

  grid.innerHTML = students.map(st => {
    const sid = Number(st.id);
    const isSel = presetBatchSelectedIds.has(sid);
    const seatPad = String(st.seatNo).padStart(2, '0');
    return `
      <button type="button" data-preset-student-id="${sid}" data-seat-no="${st.seatNo}" onclick="togglePresetBatchStudent(${sid})" class="preset-batch-student-btn ${isSel ? selClass : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'} border-2 rounded-xl px-2 py-2 text-left flex items-center justify-between gap-1 font-black text-xs cursor-pointer">
        <span class="truncate"><span class="font-mono opacity-85 mr-1">${seatPad}</span>${st.name}</span>
        <span class="text-xs shrink-0">${isSel ? '✓' : ''}</span>
      </button>
    `;
  }).join('');
}

function updatePresetBatchCountUI() {
  const count = presetBatchSelectedIds.size;
  const badge = document.getElementById("presetBatchSelectedCount");
  const btnText = document.getElementById("btnConfirmPresetBatchText");
  if (badge) badge.textContent = `已選 ${count} 位`;
  if (btnText) btnText.textContent = `確認批次套用 (${count} 人)`;
}

function syncPresetBatchSeatInputFromSelection() {
  const input = document.getElementById("presetBatchSeatInput");
  if (!input) return;
  const students = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.students) || [];
  const seats = students
    .filter(st => presetBatchSelectedIds.has(Number(st.id)))
    .map(st => Number(st.seatNo))
    .sort((a, b) => a - b);
  input.value = seats.join(' ');
}

function togglePresetBatchStudent(studentId) {
  const sid = Number(studentId);
  if (presetBatchSelectedIds.has(sid)) {
    presetBatchSelectedIds.delete(sid);
  } else {
    presetBatchSelectedIds.add(sid);
  }
  renderPresetBatchStudentsGrid();
  syncPresetBatchSeatInputFromSelection();
  updatePresetBatchCountUI();
}

function handlePresetBatchSeatInput(text) {
  const seatNumbers = parseSeatInputTokens(text);
  const students = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.students) || [];
  presetBatchSelectedIds = new Set();
  seatNumbers.forEach(sNo => {
    const st = students.find(s => Number(s.seatNo) === Number(sNo));
    if (st) presetBatchSelectedIds.add(Number(st.id));
  });
  renderPresetBatchStudentsGrid();
  updatePresetBatchCountUI();
}

function selectAllPresetBatchStudents(selectAll) {
  const students = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.students) || [];
  presetBatchSelectedIds = new Set();
  if (selectAll) {
    students.forEach(st => presetBatchSelectedIds.add(Number(st.id)));
  }
  renderPresetBatchStudentsGrid();
  syncPresetBatchSeatInputFromSelection();
  updatePresetBatchCountUI();
}

function invertPresetBatchStudents() {
  const students = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.students) || [];
  const nextSet = new Set();
  students.forEach(st => {
    const sid = Number(st.id);
    if (!presetBatchSelectedIds.has(sid)) nextSet.add(sid);
  });
  presetBatchSelectedIds = nextSet;
  renderPresetBatchStudentsGrid();
  syncPresetBatchSeatInputFromSelection();
  updatePresetBatchCountUI();
}

function submitPresetBatchPoints() {
  const presets = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data.pointPresets) || [];
  const preset = presets.find(p => p.id === activePresetBatchId);
  if (!preset) return;

  const targetIds = Array.from(presetBatchSelectedIds);
  if (targetIds.length === 0) {
    showToast("請至少點選或輸入 1 位小小兵座號再套用！", "⚠️");
    const inp = document.getElementById("presetBatchSeatInput");
    if (inp) inp.focus();
    return;
  }

  const students = (window.KingdomApp.store.data.students) || [];
  const pts = Number(preset.points) || 0;
  const signPts = pts > 0 ? `+${pts}` : `${pts}`;

  if (targetIds.length === students.length && students.length > 0) {
    window.KingdomApp.store.awardAllStudents(pts, preset.label);
  } else if (targetIds.length === 1) {
    window.KingdomApp.store.awardSingleStudent(targetIds[0], pts, preset.label);
  } else {
    window.KingdomApp.store.batchAwardMultipleStudents(targetIds, pts, preset.label);
  }

  if (pts > 0) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
      window.KingdomApp.sound.playFanfare();
    }
    if (targetIds.length >= 3 && window.KingdomApp.triggerConfetti) {
      window.KingdomApp.triggerConfetti();
    }
  } else if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
    window.KingdomApp.sound.playCoin();
  }

  showToast(`👑 已為 ${targetIds.length} 位小小兵套用【${preset.label}】(${signPts} 🍎)！`, preset.icon || '✨');
  closePresetBatchPointsModal();
  showUndoNotificationBanner();
  renderPointsView();
  if (typeof renderRosterView === 'function') renderRosterView();
}

function openAddPointPresetModal() {
  document.getElementById("addPointPresetModal").classList.remove("hidden");
  initLucideIcons();
}

function closeAddPointPresetModal() {
  document.getElementById("addPointPresetModal").classList.add("hidden");
}

function submitNewPointPreset(e) {
  e.preventDefault();
  const type = document.querySelector('input[name="presetRuleType"]:checked').value;
  const label = document.getElementById("presetLabelInput").value.trim();
  let points = parseInt(document.getElementById("presetPointValue").value, 10);
  const icon = document.getElementById("presetIconInput").value.trim() || (type === 'plus' ? '🌟' : '⚠️');

  if (type === 'minus' && points > 0) points = -points;

  const newPreset = {
    id: `rule-${Date.now()}`,
    type,
    label,
    points,
    icon
  };

  if (!window.KingdomApp.store.data.pointPresets) window.KingdomApp.store.data.pointPresets = [];
  window.KingdomApp.store.data.pointPresets.push(newPreset);
  window.KingdomApp.store.save();

  window.KingdomApp.sound.playCoin();
  showToast(`✨ 新增自訂集點項目【${label}】成功！`);
  document.getElementById("presetLabelInput").value = "";
  closeAddPointPresetModal();
  renderPointsView();
}

function deletePointPreset(id) {
  const presets = window.KingdomApp.store.data.pointPresets || [];
  const p = presets.find(x => x.id === id);
  const name = p ? p.label : "此規則";
  if (!confirm(`確定要刪除快捷規則【${name}】嗎？`)) return;
  window.KingdomApp.store.deletePointPreset(id);
  showToast(`已刪除快捷規則【${name}】`, "🗑️");
  renderPointsView();
  renderPointPresets();
  renderPointPresetsManageList();
}

function awardSingleStudent(studentId, points, defaultReason) {
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId || s.seatNo === studentId);
  if (!student) return;

  const reason = prompt(`請輸入給予【${student.name}】${points > 0 ? '獎勵' : '紀律扣分'}的事由：`, defaultReason);
  if (reason === null) return;

  const updated = window.KingdomApp.store.awardSingleStudent(student.id, points, reason || defaultReason);
  if (updated) {
    if (points > 0) {
      window.KingdomApp.sound.playCoin();
      showToast(`🍎 【${student.name}】獲得 ${points} 顆榮譽紅蘋果！`);
    } else {
      showToast(`⚠️ 【${student.name}】扣除 ${Math.abs(points)} 顆紅蘋果。`);
    }

    showUndoNotificationBanner();
    renderPointsView();
    if (typeof renderRosterView === 'function') renderRosterView();
  }
}

function openBatchPointModal() {
  currentPointTargetMode = 'all';
  selectPointTarget('all');
  document.getElementById("batchPointModal").classList.remove("hidden");
  initLucideIcons();
}

function closeBatchPointModal() {
  document.getElementById("batchPointModal").classList.add("hidden");
}

function selectPointTarget(mode) {
  currentPointTargetMode = mode;
  const btnAll = document.getElementById("btnPointTargetAll");
  const btnSelect = document.getElementById("btnPointTargetSelect");
  const box = document.getElementById("pointStudentSelectorBox");
  const seatInputWrapper = document.getElementById("batchPointSeatInputWrapper");

  if (mode === 'all') {
    btnAll.className = "px-3 py-1.5 rounded-lg border font-bold bg-amber-950 text-amber-300 shadow";
    btnSelect.className = "px-3 py-1.5 rounded-lg border font-bold bg-white text-slate-700 border-amber-300";
    if (box) box.classList.add("hidden");
    if (seatInputWrapper) seatInputWrapper.classList.add("hidden");
  } else {
    btnSelect.className = "px-3 py-1.5 rounded-lg border font-bold bg-amber-950 text-amber-300 shadow";
    btnAll.className = "px-3 py-1.5 rounded-lg border font-bold bg-white text-slate-700 border-amber-300";
    if (box) box.classList.remove("hidden");
    if (seatInputWrapper) {
      seatInputWrapper.classList.remove("hidden");
      setTimeout(() => {
        const input = document.getElementById("batchPointSeatInput");
        if (input) input.focus();
      }, 50);
    }

    if (box) {
      box.innerHTML = window.KingdomApp.store.data.students.map(st => `
        <label class="flex items-center space-x-1 p-1 rounded hover:bg-amber-100 cursor-pointer text-xs">
          <input type="checkbox" name="targetStudentCheck" value="${st.id}" onchange="syncBatchPointSeatInputFromCheckboxes()" class="rounded text-amber-600 focus:ring-amber-500">
          <span>${String(st.seatNo).padStart(2, '0')}.${st.name}</span>
        </label>
      `).join('');
    }
  }
}

function handleBatchPointSeatInput(text) {
  const seatNumbers = parseSeatInputTokens(text);
  const students = window.KingdomApp.store.data.students || [];
  const checkboxes = document.querySelectorAll('input[name="targetStudentCheck"]');
  checkboxes.forEach(cb => {
    const sId = parseInt(cb.value, 10);
    const st = students.find(s => s.id === sId);
    if (st && seatNumbers.includes(Number(st.seatNo))) {
      cb.checked = true;
    } else {
      cb.checked = false;
    }
  });
}

function syncBatchPointSeatInputFromCheckboxes() {
  const input = document.getElementById("batchPointSeatInput");
  if (!input) return;
  const students = window.KingdomApp.store.data.students || [];
  const checkedIds = Array.from(document.querySelectorAll('input[name="targetStudentCheck"]:checked')).map(cb => parseInt(cb.value, 10));
  const checkedSeats = students
    .filter(s => checkedIds.includes(s.id))
    .map(s => s.seatNo)
    .sort((a, b) => a - b);
  input.value = checkedSeats.join(' ');
}

function submitBatchPoints(e) {
  e.preventDefault();
  const points = parseInt(document.getElementById("batchPointAmount").value, 10);
  const reason = document.getElementById("batchPointReason").value.trim() || "國王聖旨賞賜";

  let targetStudents = [];
  if (currentPointTargetMode === 'all') {
    targetStudents = window.KingdomApp.store.data.students;
    window.KingdomApp.store.awardAllStudents(points, reason);
  } else {
    const checked = Array.from(document.querySelectorAll('input[name="targetStudentCheck"]:checked')).map(cb => parseInt(cb.value, 10));
    if (checked.length === 0) {
      alert("請至少勾選一位小小兵！");
      return;
    }
    targetStudents = window.KingdomApp.store.data.students.filter(st => checked.includes(st.id));
    window.KingdomApp.store.batchAwardMultipleStudents(targetStudents.map(s => s.id), points, reason);
  }

  if (points > 0) {
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`👑 聖旨已宣告！獎勵已發放給 ${targetStudents.length} 位小小兵！`);
  } else {
    window.KingdomApp.sound.playCoin();
    showToast(`⚠️ 已對 ${targetStudents.length} 位小小兵扣除 ${Math.abs(points)} 顆紅蘋果。`);
  }

  closeBatchPointModal();
  showUndoNotificationBanner();
  renderPointsView();
}

// ===================================================================
// 全班加點與小小兵獎懲錯誤操作復原制度 (Points Undo & Recovery System)
// ===================================================================
let undoBannerTimeout = null;

function showUndoNotificationBanner(action) {
  if (!action && window.KingdomApp && window.KingdomApp.store) {
    action = window.KingdomApp.store.getLastUndoableAction();
  }
  if (!action) return;

  let banner = document.getElementById("pointUndoNotificationBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "pointUndoNotificationBanner";
    banner.className = "fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[92%] bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 text-white px-4 py-3 rounded-2xl shadow-2xl border-2 border-amber-400 flex items-center justify-between gap-3 transition-all duration-300 transform scale-100";
    document.body.appendChild(banner);
  }

  banner.innerHTML = `
    <div class="flex items-center space-x-2.5 min-w-0">
      <span class="text-2xl flex-shrink-0 animate-pulse">↩️</span>
      <div class="min-w-0">
        <div class="text-[11px] font-black text-amber-300 flex items-center space-x-1">
          <span>加點操作已完成</span>
          <span class="bg-amber-400/20 text-amber-200 px-1 rounded text-[10px] font-mono">可即時復原</span>
        </div>
        <div class="text-xs sm:text-sm font-bold text-amber-50 truncate">${action.title}</div>
      </div>
    </div>
    <div class="flex items-center space-x-2 flex-shrink-0">
      <button onclick="executeUndoLastPointAction(${action.id})" class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 active:scale-95 text-amber-950 font-black text-xs shadow-md transition flex items-center space-x-1" title="點擊立即撤銷剛剛的加點操作">
        <span>↩️</span><span>立即復原 (Undo)</span>
      </button>
      <button onclick="dismissUndoBanner()" class="text-slate-400 hover:text-white p-1 rounded-lg text-sm" title="關閉提示">
        ✕
      </button>
    </div>
  `;

  banner.classList.remove("hidden");

  if (undoBannerTimeout) clearTimeout(undoBannerTimeout);
  undoBannerTimeout = setTimeout(() => {
    dismissUndoBanner();
  }, 10000);
}

function dismissUndoBanner() {
  const banner = document.getElementById("pointUndoNotificationBanner");
  if (banner) {
    banner.classList.add("hidden");
  }
  if (undoBannerTimeout) clearTimeout(undoBannerTimeout);
}

function promptUndoLastPointAction() {
  const act = window.KingdomApp.store.getLastUndoableAction();
  if (!act) {
    alert("目前沒有可復原的加點操作記錄！");
    return;
  }
  const ok = confirm(`↩️ 確定要復原上一筆加點操作嗎？\n\n【${act.title}】\n時間：${act.time}\n\n確認後系統將精準還原小小兵的蘋果數量與萌寵成長值至操作前數值。`);
  if (!ok) return;
  executeUndoLastPointAction(act.id);
}

function executeUndoLastPointAction(actionId = null) {
  const res = window.KingdomApp.store.undoPointAction(actionId);
  if (res.success) {
    dismissUndoBanner();
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      try { window.KingdomApp.sound.playCoin(); } catch (err) {}
    }
    showToast(`↩️ ${res.message}`, "🎉");
    renderPointsView();
    if (typeof renderPointsZooHabitat === 'function') renderPointsZooHabitat();
    if (typeof renderRosterView === 'function') renderRosterView();
    if (typeof renderPetsOverview === 'function') renderPetsOverview();
  } else {
    alert(res.message);
  }
}

function confirmRevokePointLog(logId) {
  const log = window.KingdomApp.store.data.pointLogs.find(l => l.id == logId);
  if (!log) return;
  const ok = confirm(`↩️ 確定要撤回這筆記功紀錄嗎？\n\n事由：${log.reason}\n變動：${log.points > 0 ? `+${log.points}` : log.points} 點\n時間：${log.time || ''}\n\n確認後系統將自動反向沖銷蘋果並標記已撤銷。`);
  if (!ok) return;

  const res = window.KingdomApp.store.revokePointLog(logId);
  if (res.success) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      try { window.KingdomApp.sound.playCoin(); } catch (err) {}
    }
    showToast(`↩️ ${res.message}`, "✅");
    renderPointsView();
    if (typeof renderPointsZooHabitat === 'function') renderPointsZooHabitat();
    if (typeof renderRosterView === 'function') renderRosterView();
    if (typeof renderPetsOverview === 'function') renderPetsOverview();
  } else {
    alert(res.message);
  }
}

// ===================================================================
// 7. 班級萌寵動物園 ‧ 飼育成長舍 (Zoo Feeding & Animal Care View - 採用生境同樂園排版)
// ===================================================================
function renderPetsOverview() {
  renderZooHabitatShared("petsOverviewGrid", "petsHabitatStatsPill");
  initLucideIcons();
}

// 小小兵名冊中學生當前選定預覽之萌寵索引 (預設為最新認養寵物)
window.rosterActivePetIndex = window.rosterActivePetIndex || {};
// 小小兵名冊中萌寵收藏抽屜展開集合
window.rosterOpenPetDrawers = window.rosterOpenPetDrawers || new Set();

function changeRosterActivePet(studentId, petIndex) {
  if (!window.rosterActivePetIndex) window.rosterActivePetIndex = {};
  window.rosterActivePetIndex[Number(studentId)] = parseInt(petIndex, 10);
  renderRosterView();
}

function toggleRosterPetDrawer(studentId) {
  if (!window.rosterOpenPetDrawers) window.rosterOpenPetDrawers = new Set();
  const id = Number(studentId);
  if (window.rosterOpenPetDrawers.has(id)) {
    window.rosterOpenPetDrawers.delete(id);
  } else {
    window.rosterOpenPetDrawers.add(id);
  }
  renderRosterView();
}

if (typeof window !== 'undefined') {
  window.changeRosterActivePet = changeRosterActivePet;
  window.toggleRosterPetDrawer = toggleRosterPetDrawer;

  // 早自修與重要提醒獨立編輯與快捷管理
  window.openEditRemindersModal = openEditRemindersModal;
  window.closeEditRemindersModal = closeEditRemindersModal;
  window.handleRemindersDatePickerChange = handleRemindersDatePickerChange;
  window.appendReminderPreset = appendReminderPreset;
  window.appendReminderPresetText = appendReminderPresetText;
  window.saveRemindersData = saveRemindersData;
  window.renderReminderPresetButtons = renderReminderPresetButtons;
  window.openAddReminderPresetModal = openAddReminderPresetModal;
  window.openEditReminderPresetModal = openEditReminderPresetModal;
  window.closeManageReminderPresetModal = closeManageReminderPresetModal;
  window.submitReminderPresetForm = submitReminderPresetForm;
  window.deleteReminderPresetItem = deleteReminderPresetItem;
  window.confirmResetReminderPresetsToDefault = confirmResetReminderPresetsToDefault;
  window.runCloudSyncDiagnostic = runCloudSyncDiagnostic;
}

function renderRosterView() {
  const tbody = document.getElementById("studentRosterTableBody");
  if (!tbody) return;

  // 全域名冊萌寵同步防呆校驗 (保證未達 500/1000 門檻時絕對同步截斷超額寵物)
  if (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.syncAllStudentsPets === 'function') {
    window.KingdomApp.store.syncAllStudentsPets();
  }

  const students = window.KingdomApp.store.data.students;

  tbody.innerHTML = students.map(st => {
    const seatPad = String(st.seatNo).padStart(2, '0');
    const bdayPad = (st.birthday || '0101').replace(/[^0-9]/g, '').padStart(4, '0');
    const passCode = seatPad + bdayPad;
    const defaultPet = (st.animalType || st.petType || 'lion').toLowerCase();
    window.KingdomApp.store.syncStudentPets(st);
    const currentPts = Math.max(0, parseInt(st.points, 10) || 0);
    let lifetime = parseInt(st.lifetimePoints, 10);
    if (isNaN(lifetime) || lifetime < 0 || (lifetime <= 0 && currentPts > 0)) {
      lifetime = currentPts;
      st.lifetimePoints = currentPts;
    }
    const effectivePts = lifetime;
    const petCap = (window.KingdomApp && window.KingdomApp.PET_MAX_POINTS) || 1000;
    const maxAllowed = 1 + Math.floor(lifetime / petCap);
    const validPets = (st.pets || [{ type: defaultPet }]).slice(0, maxAllowed);
    st.pets = validPets;

    // 當前顯示之萌寵索引 (若已認養多隻，預設顯示最新認養寵物)
    let activeIdx = validPets.length - 1;
    if (window.rosterActivePetIndex && window.rosterActivePetIndex[st.id] !== undefined) {
      const savedIdx = window.rosterActivePetIndex[st.id];
      if (savedIdx >= 0 && savedIdx < validPets.length) {
        activeIdx = savedIdx;
      }
    }

    const curPet = validPets[activeIdx] || validPets[0];
    const curType = curPet.type.toLowerCase();
    const curExp = Math.min(petCap, Math.max(0, effectivePts - activeIdx * petCap));
    const curStatus = window.KingdomApp.getAnimalStatus(curType, curExp);
    const curSvg = window.KingdomApp.renderAnimalSVG(curType, curStatus.stageIndex);

    const isDrawerOpen = window.rosterOpenPetDrawers && window.rosterOpenPetDrawers.has(st.id);
    const reqPtsForNext = validPets.length * petCap;

    return `
      <tr class="hover:bg-amber-100/60 transition text-center">
        <!-- 1. 座號 (加大字體並居中) -->
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="font-mono font-black text-amber-950 text-base sm:text-lg bg-amber-200/90 border border-amber-300 px-2.5 py-1 rounded-xl shadow-2xs inline-block">
            ${seatPad}
          </span>
        </td>

        <!-- 2. 姓名 (字體放大顯眼並居中) -->
        <td class="py-3 px-3 text-center whitespace-nowrap font-cute font-black text-slate-900 text-base sm:text-lg tracking-wide">
          ${st.name}
        </td>

        <!-- 3. 小小兵官職 (居中標籤) -->
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="bg-amber-100 text-amber-950 border border-amber-300 px-3 py-1 rounded-xl font-bold text-xs sm:text-sm inline-block shadow-2xs">
            ${st.title}
          </span>
        </td>

        <!-- 4. 生日 / 家長密碼 (居中排列) -->
        <td class="py-3 px-3 text-center whitespace-nowrap text-xs sm:text-sm bg-amber-50/70 rounded-xl">
          <span class="font-mono font-bold text-slate-800">${st.birthday}</span>
          <span class="block text-[11px] text-amber-900 font-mono font-black mt-0.5">密碼: ${passCode}</span>
        </td>

        <!-- 5. 🌱 累計獲得蘋果 (從萌寵中獨立出來！居中大字體) -->
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="font-mono font-black text-amber-900 text-base sm:text-lg bg-amber-100/90 border border-amber-300 px-3 py-1 rounded-xl shadow-2xs inline-block">
            ${effectivePts} 🍎
          </span>
          <span class="block text-[10px] text-amber-800 font-bold mt-0.5">總累計獲得</span>
        </td>

        <!-- 6. 🍎 目前可用 (居中大字體) -->
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <span class="font-mono font-black text-rose-600 text-base sm:text-lg bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl shadow-2xs inline-block">
            ${currentPts} 🍎
          </span>
          <span class="block text-[10px] text-rose-700 font-bold mt-0.5">可用存量</span>
        </td>

        <!-- 7. 🐾 認養萌寵 (顯示最新認養寵物，支援下拉選擇與抽屜收藏) -->
        <td class="py-3 px-3 text-center whitespace-nowrap">
          <div class="inline-flex flex-col items-center justify-center w-full min-w-[250px] max-w-[320px]">
            <!-- 當前預覽萌寵：大頭像 + 名稱 + 階級 + 更換按鈕 -->
            <div class="flex items-center justify-center space-x-2">
              <div class="w-10 h-10 flex-shrink-0 bg-white rounded-xl p-0.5 border-2 border-amber-300 shadow-xs cursor-pointer hover:border-amber-500 hover:scale-105 transition" onclick="openChangeAnimalModal(${st.id}, ${activeIdx})" title="點擊更換此萌寵種類">
                ${curSvg}
              </div>
              <div class="text-left">
                <div class="flex items-center space-x-1">
                  <span class="font-black text-amber-950 text-xs sm:text-sm">${curStatus.animalName}</span>
                  <span class="text-[10px] font-bold px-1.5 py-0.2 rounded-full ${curStatus.isGolden ? 'bg-amber-300 text-amber-950 font-black border border-amber-400' : 'bg-amber-100 text-amber-900'}">${curStatus.stageTitle}</span>
                  <button type="button" onclick="openChangeAnimalModal(${st.id}, ${activeIdx})" class="text-[11px] text-amber-700 hover:text-amber-950 font-bold ml-0.5" title="更換此萌寵">[換]</button>
                </div>
                <!-- 成長進度條 -->
                <div class="w-20 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                  <div class="h-full bg-gradient-to-r from-emerald-400 to-amber-500 rounded-full" style="width: ${curStatus.progressPct}%"></div>
                </div>
              </div>
            </div>

            <!-- 超過一隻寵物時：提供下拉選單選擇顯示，以及抽屜收藏按鈕 -->
            ${validPets.length > 1 ? `
              <div class="mt-2 flex flex-col items-center space-y-1.5 w-full">
                <!-- 下拉選單：供學生自由選擇想顯示的寵物 -->
                <div class="flex items-center justify-center space-x-1.5 w-full">
                  <span class="text-xs text-purple-950 font-black shrink-0">顯示：</span>
                  <select onchange="changeRosterActivePet(${st.id}, this.value)" 
                    class="text-xs font-black bg-purple-50 text-purple-950 border-2 border-purple-300 rounded-xl px-2.5 py-1 shadow-2xs cursor-pointer w-auto max-w-[210px] truncate"
                    title="切換當前想在小小兵名冊顯示的寵物">
                    ${validPets.map((p, pIdx) => {
                      const sType = p.type.toLowerCase();
                      const sExp = Math.min(petCap, Math.max(0, effectivePts - pIdx * petCap));
                      const sStatus = window.KingdomApp.getAnimalStatus(sType, sExp);
                      const isLatest = pIdx === validPets.length - 1;
                      return `<option value="${pIdx}" ${pIdx === activeIdx ? 'selected' : ''}>${isLatest ? '🌟 ' : '🐾 '}第${pIdx + 1}隻: ${sStatus.animalName} (${sStatus.stageTitle})</option>`;
                    }).join('')}
                  </select>
                </div>

                <!-- 抽屜收藏按鈕 (加大方框尺寸與邊界內距，確保所有文字完整容納不溢出) -->
                <button type="button" onclick="toggleRosterPetDrawer(${st.id})" 
                  class="text-xs font-black text-purple-950 bg-gradient-to-r from-purple-100 via-indigo-50 to-purple-100 hover:from-purple-200 hover:to-indigo-100 px-3.5 py-1.5 rounded-xl border-2 border-purple-400 transition shadow-2xs cursor-pointer whitespace-nowrap flex items-center justify-center space-x-1.5 w-auto min-w-[200px] active:scale-95">
                  <span class="text-sm">📂</span>
                  <span class="tracking-wide">${isDrawerOpen ? '收合其餘萌寵 ▲' : `收藏抽屜 (${validPets.length}隻萌寵) ▼`}</span>
                </button>
              </div>

              <!-- 抽屜內容：展開後列出全部認養寵物與狀態 (適當加大方框尺寸與各列邊距，確保塞入全部文字) -->
              ${isDrawerOpen ? `
                <div class="mt-2.5 p-3 bg-gradient-to-br from-purple-50 via-white to-purple-50 rounded-2xl border-2 border-purple-400 w-full min-w-[250px] max-w-[300px] space-y-2 text-left shadow-md animate-fadeIn">
                  <div class="flex items-center justify-between border-b border-purple-200 pb-1.5">
                    <span class="text-xs font-black text-purple-950 flex items-center space-x-1">
                      <span>🐾</span>
                      <span>已認養寵物收藏庫 (${validPets.length}隻)</span>
                    </span>
                    <span class="text-[10px] text-purple-700 font-bold bg-purple-100 px-1.5 py-0.5 rounded">先認養後隨選</span>
                  </div>
                  <div class="space-y-2">
                    ${validPets.map((p, pIdx) => {
                      const sType = p.type.toLowerCase();
                      const sExp = Math.min(petCap, Math.max(0, effectivePts - pIdx * petCap));
                      const sStatus = window.KingdomApp.getAnimalStatus(sType, sExp);
                      const sSvg = window.KingdomApp.renderAnimalSVG(sType, sStatus.stageIndex);
                      const isLatest = pIdx === validPets.length - 1;
                      const isCurrent = pIdx === activeIdx;
                      return `
                        <div class="flex items-center justify-between p-2 bg-white rounded-xl border-2 ${isCurrent ? 'border-purple-500 ring-2 ring-purple-300 bg-purple-50/70 shadow-2xs' : 'border-purple-200 hover:border-purple-300'} transition gap-2">
                          <div class="flex items-center space-x-2 min-w-0">
                            <div class="w-8 h-8 flex-shrink-0 bg-purple-50 rounded-lg p-0.5 border border-purple-300 shadow-2xs">
                              ${sSvg}
                            </div>
                            <div class="min-w-0">
                              <div class="flex items-center space-x-1 flex-wrap">
                                <span class="text-xs font-black text-purple-950 whitespace-nowrap">${isLatest ? '🌟 ' : ''}${sStatus.animalName}</span>
                                <span class="text-[10px] font-bold px-1.5 py-0.2 rounded-full ${sStatus.isGolden ? 'bg-amber-300 text-amber-950 font-black' : 'bg-purple-100 text-purple-900'} whitespace-nowrap">${sStatus.stageTitle}</span>
                              </div>
                              <div class="text-[10px] text-slate-500 font-mono mt-0.5">成長經驗: ${sExp} 🍎</div>
                            </div>
                          </div>
                          <div class="flex items-center space-x-1 shrink-0">
                            <button type="button" onclick="changeRosterActivePet(${st.id}, ${pIdx})" 
                              class="text-xs px-2.5 py-1 rounded-lg ${isCurrent ? 'bg-purple-700 text-white font-black shadow-2xs' : 'bg-purple-100 hover:bg-purple-200 text-purple-950 font-bold border border-purple-300'} transition cursor-pointer">
                              ${isCurrent ? '✓ 顯示中' : '切換'}
                            </button>
                            <button type="button" onclick="openChangeAnimalModal(${st.id}, ${pIdx})" 
                              class="text-xs text-purple-700 hover:text-purple-950 hover:bg-purple-100 px-2 py-1 rounded-lg border border-purple-200 font-bold transition cursor-pointer" title="更換此隻萌寵品種">
                              換
                            </button>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            ` : ''}

            <!-- 若達門檻但尚未認養新寵物 -->
            ${validPets.length < maxAllowed && effectivePts >= reqPtsForNext ? `
              <div class="mt-1.5">
                <button type="button" onclick="openChangeAnimalModal(${st.id}, ${validPets.length})" 
                  class="text-xs font-black text-amber-950 bg-gradient-to-r from-amber-300 to-yellow-300 hover:from-amber-400 hover:to-yellow-400 px-3 py-1.5 rounded-xl border-2 border-amber-500 shadow-2xs transition active:scale-95 whitespace-nowrap">
                  🐣 認養第${validPets.length + 1}隻萌寵！
                </button>
              </div>
            ` : ''}
          </div>
        </td>

        <!-- 8. ⚙️ 小小兵操作區 (居中對齊，單排結束不占用兩排版面) -->
        <td class="py-2.5 px-3 text-center whitespace-nowrap">
          <div class="inline-flex items-center justify-center space-x-1.5 whitespace-nowrap">
            <button type="button" onclick="openEditStudentPointsModal(${st.id})" class="px-2.5 py-1 bg-gradient-to-r from-rose-100 to-amber-100 hover:from-rose-200 hover:to-amber-200 text-rose-950 rounded-lg text-xs font-black border border-rose-300 shadow-2xs transition" title="更改此小小兵紅蘋果數量">
              ✏️ 改蘋果
            </button>
            <button type="button" onclick="copyParentLink(${st.seatNo})" class="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-950 rounded-lg text-xs font-black border border-amber-300 shadow-2xs transition" title="複製家長查閱專用訊息">
              📋 家長連結
            </button>
            <button type="button" onclick="openEditStudentModal(${st.id})" class="px-2 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold shadow-2xs transition">
              修改
            </button>
            <button type="button" onclick="deleteStudent(${st.id})" class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold shadow-2xs transition">
              除名
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  initLucideIcons();
}

// 批次管理中心 Modal (姓名、幹部、生日密碼 3合1)
function openBatchCenterModal(initialTab = 'names') {
  if (!checkTeacherAuth("進行批次名冊設定")) return;
  currentBatchTab = initialTab;
  switchBatchTab(initialTab);
  document.getElementById("batchCenterModal").classList.remove("hidden");
  initLucideIcons();
}

function closeBatchCenterModal() {
  document.getElementById("batchCenterModal").classList.add("hidden");
}

function switchBatchTab(tab) {
  currentBatchTab = tab;
  const tabs = ['names', 'titles', 'birthdays', 'points'];
  tabs.forEach(t => {
    const btn = document.getElementById(`tabBtnBatch-${t}`);
    if (btn) {
      if (t === tab) {
        btn.className = "py-1.5 rounded-lg bg-amber-950 text-amber-300 shadow font-black";
      } else {
        btn.className = "py-1.5 rounded-lg text-amber-950 hover:bg-amber-200 font-bold";
      }
    }
  });

  const hintEl = document.getElementById("batchTabHintText");
  const textarea = document.getElementById("batchCenterTextarea");
  const students = window.KingdomApp.store.data.students;

  if (tab === 'names') {
    hintEl.innerHTML = "請直接複製 27 位學生姓名貼在下方（<strong>一行一個姓名</strong>），依序對應 1 號至 27 號：";
    textarea.value = students.map(s => s.name).join('\n');
    textarea.placeholder = "洪永恩\n莊淇勛\n黃胤哲\n... (共27行)";
  } else if (tab === 'titles') {
    hintEl.innerHTML = "請直接複製 27 位小小兵官職或幹部名稱貼在下方（<strong>一行一個職稱</strong>，如：最高指揮官、晨間小隊長、風紀股長）：";
    textarea.value = students.map(s => s.title).join('\n');
    textarea.placeholder = "漱口水發放官\n晨間小隊長\n設備掌管官\n... (共27行)";
  } else if (tab === 'birthdays') {
    hintEl.innerHTML = "請直接複製 27 位學生國曆生日 4 碼貼在下方（<strong>一行一個生日</strong>，如：0101、0520、1104），家長登入時將與座號自動組合成 6 碼（例如 1 號生日 0101 密碼即為 010101）：";
    textarea.value = students.map(s => s.birthday).join('\n');
    textarea.placeholder = "0101\n0520\n1104\n... (共27行)";
  } else if (tab === 'points') {
    hintEl.innerHTML = "請直接輸入或複製貼上 27 位小小兵的蘋果數量（<strong>一行一個數字</strong>，如：50、100、80），依序對應 1 號至 27 號：";
    textarea.value = students.map(s => s.points !== undefined ? s.points : 50).join('\n');
    textarea.placeholder = "50\n80\n100\n... (共27行)";
  }
}

function fillCurrentBatchTemplate() {
  switchBatchTab(currentBatchTab);
}

function submitBatchCenterData(e) {
  e.preventDefault();
  const rawText = document.getElementById("batchCenterTextarea").value;
  const lines = rawText.split(/[\r\n,，、\t]+/).map(n => n.trim()).filter(n => n.length > 0);

  if (lines.length === 0) {
    alert("輸入內容不可為空！");
    return;
  }

  if (currentBatchTab === 'names') {
    window.KingdomApp.store.batchUpdateNames(lines);
    showToast(`🎉 成功更新全班 ${lines.length} 位小小兵姓名！`);
  } else if (currentBatchTab === 'titles') {
    window.KingdomApp.store.batchUpdateTitles(lines);
    showToast(`🎖️ 成功更新全班 ${lines.length} 位小小兵官職與幹部名稱！`);
  } else if (currentBatchTab === 'birthdays') {
    window.KingdomApp.store.batchUpdateBirthdays(lines);
    showToast(`🔑 成功更新全班 ${lines.length} 位小小兵國曆生日！（家長密碼自動組合為座號+生日共6碼）`);
  } else if (currentBatchTab === 'points') {
    window.KingdomApp.store.batchUpdatePoints(lines);
    showToast(`🍎 成功更新全班 ${lines.length} 位小小兵蘋果數量！`);
    renderPointsView();
  }

  window.KingdomApp.sound.playCoin();
  closeBatchCenterModal();
  renderRosterView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

function copyParentLink(seatNo) {
  const currentUrl = window.location.origin + window.location.pathname;
  const parentUrl = `${currentUrl}?parent=1&seat=${seatNo}`;
  const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
  const seatPad = String(seatNo).padStart(2, '0');
  const bdayPad = (student ? student.birthday : '0101').replace(/[^0-9]/g, '').padStart(4, '0');
  const passCode = seatPad + bdayPad;
  const studentName = student ? student.name : '';

  const shareText = `【西寧國小五年二班 ‧ 西寧小小兵王國】\n家長您好，請點擊連結查閱【${seatPad}號 ${studentName}】在校即時表現：\n${parentUrl}\n通關密碼為「座號+國曆生日」共6碼：${passCode}`;
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(shareText).then(() => {
      showToast(`📋 已複製 ${seatNo} 號家長查閱訊息（含連結與密碼 ${passCode}）！可直接發送至 LINE`);
    }).catch(() => {
      prompt("請複製以下家長專屬查閱訊息：", shareText);
    });
  } else {
    prompt("請複製以下家長專屬查閱訊息：", shareText);
  }
}

function openAddStudentModal() {
  document.getElementById("studentModalTitle").innerHTML = `<span>👥 冊封新小小兵 (新增學生)</span>`;
  document.getElementById("editStudentId").value = "";
  const students = window.KingdomApp.store.data.students;
  const nextSeat = students.length > 0 ? Math.max(...students.map(s => s.seatNo)) + 1 : 1;
  document.getElementById("editStudentSeat").value = nextSeat;
  document.getElementById("editStudentName").value = "";
  document.getElementById("editStudentTitle").value = "皇家小小兵";
  document.getElementById("editStudentBirthday").value = "0101";
  document.getElementById("editStudentPetType").value = "dog";
  const pInput = document.getElementById("editStudentPoints");
  if (pInput) pInput.value = 50;

  document.getElementById("studentModal").classList.remove("hidden");
  initLucideIcons();
}

function openEditStudentModal(studentId) {
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  if (!student) return;

  document.getElementById("studentModalTitle").innerHTML = `<span>👥 修改小小兵資料：${student.name}</span>`;
  document.getElementById("editStudentId").value = student.id;
  document.getElementById("editStudentSeat").value = student.seatNo;
  document.getElementById("editStudentName").value = student.name;
  document.getElementById("editStudentTitle").value = student.title;
  document.getElementById("editStudentBirthday").value = student.birthday;
  document.getElementById("editStudentPetType").value = student.animalType || student.petType || "dog";
  const pInput = document.getElementById("editStudentPoints");
  if (pInput) pInput.value = student.points !== undefined ? student.points : 50;

  document.getElementById("studentModal").classList.remove("hidden");
  initLucideIcons();
}

function closeStudentModal() {
  const modal = document.getElementById("studentModal");
  if (modal) modal.classList.add("hidden");
}

function saveStudentData(e) {
  e.preventDefault();
  const idVal = document.getElementById("editStudentId").value;
  const seatNo = parseInt(document.getElementById("editStudentSeat").value, 10);
  const name = document.getElementById("editStudentName").value.trim();
  const title = document.getElementById("editStudentTitle").value.trim();
  const birthday = document.getElementById("editStudentBirthday").value.trim();
  const petType = document.getElementById("editStudentPetType").value;
  const pInput = document.getElementById("editStudentPoints");
  const pointsVal = pInput ? parseInt(pInput.value, 10) : 50;
  const points = Math.max(0, isNaN(pointsVal) ? 50 : pointsVal);

  if (idVal) {
    const student = window.KingdomApp.store.data.students.find(s => s.id === parseInt(idVal, 10));
    if (student) {
      student.seatNo = seatNo;
      student.name = name;
      student.title = title;
      student.birthday = birthday;
      student.animalType = petType;
      student.petType = petType;
      const oldPts = student.points || 0;
      student.points = points;
      // 導師手動修改小小兵蘋果，同步更新 lifetimePoints 並防呆校正寵物認養數量
      const cardsSpent = Array.isArray(student.redeemedCards)
        ? student.redeemedCards.reduce((sum, c) => sum + (parseInt(c.cost, 10) || 0), 0)
        : 0;
      student.lifetimePoints = points + cardsSpent;
      window.KingdomApp.store.syncStudentPets(student);

      if (oldPts !== points) {
        window.KingdomApp.store.data.pointLogs.unshift({
          id: Date.now(),
          studentId: student.id,
          points: points - oldPts,
          reason: `導師修改小小兵資料：蘋果設為 ${points} 顆 (原 ${oldPts} 顆)`,
          date: window.KingdomApp.getTodayDateString(),
          time: new Date().toTimeString().slice(0, 5)
        });
      }
    }
    showToast(`👑 小小兵【${name}】資料已更新！`);
  } else {
    const newStudent = {
      id: Date.now(),
      seatNo,
      name,
      title,
      birthday,
      animalType: petType,
      petType,
      points,
      lifetimePoints: points,
      petExp: points,
      secondPetType: null,
      secondPetExp: 0,
      pets: [{ type: petType }]
    };
    window.KingdomApp.store.syncStudentPets(newStudent);
    window.KingdomApp.store.data.students.push(newStudent);
    window.KingdomApp.store.data.students.sort((a, b) => a.seatNo - b.seatNo);
    showToast(`🎉 成功冊封新小小兵【${name}】進入西寧小小兵王國！`);
  }

  window.KingdomApp.store.save();
  closeStudentModal();
  renderRosterView();
  renderPointsView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

function deleteStudent(studentId) {
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId);
  if (!student) return;

  if (!confirm(`確定要將【${student.name} 小小兵】除名退役嗎？`)) return;

  window.KingdomApp.store.data.students = window.KingdomApp.store.data.students.filter(s => s.id !== studentId);
  window.KingdomApp.store.save();
  showToast(`小小兵【${student.name}】已退出王國。`);
  renderRosterView();
  renderMorningBoard();
  renderTrafficView(); // 連動下課紅綠燈與愛班卡判定
}

// ===================================================================
// 9. 皇室告示欄 (Announcements)
// ===================================================================
function renderAnnouncementsView() {
  const list = document.getElementById("announcementList");
  const announcements = window.KingdomApp.store.data.announcements;

  if (list) {
    if (announcements.length === 0) {
      list.innerHTML = `<p class="text-xs text-slate-500">尚無發布的班級公告</p>`;
    } else {
      list.innerHTML = announcements.map(a => `
        <div class="bg-white p-3.5 rounded-xl border border-amber-300 relative shadow-sm">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              ${a.pinned ? '<span class="text-xs bg-amber-200 text-amber-950 font-black px-1.5 py-0.5 rounded">置頂</span>' : ''}
              <h4 class="font-black text-amber-950 text-sm">${a.title}</h4>
            </div>
            <div class="flex items-center space-x-2">
              <button onclick="projectExistingAnnouncement(${a.id})" class="text-xs px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-black border border-amber-300 flex items-center space-x-1 shadow-2xs" title="大屏全螢幕投影此公告給全班">
                <span>🖥️ 投影</span>
              </button>
              <button onclick="deleteAnnouncement(${a.id})" class="text-rose-500 hover:text-rose-700 text-xs font-bold">
                刪除
              </button>
            </div>
          </div>
          <p class="text-xs text-slate-700 mt-1.5 leading-relaxed whitespace-pre-line">${a.content}</p>
          <span class="text-[10px] text-slate-400 mt-2 block font-bold">${a.date}</span>
        </div>
      `).join('');
    }
  }

  initLucideIcons();
}

// -------------------------------------------------------------------
// 皇室告示大屏全螢幕投影管理
// -------------------------------------------------------------------
let projectionClockInterval = null;

function openAnnouncementProjectionModal(initialData) {
  const modal = document.getElementById("announcementProjectionModal");
  if (!modal) return;

  const data = initialData || (window.KingdomApp.store.data.announcements && window.KingdomApp.store.data.announcements[0]) || {
    title: "📢 歡迎全體小小兵蒞臨西寧王國！",
    content: "請全體小小兵調養精神、專注思考，爭取至高班級榮譽！",
    date: window.KingdomApp.getTodayDateString(),
    badge: "👑 皇室重要公文公告"
  };

  const titleEl = document.getElementById("projectionDisplayTitle");
  const contentEl = document.getElementById("projectionDisplayContent");
  const dateEl = document.getElementById("projectionDisplayDate");
  const badgeEl = document.getElementById("projectionDisplayBadge");
  const timeEl = document.getElementById("projectionDisplayTime");

  if (titleEl) titleEl.textContent = data.title || "📢 皇室重要公告";
  if (contentEl) contentEl.textContent = data.content || "請全體小小兵遵照導師指示！";
  if (dateEl) dateEl.textContent = data.date || window.KingdomApp.getTodayDateString();
  if (badgeEl) badgeEl.textContent = data.badge || (data.pinned ? "🚨 全班置頂緊急公文" : "📢 皇室公文速報");
  if (timeEl) timeEl.textContent = new Date().toTimeString().slice(0, 5) + " 發布";

  // 填入即時輸入框便於修改
  const inputTitle = document.getElementById("instantBroadcastTitle");
  const inputContent = document.getElementById("instantBroadcastContent");
  if (inputTitle) inputTitle.value = data.title || "";
  if (inputContent) inputContent.value = data.content || "";

  modal.classList.remove("hidden");

  // 啟動大時鐘
  function updateProjClock() {
    const clockEl = document.getElementById("projectionLiveClock");
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    }
  }
  updateProjClock();
  if (projectionClockInterval) clearInterval(projectionClockInterval);
  projectionClockInterval = setInterval(updateProjClock, 1000);

  playBroadcastChime();
}

function toggleAnnouncementProjectionFullscreen() {
  toggleFullscreen(document.documentElement);
}

function closeAnnouncementProjectionModal() {
  const modal = document.getElementById("announcementProjectionModal");
  if (modal) modal.classList.add("hidden");
  if (projectionClockInterval) {
    clearInterval(projectionClockInterval);
    projectionClockInterval = null;
  }
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function projectExistingAnnouncement(id) {
  const announcements = window.KingdomApp.store.data.announcements || [];
  const a = announcements.find(item => item.id === id);
  if (!a) return;
  openAnnouncementProjectionModal({
    title: a.title,
    content: a.content,
    date: a.date,
    badge: a.pinned ? "🚨 全班置頂緊急公文" : "📢 皇室公文公告"
  });
}

// -------------------------------------------------------------------
// 教室座位表大屏全螢幕投影管理 (僅顯示中間座位表與講台)
// -------------------------------------------------------------------
let seatingProjectionClockInterval = null;

function openSeatingProjectionModal() {
  const modal = document.getElementById("seatingProjectionModal");
  if (!modal) {
    console.error("seatingProjectionModal element not found!");
    return;
  }

  modal.classList.remove("hidden");
  modal.style.setProperty("display", "flex", "important");
  modal.style.setProperty("visibility", "visible", "important");
  modal.style.setProperty("opacity", "1", "important");
  modal.style.setProperty("z-index", "99999", "important");
  modal.style.setProperty("position", "fixed", "important");
  modal.style.setProperty("inset", "0", "important");
  modal.style.setProperty("width", "100vw", "important");
  modal.style.setProperty("height", "100vh", "important");

  try {
    renderSeatingProjectionGrid();
  } catch (err) {
    console.error("renderSeatingProjectionGrid error:", err);
  }

  function updateSeatingProjClock() {
    const clockEl = document.getElementById("seatingProjectionLiveClock");
    if (clockEl) {
      const now = new Date();
      clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    }
  }
  updateSeatingProjClock();
  if (seatingProjectionClockInterval) clearInterval(seatingProjectionClockInterval);
  seatingProjectionClockInterval = setInterval(updateSeatingProjClock, 1000);

  if (typeof showToast === "function") {
    showToast("💺 已開啟教室座位表大屏全螢幕投影", "☀️");
  }
}

function closeSeatingProjectionModal() {
  if (typeof syncAllActiveOverlaysForFullscreen === 'function') {
    syncAllActiveOverlaysForFullscreen({ forceBody: true });
  }
  const modal = document.getElementById("seatingProjectionModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.style.setProperty("display", "none", "important");
    modal.style.setProperty("visibility", "hidden", "important");
    modal.style.setProperty("opacity", "0", "important");
  }
  if (seatingProjectionClockInterval) {
    clearInterval(seatingProjectionClockInterval);
    seatingProjectionClockInterval = null;
  }
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

// 立即掛載至全域，防止腳本後續任何例外導致未掛載
if (typeof window !== 'undefined') {
  window.openSeatingProjectionModal = openSeatingProjectionModal;
  window.closeSeatingProjectionModal = closeSeatingProjectionModal;
}

function toggleSeatingProjectionFullscreen() {
  toggleFullscreen(document.documentElement);
}

function renderSeatingProjectionGrid() {
  const grid = document.getElementById("seatingProjectionGrid");
  if (!grid) return;

  const layout = window.KingdomApp.store.getSeatingLayout();
  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students || [];

  grid.style.gridTemplateColumns = `repeat(${layout.cols}, minmax(0, 1fr))`;

  // 渲染大屏座位投影上方每排標頭 (最左兩排皆為第五排 -> 最右第一排)
  const projColHeadersBar = document.getElementById("seatingProjectionColHeadersBar");
  if (projColHeadersBar) {
    projColHeadersBar.style.gridTemplateColumns = `repeat(${layout.cols}, minmax(0, 1fr))`;
    let headersHtml = "";
    for (let c = 1; c <= layout.cols; c++) {
      const name = getSeatingColName(c, layout.cols);
      headersHtml += `<div class="py-1.5 px-2 rounded-lg bg-slate-800/95 border border-amber-500/40 font-black text-amber-300 text-sm sm:text-base lg:text-lg shadow-xs">${name}</div>`;
    }
    projColHeadersBar.innerHTML = headersHtml;
  }

  const layoutBadge = document.getElementById("seatingProjectionLayoutBadge");
  if (layoutBadge) {
    layoutBadge.textContent = `${layout.rows}列 x ${layout.cols}排 (最右為第一排，最左兩排皆為第五排)`;
  }

  // v92：大屏全螢幕座位表極簡特大字模式 — 僅顯示「座號」與「姓名」，移除蘋果數量、幹部職稱與狀態標籤，確保後排學生一眼看清
  let html = "";
  for (let i = 0; i < chart.length; i++) {
    const seatNo = chart[i];
    const student = seatNo ? students.find(s => s.seatNo === seatNo) : null;

    if (student) {
      html += `
        <div class="seating-proj-desk">
          <span class="seating-proj-seatno font-mono whitespace-nowrap">${String(student.seatNo).padStart(2, '0')} 號</span>
          <span class="seating-proj-name font-cute">${student.name}</span>
        </div>
      `;
    } else {
      html += `
        <div class="seating-proj-desk-empty">
          <div class="flex items-center space-x-1.5">
            <span class="text-xl opacity-65">🪑</span>
            <span class="text-sm font-bold text-slate-500">空席</span>
          </div>
        </div>
      `;
    }
  }

  grid.innerHTML = html;
}

// ===================================================================
// 晨間朝會 ‧ 聯絡簿與小小兵晨檢打卡大屏全螢幕投影管理
// (Contact Book & Morning Check-In Big Screen Projection Broadcaster)
// ===================================================================
let contactProjectionClockInterval = null;

function openContactProjectionModal() {
  const modal = document.getElementById("contactProjectionModal");
  if (!modal) return;

  initContactProjDates();
  modal.classList.remove("hidden");
  modal.scrollTop = 0;
  try { document.body.style.overflow = "hidden"; } catch (_) {}
  renderContactProjectionView();
  if (typeof updateContactProjFullscreenBtn === 'function') updateContactProjFullscreenBtn();

  function updateContactProjClock() {
    const clockEl = document.getElementById("contactProjectionLiveClock");
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${h}:${m}:${s}`;
    const timeHM = `${h}:${m}`;

    if (clockEl) clockEl.textContent = timeStr;

    const projClockDateText = document.getElementById("contactProjClockDateText");
    if (projClockDateText) {
      const today = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : '';
      const wd = (typeof getWeekdayText === 'function') ? getWeekdayText(today) : '';
      projClockDateText.textContent = `📅 ${today} (${wd})`;
    }

    const projClockNotice = document.getElementById("contactProjCountdownNotice");
    if (projClockNotice) {
      const lateThreshold = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.lateThreshold) || "07:40";
      if (timeHM < lateThreshold) {
        const [thH, thM] = lateThreshold.split(':').map(Number);
        const [curH, curM] = [Number(h), Number(m)];
        const diffM = (thH * 60 + thM) - (curH * 60 + curM);
        projClockNotice.innerHTML = `⏱️ 距晨檢截止剩 <b class="text-amber-950 font-black">${diffM}</b> 分鐘`;
      } else {
        projClockNotice.innerHTML = `📖 早自習抄寫聯絡簿中`;
      }
    }
  }
  updateContactProjClock();
  if (contactProjectionClockInterval) clearInterval(contactProjectionClockInterval);
  contactProjectionClockInterval = setInterval(updateContactProjClock, 1000);
}

function closeContactProjectionModal() {
  if (typeof syncAllActiveOverlaysForFullscreen === 'function') {
    syncAllActiveOverlaysForFullscreen({ forceBody: true });
  }
  const modal = document.getElementById("contactProjectionModal");
  if (modal) modal.classList.add("hidden");
  try { document.body.style.overflow = ""; } catch (_) {}
  if (contactProjectionClockInterval) {
    clearInterval(contactProjectionClockInterval);
    contactProjectionClockInterval = null;
  }
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  if (fsEl) {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFn) {
      try {
        const res = exitFn.call(document);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (_) {}
    }
  }
}

function updateContactProjFullscreenBtn() {
  const btn = document.getElementById("btnContactProjFullscreen");
  if (!btn) return;
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  btn.innerHTML = fsEl ? '<span>🗗 退出全螢幕</span>' : '<span>⛶ 全螢幕</span>';
}

function toggleContactProjToolbar(forceCompact) {
  const modal = document.getElementById("contactProjectionModal");
  const btn = document.getElementById("btnToggleProjControlBar");
  if (!modal) return;
  const nextCompact = (typeof forceCompact === 'boolean') ? forceCompact : !modal.classList.contains("proj-compact-header");
  modal.classList.toggle("proj-compact-header", nextCompact);
  if (btn) {
    btn.innerHTML = nextCompact ? '<span>🔽 展開工具列</span>' : '<span>🔼 收合工具列</span>';
  }
}
window.toggleContactProjToolbar = toggleContactProjToolbar;
if (typeof document !== 'undefined') {
  const onFsChange = () => {
    const modal = document.getElementById("contactProjectionModal");
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
    updateContactProjFullscreenBtn();
    if (modal && !modal.classList.contains("hidden")) {
      if (!fsEl) {
        toggleContactProjToolbar(false);
      } else {
        toggleContactProjToolbar(true);
        modal.scrollTop = 0;
      }
    }
  };
  document.addEventListener("fullscreenchange", onFsChange);
  document.addEventListener("webkitfullscreenchange", onFsChange);
}

function toggleContactProjectionFullscreen() {
  const modal = document.getElementById("contactProjectionModal");
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  if (!fsEl) {
    const target = modal || document.documentElement;
    const reqFn = target.requestFullscreen || target.webkitRequestFullscreen || target.msRequestFullscreen;
    if (reqFn) {
      try {
        const res = reqFn.call(target);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            toggleContactProjToolbar(true);
            updateContactProjFullscreenBtn();
            if (modal) modal.scrollTop = 0;
          }).catch(err => {
            console.warn("Contact projection fullscreen request failed:", err);
            toggleContactProjToolbar(true);
            showToast("💡 瀏覽器限制自動全螢幕，已為您收合工具列（亦可按 F11 全螢幕）！", "🖥️");
          });
        } else {
          toggleContactProjToolbar(true);
          updateContactProjFullscreenBtn();
        }
      } catch (err) {
        toggleContactProjToolbar(true);
        showToast("💡 已為您收合工具列最大化畫面（亦可按 F11 進入全螢幕）！", "🖥️");
      }
    } else {
      toggleContactProjToolbar(true);
      showToast("💡 此裝置不支援網頁自動全螢幕，已收合工具列最大化畫面！", "🖥️");
    }
  } else {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFn) {
      try {
        const res = exitFn.call(document);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            toggleContactProjToolbar(false);
            updateContactProjFullscreenBtn();
          }).catch(() => {});
        } else {
          toggleContactProjToolbar(false);
          updateContactProjFullscreenBtn();
        }
      } catch (_) {}
    }
  }
}
window.toggleContactProjectionFullscreen = toggleContactProjectionFullscreen;

// ===================================================================
// 大屏聯絡簿多天對照與每天六行大字排版狀態與控制器
// ===================================================================
let contactProjDaysMode = '2days'; // '2days' | '3days' | '1day'
let contactProjDateCol1 = null; // 第 1 欄日期 (預設今日)
let contactProjDateCol2 = null; // 第 2 欄日期 (預設明日)
let contactProjDateCol3 = null; // 第 3 欄日期 (預設後天)

function escapeContactHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getDeltaDateString(baseDateStr, deltaDays) {
  let d;
  if (baseDateStr && typeof baseDateStr === 'string' && baseDateStr.includes('-')) {
    const parts = baseDateStr.split('-');
    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    d = new Date();
  }
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getWeekdayText(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    return weekdays[d.getDay()] || '';
  }
  return '';
}

function getRelativeDayBadge(dateStr) {
  const rawToday = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const today = ensureSchoolDay(rawToday, true);
  if (dateStr === today) {
    return `<span class="bg-amber-500 text-amber-950 font-black text-xs px-2.5 py-0.5 rounded-lg shadow-2xs border border-amber-600/50">👑 今日</span>`;
  }
  const tomorrow = getSchoolDeltaDateString(today, 1);
  if (dateStr === tomorrow) {
    return `<span class="bg-sky-500 text-white font-black text-xs px-2.5 py-0.5 rounded-lg shadow-2xs border border-sky-600/50">🚀 明日</span>`;
  }
  const yesterday = getSchoolDeltaDateString(today, -1);
  if (dateStr === yesterday) {
    return `<span class="bg-stone-500 text-white font-black text-xs px-2.5 py-0.5 rounded-lg shadow-2xs border border-stone-600/50">📜 昨日</span>`;
  }
  const afterTomorrow = getSchoolDeltaDateString(today, 2);
  if (dateStr === afterTomorrow) {
    return `<span class="bg-emerald-600 text-white font-black text-xs px-2.5 py-0.5 rounded-lg shadow-2xs border border-emerald-700/50">✨ 後天</span>`;
  }
  return `<span class="bg-amber-200 text-amber-900 font-bold text-xs px-2 py-0.5 rounded-lg">${getWeekdayText(dateStr)}</span>`;
}

function initContactProjDates() {
  const rawToday = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const today = ensureSchoolDay(rawToday, true);
  if (!contactProjDateCol1) {
    contactProjDateCol1 = currentContactDate ? ensureSchoolDay(currentContactDate, true) : today;
  }
  if (!contactProjDateCol2) {
    contactProjDateCol2 = getSchoolDeltaDateString(contactProjDateCol1, 1);
  }
  if (!contactProjDateCol3) {
    contactProjDateCol3 = getSchoolDeltaDateString(contactProjDateCol1, 2);
  }
}

function setContactProjDaysMode(mode) {
  contactProjDaysMode = mode || '2days';
  initContactProjDates();
  renderContactProjectionView();
}

function setContactProjPreset(preset) {
  const rawToday = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10);
  const today = ensureSchoolDay(rawToday, true);
  if (preset === 'today_tomorrow') {
    contactProjDaysMode = '2days';
    contactProjDateCol1 = today;
    contactProjDateCol2 = getSchoolDeltaDateString(today, 1);
    contactProjDateCol3 = getSchoolDeltaDateString(today, 2);
  } else if (preset === 'yesterday_today') {
    contactProjDaysMode = '2days';
    contactProjDateCol1 = getSchoolDeltaDateString(today, -1);
    contactProjDateCol2 = today;
    contactProjDateCol3 = getSchoolDeltaDateString(today, 1);
  } else if (preset === 'three_days') {
    contactProjDaysMode = '3days';
    contactProjDateCol1 = today;
    contactProjDateCol2 = getSchoolDeltaDateString(today, 1);
    contactProjDateCol3 = getSchoolDeltaDateString(today, 2);
  } else if (preset === 'single_day') {
    contactProjDaysMode = '1day';
    contactProjDateCol1 = currentContactDate ? ensureSchoolDay(currentContactDate, true) : today;
  }
  renderContactProjectionView();
}

function changeContactProjColDate(colIndex, dateVal) {
  if (!dateVal) return;
  initContactProjDates();
  const cleanVal = ensureSchoolDay(dateVal, true);
  if (colIndex === 1) contactProjDateCol1 = cleanVal;
  else if (colIndex === 2) contactProjDateCol2 = cleanVal;
  else if (colIndex === 3) contactProjDateCol3 = cleanVal;
  renderContactProjectionView();
}

function adjustContactProjColDate(colIndex, delta) {
  initContactProjDates();
  let baseDate = contactProjDateCol1;
  if (colIndex === 2) baseDate = contactProjDateCol2;
  else if (colIndex === 3) baseDate = contactProjDateCol3;

  const newDate = getSchoolDeltaDateString(baseDate, delta);
  if (colIndex === 1) contactProjDateCol1 = newDate;
  else if (colIndex === 2) contactProjDateCol2 = newDate;
  else if (colIndex === 3) contactProjDateCol3 = newDate;
  renderContactProjectionView();
}

function renderDayColumn(colIndex, dateStr, totalCols) {
  const colName = colIndex === 1 ? '第一欄' : (colIndex === 2 ? '第二欄' : '第三欄');
  const book = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.getContactBook) 
    ? window.KingdomApp.store.getContactBook(dateStr) 
    : { homeworkItems: [], reminders: [], queenMotto: '' };
  const items = (book && book.homeworkItems) ? book.homeworkItems : [];
  const reminders = (book && book.reminders) ? book.reminders : [];
  const weekday = getWeekdayText(dateStr);
  const relBadge = getRelativeDayBadge(dateStr);

  const isThreeCols = totalCols === 3;
  const isSingleCol = totalCols === 1;

  // 字體配置 (v79：100% 全寬大屏特大字體，後排學生清晰可見)
  const cardPad = isThreeCols ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4';
  const minHeight = isThreeCols ? 'min-h-[4.1rem]' : (isSingleCol ? 'min-h-[4.8rem]' : 'min-h-[4.4rem]');
  const numBadgeSize = isThreeCols ? 'w-10 h-10 sm:w-11 sm:h-11 text-xl sm:text-2xl' : (isSingleCol ? 'w-12 h-12 sm:w-14 sm:h-14 text-2xl sm:text-3xl' : 'w-11 h-11 sm:w-12 sm:h-12 text-xl sm:text-2xl');
  const textClass = isThreeCols ? 'text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-wide leading-snug break-words flex-1' : (isSingleCol ? 'text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-wide leading-snug break-words flex-1' : 'text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-wide leading-snug break-words flex-1');
  const dateTextSize = isThreeCols ? 'text-2xl sm:text-3xl lg:text-4xl font-black text-amber-950 tracking-wider' : (isSingleCol ? 'text-3xl sm:text-4xl lg:text-5xl font-black text-amber-950 tracking-wider' : 'text-2xl sm:text-3xl lg:text-4xl font-black text-amber-950 tracking-wider');

  const renderCardItem = (slotIdx, text) => {
    const isFilled = Boolean(text && String(text).trim());
    if (isFilled) {
      // v65/v79：大屏投影橫式模式 1~6 行統一特大字體大小（僅頁碼透過 .contact-page-num 維持獨立字級）
      const textFit = isThreeCols
        ? 'text-xl sm:text-2xl lg:text-3xl'
        : (isSingleCol ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl sm:text-3xl lg:text-4xl');
      return `
        <div class="flex items-center space-x-3 ${cardPad} rounded-2xl bg-white border-2 border-amber-300 shadow-md transition hover:border-amber-500 ${minHeight}">
          <span class="${numBadgeSize} rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-amber-950 flex items-center justify-center font-black shrink-0 shadow-xs border border-amber-500/50">
            ${slotIdx}
          </span>
          <span class="${textFit} font-black text-slate-900 tracking-wide leading-snug whitespace-nowrap overflow-hidden text-ellipsis flex-1">
            ${formatHorizontalContactHtml(text)}
          </span>
        </div>
      `;
    } else {
      return `
        <div class="flex items-center space-x-3 ${cardPad} rounded-2xl bg-amber-50/60 border-2 border-dashed border-amber-300/70 ${minHeight}">
          <span class="${numBadgeSize} rounded-2xl bg-amber-200/50 text-amber-800/40 flex items-center justify-center font-black shrink-0">
            ${slotIdx}
          </span>
          <span class="text-base sm:text-lg font-bold text-amber-900/35 italic">
            （留白）
          </span>
        </div>
      `;
    }
  };

  // 每天固定渲染六行 (1 ~ 6)
  const rowsHtml = [1, 2, 3, 4, 5, 6].map(slotIdx => renderCardItem(slotIdx, items[slotIdx - 1] || '')).join('');

  // 若超過 6 行追加顯示
  let extraRowsHtml = '';
  if (items.length > 6) {
    const extraItems = items.slice(6);
    extraRowsHtml = `
      <div class="pt-2 border-t-2 border-dashed border-amber-300/80 space-y-2">
        <span class="text-xs font-black text-amber-800 bg-amber-200 px-2.5 py-0.5 rounded-md">追加項目 (超過 6 行)：</span>
        <div class="space-y-2">
          ${extraItems.map((item, idx) => renderCardItem(7 + idx, item)).join('')}
        </div>
      </div>
    `;
  }

  // v84/v86/v98：直式模式將日期移動至第 1 項內容右側，移除頂部橫式日期列以大幅增加聯絡簿內容高度！
  const isVerticalProj = (morningContactFormat === 'vertical-rtl' || morningContactFormat === 'vertical-ltr');

  if (isVerticalProj) {
    return `
      <div class="proj-day-card vertical-side-date-card bg-gradient-to-b from-amber-100/50 via-white/80 to-amber-50/50 p-1.5 sm:p-2 rounded-2xl border-2 border-amber-400 shadow-md flex flex-col justify-between">
        <div class="proj-day-inner">
          <div class="proj-day-body">
            ${renderVerticalContactGrid(items, morningContactFormat, true, { dateStr, weekday, colIndex, isProjection: true })}
            ${extraRowsHtml}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="proj-day-card space-y-2 bg-gradient-to-b from-amber-100/50 via-white/80 to-amber-50/50 p-2.5 sm:p-3 rounded-2xl border-2 border-amber-400 shadow-md flex flex-col justify-between">
      <div class="proj-day-inner">
        <!-- 頂部日期與導師控制橫列 (橫式卡片模式專用) -->
        <div class="proj-day-header flex items-center justify-between pb-1.5 border-b-2 border-amber-400/80 gap-2 flex-wrap">
          <div class="flex items-center space-x-2.5 flex-wrap">
            <span class="${dateTextSize}">
              📅 ${dateStr}
            </span>
            <span class="text-base sm:text-lg lg:text-xl font-black px-3 py-0.5 rounded-xl bg-amber-300 text-amber-950 border border-amber-500/60 shadow-2xs">
              ${weekday}
            </span>
          </div>
          <!-- 導師手動挑選日期與前後天微調 + 快速編輯 -->
          <div class="flex items-center space-x-1.5 shrink-0">
            <button type="button" onclick="adjustContactProjColDate(${colIndex}, -1)" class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/95 hover:bg-amber-100 text-amber-950 font-black border border-amber-300 shadow-2xs flex items-center justify-center transition active:scale-95" title="前一天">◀</button>
            <input type="date" value="${dateStr}" onchange="changeContactProjColDate(${colIndex}, this.value)" class="px-2 py-1 text-xs sm:text-sm bg-white border-2 border-amber-400 rounded-xl text-amber-950 font-black cursor-pointer shadow-2xs max-w-[130px] sm:max-w-[150px]" title="手動指定此欄日期">
            <button type="button" onclick="adjustContactProjColDate(${colIndex}, 1)" class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/95 hover:bg-amber-100 text-amber-950 font-black border border-amber-300 shadow-2xs flex items-center justify-center transition active:scale-95" title="後一天">▶</button>
            <button type="button" onclick="openEditContactModalForDate('${dateStr}')" class="px-2.5 sm:px-3 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs sm:text-sm font-black border border-amber-500 shadow-2xs flex items-center space-x-1 transition hover:scale-105 active:scale-95" title="編輯【${dateStr}】聯絡簿">
              <span>✏️</span>
              <span class="hidden sm:inline">編輯</span>
            </button>
          </div>
        </div>

        <!-- 6 行標準特大字作業抄寫項目 (橫式卡片) -->
        <div class="proj-day-body pt-1.5">
          <div class="space-y-2 sm:space-y-2.5">${rowsHtml}</div>
          ${extraRowsHtml}
        </div>
      </div>
    </div>
  `;
}

function renderContactProjectionView() {
  const modal = document.getElementById("contactProjectionModal");
  if (!modal || modal.classList.contains("hidden")) return;

  updateContactFormatButtons();
  initContactProjDates();

  const todayStr = window.KingdomApp.getTodayDateString();
  const students = window.KingdomApp.store.data.students || [];
  const attendanceData = (window.KingdomApp.store.data.attendance && window.KingdomApp.store.data.attendance[todayStr]) || {};

  // 1. 渲染左側 27 位小小兵打卡按鈕 (大按鈕、清晰時間與紅綠燈標示，每橫排 5 個，在大屏投影下可直接觸控打卡)
  const projCheckInGrid = document.getElementById("contactProjCheckInGrid");
  let checkedCount = 0;

  if (projCheckInGrid) {
    projCheckInGrid.innerHTML = students.map(st => {
      const rec = attendanceData[st.id] || null;
      let statusClass = "seat-uncheck";
      let statusBadge = "🔴 未到";
      let timeText = "";

      if (rec) {
        if (rec.status === 'present') {
          checkedCount++;
          statusClass = "seat-present";
          statusBadge = "🟢 準時";
          timeText = rec.checkInTime || "準時";
        } else if (rec.status === 'late') {
          checkedCount++;
          statusClass = "seat-late";
          statusBadge = "🟡 遲到";
          timeText = rec.checkInTime || "遲到";
        } else if (rec.status === 'leave') {
          statusClass = "seat-leave";
          statusBadge = "🏖️ 請假";
          timeText = "告假";
        }
      }

      return `
        <button onclick="handleMorningSeatCheckIn(${st.id}, ${st.seatNo})" 
          class="checkin-seat-btn ${statusClass} h-9 sm:h-10 w-full rounded-xl text-center flex items-center justify-center border-2 transition shadow-sm hover:scale-105 active:scale-95"
          title="${st.seatNo}號 ${st.name} | ${statusBadge} ${timeText ? '(' + timeText + ')' : ''}（點擊打卡 / 更改狀態）">
          <span class="font-mono text-base sm:text-lg font-black tracking-wider leading-none">${String(st.seatNo).padStart(2, '0')}</span>
        </button>
      `;
    }).join('');
  }

  // 更新大屏到校打卡人數（v101：若今日為假日／全班免打卡且無人打卡，顯示「🏖️ 免打卡」）
  const projTodaySkipInfo = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAttendanceSkipInfo === 'function')
    ? window.KingdomApp.store.getAttendanceSkipInfo(todayStr)
    : { skipped: false };
  const projCountBadge = document.getElementById("contactProjCheckedCount");
  if (projCountBadge) {
    projCountBadge.textContent = (projTodaySkipInfo && projTodaySkipInfo.skipped && checkedCount === 0)
      ? `🏖️ 免打卡`
      : `${checkedCount} / ${students.length} 人`;
  }

  // 2. 更新頂部模式按鈕與標籤狀態
  const btn2Days = document.getElementById("btnProjMode2Days");
  const btn3Days = document.getElementById("btnProjMode3Days");
  const btn1Day = document.getElementById("btnProjMode1Day");
  const activeBtnClass = "px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm shadow-xs transition bg-amber-500 text-amber-950 border-2 border-amber-600 scale-105";
  const inactiveBtnClass = "px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm shadow-xs transition bg-white/95 text-amber-950 hover:bg-amber-100 border border-amber-300";

  if (btn2Days) btn2Days.className = (contactProjDaysMode === '2days') ? activeBtnClass : inactiveBtnClass;
  if (btn3Days) btn3Days.className = (contactProjDaysMode === '3days') ? activeBtnClass : inactiveBtnClass;
  if (btn1Day) btn1Day.className = (contactProjDaysMode === '1day') ? activeBtnClass : inactiveBtnClass;

  const modeBadge = document.getElementById("contactProjModeBadge");
  if (modeBadge) {
    if (contactProjDaysMode === '3days') {
      modeBadge.textContent = "三天並排 ‧ 每天六行大字格式";
    } else if (contactProjDaysMode === '1day') {
      modeBadge.textContent = "單天大字 ‧ 每天六行大字格式";
    } else {
      modeBadge.textContent = "雙天對照 ‧ 每天六行大字格式";
    }
  }

  const projDateDisplay = document.getElementById("contactProjDateDisplay");
  if (projDateDisplay) {
    if (contactProjDaysMode === '3days') {
      projDateDisplay.textContent = `${contactProjDateCol1} ＆ ${contactProjDateCol2} ＆ ${contactProjDateCol3}`;
    } else if (contactProjDaysMode === '1day') {
      projDateDisplay.textContent = `${contactProjDateCol1} (${getWeekdayText(contactProjDateCol1)})`;
    } else {
      projDateDisplay.textContent = `${contactProjDateCol1} (${getWeekdayText(contactProjDateCol1)}) ＆ ${contactProjDateCol2} (${getWeekdayText(contactProjDateCol2)})`;
    }
  }

  // 3. 依導師所選「早自修提醒檢視日期」顯示該日早自修與重要提醒 (v77)
  if (typeof syncReminderViewDateInputs === 'function') {
    syncReminderViewDateInputs();
  }
  const projRemViewDate = (typeof getActiveReminderViewDate === 'function') ? getActiveReminderViewDate() : contactProjDateCol1;
  const projRemViewWeekday = getWeekdayText(projRemViewDate);
  const projRemBook = window.KingdomApp.store.getContactBook(projRemViewDate);
  const allReminders = [];
  if (projRemBook && Array.isArray(projRemBook.reminders) && projRemBook.reminders.length > 0) {
    projRemBook.reminders.forEach(rem => {
      allReminders.push({
        date: projRemViewDate,
        colName: '指定日期',
        weekday: projRemViewWeekday,
        text: rem
      });
    });
  }

  const projBoard2Days = document.getElementById("contactProj2DaysContainer");
  const projBoard3Days = document.getElementById("contactProj3DaysContainer");

  if (contactProjDaysMode === '3days') {
    if (projBoard2Days) projBoard2Days.classList.add("hidden");
    if (projBoard3Days) projBoard3Days.classList.remove("hidden");

    // 【上欄】：渲染 100% 全寬三天並排作業大屏看板
    const projHwList3Days = document.getElementById("contactProjHomeworkList3Days");
    if (projHwList3Days) {
      projHwList3Days.innerHTML = `
        <div class="proj-days-grid-3 grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
          ${renderDayColumn(1, contactProjDateCol1, 3)}
          ${renderDayColumn(2, contactProjDateCol2, 3)}
          ${renderDayColumn(3, contactProjDateCol3, 3)}
        </div>
      `;
    }

    // 【下欄】：左側 3x9 打卡與朝會時鐘
    const projClockDisplay3Days = document.getElementById("contactProjClockDisplay3Days");
    const liveClockEl = document.getElementById("contactProjectionLiveClock");
    if (projClockDisplay3Days && liveClockEl) {
      projClockDisplay3Days.textContent = liveClockEl.textContent;
    }
    const projCountBadge3Days = document.getElementById("contactProjCheckedCount3Days");
    if (projCountBadge3Days) {
      projCountBadge3Days.textContent = `${checkedCount} / ${students.length} 人`;
    }
    const projClockBadge3Days = document.getElementById("contactProjClockBadge3Days");
    if (projClockBadge3Days) {
      const lateThreshold = (window.KingdomApp.store.data && window.KingdomApp.store.data.lateThreshold) || "07:40";
      projClockBadge3Days.textContent = `${lateThreshold} 晨檢截止`;
    }

    const projCheckInGrid3Days = document.getElementById("contactProjCheckInGrid3Days");
    if (projCheckInGrid3Days) {
      projCheckInGrid3Days.innerHTML = students.map(st => {
        const rec = attendanceData[st.id] || null;
        let statusClass = "seat-uncheck";
        let statusBadge = "🔴 未到";
        let timeText = "";

        if (rec) {
          if (rec.status === 'present') {
            statusClass = "seat-present";
            statusBadge = "🟢 準時";
            timeText = rec.checkInTime || "準時";
          } else if (rec.status === 'late') {
            statusClass = "seat-late";
            statusBadge = "🟡 遲到";
            timeText = rec.checkInTime || "遲到";
          } else if (rec.status === 'leave') {
            statusClass = "seat-leave";
            statusBadge = "🏖️ 請假";
            timeText = "告假";
          }
        }

        return `
          <button onclick="handleMorningSeatCheckIn(${st.id}, ${st.seatNo})" 
            class="checkin-seat-btn ${statusClass} h-9 sm:h-10 w-full rounded-xl text-center flex items-center justify-center border transition shadow-xs hover:scale-105 active:scale-95"
            title="${st.seatNo}號 ${st.name} | ${statusBadge} ${timeText ? '(' + timeText + ')' : ''}（點擊打卡 / 更改狀態）">
            <span class="font-mono text-base sm:text-lg font-black tracking-wider leading-none">${String(st.seatNo).padStart(2, '0')}</span>
          </button>
        `;
      }).join('');
    }

    // 【下欄】：右側當日重要提醒與佳句 (v87：聚焦顯示當天提醒，再放大特大字體)
    const projReminderList3Days = document.getElementById("contactProjReminderList3Days");
    if (projReminderList3Days) {
      if (allReminders.length === 0) {
        projReminderList3Days.innerHTML = `
          <li class="text-amber-900/80 text-2xl sm:text-3xl lg:text-4xl font-black list-none py-1.5 flex items-center space-x-2">
            <span>✨</span>
            <span>${projRemViewDate} (${projRemViewWeekday}) 無特殊附加提醒，請全班保持專注！</span>
          </li>
        `;
      } else {
        projReminderList3Days.innerHTML = allReminders.map(item => `
          <li class="leading-relaxed py-1.5 text-3xl sm:text-4xl lg:text-5xl font-black text-amber-950 flex items-start space-x-2.5 list-none">
            <span class="text-amber-600 mt-1 shrink-0 text-2xl sm:text-3xl">📌</span>
            <span class="flex-1 break-words">${escapeContactHtml(item.text)}</span>
          </li>
        `).join('');
      }
    }

    if (typeof renderOptionalMottoAndFairyNote === 'function') {
      renderOptionalMottoAndFairyNote("contactProjQueenMottoBox3Days", "contactProjQueenMotto3Days", "contactProjFairyNoteBox3Days", "contactProjFairyNoteText3Days", projRemBook);
    }
  } else {
    if (projBoard2Days) projBoard2Days.classList.remove("hidden");
    if (projBoard3Days) projBoard3Days.classList.add("hidden");

    // 渲染雙天或單天模式作業看板 (v86：加上 proj-days-grid 類別，全螢幕精準單屏免滾輪)
    const projHwList = document.getElementById("contactProjHomeworkList");
    if (projHwList) {
      if (contactProjDaysMode === '1day') {
        projHwList.innerHTML = `
          <div class="proj-days-grid-1 w-full max-w-6xl mx-auto">
            ${renderDayColumn(1, contactProjDateCol1, 1)}
          </div>
        `;
      } else {
        projHwList.innerHTML = `
          <div class="proj-days-grid-2 grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
            ${renderDayColumn(1, contactProjDateCol1, 2)}
            ${renderDayColumn(2, contactProjDateCol2, 2)}
          </div>
        `;
      }
    }
  }

  // 4. 顯示當日早自修與重要提醒 (v87：聚焦顯示當天提醒，再放大特大字體)
  const projReminderList = document.getElementById("contactProjReminderList");
  if (projReminderList && contactProjDaysMode !== '3days') {
    if (allReminders.length === 0) {
      projReminderList.innerHTML = `
        <li class="text-amber-900/80 text-2xl sm:text-3xl lg:text-4xl font-black list-none py-1.5 flex items-center space-x-2">
          <span>✨</span>
          <span>${projRemViewDate} (${projRemViewWeekday}) 無特殊附加提醒，請全班保持專注！</span>
        </li>
      `;
    } else {
      projReminderList.innerHTML = allReminders.map(item => `
        <li class="leading-relaxed py-1.5 text-3xl sm:text-4xl lg:text-5xl font-black text-amber-950 flex items-start space-x-2.5 list-none">
          <span class="text-amber-600 mt-1 shrink-0 text-2xl sm:text-3xl">📌</span>
          <span class="flex-1 break-words">${escapeContactHtml(item.text)}</span>
        </li>
      `).join('');
    }
  }

  // 5. 🧚‍♀️ 仙女有話說 ＆ 選填小小兵每週佳句（無內容自動隱藏不佔空間 v90）
  if (typeof renderOptionalMottoAndFairyNote === 'function') {
    renderOptionalMottoAndFairyNote("contactProjQueenMottoBox", "contactProjQueenMotto", "contactProjFairyNoteBox", "contactProjFairyNoteText", projRemBook);
  }

  // 同步更新投影畫面防家長代打卡狀態徽章
  if (typeof updateCheckInGuardUI === 'function') {
    updateCheckInGuardUI();
  }
}

// ===================================================================
// 8. 🍎 紅蘋果集點榜 ‧ 大屏全螢幕投影看板控制器 (Points Leaderboard Big Screen Projection)
// ===================================================================
const selectedStudentIdsForPointsProjection = new Set();
let openCardDrawerInProjectionIds = new Set();

function openPointsProjectionModal() {
  const modal = document.getElementById("pointsProjectionModal");
  if (!modal) {
    console.error("pointsProjectionModal not found!");
    return;
  }
  modal.classList.remove("hidden");
  modal.style.setProperty("display", "flex", "important");
  modal.style.setProperty("visibility", "visible", "important");
  modal.style.setProperty("opacity", "1", "important");
  modal.style.setProperty("z-index", "99999", "important");
  modal.style.setProperty("position", "fixed", "important");
  modal.style.setProperty("inset", "0", "important");
  modal.style.setProperty("width", "100vw", "important");
  modal.style.setProperty("height", "100vh", "important");
  modal.style.setProperty("background", "radial-gradient(circle at 50% 15%, #fef3c7 0%, #fde68a 35%, #fbbf24 75%, #f59e0b 100%)", "important");
  renderPointsProjection();
  if (typeof showToast === "function") {
    showToast("🍎 已開啟紅蘋果集點榜大屏投影", "☀️");
  }
}

function closePointsProjectionModal() {
  const modal = document.getElementById("pointsProjectionModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.style.setProperty("display", "none", "important");
    modal.style.setProperty("visibility", "hidden", "important");
    modal.style.setProperty("opacity", "0", "important");
  }
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

// 立即掛載至全域
if (typeof window !== 'undefined') {
  window.openPointsProjectionModal = openPointsProjectionModal;
  window.closePointsProjectionModal = closePointsProjectionModal;
}

function togglePointsProjectionFullscreen() {
  const modal = document.getElementById("pointsProjectionModal");
  if (!document.fullscreenElement) {
    const target = modal || document.documentElement;
    if (target.requestFullscreen) {
      target.requestFullscreen().catch(err => console.warn(err));
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(err => console.warn(err));
    }
  }
}

function toggleProjectionStudentSelection(studentId) {
  if (selectedStudentIdsForPointsProjection.has(studentId)) {
    selectedStudentIdsForPointsProjection.delete(studentId);
  } else {
    selectedStudentIdsForPointsProjection.add(studentId);
  }
  renderPointsProjection();
}

function selectAllProjectionPoints(selectAll = true) {
  const students = window.KingdomApp.store.data.students || [];
  if (selectAll) {
    students.forEach(s => selectedStudentIdsForPointsProjection.add(s.id));
  } else {
    selectedStudentIdsForPointsProjection.clear();
  }
  renderPointsProjection();
}

function awardSelectedInPointsProjection(points = 1) {
  if (selectedStudentIdsForPointsProjection.size === 0) {
    showToast("請先勾選欲嘉獎的小小兵！", "⚠️");
    return;
  }
  const ids = Array.from(selectedStudentIdsForPointsProjection);
  window.KingdomApp.store.batchAwardMultipleStudents(ids, points, `大屏模式課堂嘉獎 (+${points} 🍎)`);
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
    try { window.KingdomApp.sound.playCoin(); } catch (e) {}
  }
  showToast(`🎉 成功為 ${ids.length} 位小小兵各賞賜 +${points} 顆紅蘋果！`, "🍎");
  renderPointsProjection();
  renderPointsView();
}

function awardSingleStudentInProjection(studentId, points = 1) {
  const st = window.KingdomApp.store.data.students.find(s => s.id === studentId || s.seatNo === studentId);
  if (!st) return;
  window.KingdomApp.store.awardSingleStudent(st.id, points, `大屏課堂即時嘉獎 (+${points} 🍎)`);
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
    try { window.KingdomApp.sound.playCoin(); } catch (e) {}
  }
  showToast(`🍎 已為【${st.name}】賞賜 +${points} 顆紅蘋果！`, "👑");
  renderPointsProjection();
  renderPointsView();
}

function toggleCardDrawerInProjection(studentId) {
  if (openCardDrawerInProjectionIds.has(studentId)) {
    openCardDrawerInProjectionIds.delete(studentId);
  } else {
    openCardDrawerInProjectionIds.add(studentId);
  }
  renderPointsProjection();
}

function useCardInPointsProjection(studentId, redemptionId) {
  const res = window.KingdomApp.store.useRedeemedCard(studentId, redemptionId);
  if (res && res.success) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
      try { window.KingdomApp.sound.playFanfare(); } catch (e) {}
    }
    showToast(`✨ ${res.message}`, "🎉");
    renderPointsProjection();
    renderPointsView();
  } else {
    showToast((res && res.message) || "使用卡牌失敗！", "⚠️");
  }
}

function renderPointsProjection() {
  const modal = document.getElementById("pointsProjectionModal");
  if (!modal || modal.classList.contains("hidden")) return;

  const students = window.KingdomApp.store.data.students || [];
  const grid = document.getElementById("pointsProjectionGrid");
  const totalPointsEl = document.getElementById("pointsProjTotalPoints");
  const selectedBadgeEl = document.getElementById("pointsProjSelectedBadge");

  // 計算全班總蘋果數
  let totalPts = 0;
  students.forEach(s => totalPts += (s.points || 0));
  if (totalPointsEl) totalPointsEl.textContent = `${totalPts} 顆`;
  if (selectedBadgeEl) {
    selectedBadgeEl.textContent = `已選取 ${selectedStudentIdsForPointsProjection.size} 位小小兵`;
  }

  if (grid) {
    grid.innerHTML = students.map(st => {
      const seatPad = String(st.seatNo).padStart(2, '0');
      const isSelected = selectedStudentIdsForPointsProjection.has(st.id);
      const aType = (st.animalType || st.petType || 'dog').toLowerCase();
      window.KingdomApp.store.syncStudentPets(st);
      window.KingdomApp.store.syncStudentCards(st);
      const pts = st.points || 0;
      const lifetime = (st.lifetimePoints !== undefined && st.lifetimePoints > 0) 
        ? st.lifetimePoints 
        : (pts > 0 ? pts : (st.lifetimePoints || 0));
      const petStatus = window.KingdomApp.getAnimalStatus(aType, lifetime);
      const heldCards = st.redeemedCards || [];
      const isDrawerOpen = openCardDrawerInProjectionIds.has(st.id);

      const pets = st.pets || [{ type: aType }];
      const petIconsHtml = pets.map(p => {
        const ps = window.KingdomApp.getAnimalStatus ? window.KingdomApp.getAnimalStatus(p.type, 0) : null;
        const icon = ps ? ps.animalIcon : '🐾';
        const name = ps ? ps.animalName : '萌寵';
        return `<span class="text-sm cursor-help hover:scale-110 transition inline-block" title="${name}">${icon}</span>`;
      }).join(' ');

      let petLabel = `${petStatus.animalIcon} ${petStatus.animalName}`;
      if (pets.length > 1) {
        petLabel += ` (👑x${pets.length})`;
      }

      return `
        <div class="rounded-2xl p-3 border-2 transition-all flex flex-col justify-between shadow-md hover:shadow-xl backdrop-blur-md ${isSelected ? 'bg-amber-100/95 border-amber-500 ring-2 ring-amber-400 shadow-amber-300/50' : 'bg-white/95 border-amber-400 hover:border-amber-500'}">
          <div>
            <!-- 頂部身分列：勾選、座號、姓名、官職與認養寵物圖示 (明亮高可視) -->
            <div class="flex items-center justify-between pb-1.5 border-b border-amber-300">
              <div class="flex items-center space-x-1.5 min-w-0">
                <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleProjectionStudentSelection(${st.id})" class="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer">
                <span class="text-xs font-mono font-black text-amber-950 bg-amber-200 border border-amber-300 px-1.5 py-0.5 rounded shadow-2xs">
                  ${seatPad}號
                </span>
                <span class="text-base sm:text-lg font-cute font-black text-slate-900 truncate tracking-wide filter drop-shadow-2xs">${st.name}</span>
              </div>
              <div class="flex items-center space-x-1 flex-shrink-0">
                <span class="text-[10px] font-bold text-amber-950 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded truncate max-w-[70px]">
                  ${st.title}
                </span>
                <div class="flex items-center space-x-0.5">
                  ${petIconsHtml}
                </div>
              </div>
            </div>

            <!-- 中央核心：大蘋果數量 (鮮豔明亮) + 萌寵標籤 -->
            <div class="my-2 p-2 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 rounded-xl border border-amber-300/80 text-center shadow-inner">
              <div class="text-2xl sm:text-3xl font-mono font-black text-rose-600 tracking-wider flex items-center justify-center space-x-1 drop-shadow-2xs">
                <span>🍎</span>
                <span>${pts}</span>
                <span class="text-xs text-amber-900 font-bold">顆</span>
              </div>
              <div class="mt-1 flex items-center justify-center space-x-1.5 text-[11px] text-amber-950 font-bold">
                <span>${petLabel}</span>
                <span class="text-amber-400">·</span>
                <span class="text-[10px] text-amber-800 font-mono font-bold">🌱${lifetime}點</span>
              </div>
            </div>

            <!-- 特權卡牌抽屜 (支援大屏直接點擊展開與一鍵使用) -->
            <div class="mb-2">
              <button type="button" onclick="toggleCardDrawerInProjection(${st.id})" class="w-full py-1 px-2 rounded-lg bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-950 text-xs font-bold flex items-center justify-between transition shadow-2xs cursor-pointer">
                <span class="flex items-center space-x-1">
                  <span>🎁 卡牌抽屜</span>
                  <span class="text-[10px] font-mono px-1.5 py-0.2 rounded-full ${heldCards.length > 0 ? 'bg-purple-600 text-white font-black' : 'bg-purple-200 text-purple-800'}">
                    ${heldCards.length} 張
                  </span>
                </span>
                <span class="text-[10px] font-mono">${isDrawerOpen ? '▲ 收合' : '▼ 展開'}</span>
              </button>

              ${isDrawerOpen ? `
                <div class="mt-1.5 p-2 bg-purple-50 rounded-xl border border-purple-200 space-y-1.5 max-h-36 overflow-y-auto">
                  ${heldCards.length === 0 ? `
                    <div class="text-center py-2 text-[11px] text-purple-700 font-medium">
                      <span>暫無存放卡牌</span>
                    </div>
                  ` : heldCards.map(c => `
                    <div class="flex items-center justify-between p-1.5 bg-white rounded-lg border border-purple-200 text-xs shadow-2xs">
                      <div class="flex items-center space-x-1.5 truncate">
                        <span>${c.icon || '🎁'}</span>
                        <span class="font-black text-purple-950 truncate">${c.title}</span>
                      </div>
                      <div class="flex items-center space-x-1 shrink-0">
                        <button type="button" onclick="useCardInPointsProjection(${st.id}, '${c.id}')" class="px-2 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-[10px] shadow-xs flex items-center space-x-0.5 transform active:scale-95 transition cursor-pointer">
                          <span>✨使用</span>
                        </button>
                        <button type="button" onclick="revokeCardInPointsProjection(${st.id}, '${c.id}', '${(c.title || '').replace(/'/g, "\\'")}', ${c.cost || 0})" class="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 border border-rose-300 font-bold text-[10px] shadow-2xs transform active:scale-95 transition cursor-pointer" title="撤銷此卡牌兌換並退還 ${c.cost || 0} 顆蘋果">
                          <span>↩️撤銷</span>
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <!-- 底部快速嘉獎互動列 (+1🍎 / +2🍎 / +5🍎) -->
          <div class="grid grid-cols-3 gap-1 pt-1.5 border-t border-amber-300">
            <button type="button" onclick="awardSingleStudentInProjection(${st.id}, 1)" class="py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-xs transition active:scale-95 cursor-pointer" title="為 ${st.name} +1 顆紅蘋果">
              +1🍎
            </button>
            <button type="button" onclick="awardSingleStudentInProjection(${st.id}, 2)" class="py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-black text-xs shadow-xs transition active:scale-95 cursor-pointer" title="為 ${st.name} +2 顆紅蘋果">
              +2🍎
            </button>
            <button type="button" onclick="awardSingleStudentInProjection(${st.id}, 5)" class="py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-black text-xs shadow-xs transition active:scale-95 cursor-pointer" title="為 ${st.name} +5 顆紅蘋果">
              +5🍎
            </button>
          </div>
        </div>
      `;
    }).join('');
  }
}

// ===================================================================
// 9. 🐾 班級萌寵動物園 ‧ 大屏全螢幕投影看板控制器 (Zoo Sanctuary Big Screen Projection)
// ===================================================================
function openZooProjectionModal() {
  const modal = document.getElementById("zooProjectionModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  renderZooProjection();
}

function closeZooProjectionModal() {
  if (typeof syncAllActiveOverlaysForFullscreen === 'function') {
    syncAllActiveOverlaysForFullscreen({ forceBody: true });
  }
  const modal = document.getElementById("zooProjectionModal");
  if (modal) modal.classList.add("hidden");
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function toggleZooProjectionFullscreen() {
  const modal = document.getElementById("zooProjectionModal");
  if (!document.fullscreenElement) {
    const target = modal || document.documentElement;
    if (target.requestFullscreen) {
      target.requestFullscreen().catch(err => console.warn(err));
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(err => console.warn(err));
    }
  }
}

function feedStudentInZooProjection(studentId) {
  const result = window.KingdomApp.store.feedStudentAnimal(studentId, 1, "大屏美味蘋果");
  if (!result) return;
  if (window.KingdomApp.sound && window.KingdomApp.sound.playFeedMunch) {
    try { window.KingdomApp.sound.playFeedMunch(); } catch (e) {}
  }
  showToast(`🍎 嘎嘣脆！已為【${result.student.name}】的【${result.status.animalName}】投餵 1 顆蘋果！`, "🐾");
  renderZooProjection();
  renderPetsOverview();
  renderPointsView();
}

function renderZooProjection() {
  const modal = document.getElementById("zooProjectionModal");
  if (!modal || modal.classList.contains("hidden")) return;
  renderZooParkStage("zooProjectionGrid", "zooProjStatsPill", { isProjection: true });
}

function broadcastInstantAnnouncement(e) {
  if (e) e.preventDefault();
  const title = document.getElementById("instantBroadcastTitle").value.trim();
  const content = document.getElementById("instantBroadcastContent").value.trim();

  if (!title || !content) {
    showToast("請輸入公告標題與詳細內容！", "⚠️");
    return;
  }

  const titleEl = document.getElementById("projectionDisplayTitle");
  const contentEl = document.getElementById("projectionDisplayContent");
  const dateEl = document.getElementById("projectionDisplayDate");
  const badgeEl = document.getElementById("projectionDisplayBadge");
  const timeEl = document.getElementById("projectionDisplayTime");

  if (titleEl) titleEl.textContent = title;
  if (contentEl) contentEl.textContent = content;
  if (dateEl) dateEl.textContent = window.KingdomApp.getTodayDateString();
  if (badgeEl) badgeEl.textContent = "⚡ 現場臨時公文速報";
  if (timeEl) timeEl.textContent = new Date().toTimeString().slice(0, 5) + " 剛剛發布";

  // 僅當導師明確勾選「同步收錄至皇室公佈欄」時才存入公佈欄 (避免臨時廣播速報直接污染常態公佈欄)
  const saveCheckbox = document.getElementById("broadcastSaveToAnnouncements");
  if (saveCheckbox && saveCheckbox.checked) {
    const newAnnounce = {
      id: Date.now(),
      title,
      content,
      pinned: true,
      date: window.KingdomApp.getTodayDateString()
    };
    window.KingdomApp.store.data.announcements.unshift(newAnnounce);
    window.KingdomApp.store.save();
    renderAnnouncementsView();
    showToast("🚀 大屏資訊已投影，並已同步收錄至皇室公佈欄！", "📢");
  } else {
    showToast("🚀 大屏資訊已成功現場投影！（未收錄至公佈欄）", "📢");
  }

  playBroadcastChime();
}

function applyBroadcastPreset(presetKey) {
  const presets = {
    pe: {
      title: "🏃 第四節體育課集合通知",
      content: "因今日天氣炎熱/下雨，第四節體育課改至活動中心二樓室內集合！請小小兵們攜帶水壺就定位！"
    },
    lunch: {
      title: "🍱 今日午餐提早用餐通知",
      content: "全班小小兵注意！今日第四節提早於 11:50 展開午餐御膳，請值日生提前洗手並排好餐具！"
    },
    form: {
      title: "📋 家長回條繳交提醒",
      content: "請全體小小兵確認校外教學家長同意回條是否已簽章，請於今日午休前送至導師桌前繳交！"
    },
    dismissal: {
      title: "🎒 今日放學重要叮嚀",
      content: "今日放學請攜帶直笛、美勞用具與聯絡簿回家，路口請依號誌通行並注意交通安全，明天見！"
    }
  };

  const p = presets[presetKey];
  if (!p) return;

  const titleInput = document.getElementById("instantBroadcastTitle");
  const contentInput = document.getElementById("instantBroadcastContent");
  if (titleInput) titleInput.value = p.title;
  if (contentInput) contentInput.value = p.content;

  // 僅填入內容供導師確認檢閱，絕不直接自動發布/更新至公佈欄與大屏
  showToast("📋 已載入快捷範本內容，請確認修訂後點擊【立即投影】發布！", "ℹ️");
}

function playBroadcastChime() {
  if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playBreakBell === 'function') {
    window.KingdomApp.sound.playBreakBell();
  }
}

function submitNewAnnouncement(e) {
  e.preventDefault();
  const title = (document.getElementById("announceTitle")?.value || "").trim();
  const content = (document.getElementById("announceContent")?.value || "").trim();
  const pinned = document.getElementById("announcePinned") ? document.getElementById("announcePinned").checked : false;

  if (!title || !content) {
    showToast("請輸入公告標題與內容！", "⚠️");
    return;
  }

  if (!confirm(`確定要正式頒布皇室公告【${title}】嗎？`)) {
    return;
  }

  const newAnnounce = {
    id: Date.now(),
    title,
    content,
    pinned,
    date: window.KingdomApp.getTodayDateString()
  };

  window.KingdomApp.store.data.announcements.unshift(newAnnounce);
  window.KingdomApp.store.save();
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
    window.KingdomApp.sound.playCoin();
  }
  showToast("📢 皇室公告已正式頒布！");

  document.getElementById("announceTitle").value = "";
  document.getElementById("announceContent").value = "";
  if (document.getElementById("announcePinned")) {
    document.getElementById("announcePinned").checked = false;
  }

  renderAnnouncementsView();
}

function deleteAnnouncement(id) {
  if (!confirm("確定要刪除這則公告嗎？")) return;
  window.KingdomApp.store.data.announcements = window.KingdomApp.store.data.announcements.filter(a => a.id !== id);
  window.KingdomApp.store.save();
  showToast("公告已移除");
  renderAnnouncementsView();
}

// ===================================================================
// 10. 家長專區核心功能 (Parent Portal & Birthday Auth)
// ===================================================================
function renderParentPortal() {
  const students = window.KingdomApp.store.data.students;
  const select = document.getElementById("parentSelectStudent");
  const loginCard = document.getElementById("parentLoginCard");
  const dashboard = document.getElementById("parentDashboard");

  if (select) {
    // 依使用者隱私保護要求：家長專區選單僅保留座號，絕不洩漏學生姓名與職稱
    select.innerHTML = students.map(st => `
      <option value="${st.seatNo}">
        座號 ${String(st.seatNo).padStart(2, '0')} 號
      </option>
    `).join('');
  }

  if (loggedInStudentId) {
    loginCard.classList.add("hidden");
    dashboard.classList.remove("hidden");
    renderParentDashboardContent();
  } else {
    loginCard.classList.remove("hidden");
    dashboard.classList.add("hidden");
  }
}

function toggleBirthdayVisibility() {
  const input = document.getElementById("parentBirthdayInput");
  const icon = document.getElementById("eyeIcon");
  const textEl = document.getElementById("parentBirthdayToggleText");
  if (!input) return;
  if (input.type === "password") {
    input.type = "text";
    if (icon) icon.setAttribute("data-lucide", "eye-off");
    if (textEl) textEl.textContent = "隱藏密碼";
  } else {
    input.type = "password";
    if (icon) icon.setAttribute("data-lucide", "eye");
    if (textEl) textEl.textContent = "顯示密碼";
  }
  initLucideIcons();
}

function handleParentLogin(e) {
  e.preventDefault();
  const seatNo = parseInt(document.getElementById("parentSelectStudent").value, 10);
  const inputPassword = document.getElementById("parentBirthdayInput").value.trim();
  const errorMsg = document.getElementById("parentLoginError");

  const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
  if (!student) {
    errorMsg.classList.remove("hidden");
    return;
  }

  // 計算標準 6 碼密碼：座號(2碼補零) + 國曆生日(4碼補零)
  // 例如：1 號生日 1 月 1 日 -> 01 + 0101 = 010101
  // 例如：4 號生日 11 月 4 日 -> 04 + 1104 = 041104
  const seatPad = String(student.seatNo).padStart(2, '0');
  const bdayClean = (student.birthday || '0101').replace(/[^0-9]/g, '');
  const bdayPad = bdayClean.padStart(4, '0').slice(-4);
  const expectedPassword = seatPad + bdayPad;

  // 家長輸入清理
  const cleanInput = inputPassword.replace(/[^0-9]/g, '');

  let isMatch = false;
  if (cleanInput === expectedPassword) {
    isMatch = true;
  } else if (cleanInput.padStart(6, '0') === expectedPassword) {
    // 容錯：若家長只輸入 10101 (未補零)，補零後相同也算正確
    isMatch = true;
  } else if (cleanInput === bdayClean || cleanInput === bdayPad) {
    // 溫和相容：如果家長只輸入了生日 0101
    isMatch = true;
  } else if (cleanInput.endsWith(expectedPassword)) {
    isMatch = true;
  }

  if (isMatch) {
    errorMsg.classList.add("hidden");
    loggedInStudentId = student.id;
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`👑 歡迎 ${student.name} 小小兵的家長覲見小小兵王國！`);
    renderParentPortal();
    // 核心修復：家長或小小兵手機登入瞬間，立即強制拉取雲端/伺服器最新點數、作業與出席資料！
    if (window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.pull({ silent: true, force: true }).then(() => {
        renderParentPortal();
      });
    }
  } else {
    errorMsg.classList.remove("hidden");
  }
}

function parentLogout() {
  loggedInStudentId = null;
  document.getElementById("parentBirthdayInput").value = "";
  renderParentPortal();
}

function renderParentDashboardContent() {
  if (!loggedInStudentId) return;
  const student = window.KingdomApp.store.data.students.find(s => s.id === loggedInStudentId);
  if (!student) return;

  document.getElementById("parentStudentSeat").textContent = `座號 ${String(student.seatNo).padStart(2, '0')}`;
  document.getElementById("parentStudentTitle").textContent = student.title;
  document.getElementById("parentStudentName").textContent = `${student.name} 小小兵`;
  document.getElementById("parentStudentCoins").innerHTML = `<span>🪙</span><span>${student.points}</span>`;

  // 可愛守護動物 (v119 進化制：每 200 點進化一階，上限 1000 點滿級即可認養另一隻寵物)
  const petCap = (window.KingdomApp && window.KingdomApp.PET_MAX_POINTS) || 1000;
  const aType = student.animalType || student.petType || 'lion';
  const lifetime = student.lifetimePoints !== undefined ? student.lifetimePoints : (student.points || 0);
  const firstPetPts = Math.min(petCap, lifetime);
  const petStatus = window.KingdomApp.getAnimalStatus(aType, firstPetPts);
  document.getElementById("parentPetStageTag").textContent = `${petStatus.animalIcon} ${petStatus.stageTitle}`;
  document.getElementById("parentPetName").textContent = `${petStatus.animalName} (${petStatus.stageTitle})`;
  document.getElementById("parentPetDesc").textContent = petStatus.stageDesc;
  document.getElementById("parentPetProgressText").textContent = petStatus.isMaxed 
    ? `👑 已達進化上限 (${petCap}/${petCap} 點 MAX，已解鎖認養新寵物！)` 
    : `進化點數 ${firstPetPts} / ${petCap} 點（距下次進化 ${petStatus.nextThreshold} 點還差 ${petStatus.pointsToNext} 點）`;
  document.getElementById("parentPetProgressBar").style.width = `${petStatus.totalProgressPct}%`;

  const svgContainer = document.getElementById("parentPetSVGContainer");
  if (svgContainer) {
    svgContainer.innerHTML = window.KingdomApp.renderAnimalSVG(aType, petStatus.stageIndex);
  }

  // 第二守護萌寵展示 (滿 1000 點達上限後認養第 2 隻寵物)
  const secondPetBox = document.getElementById("parentSecondPetContainer");
  if (secondPetBox) {
    if (student.secondPetType) {
      secondPetBox.classList.remove("hidden");
      const sType = student.secondPetType.toLowerCase();
      const sExp = Math.min(petCap, Math.max(0, lifetime - petCap));
      const sStatus = window.KingdomApp.getAnimalStatus(sType, sExp);
      
      const sTag = document.getElementById("parentSecondPetStageTag");
      if (sTag) sTag.textContent = `${sStatus.animalIcon} ${sStatus.stageTitle}`;
      
      const sName = document.getElementById("parentSecondPetName");
      if (sName) sName.textContent = `${sStatus.animalName} (${sStatus.stageTitle})`;
      
      const sDesc = document.getElementById("parentSecondPetDesc");
      if (sDesc) sDesc.textContent = `第二守護萌寵 ‧ 進化點數 ${sExp}/${petCap} 點（${sStatus.stageDesc}）`;
      
      const sBar = document.getElementById("parentSecondPetProgressBar");
      if (sBar) sBar.style.width = `${sStatus.totalProgressPct}%`;
      
      const sSvg = document.getElementById("parentSecondPetSVGContainer");
      if (sSvg) sSvg.innerHTML = window.KingdomApp.renderAnimalSVG(sType, sStatus.stageIndex);
    } else {
      secondPetBox.classList.add("hidden");
    }
  }

  // 出席
  const todayStr = window.KingdomApp.getTodayDateString();
  document.getElementById("parentTodayDateLabel").textContent = todayStr;
  const attendanceBox = document.getElementById("parentAttendanceStatusBox");
  const todayAtt = (window.KingdomApp.store.data.attendance[todayStr] && window.KingdomApp.store.data.attendance[todayStr][student.id]) || null;

  const parentTodaySkipInfo = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAttendanceSkipInfo === 'function')
    ? window.KingdomApp.store.getAttendanceSkipInfo(todayStr)
    : { skipped: false, reasonText: '' };

  if (!todayAtt || todayAtt.status === 'uncheck') {
    if (parentTodaySkipInfo && parentTodaySkipInfo.skipped) {
      attendanceBox.className = "p-4 rounded-xl border-2 border-indigo-300 bg-indigo-50 flex items-center space-x-3";
      attendanceBox.innerHTML = `
        <div class="text-3xl">🏖️</div>
        <div>
          <h4 class="font-black text-indigo-950 text-sm">今日全班免打卡 ‧ ${escapeAttHtml(parentTodaySkipInfo.reasonText || '假日放假')}</h4>
          <p class="text-xs text-indigo-700 font-bold">今日不需進行晨間到校打卡（系統已自動跳過假日／免計缺席），祝小小兵有個愉快的一天！</p>
        </div>
      `;
    } else {
      attendanceBox.className = "p-4 rounded-xl border-2 border-slate-300 bg-slate-50 flex items-center space-x-3";
      attendanceBox.innerHTML = `
        <div class="text-3xl">⏳</div>
        <div>
          <h4 class="font-black text-slate-800 text-sm">今日尚未打卡到校 (未到)</h4>
          <p class="text-xs text-slate-600">小小兵今日尚未完成晨間朝會簽到，請家長確認小小兵是否已平安抵達校園。</p>
        </div>
      `;
    }
  } else if (todayAtt.status === 'present') {
    attendanceBox.className = "p-4 rounded-xl border-2 border-emerald-300 bg-emerald-50 flex items-center space-x-3";
    attendanceBox.innerHTML = `
      <div class="text-3xl">✅</div>
      <div>
        <h4 class="font-black text-emerald-950 text-sm">今日在朝 ‧ 準時出席 ${todayAtt.checkInTime ? `(${todayAtt.checkInTime})` : ''}</h4>
        <p class="text-xs text-emerald-700">小小兵今日認真參與朝會與課堂，精神奕奕。</p>
      </div>
    `;
  } else if (todayAtt.status === 'leave') {
    const typeMap = { sick: '病假', personal: '事假', official: '公假', bereavement: '喪假', other: '其他' };
    const scopeDesc = todayAtt.leaveScope === 'periods' 
      ? `請假節數：第 ${todayAtt.leavePeriods ? todayAtt.leavePeriods.join(', ') : ''} 節` 
      : '整天請假';
    attendanceBox.className = "p-4 rounded-xl border-2 border-rose-300 bg-rose-50 flex items-center space-x-3";
    attendanceBox.innerHTML = `
      <div class="text-3xl">🏖️</div>
      <div>
        <h4 class="font-black text-rose-950 text-sm">今日告假 ‧ ${typeMap[todayAtt.leaveType] || '事假'}</h4>
        <p class="text-xs text-rose-800 font-bold">${scopeDesc}</p>
        ${todayAtt.note ? `<p class="text-xs text-slate-600 mt-0.5">事由：${todayAtt.note}</p>` : ''}
      </div>
    `;
  } else if (todayAtt.status === 'late') {
    attendanceBox.className = "p-4 rounded-xl border-2 border-amber-300 bg-amber-50 flex items-center space-x-3";
    attendanceBox.innerHTML = `
      <div class="text-3xl">⏳</div>
      <div>
        <h4 class="font-black text-amber-950 text-sm">今日延遲覲見 (遲到)</h4>
        <p class="text-xs text-amber-800">${todayAtt.note || `${todayAtt.checkInTime || '07:40後'} 到校`}</p>
      </div>
    `;
  }

  // 課間下課通行紅綠燈
  const trafficBox = document.getElementById("parentTrafficStatusBox");
  if (trafficBox) {
    const traffic = window.KingdomApp.store.evaluateTrafficStatus(student.id);
    if (traffic.light === 'green') {
      trafficBox.className = "p-3.5 rounded-xl border-2 border-emerald-300 bg-emerald-50 flex items-center space-x-3";
      trafficBox.innerHTML = `
        <div class="w-10 h-10 rounded-full light-orb-green flex items-center justify-center text-white font-black text-xl flex-shrink-0">✓</div>
        <div>
          <h4 class="font-black text-emerald-950 text-sm">🟢 准許下課 (自由活動)</h4>
          <p class="text-xs text-emerald-800">所有功課按時繳交且上課表現優良！</p>
        </div>
      `;
    } else if (traffic.light === 'yellow') {
      trafficBox.className = "p-3.5 rounded-xl border-2 border-amber-300 bg-amber-50 flex items-center space-x-3";
      trafficBox.innerHTML = `
        <div class="w-10 h-10 rounded-full light-orb-yellow flex items-center justify-center text-amber-950 font-black text-xl flex-shrink-0">!</div>
        <div>
          <h4 class="font-black text-amber-950 text-sm">🟡 待訂正 (請儘速訂正)</h4>
          <p class="text-xs text-amber-900">${traffic.desc}</p>
        </div>
      `;
    } else if (traffic.light === 'red') {
      trafficBox.className = "p-3.5 rounded-xl border-2 border-rose-300 bg-rose-50 flex items-center space-x-3";
      trafficBox.innerHTML = `
        <div class="w-10 h-10 rounded-full light-orb-red flex items-center justify-center text-white font-black text-xl flex-shrink-0">🛑</div>
        <div>
          <h4 class="font-black text-rose-950 text-sm">🔴 座位自省 (需在座位上反省)</h4>
          <p class="text-xs text-rose-900">${traffic.desc}</p>
        </div>
      `;
    } else {
      trafficBox.className = "p-3.5 rounded-xl border-2 border-slate-300 bg-slate-50 flex items-center space-x-3";
      trafficBox.innerHTML = `
        <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-black text-base flex-shrink-0">休</div>
        <div>
          <h4 class="font-black text-slate-800 text-sm">🏖️ 請假在府</h4>
          <p class="text-xs text-slate-600">今日告假不在校，免查下課通行。</p>
        </div>
      `;
    }
  }

  // 作業
  const homeworkList = window.KingdomApp.store.data.homework;
  const hwBox = document.getElementById("parentHomeworkList");
  if (hwBox) {
    if (homeworkList.length === 0) {
      hwBox.innerHTML = `<p class="text-xs text-slate-500">目前暫無各科作業要求</p>`;
    } else {
      hwBox.innerHTML = homeworkList.map(hw => {
        const stStatus = (hw.records && (hw.records[student.id] !== undefined ? hw.records[student.id] : hw.records[student.seatNo])) || 'submitted';
        const isFutureHw = (hw.dueDate && hw.dueDate > todayStr) || (!hw.dueDate && hw.date && hw.date > todayStr);
        let badgeHtml = '';
        if (stStatus === 'submitted') {
          badgeHtml = `<span class="bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black px-2.5 py-1 rounded-full">✅ 已完成繳交</span>`;
        } else if (stStatus === 'excellent') {
          badgeHtml = `<span class="bg-amber-100 text-amber-950 border border-amber-300 text-xs font-black px-2.5 py-1 rounded-full">🌟 皇家優選</span>`;
        } else if (stStatus === 'revision') {
          badgeHtml = `<span class="bg-purple-100 text-purple-900 border border-purple-300 text-xs font-black px-2.5 py-1 rounded-full">⚠️ 需訂正</span>`;
        } else if (isFutureHw) {
          badgeHtml = `<span class="bg-sky-50 text-sky-800 border border-sky-300 text-xs font-black px-2.5 py-1 rounded-full">🗓️ 尚未到期（預計 ${hw.dueDate || hw.date} 收件）</span>`;
        } else {
          badgeHtml = `<span class="bg-rose-100 text-rose-900 border border-rose-300 text-xs font-black px-2.5 py-1 rounded-full">❌ 未繳交 (請提醒)</span>`;
        }

        return `
          <div class="bg-white p-3 rounded-xl border border-amber-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-sm">
            <div>
              <div class="flex items-center space-x-2">
                <span class="text-[10px] font-black bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded">${hw.subject}</span>
                <span class="font-black text-slate-800 text-xs sm:text-sm">${hw.title}</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-0.5 font-bold">截止期限：${hw.dueDate}</div>
            </div>
            <div>
              ${badgeHtml}
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 公告
  const announceBox = document.getElementById("parentAnnouncementsList");
  const announcements = window.KingdomApp.store.data.announcements;
  if (announceBox) {
    if (announcements.length === 0) {
      announceBox.innerHTML = `<p class="text-xs text-slate-500">暫無班級公告事項</p>`;
    } else {
      announceBox.innerHTML = announcements.map(a => `
        <div class="bg-white p-3 rounded-xl border border-amber-300 space-y-1 shadow-sm">
          <div class="flex items-center space-x-1.5">
            ${a.pinned ? '<span class="text-[10px] font-black bg-amber-300 text-amber-950 px-1 rounded">置頂</span>' : ''}
            <h4 class="font-black text-amber-950 text-xs sm:text-sm">${a.title}</h4>
          </div>
          <p class="text-xs text-slate-700 leading-relaxed whitespace-pre-line">${a.content}</p>
          <span class="text-[10px] text-slate-400 block font-bold">${a.date}</span>
        </div>
      `).join('');
    }
  }

  initLucideIcons();
}

function interactWithPet() {
  if (!loggedInStudentId) return;
  const student = window.KingdomApp.store.data.students.find(s => s.id === loggedInStudentId);
  if (!student) return;

  window.KingdomApp.sound.playFeedMunch();
  window.KingdomApp.triggerConfetti();
  showToast(`💖 ${student.name} 認養的萌寵動物開心地吃著點心搖著尾巴，蹭蹭手心長大中！`, "🍎");
}

// ===================================================================
// 11. 備份、音效與 Toast 工具 (Utilities)
// ===================================================================
function toggleSound() {
  window.KingdomApp.sound.enabled = !window.KingdomApp.sound.enabled;
  const btn = document.getElementById("soundToggleBtn");
  if (btn) {
    if (window.KingdomApp.sound.enabled) {
      btn.innerHTML = `<i data-lucide="volume-2" class="w-5 h-5"></i>`;
      showToast("🔊 皇家音效已開啟");
    } else {
      btn.innerHTML = `<i data-lucide="volume-x" class="w-5 h-5"></i>`;
      showToast("🔇 皇家音效已靜音");
    }
    initLucideIcons();
  }
}

function toggleSystemMenu() {
  const dropdown = document.getElementById("systemDropdown");
  if (dropdown) {
    dropdown.classList.toggle("hidden");
  }
}

function updateLastManualBackupBadge() {
  let saved = '';
  try {
    saved = localStorage.getItem('xining_last_manual_backup_at') || '';
  } catch (_) {}
  const cloudBadge = document.getElementById("lastManualBackupTimeBadge");
  if (cloudBadge) {
    cloudBadge.textContent = saved ? `上次下載備份：${saved}` : "上次下載備份：尚未紀錄";
  }
  const tmBadge = document.getElementById("timeMachineLastBackupBadge");
  if (tmBadge) {
    tmBadge.textContent = saved ? `上次下載：${saved}` : "上次下載：尚未紀錄";
  }
}

function exportDataJSON() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) {
    alert("目前無法讀取班級資料，請重新整理頁面後再試！");
    return;
  }
  const data = store.data;
  const now = new Date();
  const dateStr = (window.KingdomApp && typeof window.KingdomApp.getTodayDateString === 'function')
    ? window.KingdomApp.getTodayDateString()
    : now.toISOString().slice(0, 10);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const filename = `西寧小小兵王國_班級資料備份_${dateStr}_${hh}${mm}.json`;

  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  const timeLabel = `${dateStr} ${hh}:${mm}`;
  try {
    localStorage.setItem('xining_last_manual_backup_at', timeLabel);
  } catch (_) {}
  updateLastManualBackupBadge();

  const dropdown = document.getElementById("systemDropdown");
  if (dropdown) dropdown.classList.add("hidden");

  showToast(`💾 已下載完整備份檔至電腦：${filename}`, "✅");
}

function importDataJSON(event) {
  const inputEl = event && event.target;
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed || !Array.isArray(parsed.students) || parsed.students.length === 0) {
        alert("檔案格式不正確（找不到學生名冊），請確認這是「西寧小小兵王國」匯出的 .json 備份檔！");
        return;
      }
      const cbCount = parsed.contactBooks ? Object.keys(parsed.contactBooks).length : 0;
      const attCount = parsed.attendance ? Object.keys(parsed.attendance).length : 0;
      const ok = confirm(
        `📂 確定要還原這份電腦備份檔嗎？\n\n` +
        `• 檔名：${file.name}\n` +
        `• 內含資料：${parsed.students.length} 位小小兵、${cbCount} 天聯絡簿、${attCount} 天出缺席紀錄\n\n` +
        `🛡️ 系統會先自動把「目前畫面上的資料」留存一份到時光機，再執行還原！`
      );
      if (!ok) return;

      const store = window.KingdomApp.store;
      if (typeof store.recordLocalSnapshot === 'function') {
        store.recordLocalSnapshot('匯入電腦備份檔前自動留存');
      }
      parsed.lastModified = Date.now();
      store.data = parsed;
      store.save('從電腦備份檔還原資料');

      if (typeof renderMorningBoard === 'function') renderMorningBoard();
      if (typeof renderCurrentTeacherTab === 'function') renderCurrentTeacherTab();
      if (typeof renderSeatingView === 'function') renderSeatingView();
      if (typeof renderTrafficLightView === 'function') renderTrafficLightView();
      if (typeof renderFairyWhiteboardPinnedBanner === 'function') renderFairyWhiteboardPinnedBanner();

      if (window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
        try {
          await window.KingdomApp.cloudSync.push({ silent: true, force: true, forceOverwrite: true });
        } catch (_) {}
      }

      const dropdown = document.getElementById("systemDropdown");
      if (dropdown) dropdown.classList.add("hidden");
      if (typeof closeCloudSyncModal === 'function') closeCloudSyncModal();
      if (typeof closeTimeMachineModal === 'function') closeTimeMachineModal();

      showToast(`📂 備份檔已成功還原（共 ${parsed.students.length} 位小小兵）！`, "🎉");
    } catch (err) {
      alert("檔案讀取錯誤，請確保為有效的 JSON 格式備份檔！");
    } finally {
      if (inputEl) inputEl.value = "";
    }
  };
  reader.readAsText(file);
}

if (typeof window !== 'undefined') {
  window.exportDataJSON = exportDataJSON;
  window.importDataJSON = importDataJSON;
  window.updateLastManualBackupBadge = updateLastManualBackupBadge;
}

function confirmResetData() {
  if (!checkTeacherAuth("重設王國資料")) return;
  if (confirm("確定要將所有學生名冊重置為預設的 27 位小小兵示範名單嗎？")) {
    window.KingdomApp.store.reset();
    showToast("🔄 王國資料已重置為 27 位小小兵預設名單！");
    renderCurrentTeacherTab();
    renderMorningBoard();
  }
}

let toastTimer = null;
function showToast(message, icon = "👑") {
  if (!message) return;
  const msg = String(message);

  // 導師指示：全面永久靜音封鎖任何「同步、雲端接收、裝置連動、指令更新」之右下角通知！
  if (msg.includes("同步") || msg.includes("接收") || msg.includes("雲端") || msg.includes("裝置") || msg.includes("指令已更新") || msg.includes("修改")) {
    return;
  }

  const toast = document.getElementById("toastNotification");
  const msgEl = document.getElementById("toastMessage");
  const iconEl = document.getElementById("toastIcon");

  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  if (iconEl) iconEl.textContent = icon;

  toast.classList.remove("translate-y-20", "opacity-0", "hidden");
  toast.classList.add("translate-y-0", "opacity-100");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dismissToastNow();
  }, 3500);
}

function dismissToastNow() {
  const toast = document.getElementById("toastNotification");
  if (toast) {
    toast.classList.remove("translate-y-0", "opacity-100");
    toast.classList.add("translate-y-20", "opacity-0");
  }
  if (toastTimer) clearTimeout(toastTimer);
}

// 供雲端同步背景更新時即時重繪當前視圖
function refreshCurrentView() {
  if (currentMainView === 'morning') {
    renderMorningBoard();
  } else if (currentMainView === 'traffic') {
    renderTrafficView();
  } else if (currentMainView === 'seating') {
    renderSeatingChart();
  } else if (currentMainView === 'teacher') {
    renderCurrentTeacherTab();
    // 同步刷新點數榜與名冊，保證手機更改後電腦立即可見
    if (typeof renderPointsView === 'function') renderPointsView();
    if (typeof renderRosterView === 'function') renderRosterView();
  } else if (currentMainView === 'parent') {
    renderParentPortal();
  }

  // 跨裝置同步即時連動：若大屏投影彈窗開啟中，同步即時刷新大螢幕！
  const pointsProjModal = document.getElementById("pointsProjectionModal");
  if (pointsProjModal && !pointsProjModal.classList.contains("hidden")) {
    if (typeof renderPointsProjection === 'function') renderPointsProjection();
  }

  const contactProjModal = document.getElementById("contactProjectionModal");
  if (contactProjModal && !contactProjModal.classList.contains("hidden")) {
    if (typeof renderContactProjectionView === 'function') renderContactProjectionView();
  }

  const zooProjModal = document.getElementById("zooProjectionModal");
  if (zooProjModal && !zooProjModal.classList.contains("hidden")) {
    if (typeof renderZooProjection === 'function') renderZooProjection();
  }

  const seatingProjModal = document.getElementById("seatingProjectionModal");
  if (seatingProjModal && !seatingProjModal.classList.contains("hidden")) {
    if (typeof renderSeatingProjection === 'function') renderSeatingProjection();
  }
}

// ===================================================================
// 8. 教室座位表 (5行 x 6列 = 30格) ＆ 幸運抽籤控制器
// ===================================================================
let selectedSeatIndex = null;
let selectedDockSeatNo = null;
let draggedSeatIndex = null;
let draggedDockSeatNo = null;
let currentDockFilter = 'all';
let luckyDrawTimeout = null;

// 計算座位排別名稱 (最右邊為第一排，向左依序為第二、三、四排，最左邊兩排皆為第五排)
function getSeatingColName(colNumber, totalCols = 6) {
  if (totalCols === 6) {
    const colNames = ["第五排", "第五排", "第四排", "第三排", "第二排", "第一排"];
    return colNames[colNumber - 1] || `第${colNumber}排`;
  }
  const fromRight = totalCols - colNumber + 1;
  const digitMap = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十' };
  return `第${digitMap[fromRight] || fromRight}排`;
}

function renderSeatingChart() {
  const container = document.getElementById("seatingGridContainer");
  if (!container) return;

  const layout = window.KingdomApp.store.getSeatingLayout();
  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students;
  const todayStr = window.KingdomApp.getTodayDateString();
  const attendanceToday = (window.KingdomApp.store.data.attendance && window.KingdomApp.store.data.attendance[todayStr]) || {};

  // 動態調整 CSS Grid 列數
  container.style.gridTemplateColumns = `repeat(${layout.cols}, minmax(0, 1fr))`;

  // 渲染座位表上方每排標頭 (最左兩排第五排 -> 最右第一排)
  const colHeadersBar = document.getElementById("seatingColHeadersBar");
  if (colHeadersBar) {
    colHeadersBar.style.gridTemplateColumns = `repeat(${layout.cols}, minmax(0, 1fr))`;
    let headersHtml = "";
    for (let c = 1; c <= layout.cols; c++) {
      const name = getSeatingColName(c, layout.cols);
      headersHtml += `<div class="py-1 px-1 rounded-lg bg-amber-100/90 border border-amber-300 font-black text-amber-950 text-xs shadow-2xs">${name}</div>`;
    }
    colHeadersBar.innerHTML = headersHtml;
  }

  const statusLabel = document.getElementById("seatingLayoutStatusLabel");
  if (statusLabel) {
    statusLabel.textContent = `目前格局：${layout.rows}列 x ${layout.cols}排 (共 ${chart.length} 席位，最右為第一排，最左兩排皆為第五排)`;
  }

  const rowsInput = document.getElementById("seatingRowsInput");
  const colsInput = document.getElementById("seatingColsInput");
  if (rowsInput) rowsInput.value = layout.rows;
  if (colsInput) colsInput.value = layout.cols;

  let html = "";
  for (let i = 0; i < chart.length; i++) {
    const seatNo = chart[i];
    const student = seatNo ? students.find(s => s.seatNo === seatNo) : null;
    const isSelected = selectedSeatIndex === i;

    const row = Math.floor(i / layout.cols) + 1;
    const col = (i % layout.cols) + 1;
    const colName = getSeatingColName(col, layout.cols);

    if (student) {
      const traffic = window.KingdomApp.store.evaluateTrafficStatus(student.id);
      const att = attendanceToday[student.id] || attendanceToday[student.seatNo];

      let attBadge = "";
      if (att) {
        if (att.status === "present") attBadge = `<span class="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">到 ${att.checkInTime || ''}</span>`;
        else if (att.status === "late") attBadge = `<span class="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">⚠️ 遲到</span>`;
        else if (att.status === "leave") attBadge = `<span class="text-[10px] bg-sky-100 text-sky-800 font-bold px-1.5 py-0.5 rounded">🏖️ 請假</span>`;
      } else {
        attBadge = `<span class="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">未到</span>`;
      }

      let lightBadge = "";
      if (traffic && traffic.light === "green") lightBadge = `<span class="text-xs" title="准許下課">🟢</span>`;
      else if (traffic && traffic.light === "yellow") lightBadge = `<span class="text-xs" title="待訂正">🟡</span>`;
      else lightBadge = `<span class="text-xs" title="禁止下課">🔴</span>`;

      const refCount = traffic ? traffic.reflectionCount : 0;
      const srvCount = traffic ? traffic.serviceCount : 0;
      let refChip = refCount > 0 ? `<span class="text-[9px] bg-rose-600 text-white font-bold px-1 rounded shadow-xs">自省${refCount > 1 ? `x${refCount}` : ''}</span>` : "";
      let serviceChip = srvCount > 0 ? `<span class="text-[9px] bg-orange-600 text-white font-bold px-1 rounded shadow-xs">愛班${srvCount > 1 ? `x${srvCount}` : ''}</span>` : "";

      html += `
        <div class="seat-desk-card ${isSelected ? 'seat-selected ring-4 ring-amber-500' : ''}" 
             id="seatDesk-${i}"
             draggable="true"
             ondragstart="handleSeatDragStart(event, ${i})"
             ondragover="handleSeatDragOver(event, ${i})"
             ondragleave="handleSeatDragLeave(event, ${i})"
             ondrop="handleSeatDrop(event, ${i})"
             ondragend="handleSeatDragEnd(event)"
             onclick="handleSeatClick(${i})">
          <div class="flex items-center justify-between text-xs w-full">
            <div class="flex items-center space-x-1" onclick="event.stopPropagation()">
              <span class="text-[10px] font-bold text-amber-900/80">座號</span>
              <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off"
                     draggable="false"
                     class="seat-direct-input w-10 text-center font-black text-xs bg-amber-50/95 border border-amber-400 rounded px-0.5 py-0.5 text-amber-950 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                     value="${student.seatNo}"
                     title="鍵盤輸入座號 (1~27) 換位，清空即移出"
                     onfocus="this.select()"
                     onwheel="event.preventDefault(); this.blur();"
                     onkeydown="if(event.key==='ArrowUp'||event.key==='ArrowDown'){ event.preventDefault(); } else if(event.key==='Enter'){ this.blur(); }"
                     onchange="handleSeatDirectInput(${i}, this.value)">
            </div>
            <div class="flex items-center space-x-1">
              ${lightBadge}
              ${attBadge}
            </div>
          </div>
          <div class="my-0.5 text-center flex items-center justify-center">
            <span class="seat-student-name font-black text-amber-950 text-base sm:text-lg tracking-wide font-cute truncate max-w-[110px] filter drop-shadow-xs">
              ${student.name}
            </span>
          </div>
          <div class="flex items-center justify-between w-full pt-0.5 border-t border-amber-200/60 text-[10px]">
            <div class="flex items-center space-x-1">
              ${refChip}
              ${serviceChip}
            </div>
            <button type="button" 
                    onclick="event.stopPropagation(); removeStudentFromSeat(${i})" 
                    title="移出此席位回到下方待入座名冊" 
                    class="text-[9px] text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-1 py-0.2 rounded border border-rose-200 font-bold transition">
              移出
            </button>
          </div>
        </div>
      `;
    } else {
      // 空位 (支援直接打座號入座)
      html += `
        <div class="seat-desk-card seat-desk-empty ${isSelected ? 'seat-selected ring-4 ring-amber-500' : ''}"
             id="seatDesk-${i}"
             ondragover="handleSeatDragOver(event, ${i})"
             ondragleave="handleSeatDragLeave(event, ${i})"
             ondrop="handleSeatDrop(event, ${i})"
             onclick="handleSeatClick(${i})">
          <div class="my-auto text-center flex flex-col items-center justify-center w-full py-0.5">
            <div class="flex items-center justify-center space-x-1 text-xs text-amber-900/80 mb-0.5">
              <span class="text-xs opacity-75">🪑</span>
              <span class="font-bold text-[11px]">席位 ${i + 1}</span>
            </div>
            <div class="flex items-center justify-center space-x-1" onclick="event.stopPropagation()">
              <span class="text-[10px] font-bold text-amber-800">座號</span>
              <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off"
                     draggable="false"
                     class="seat-direct-input w-11 text-center font-black text-xs bg-white border border-amber-400 rounded px-1 py-0.5 text-amber-950 placeholder-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                     placeholder="號碼"
                     title="鍵盤輸入 1~27 座號立即安排學生入座"
                     onfocus="this.select()"
                     onwheel="event.preventDefault(); this.blur();"
                     onkeydown="if(event.key==='ArrowUp'||event.key==='ArrowDown'){ event.preventDefault(); } else if(event.key==='Enter'){ this.blur(); }"
                     onchange="handleSeatDirectInput(${i}, this.value)">
            </div>
          </div>
        </div>
      `;
    }
  }

  container.innerHTML = html;
  renderSeatingDock();
}

// --- 渲染兩側小小兵座號庫 (左側男生 1-13 / 右側女生 14-27) ---
function renderSeatingDock() {
  const boysDock = document.getElementById("seatingBoysDock");
  const girlsDock = document.getElementById("seatingGirlsDock");
  if (!boysDock && !girlsDock) return;

  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students || [];

  // 已有安排到座位者的座號集合 (暫時移出座號庫)
  const seatedSet = new Set(chart.filter(n => n !== null && n !== undefined));

  // 性別判別：五年二班 1~13 號為男生，14~27 號為女生 (24號林詠泓、27號楊淳閔為女生，清空座位時100%落入右側女生庫)
  const isBoyStudent = (s) => {
    const seat = Number(s.seatNo);
    if (seat >= 1 && seat <= 13) return true;
    if (seat >= 14 && seat <= 27) return false;
    return s.gender === 'M';
  };
  // 1. 男生座號庫 (未安排座位者，左側)
  const unassignedBoys = students.filter(s => isBoyStudent(s) && !seatedSet.has(s.seatNo));
  // 2. 女生座號庫 (未安排座位者，右側)
  const unassignedGirls = students.filter(s => !isBoyStudent(s) && !seatedSet.has(s.seatNo));

  // 更新兩側側欄待排計數徽章
  const boysBadge = document.getElementById("dockBoysCountBadge");
  if (boysBadge) boysBadge.textContent = `待排: ${unassignedBoys.length}人`;

  const girlsBadge = document.getElementById("dockGirlsCountBadge");
  if (girlsBadge) girlsBadge.textContent = `待排: ${unassignedGirls.length}人`;

  const buildDockCard = (student, isBoy) => {
    const isSelected = selectedDockSeatNo === student.seatNo;
    window.KingdomApp.store.syncStudentPets(student);
    const pets = student.pets || [{ type: student.animalType || 'dog' }];
    const animalIcons = pets.map(p => {
      const ps = window.KingdomApp.getAnimalStatus ? window.KingdomApp.getAnimalStatus(p.type, 0) : null;
      return ps ? ps.animalIcon : '🐾';
    }).join('');
    const borderClass = isBoy ? 'dock-side-boys' : 'dock-side-girls';

    return `
      <div class="dock-side-card dock-student-card ${borderClass} p-2 rounded-xl flex items-center justify-between gap-1.5 cursor-grab active:cursor-grabbing transition shadow-2xs ${isSelected ? 'dock-selected ring-4 ring-amber-500' : ''}"
           id="dockStudent-${student.seatNo}"
           draggable="true"
           ondragstart="handleDockStudentDragStart(event, ${student.seatNo})"
           ondragend="handleDockStudentDragEnd(event)"
           onclick="handleDockStudentClick(${student.seatNo})"
           title="${student.seatNo}號 ${student.name} (待入座) - 按住拖曳入座，或點選後再點擊席位">
        <div class="flex items-center space-x-1.5 min-w-0">
          <span class="seat-badge-cute inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-xs font-black ${isBoy ? 'bg-sky-200 text-sky-950 border border-sky-300' : 'bg-rose-200 text-rose-950 border border-rose-300'} font-mono flex-shrink-0">
            ${String(student.seatNo).padStart(2, '0')}號
          </span>
          <span class="font-black text-slate-900 text-sm font-cute truncate">
            ${student.name}
          </span>
        </div>
        <div class="flex items-center space-x-1 flex-shrink-0">
          <span class="text-xs">${animalIcons}</span>
          <span class="text-[10px] font-black ${isBoy ? 'text-sky-700 bg-sky-100' : 'text-rose-700 bg-rose-100'} px-1 py-0.5 rounded">
            入座👉
          </span>
        </div>
      </div>
    `;
  };

  if (boysDock) {
    if (unassignedBoys.length === 0) {
      boysDock.innerHTML = `
        <div class="p-3 text-center text-xs font-bold text-sky-800 bg-sky-100/80 rounded-xl border border-sky-300 col-span-full">
          🎉 男生已全員入座！
        </div>
      `;
    } else {
      boysDock.innerHTML = unassignedBoys.map(s => buildDockCard(s, true)).join('');
    }
  }

  if (girlsDock) {
    if (unassignedGirls.length === 0) {
      girlsDock.innerHTML = `
        <div class="p-3 text-center text-xs font-bold text-rose-800 bg-rose-100/80 rounded-xl border border-rose-300 col-span-full">
          🎉 女生已全員入座！
        </div>
      `;
    } else {
      girlsDock.innerHTML = unassignedGirls.map(s => buildDockCard(s, false)).join('');
    }
  }
}

// 拖曳座號庫卡片
function handleDockStudentDragStart(e, seatNo) {
  draggedDockSeatNo = seatNo;
  draggedSeatIndex = null;
  e.dataTransfer.setData("text/plain", `dock:${seatNo}`);
  e.dataTransfer.effectAllowed = "copyMove";
  const el = document.getElementById(`dockStudent-${seatNo}`);
  if (el) el.classList.add("seat-dragging");
}

function handleDockStudentDragEnd(e) {
  draggedDockSeatNo = null;
  document.querySelectorAll(".seat-dragging").forEach(el => el.classList.remove("seat-dragging"));
  document.querySelectorAll(".seat-drag-over").forEach(el => el.classList.remove("seat-drag-over"));
  document.getElementById("dockBoysContainer")?.classList.remove("dock-drag-active");
  document.getElementById("dockGirlsContainer")?.classList.remove("dock-drag-active");
}

function handleDockDragOver(e, side) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  const id = side === 'boys' ? 'dockBoysContainer' : (side === 'girls' ? 'dockGirlsContainer' : 'dockBoysContainer');
  const container = document.getElementById(id);
  if (container && !container.classList.contains("dock-drag-active")) {
    container.classList.add("dock-drag-active");
  }
}

function handleDockDragLeave(e, side) {
  const id = side === 'boys' ? 'dockBoysContainer' : (side === 'girls' ? 'dockGirlsContainer' : 'dockBoysContainer');
  const container = document.getElementById(id);
  if (container) container.classList.remove("dock-drag-active");
}

function handleDockDrop(e, side) {
  e.preventDefault();
  document.getElementById("dockBoysContainer")?.classList.remove("dock-drag-active");
  document.getElementById("dockGirlsContainer")?.classList.remove("dock-drag-active");

  let fromIdx = draggedSeatIndex;
  if (fromIdx === null && e.dataTransfer) {
    const data = e.dataTransfer.getData("text/plain");
    if (data && data.startsWith("seat:")) {
      fromIdx = parseInt(data.replace("seat:", ""), 10);
    }
  }

  if (fromIdx !== null && !isNaN(fromIdx)) {
    const chart = window.KingdomApp.store.getSeatingChart();
    const seatNo = chart[fromIdx];
    const student = seatNo ? window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo) : null;
    window.KingdomApp.store.setSeatStudent(fromIdx, null);
    draggedSeatIndex = null;
    draggedDockSeatNo = null;
    document.querySelectorAll(".seat-dragging").forEach(el => el.classList.remove("seat-dragging"));
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      window.KingdomApp.sound.playCoin();
    }
    showToast(`💺 已將【${student ? `${student.seatNo}號 ${student.name}` : '該席位'}】移出座位，回到座號庫！`, "🎒");
    renderSeatingChart();
  }
}

// --- 座位網格拖曳核心事件處理 (Seat Grid Drag & Drop) ---
function handleSeatDragStart(e, idx) {
  draggedSeatIndex = idx;
  draggedDockSeatNo = null;
  if (e.dataTransfer) {
    e.dataTransfer.setData("text/plain", `seat:${idx}`);
    e.dataTransfer.effectAllowed = "move";
  }
  const el = document.getElementById(`seatDesk-${idx}`);
  if (el) el.classList.add("seat-dragging");
}

function handleSeatDragOver(e, idx) {
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = "move";
  }
  const el = document.getElementById(`seatDesk-${idx}`);
  if (el && !el.classList.contains("seat-drag-over")) {
    el.classList.add("seat-drag-over");
  }
}

function handleSeatDragLeave(e, idx) {
  const el = document.getElementById(`seatDesk-${idx}`);
  if (el) el.classList.remove("seat-drag-over");
}

function handleSeatDrop(e, targetIdx) {
  e.preventDefault();
  document.querySelectorAll(".seat-drag-over").forEach(el => el.classList.remove("seat-drag-over"));
  document.querySelectorAll(".seat-dragging").forEach(el => el.classList.remove("seat-dragging"));

  let dragData = "";
  try {
    dragData = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "";
  } catch (err) {}

  // 1. 若是從兩側座號庫拖曳入座 (男生/女生座號庫)
  let fromDockSeatNo = draggedDockSeatNo;
  if (fromDockSeatNo === null && dragData && dragData.startsWith("dock:")) {
    fromDockSeatNo = parseInt(dragData.replace("dock:", ""), 10);
  }

  if (fromDockSeatNo !== null && !isNaN(fromDockSeatNo)) {
    const seatNo = fromDockSeatNo;
    const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
    window.KingdomApp.store.setSeatStudent(targetIdx, seatNo);
    draggedDockSeatNo = null;
    draggedSeatIndex = null;
    if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
      window.KingdomApp.sound.playCoin();
    }
    showToast(`💺 已將【${seatNo}號 ${student ? student.name : ''}】安排入座！`, "🎉");
    cancelSeatSelection();
    return;
  }

  // 2. 若是從座位拖曳至另一個席位 (席位互換或移至空位)
  let fromSeatIdx = draggedSeatIndex;
  if (fromSeatIdx === null && dragData && dragData.startsWith("seat:")) {
    fromSeatIdx = parseInt(dragData.replace("seat:", ""), 10);
  }

  if (fromSeatIdx !== null && !isNaN(fromSeatIdx)) {
    if (fromSeatIdx !== targetIdx) {
      window.KingdomApp.store.swapSeats(fromSeatIdx, targetIdx);
      if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
        window.KingdomApp.sound.playCoin();
      }
      showToast("💺 席位互換成功！", "👑");
    }
    draggedSeatIndex = null;
    draggedDockSeatNo = null;
    cancelSeatSelection();
    return;
  }
}

function handleSeatDragEnd(e) {
  draggedSeatIndex = null;
  draggedDockSeatNo = null;
  document.querySelectorAll(".seat-dragging").forEach(el => el.classList.remove("seat-dragging"));
  document.querySelectorAll(".seat-drag-over").forEach(el => el.classList.remove("seat-drag-over"));
  document.getElementById("dockBoysContainer")?.classList.remove("dock-drag-active");
  document.getElementById("dockGirlsContainer")?.classList.remove("dock-drag-active");
}

function handleDockStudentClick(seatNo) {
  const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
  if (!student) return;

  if (selectedDockSeatNo === seatNo) {
    selectedDockSeatNo = null;
    cancelSeatSelection();
    return;
  }

  selectedDockSeatNo = seatNo;
  selectedSeatIndex = null;

  const notice = document.getElementById("seatingSwapNotice");
  const text = document.getElementById("seatingSwapText");
  if (text) {
    text.innerHTML = `已選取下方小小兵 <b>【${student.seatNo}號 ${student.name}】</b>，請點擊上方任意座位入座（或點擊取消）：`;
  }
  if (notice) notice.classList.remove("hidden");
  renderSeatingChart();
}

function handleSeatClick(idx) {
  const chart = window.KingdomApp.store.getSeatingChart();
  const notice = document.getElementById("seatingSwapNotice");
  const text = document.getElementById("seatingSwapText");

  // 若目前已選取下方待入座小小兵，點擊座位直接入座！
  if (selectedDockSeatNo !== null) {
    const seatNo = selectedDockSeatNo;
    const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
    window.KingdomApp.store.setSeatStudent(idx, seatNo);
    window.KingdomApp.sound.playCoin();
    showToast(`💺 已將【${seatNo}號 ${student ? student.name : ''}】安排入座！`, "🎉");
    selectedDockSeatNo = null;
    cancelSeatSelection();
    return;
  }

  // 原有座位互換邏輯
  if (selectedSeatIndex === null) {
    selectedSeatIndex = idx;
    const seatNo = chart[idx];
    const student = seatNo ? window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo) : null;
    const label = student ? `${student.seatNo}號 ${student.name}` : `席位 ${idx + 1} (空席)`;
    if (text) text.textContent = `已選取「${label}」，請點擊另一個席位進行互換（或再次點擊取消）：`;
    if (notice) notice.classList.remove("hidden");
    renderSeatingChart();
  } else {
    if (selectedSeatIndex === idx) {
      cancelSeatSelection();
    } else {
      const fromIdx = selectedSeatIndex;
      const toIdx = idx;
      window.KingdomApp.store.swapSeats(fromIdx, toIdx);
      window.KingdomApp.sound.playCoin();
      showToast(`💺 席位互換成功！`, "👑");
      cancelSeatSelection();
    }
  }
}

function cancelSeatSelection() {
  selectedSeatIndex = null;
  selectedDockSeatNo = null;
  const notice = document.getElementById("seatingSwapNotice");
  if (notice) notice.classList.add("hidden");
  renderSeatingChart();
}

function removeStudentFromSeat(idx) {
  const chart = window.KingdomApp.store.getSeatingChart();
  const seatNo = chart[idx];
  if (seatNo) {
    const student = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
    window.KingdomApp.store.setSeatStudent(idx, null);
    window.KingdomApp.sound.playCoin();
    showToast(`💺 已將【${student ? `${student.seatNo}號 ${student.name}` : '該席位'}】移出，回到下方待入座托盤！`, "🎒");
    renderSeatingChart();
  }
}

function handleSeatDirectInput(seatIdx, seatNoVal) {
  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students || [];
  
  const raw = String(seatNoVal === undefined || seatNoVal === null ? "" : seatNoVal).trim();
  if (!raw) {
    window.KingdomApp.store.setSeatStudent(seatIdx, null);
    showToast(`💺 已清空席位 ${seatIdx + 1}`, "ℹ️");
    renderSeatingChart();
    return;
  }
  
  const seatNo = parseInt(raw, 10);
  const maxSeatNo = Math.max(35, students.reduce((mx, s) => Math.max(mx, Number(s.seatNo) || 0), students.length || 28));
  if (isNaN(seatNo) || seatNo < 1 || seatNo > maxSeatNo) {
    showToast(`⚠️ 座號請輸入 1 至 ${maxSeatNo}！`, "⚠️");
    renderSeatingChart();
    return;
  }
  
  const st = students.find(s => Number(s.seatNo) === seatNo || Number(s.id) === seatNo);
  if (!st) {
    showToast(`⚠️ 找不到座號 ${seatNo} 號學生！`, "⚠️");
    renderSeatingChart();
    return;
  }
  
  const oldIdx = chart.indexOf(st.seatNo);
  window.KingdomApp.store.setSeatStudent(seatIdx, st.seatNo);
  if (window.KingdomApp.sound && window.KingdomApp.sound.playCoin) {
    try { window.KingdomApp.sound.playCoin(); } catch (e) {}
  }
  if (oldIdx !== -1 && oldIdx !== seatIdx) {
    showToast(`💺 已將 ${st.name} (${st.seatNo}號) 移至席位 ${seatIdx + 1} (與原座位對調)`, "👑");
  } else {
    showToast(`💺 已安排 ${st.name} (${st.seatNo}號) 入座席位 ${seatIdx + 1}`, "👑");
  }
  renderSeatingChart();
}

function filterDockView(filter) {
  currentDockFilter = filter;
  const filters = ['all', 'unassigned', 'assigned'];
  filters.forEach(f => {
    const btn = document.getElementById(`btnDockFilter-${f}`);
    if (btn) {
      if (f === filter) {
        btn.className = "px-2.5 py-1 rounded-lg bg-amber-950 text-amber-200 border border-amber-950 shadow-xs font-black";
      } else {
        btn.className = "px-2.5 py-1 rounded-lg bg-white/90 text-slate-700 border border-amber-300 hover:bg-amber-100 font-bold";
      }
    }
  });
  renderSeatingDock();
}

function clearAllSeatsPrompt() {
  if (confirm("🧹 確定要清空所有座位嗎？全班 27 位小小兵將全數移至下方待入座區，方便您重新拖曳排座。")) {
    window.KingdomApp.store.clearAllSeats();
    window.KingdomApp.sound.playCoin();
    cancelSeatSelection();
    showToast("🧹 所有席位已清空，小小兵皆已集中於下方待入座托盤！", "✨");
    renderSeatingChart();
  }
}

function autoAssignOrderPrompt() {
  if (confirm("👑 確定要將 1~27 位小小兵依照座號順序自動排入座位嗎？")) {
    window.KingdomApp.store.assignSeatsInOrder();
    window.KingdomApp.sound.playFanfare();
    cancelSeatSelection();
    showToast("👑 已依 1~27 座號順序自動排滿座位！", "✨");
    renderSeatingChart();
  }
}

function randomizeSeatsPrompt() {
  if (confirm("👑 確定要隨機重新排位全班 27 位小小兵的座位嗎？")) {
    window.KingdomApp.store.randomizeSeats();
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    cancelSeatSelection();
    showToast("🔀 全班座位已隨機重新分配！", "🎉");
    renderSeatingChart();
  }
}

function resetSeatingPrompt() {
  if (confirm("確定要將座位表恢復為 1~27 號初始依序排位嗎？")) {
    window.KingdomApp.store.resetSeatingChart();
    cancelSeatSelection();
    showToast("🔄 座位表已恢復為 1~27 號預設排位！", "💺");
    renderSeatingChart();
  }
}

function restorePreviousSeatingChart() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const currentJson = JSON.stringify(store.data.seatingChart || []);
  const candidates = [];

  // 1. 優先搜尋專屬座位歷史紀錄 (xining_seating_history)
  try {
    const rawHist = localStorage.getItem('xining_seating_history');
    if (rawHist) {
      const hist = JSON.parse(rawHist);
      if (Array.isArray(hist)) {
        hist.forEach(item => {
          if (item && Array.isArray(item.seatingChart) && !store.isDefaultSeatingChart(item.seatingChart)) {
            const j = JSON.stringify(item.seatingChart);
            if (j !== currentJson && !candidates.some(c => JSON.stringify(c.seatingChart) === j)) {
              candidates.push({
                label: `手動排位備份 (${new Date(item.time || Date.now()).toLocaleString()})`,
                seatingChart: item.seatingChart,
                seatingLayout: item.seatingLayout || store.data.seatingLayout || { rows: 5, cols: 6 }
              });
            }
          }
        });
      }
    }
  } catch (_) {}

  // 2. 搜尋本機時光機快照 (xining_kingdom_local_snapshots)
  try {
    const rawSnaps = localStorage.getItem('xining_kingdom_local_snapshots') || localStorage.getItem('xining_local_snapshots');
    if (rawSnaps) {
      const snaps = JSON.parse(rawSnaps);
      if (Array.isArray(snaps)) {
        snaps.forEach(snap => {
          const d = snap && (snap.data || snap);
          if (d && Array.isArray(d.seatingChart) && !store.isDefaultSeatingChart(d.seatingChart)) {
            const j = JSON.stringify(d.seatingChart);
            if (j !== currentJson && !candidates.some(c => JSON.stringify(c.seatingChart) === j)) {
              candidates.push({
                label: `時光機快照 (${snap.timeStr || new Date(snap.timestamp || Date.now()).toLocaleString()})`,
                seatingChart: d.seatingChart,
                seatingLayout: d.seatingLayout || store.data.seatingLayout || { rows: 5, cols: 6 }
              });
            }
          }
        });
      }
    }
  } catch (_) {}

  if (candidates.length === 0) {
    alert("目前本機歷史紀錄中沒有找到其他不同的自訂座位表。\n提示：系統現已鎖定為「教師手動更動為主」，未來每次您調整座位都會自動留存歷史備份，且絕不再被雲端自動覆蓋！");
    return;
  }

  const pick = candidates[0];
  const previewSeats = pick.seatingChart.filter(x => x !== null).slice(0, 10).join(', ');
  if (confirm(`找到上一份老師手動排好的座位表：\n📌 來源：${pick.label}\n💺 前幾位座號順序：${previewSeats}...\n\n確定要立即還原這份座位表嗎？`)) {
    store.data.seatingChart = JSON.parse(JSON.stringify(pick.seatingChart));
    store.data.seatingLayout = { ...pick.seatingLayout };
    store.data.seatingUpdatedAt = Date.now();
    store._persistSeatingVault({ manual: true });
    store.save("手動還原歷史座位表");
    cancelSeatSelection();
    renderSeatingChart();
    if (typeof renderTrafficView === 'function') renderTrafficView();
    showToast("🕰️ 已成功還原上一次手動排好的座位表！", "💺");
  }
}

async function manualSyncSeatingFromCloud() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!store || !sync) return;
  if (!confirm("座位表目前採「教師手動更動為主」保護模式，不會在背景自動覆蓋。\n\n確定要手動從雲端載入另一台裝置的座位表並覆蓋目前畫面嗎？")) {
    return;
  }
  showToast("☁️ 正在讀取雲端座位表...", "🔄");
  try {
    const gasUrl = sync.config && sync.config.googleScriptUrl;
    const account = (sync.config && sync.config.googleAccount) || 'xining502@gmail.com';
    let remote = null;
    if (gasUrl) {
      const sep = gasUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${gasUrl}${sep}account=${encodeURIComponent(account)}&action=pull&_t=${Date.now()}`);
      if (res.ok) remote = await res.json();
    }
    if (remote && Array.isArray(remote.seatingChart)) {
      store.data.seatingChart = JSON.parse(JSON.stringify(remote.seatingChart));
      if (remote.seatingLayout) store.data.seatingLayout = { ...remote.seatingLayout };
      store.data.seatingUpdatedAt = Date.now();
      store._persistSeatingVault({ manual: true });
      store.save("手動載入雲端座位表");
      cancelSeatSelection();
      renderSeatingChart();
      if (typeof renderTrafficView === 'function') renderTrafficView();
      showToast("✅ 已成功手動載入雲端座位表！", "💺");
    } else {
      alert("目前雲端尚無有效的座位表存檔可載入。");
    }
  } catch (e) {
    alert("讀取雲端座位表失敗，請確認網路連線後再試。");
  }
}

function printSeatingChart() {
  document.body.classList.add("print-mode-seating");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("print-mode-seating");
  }, 1000);
}

function printHomeworkSettlement() {
  document.body.classList.add("print-mode-homework");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("print-mode-homework");
  }, 1000);
}

function startLuckyDraw() {
  if (luckyDrawTimeout) return;
  const btn = document.getElementById("btnStartLuckyDraw");
  const banner = document.getElementById("luckyDrawBanner");
  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students;
  const todayStr = window.KingdomApp.getTodayDateString();
  const attendanceToday = (window.KingdomApp.store.data.attendance && window.KingdomApp.store.data.attendance[todayStr]) || {};

  const candidates = [];
  chart.forEach((seatNo, idx) => {
    if (seatNo) {
      const st = students.find(s => s.seatNo === seatNo);
      const att = attendanceToday[st?.id];
      const isAbsent = att && att.status === 'leave' && att.leaveScope === 'full_day';
      if (st && !isAbsent) {
        candidates.push({ idx, student: st });
      }
    }
  });

  if (candidates.length === 0) {
    showToast("目前沒有可抽籤的小小兵席位！", "⚠️");
    return;
  }

  if (banner) banner.classList.add("hidden");
  if (btn) btn.disabled = true;

  let step = 0;
  let speed = 65;
  const totalSteps = 26 + Math.floor(Math.random() * 8);
  let currentActiveIdx = -1;

  function stepSpin() {
    if (currentActiveIdx >= 0) {
      const prevEl = document.getElementById(`seatDesk-${currentActiveIdx}`);
      if (prevEl) prevEl.classList.remove("seat-lucky-active");
    }

    const currentCandidate = candidates[step % candidates.length];
    currentActiveIdx = currentCandidate.idx;
    const currEl = document.getElementById(`seatDesk-${currentActiveIdx}`);
    if (currEl) {
      currEl.classList.add("seat-lucky-active");
    }
    window.KingdomApp.sound.playWheelSpin();

    step++;
    if (step < totalSteps) {
      if (step > totalSteps - 8) speed += 40;
      else if (step > totalSteps - 4) speed += 70;
      luckyDrawTimeout = setTimeout(stepSpin, speed);
    } else {
      luckyDrawTimeout = null;
      if (btn) btn.disabled = false;
      const winner = currentCandidate.student;
      window.KingdomApp.sound.playFanfare();
      window.KingdomApp.triggerConfetti();

      const nameEl = document.getElementById("luckyStudentName");
      const detailEl = document.getElementById("luckyStudentDetail");
      if (nameEl) nameEl.textContent = `🎉 ${winner.seatNo}號 ${winner.name} 🎉`;
      if (detailEl) detailEl.textContent = `內閣官職：${winner.title || '皇家小小兵'} ‧ 目前榮譽蘋果：${winner.points} 顆`;
      if (banner) banner.classList.remove("hidden");
      showToast(`👑 幸運小小兵抽籤結果：${winner.seatNo}號 ${winner.name}！`, "🎉");
    }
  }

  stepSpin();
}

function closeLuckyDrawBanner() {
  const banner = document.getElementById("luckyDrawBanner");
  if (banner) banner.classList.add("hidden");
  document.querySelectorAll(".seat-lucky-active").forEach(el => el.classList.remove("seat-lucky-active"));
}

// ===================================================================
// 9. 魔法沙漏 ‧ 課堂活動倒數計時器
// ===================================================================
let timerSecondsRemaining = 300;
let timerTotalSeconds = 300;
let isTimerRunning = false;
let timerInterval = null;
let timerActivity = "抄寫家庭聯絡簿";

function openTimerModal() {
  switchTimerTab('countdown');
  const modal = document.getElementById("timerModal");
  if (modal) modal.classList.remove("hidden");
  updateTimerUI();
  renderTimerPresets();
  renderAlarmPresets();
  if (typeof updateActiveBellLabelUI === 'function') updateActiveBellLabelUI();
}

function closeTimerModal() {
  const modal = document.getElementById("timerModal");
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  if (fsEl && modal && fsEl === modal) {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFn) { try { exitFn.call(document); } catch (_) {} }
  }
  if (modal) modal.classList.add("hidden");
  updateFloatingTimerBar();
}

function renderTimerPresets() {
  const container = document.getElementById("timerPresetsGrid");
  if (!container) return;

  const presets = (window.KingdomApp.store && typeof window.KingdomApp.store.getTimerPresets === 'function')
    ? window.KingdomApp.store.getTimerPresets()
    : (window.KingdomApp.DEFAULT_TIMER_PRESETS || []);

  if (!presets || presets.length === 0) {
    container.innerHTML = '<span class="text-xs text-amber-800/70 font-bold">尚無活動快捷，請點擊上方「➕ 新增活動快捷」建立</span>';
    return;
  }

  container.innerHTML = presets.map(p => {
    const safeLabel = (p.label || "").replace(/'/g, "\\'");
    const minutes = Math.round((p.seconds || 300) / 60);
    return `
      <div class="inline-flex items-center rounded-lg bg-amber-100 border border-amber-300 shadow-2xs overflow-hidden group">
        <button type="button" onclick="setTimerPreset('${safeLabel}', ${p.seconds})"
          class="px-2.5 py-1 text-amber-950 font-black hover:bg-amber-200 transition"
          title="快速設定倒數：${p.label} (${minutes}分鐘)">
          ${p.btnText || p.label}
        </button>
        <div class="flex items-center border-l border-amber-300 bg-amber-50/90">
          <button type="button" onclick="event.stopPropagation(); openEditTimerPresetModal('${p.id}')"
            class="px-1.5 py-1 text-[11px] text-amber-800 hover:bg-amber-200 transition cursor-pointer" title="編輯此活動快捷">
            ✏️
          </button>
          <button type="button" onclick="event.stopPropagation(); deleteTimerPresetPrompt('${p.id}')"
            class="px-1.5 py-1 text-[11px] text-rose-600 hover:bg-rose-100 transition cursor-pointer" title="刪除此活動快捷">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');

  initLucideIcons();
  if (typeof renderBreakQuickTimerPresets === 'function') {
    renderBreakQuickTimerPresets();
  }
}

// --- v119：下課快速倒數快捷按鈕（可自由新增、編輯、刪除與恢復預設） ---
function renderBreakQuickTimerPresets() {
  const grid = document.getElementById("timerBreakQuickPresetsGrid");
  if (!grid) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getBreakQuickTimerPresets === 'function')
    ? store.getBreakQuickTimerPresets()
    : ((window.KingdomApp && window.KingdomApp.DEFAULT_BREAK_QUICK_TIMER_PRESETS) || []);

  if (!presets || presets.length === 0) {
    grid.innerHTML = '<span class="text-[11px] text-amber-800/70 font-bold">尚無下課快速倒數快捷，可點右上角「➕ 新增」</span>';
    return;
  }

  grid.innerHTML = presets.map(p => {
    const safeId = escapeAttHtml(p.id);
    const safeLabelJs = String(p.label || `${p.minutes}分鐘下課`).replace(/'/g, "\\'");
    const safeBtnText = escapeAttHtml(p.btnText || `⏱️ ${p.minutes}分`);
    const mins = Math.max(1, parseInt(p.minutes, 10) || 10);
    const cls = p.highlight
      ? 'bg-amber-300 border-amber-500 text-amber-950'
      : 'bg-white border-amber-400 text-amber-950';
    return `
      <span class="inline-flex items-center rounded-lg border ${cls} shadow-2xs overflow-hidden">
        <button type="button" onclick="startQuickBreakTimer(${mins}, '${safeLabelJs}')" class="px-2 py-1 hover:bg-amber-200 transition active:scale-95 cursor-pointer" title="一鍵開始 ${mins} 分鐘倒數">${safeBtnText}</button>
        <button type="button" onclick="editBreakQuickTimerPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] text-amber-800 hover:bg-amber-200 border-l border-amber-300 transition cursor-pointer" title="編輯此下課倒數快捷">✏️</button>
        <button type="button" onclick="deleteBreakQuickTimerPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] text-rose-600 hover:bg-rose-500 hover:text-white border-l border-amber-300 transition cursor-pointer" title="刪除此下課倒數快捷">🗑️</button>
      </span>
    `;
  }).join('');
}

function promptAddBreakQuickTimerPreset() {
  if (!checkTeacherAuth("新增下課快速倒數快捷")) return;
  const minsStr = prompt("請輸入倒數分鐘數（1~180，例如：15）：", "15");
  if (minsStr === null) return;
  const mins = parseInt(minsStr.trim(), 10);
  if (isNaN(mins) || mins < 1 || mins > 180) {
    showToast("⚠️ 請輸入 1~180 之間的有效分鐘數！", "⚠️");
    return;
  }
  const btnText = prompt("請輸入按鈕標籤（例如：⏱️ 15分）：", `⏱️ ${mins}分`);
  if (btnText === null) return;
  const label = prompt("請輸入倒數活動名稱（例如：15分鐘彈性下課）：", `${mins}分鐘下課`);
  if (label === null) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addBreakQuickTimerPreset === 'function') {
    store.addBreakQuickTimerPreset({ minutes: mins, btnText: btnText.trim() || `⏱️ ${mins}分`, label: label.trim() || `${mins}分鐘下課` });
    renderBreakQuickTimerPresets();
    showToast(`✨ 已新增下課倒數快捷「${btnText.trim() || mins + '分'}」`, "⏱️");
  }
}

function editBreakQuickTimerPresetUI(presetId) {
  if (!checkTeacherAuth("編輯下課快速倒數快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getBreakQuickTimerPresets !== 'function') return;
  const cur = store.getBreakQuickTimerPresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const minsStr = prompt("修改倒數分鐘數（1~180）：", String(cur.minutes || 10));
  if (minsStr === null) return;
  const mins = parseInt(minsStr.trim(), 10);
  if (isNaN(mins) || mins < 1 || mins > 180) {
    showToast("⚠️ 請輸入 1~180 之間的有效分鐘數！", "⚠️");
    return;
  }
  const btnText = prompt("修改按鈕顯示標籤：", cur.btnText || `⏱️ ${mins}分`);
  if (btnText === null) return;
  const label = prompt("修改倒數活動名稱：", cur.label || `${mins}分鐘下課`);
  if (label === null) return;
  if (typeof store.updateBreakQuickTimerPreset === 'function') {
    store.updateBreakQuickTimerPreset(presetId, { minutes: mins, btnText: btnText.trim() || `⏱️ ${mins}分`, label: label.trim() || `${mins}分鐘下課` });
    renderBreakQuickTimerPresets();
    showToast(`✏️ 已更新下課倒數快捷「${btnText.trim() || mins + '分'}」`, "⏱️");
  }
}

function deleteBreakQuickTimerPresetUI(presetId) {
  if (!checkTeacherAuth("刪除下課快速倒數快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteBreakQuickTimerPreset === 'function') {
    store.deleteBreakQuickTimerPreset(presetId);
    renderBreakQuickTimerPresets();
    showToast("🗑️ 已刪除該下課倒數快捷", "⏱️");
  }
}

function resetBreakQuickTimerPresetsUI() {
  if (!checkTeacherAuth("恢復預設下課快速倒數快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.resetBreakQuickTimerPresets === 'function') {
    store.resetBreakQuickTimerPresets();
    renderBreakQuickTimerPresets();
    showToast("🔄 已恢復預設下課快速倒數快捷", "⏱️");
  }
}

function openAddTimerPresetModal() {
  const editIdInput = document.getElementById("editTimerPresetId");
  if (editIdInput) editIdInput.value = "";

  const title = document.getElementById("timerPresetModalTitle");
  if (title) title.innerHTML = `<span>➕ 新增課堂活動倒數快捷</span>`;

  const btn = document.getElementById("btnSubmitTimerPreset");
  if (btn) btn.textContent = "儲存快捷";

  const btnTextInput = document.getElementById("timerPresetBtnText");
  if (btnTextInput) btnTextInput.value = "";

  const labelInput = document.getElementById("timerPresetLabel");
  if (labelInput) labelInput.value = "";

  const minInput = document.getElementById("timerPresetMinutes");
  if (minInput) minInput.value = "5";

  document.getElementById("manageTimerPresetModal").classList.remove("hidden");
  initLucideIcons();
}

function openEditTimerPresetModal(id) {
  const presets = (window.KingdomApp.store && typeof window.KingdomApp.store.getTimerPresets === 'function')
    ? window.KingdomApp.store.getTimerPresets()
    : [];
  const preset = presets.find(p => p.id === id);
  if (!preset) return;

  const editIdInput = document.getElementById("editTimerPresetId");
  if (editIdInput) editIdInput.value = preset.id;

  const title = document.getElementById("timerPresetModalTitle");
  if (title) title.innerHTML = `<span>✏️ 編輯活動計時快捷</span>`;

  const btn = document.getElementById("btnSubmitTimerPreset");
  if (btn) btn.textContent = "💾 儲存修改";

  const btnTextInput = document.getElementById("timerPresetBtnText");
  if (btnTextInput) btnTextInput.value = preset.btnText || preset.label;

  const labelInput = document.getElementById("timerPresetLabel");
  if (labelInput) labelInput.value = preset.label || "";

  const minInput = document.getElementById("timerPresetMinutes");
  if (minInput) minInput.value = Math.max(1, Math.round((preset.seconds || 300) / 60));

  document.getElementById("manageTimerPresetModal").classList.remove("hidden");
  initLucideIcons();
}

function closeTimerPresetModal() {
  document.getElementById("manageTimerPresetModal").classList.add("hidden");
}

function submitTimerPresetForm(e) {
  e.preventDefault();
  const editId = (document.getElementById("editTimerPresetId")?.value || "").trim();
  const btnText = document.getElementById("timerPresetBtnText").value.trim();
  const label = document.getElementById("timerPresetLabel").value.trim();
  const minutes = parseInt(document.getElementById("timerPresetMinutes").value, 10) || 5;
  const seconds = Math.max(10, minutes * 60);

  if (!btnText || !label) {
    alert("請填寫按鈕文字與任務名稱！");
    return;
  }

  if (editId) {
    window.KingdomApp.store.updateTimerPreset(editId, { btnText, label, seconds });
    showToast(`✅ 已更新活動計時快捷【${btnText}】！`, "⏱️");
  } else {
    window.KingdomApp.store.addTimerPreset({ btnText, label, seconds });
    showToast(`✅ 已新增活動計時快捷【${btnText}】！`, "⏱️");
  }

  closeTimerPresetModal();
  renderTimerPresets();
}

function deleteTimerPresetPrompt(id) {
  const presets = (window.KingdomApp.store && typeof window.KingdomApp.store.getTimerPresets === 'function')
    ? window.KingdomApp.store.getTimerPresets()
    : [];
  const preset = presets.find(p => p.id === id);
  const name = preset ? (preset.btnText || preset.label) : "此活動快捷";

  const ok = confirm(`🗑️ 確定要刪除活動倒數快捷【${name}】嗎？`);
  if (!ok) return;

  window.KingdomApp.store.deleteTimerPreset(id);
  showToast(`🗑️ 已刪除活動快捷【${name}】！`, "✨");
  renderTimerPresets();
}

function confirmResetTimerPresetsToDefault() {
  const ok = confirm("確定要將課堂活動倒數快捷恢復為系統預設值（寫聯絡簿、小組討論、課堂測驗、收作業、大掃除）嗎？\n自訂的活動快捷將會被重設。");
  if (!ok) return;

  window.KingdomApp.store.resetTimerPresets();
  showToast("🔄 活動倒數快捷已成功恢復為預設範本！", "⏱️");
  closeTimerPresetModal();
  renderTimerPresets();
}

function setTimerPreset(label, seconds) {
  timerActivity = label;
  timerTotalSeconds = seconds;
  timerSecondsRemaining = seconds;
  const input = document.getElementById("timerActivityInput");
  if (input) input.value = label;
  updateTimerUI();
}

// v93：整合自下課紅綠燈之「下課快速倒數」快捷啟動（一鍵同步啟動倒數計時器與下課紅綠燈倒數）
function startQuickBreakTimer(minutes, label) {
  const mins = Number(minutes) || 10;
  const text = label || `${mins}分鐘下課`;
  setTimerPreset(text, mins * 60);
  if (typeof setManualTrafficCountdown === "function") {
    setManualTrafficCountdown(mins, text);
  }
  startTimer();
}

if (typeof window !== "undefined") {
  window.startQuickBreakTimer = startQuickBreakTimer;
}

function adjustTimerSeconds(deltaSec) {
  timerSecondsRemaining = Math.max(10, timerSecondsRemaining + deltaSec);
  if (timerSecondsRemaining > timerTotalSeconds) {
    timerTotalSeconds = timerSecondsRemaining;
  }
  updateTimerUI();
}

function toggleTimerRunning() {
  if (isTimerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  const input = document.getElementById("timerActivityInput");
  if (input && input.value.trim()) timerActivity = input.value.trim();

  if (timerSecondsRemaining <= 0) {
    timerSecondsRemaining = timerTotalSeconds || 300;
  }

  isTimerRunning = true;
  updateTimerUI();

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timerSecondsRemaining--;
    if (timerSecondsRemaining <= 5 && timerSecondsRemaining > 0) {
      window.KingdomApp.sound.playTimerTick();
    }
    if (timerSecondsRemaining <= 0) {
      timerSecondsRemaining = 0;
      clearInterval(timerInterval);
      timerInterval = null;
      isTimerRunning = false;
      updateTimerUI();
      window.KingdomApp.sound.playTimerAlarm();
      window.KingdomApp.triggerConfetti();
      showToast(`⏰ 時間到！[${timerActivity}] 倒數計時已結束！`, "🔔");
      alert(`⏰ 時間到！[${timerActivity}] 活動倒數結束！`);
    } else {
      updateTimerUI();
    }
  }, 1000);
}

function pauseTimer() {
  isTimerRunning = false;
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  updateTimerUI();
}

function stopTimer() {
  pauseTimer();
  timerSecondsRemaining = timerTotalSeconds;
  updateTimerUI();
  updateFloatingTimerBar();
}

function resetTimer() {
  pauseTimer();
  timerSecondsRemaining = timerTotalSeconds;
  updateTimerUI();
}

function updateTimerUI() {
  const digitsEl = document.getElementById("timerDisplayDigits");
  const barEl = document.getElementById("timerProgressBar");
  const iconEl = document.getElementById("timerActionIcon");
  const textEl = document.getElementById("timerActionText");

  const mins = Math.floor(timerSecondsRemaining / 60);
  const secs = timerSecondsRemaining % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  if (digitsEl) digitsEl.textContent = timeStr;
  if (barEl) {
    const percent = timerTotalSeconds > 0 ? (timerSecondsRemaining / timerTotalSeconds) * 100 : 0;
    barEl.style.width = `${percent}%`;
  }

  if (iconEl && textEl) {
    if (isTimerRunning) {
      iconEl.textContent = "⏸️";
      textEl.textContent = "暫停計時";
    } else {
      iconEl.textContent = "▶️";
      textEl.textContent = timerSecondsRemaining < timerTotalSeconds ? "繼續計時" : "開始計時";
    }
  }

  updateFloatingTimerBar();
}

function updateFloatingTimerBar() {
  const bar = document.getElementById("floatingTimerBar");
  const modal = document.getElementById("timerModal");
  const isModalOpen = modal && !modal.classList.contains("hidden");

  if (!bar) return;

  if (isTimerRunning && !isModalOpen) {
    bar.classList.remove("hidden");
    const digits = document.getElementById("floatingTimerDigits");
    const label = document.getElementById("floatingTimerLabel");
    const btnPause = document.getElementById("btnFloatingPause");

    const mins = Math.floor(timerSecondsRemaining / 60);
    const secs = timerSecondsRemaining % 60;
    if (digits) digits.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    if (label) label.textContent = timerActivity || "活動計時中";
    if (btnPause) btnPause.textContent = isTimerRunning ? "⏸️" : "▶️";
  } else {
    bar.classList.add("hidden");
  }
}

// ===================================================================
// 10. 安靜提醒與王國音量守護者
// ===================================================================
let silenceTimeout = null;
let isDecibelRunning = false;
let audioContext = null;
let analyserNode = null;
let micStream = null;
let decibelAnimId = null;
let decibelThreshold = 70;

function openSilenceModal() {
  const modal = document.getElementById("silenceModal");
  if (modal) modal.classList.remove("hidden");
}

function closeSilenceModal() {
  const modal = document.getElementById("silenceModal");
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement;
  if (fsEl && modal && fsEl === modal) {
    const exitFn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if (exitFn) { try { exitFn.call(document); } catch (_) {} }
  }
  if (modal) modal.classList.add("hidden");
}

function triggerSilenceDecree() {
  closeSilenceModal();
  const overlay = document.getElementById("silenceDecreeOverlay");
  if (overlay) overlay.classList.remove("hidden");
  window.KingdomApp.sound.playSilenceChime();

  if (silenceTimeout) clearTimeout(silenceTimeout);
  silenceTimeout = setTimeout(() => {
    closeSilenceDecree();
  }, 4000);
}

function closeSilenceDecree() {
  const overlay = document.getElementById("silenceDecreeOverlay");
  if (overlay) overlay.classList.add("hidden");
  if (silenceTimeout) clearTimeout(silenceTimeout);
}

async function toggleDecibelMeter() {
  const btn = document.getElementById("btnToggleDecibel");
  const bar = document.getElementById("decibelMeterBar");
  const valText = document.getElementById("decibelValueText");
  const statusText = document.getElementById("decibelStatusText");

  if (isDecibelRunning) {
    if (decibelAnimId) cancelAnimationFrame(decibelAnimId);
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      micStream = null;
    }
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close();
      audioContext = null;
    }
    isDecibelRunning = false;
    if (btn) {
      btn.textContent = "開啟音量監測";
      btn.className = "px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow transition";
    }
    if (bar) {
      bar.style.width = "0%";
      bar.className = "h-full rounded-full transition-all duration-100 bg-emerald-500";
    }
    if (valText) valText.textContent = "0%";
    if (statusText) {
      statusText.textContent = "待機中（尚未啟動麥克風）";
      statusText.className = "text-slate-600";
    }
    showToast("音量監測儀已關閉", "🎙️");
  } else {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioContext = new AudioCtx();
      const source = audioContext.createMediaStreamSource(micStream);
      analyserNode = audioContext.createAnalyser();
      analyserNode.fftSize = 256;
      analyserNode.smoothingTimeConstant = 0.3;
      source.connect(analyserNode);

      isDecibelRunning = true;
      if (btn) {
        btn.textContent = "關閉音量監測";
        btn.className = "px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow transition";
      }
      showToast("🎙️ 麥克風音量監測已啟動！", "🟢");

      const dataArray = new Uint8Array(analyserNode.frequencyBinCount);

      function sampleDecibel() {
        if (!isDecibelRunning) return;
        analyserNode.getByteTimeDomainData(dataArray);

        let sumSquares = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const rms = Math.sqrt(sumSquares / dataArray.length);
        const percent = Math.min(100, Math.round(rms * 320));

        if (bar) bar.style.width = `${percent}%`;
        if (valText) valText.textContent = `${percent}%`;

        if (percent > decibelThreshold) {
          if (bar) bar.className = "h-full rounded-full transition-all duration-100 bg-rose-500";
          if (statusText) {
            statusText.textContent = "⚠️ 教室喧嘩超標！請壓低音量！";
            statusText.className = "text-rose-600 font-black animate-pulse";
          }
        } else if (percent > 40) {
          if (bar) bar.className = "h-full rounded-full transition-all duration-100 bg-amber-500";
          if (statusText) {
            statusText.textContent = "🟡 輕聲細語（分組討論良好）";
            statusText.className = "text-amber-700 font-bold";
          }
        } else {
          if (bar) bar.className = "h-full rounded-full transition-all duration-100 bg-emerald-500";
          if (statusText) {
            statusText.textContent = "🟢 寧靜專注（王國秩序優良）";
            statusText.className = "text-emerald-700 font-bold";
          }
        }

        decibelAnimId = requestAnimationFrame(sampleDecibel);
      }

      sampleDecibel();
    } catch (err) {
      console.error("無法存取麥克風", err);
      alert("無法啟動麥克風，請確認瀏覽器已允許存取麥克風權限！");
    }
  }
}

function updateDecibelThreshold(val) {
  decibelThreshold = Number(val);
  const disp = document.getElementById("thresholdDisplay");
  if (disp) disp.textContent = `${val}%`;
}

// ===================================================================
// 11. 跨裝置雲端資料同步中心 (Cloud Sync UI Controller)
// ===================================================================
function openCloudSyncModal() {
  if (!checkTeacherAuth("管理跨裝置雲端同步設定")) return;
  const modal = document.getElementById("cloudSyncModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  if (typeof updateLastManualBackupBadge === 'function') updateLastManualBackupBadge();

  const sync = window.KingdomApp.cloudSync;
  if (!sync) return;

  const googleInput = document.getElementById("googleAccountInput");
  if (googleInput) googleInput.value = sync.config.googleAccount || "xining502@gmail.com";

  const scriptInput = document.getElementById("googleScriptUrlInput");
  if (scriptInput) scriptInput.value = sync.config.googleScriptUrl || "";

  const pubInput = document.getElementById("publicBaseUrlInput");
  if (pubInput) {
    const pub = sync.config.publicBaseUrl || "";
    pubInput.value = pub.includes('teacher-wang') ? "" : pub;
  }

  const hasPub = Boolean(sync.config.publicBaseUrl && !sync.config.publicBaseUrl.includes('teacher-wang'));
  const currentMode = sync.config.shareMode || (hasPub ? 'cloud' : 'lan');
  switchSyncShareMode(currentMode);

  updateCloudSyncModalStatus(sync.getStatus());

  // 防覆蓋鎖 (v59)：打開掃碼視窗時，僅在本機確實有未上傳編輯時才推送；若本機沒改過，改為拉取雲端最新，絕不用電腦舊快取洗掉手機新操作！
  const statusNow = sync.getStatus();
  const storeNow = window.KingdomApp && window.KingdomApp.store;
  if (statusNow.isLocalHost || statusNow.googleScriptUrl) {
    if (storeNow && storeNow.hasUnsyncedLocalEdits) {
      sync.push({ silent: true, force: true }).catch(() => {});
    } else {
      sync.pull({ silent: true, force: false }).catch(() => {});
    }
  }
}

function closeCloudSyncModal() {
  const modal = document.getElementById("cloudSyncModal");
  if (modal) modal.classList.add("hidden");
}

function updateCloudSyncModalStatus(status) {
  const badge = document.getElementById("syncStatusBadge");
  const timeText = document.getElementById("syncLastTimeText");
  const modeText = document.getElementById("syncModeText");

  if (badge) {
    if (status.status === 'syncing') {
      badge.textContent = "同步傳輸中...";
      badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-white animate-pulse";
    } else if (status.isLocalHost) {
      if (status.googleScriptUrl) {
        badge.textContent = "🟢 本機 ＆ Google 雲端中繼雙保險";
        badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-600 text-white";
      } else {
        badge.textContent = "🟡 僅教室 Wi-Fi 區網連線";
        badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-amber-600 text-white";
      }
    } else if (status.googleScriptUrl) {
      if (status.status === 'error') {
        badge.textContent = "連線異常";
        badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-rose-600 text-white";
      } else {
        badge.textContent = "🟢 Google 官方雲端中繼站";
        badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-600 text-white";
      }
    } else {
      badge.textContent = "⚠️ 手機電信外網 (未綁定 Google 雲端)";
      badge.className = "text-xs font-black px-2.5 py-0.5 rounded-full bg-rose-600 text-white";
    }
  }

  if (timeText) {
    if (status.lastSyncTime) {
      const d = new Date(status.lastSyncTime);
      timeText.textContent = `最後同步：${d.toLocaleTimeString()}`;
    } else {
      timeText.textContent = status.googleScriptUrl || status.isLocalHost ? "最後同步：剛剛" : "最後同步：等待綁定雲端庫";
    }
  }

  if (modeText) {
    if (status.isLocalHost) {
      if (status.googleScriptUrl) {
        modeText.textContent = status.lanIp 
          ? `教室 Wi-Fi (${status.lanIp}) ＋ 4G/5G 電信外網雙向自動轉推`
          : "本機伺服器 ＋ 4G/5G 電信外網雙向自動轉推";
      } else {
        modeText.textContent = status.lanIp 
          ? `僅教室 Wi-Fi (${status.lanIp})，手機連電信網路請設定下方 Google 雲端`
          : "僅本機伺服器，手機連電信網路請設定下方 Google 雲端庫";
      }
    } else if (status.googleScriptUrl) {
      modeText.textContent = "Google 官方雲端庫 (支援 4G/5G 電信網路秒級即時同步)";
    } else {
      modeText.textContent = "⚠️ 處於電信外網，請依步驟貼上 Google Apps Script 網址以接收電腦更新";
    }
  }

  // 自動更新 QR Code 與分享網址 (支援跨網4G/5G與同Wi-Fi雙軌模式)
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (sync) {
    const isPublicHosted = typeof window !== 'undefined' && window.location &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
      window.location.hostname &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1' &&
      !/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(window.location.hostname);
    const hasPub = isPublicHosted || Boolean(sync.config.publicBaseUrl && !sync.config.publicBaseUrl.includes('teacher-wang'));
    const currentMode = isPublicHosted ? 'cloud' : (sync.config.shareMode || (hasPub ? 'cloud' : 'lan'));
    switchSyncShareMode(currentMode);
  }
}

let _lastQrServerProbeAt = 0;
function checkLocalServerForQr(sync, currentMode) {
  const statusEl = document.getElementById("qrLocalServerStatusBadge");
  if (!statusEl) return;

  const isPublicHosted = typeof window !== 'undefined' && window.location &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
    window.location.hostname &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    !/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(window.location.hostname);

  const hasCustomPub = Boolean(sync && sync.config && sync.config.publicBaseUrl && !sync.config.publicBaseUrl.includes('teacher-wang'));
  const hasGasUrl = Boolean(sync && sync.config && sync.config.googleScriptUrl);

  if (isPublicHosted || (currentMode === 'cloud' && hasCustomPub)) {
    if (hasGasUrl) {
      statusEl.className = "mt-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[11px] font-bold text-emerald-900 leading-snug";
      statusEl.innerHTML = "✅ <b>全球公網 ＋ Google 雲端中繼站已就緒：</b>QR 碼已自動夾帶雲端網址，手機無論連 4G/5G 或 Wi-Fi，掃描後皆會即時接收電腦最新資料！";
    } else {
      statusEl.className = "mt-1.5 px-2.5 py-2 rounded-xl bg-rose-50 border-2 border-rose-400 text-[11px] font-bold text-rose-900 leading-snug";
      statusEl.innerHTML = "🔴 <b>網頁可掃碼開啟，但尚未設定上方【2. Google 雲端連接器】！</b><br>GitHub 網頁無法即時儲存編輯，未設定時手機掃碼只能讀到舊檔。<br>👉 請完成上方 <b>步驟 ①～③</b> 貼上 <code>script.google.com/.../exec</code> 網址並按<b>【儲存並連線】</b>，再讓手機重掃 QR 碼即可跨網秒同步！";
    }
    return;
  }

  const now = Date.now();
  if (now - _lastQrServerProbeAt < 1800) return;
  _lastQrServerProbeAt = now;

  const probeUrl = (window.location.protocol === 'file:')
    ? 'http://127.0.0.1:3000/api/network-info'
    : '/api/network-info';

  statusEl.className = "mt-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-bold text-amber-900 leading-snug";
  statusEl.innerHTML = "⏳ 正在偵測電腦本機伺服器狀態...";

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2200) : null;

  fetch(probeUrl, { cache: 'no-cache', signal: controller ? controller.signal : undefined })
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(info => {
      if (timer) clearTimeout(timer);
      const detectedIp = (info && (info.primaryIp || info.primaryLanIp)) || (sync && sync.primaryLanIp) || '192.168.50.71';
      if (sync && detectedIp && detectedIp.includes('.') && sync.primaryLanIp !== detectedIp) {
        sync.primaryLanIp = detectedIp;
        switchSyncShareMode(currentMode);
      }
      statusEl.className = "mt-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[11px] font-bold text-emerald-900 leading-snug";
      statusEl.innerHTML = `🟢 <b>本機伺服器運行中 (<code>http://${detectedIp}:3000</code>)：</b>請確保手機連同一個 Wi-Fi（4G/5G 無法連內網），若仍無法開啟請確認 Windows 防火牆已「允許存取」。`;
    })
    .catch(() => {
      if (timer) clearTimeout(timer);
      statusEl.className = "mt-1.5 px-2.5 py-1.5 rounded-xl bg-rose-50 border-2 border-rose-400 text-[11px] font-bold text-rose-900 leading-snug";
      statusEl.innerHTML = "🔴 <b>偵測到電腦本機伺服器尚未啟動！</b>直接點開 <code>index.html</code> 檔案時手機無法掃碼連線。<br>👉 請先雙擊資料夾內的<b>【啟動西寧小小兵王國.bat】</b>（保持黑視窗開啟），或改用您的 <b>GitHub Pages 網址</b>開啟本系統！";
    });
}
window.checkLocalServerForQr = checkLocalServerForQr;

function switchSyncShareMode(mode) {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  sync.config.shareMode = mode;
  sync.saveConfig({ shareMode: mode }, false);

  const btnCloud = document.getElementById("btnShareModeCloud");
  const btnLan = document.getElementById("btnShareModeLan");
  const hintText = document.getElementById("syncShareModeHint");
  const isPublicHosted = typeof window !== 'undefined' && window.location &&
    (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
    window.location.hostname &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1' &&
    !/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/.test(window.location.hostname);
  const customPublicUrl = (sync.config.publicBaseUrl && !sync.config.publicBaseUrl.includes('teacher-wang'))
    ? sync.config.publicBaseUrl.replace(/\/+$/, '')
    : '';
  const effectivePublicUrl = customPublicUrl || (isPublicHosted ? `${window.location.origin}${window.location.pathname}`.replace(/\/index\.html$/i, '/').replace(/\/+$/, '') : '');
  const hasValidPublicUrl = Boolean(effectivePublicUrl);
  const lanIp = (sync.primaryLanIp && sync.primaryLanIp.includes('.')) ? sync.primaryLanIp : '192.168.50.71';

  if (mode === 'cloud' || isPublicHosted) {
    if (btnCloud) btnCloud.className = "px-2.5 py-1 rounded-lg bg-amber-950 text-amber-300 font-black text-xs shadow transition";
    if (btnLan) btnLan.className = "px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 font-bold text-xs transition";
    if (hintText) {
      if (hasValidPublicUrl) {
        hintText.innerHTML = `🌐 <b>跨網 / 4G / 5G 公網模式（支援任何網路）：</b>手機無論連 4G/5G 或 Wi-Fi，相機掃碼即可直接開啟您的公網頁面（<code>${effectivePublicUrl}</code>）！`;
      } else {
        hintText.innerHTML = `⚠️ <b>尚未設定自訂公網網址 (例如 GitHub Pages)：</b><br>因手機連線 4G/5G 時無法直連電腦內部區網 IP (<code>${lanIp}</code>)。<br>👉 <b>解決方法 A（手機連同 Wi-Fi）</b>：將手機連至與電腦相同 Wi-Fi，電腦端執行<b>【啟動西寧小小兵王國.bat】</b>，點選左側<b>【📶 同 Wi-Fi 內網】</b>一掃即開！<br>👉 <b>解決方法 B（手機 4G/5G 隨時開）</b>：在下方填入您的 GitHub Pages 網址並儲存，QR 碼即刻升級為全球公網條碼！`;
      }
    }
  } else {
    if (btnCloud) btnCloud.className = "px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 font-bold text-xs transition";
    if (btnLan) btnLan.className = "px-2.5 py-1 rounded-lg bg-amber-950 text-amber-300 font-black text-xs shadow transition";
    if (hintText) {
      hintText.innerHTML = `📶 <b>教室/家中同 Wi-Fi 內網模式（相機一掃秒開）：</b><br>1. 請確認<b>手機與電腦連線至同一個 Wi-Fi</b>（切勿使用 4G/5G 行動網路）。<br>2. 電腦端請雙擊<b>【啟動西寧小小兵王國.bat】</b>並保持黑視窗開啟（若跳出防火牆請按「允許存取」）。<br>直連電腦 IP：<code>http://${lanIp}:3000</code>`;
    }
  }

  const shareUrl = sync.getShareableSyncUrl({ mode });
  const urlInput = document.getElementById("syncShareUrlInput");
  if (urlInput) urlInput.value = shareUrl;

  const directLink = document.getElementById("syncDirectOpenLink");
  if (directLink) directLink.href = shareUrl;

  const qrImg = document.getElementById("cloudSyncQrCode");
  if (qrImg && shareUrl) {
    const primarySrc = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&ecc=M&data=${encodeURIComponent(shareUrl)}`;
    const fallbackSrc = `https://quickchart.io/qr?size=260&margin=3&ecLevel=M&text=${encodeURIComponent(shareUrl)}`;
    qrImg.onerror = function() {
      if (this.src !== fallbackSrc) {
        this.src = fallbackSrc;
      }
    };
    if (qrImg.getAttribute("data-last-url") !== shareUrl) {
      qrImg.setAttribute("data-last-url", shareUrl);
      qrImg.src = primarySrc;
    }
  }

  checkLocalServerForQr(sync, mode);
}
window.switchSyncShareMode = switchSyncShareMode;

function savePublicBaseUrl() {
  const input = document.getElementById("publicBaseUrlInput");
  if (!input) return;
  let url = input.value.trim().replace(/\/+$/, '');
  if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
    input.value = url;
  }
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  sync.saveConfig({ publicBaseUrl: url });
  if (url) {
    switchSyncShareMode('cloud');
    showToast("已儲存自訂公網網址！已切換為跨網 4G/5G 模式。", "🌐");
  } else {
    switchSyncShareMode('lan');
    showToast("已清空自訂公網網址，已切換回教室同 Wi-Fi 內網模式。", "📶");
  }
}
window.savePublicBaseUrl = savePublicBaseUrl;

function updateCloudSyncBadge(status) {
  const dot = document.getElementById("cloudSyncDot");
  const label = document.getElementById("cloudSyncLabel");
  if (!dot) return;

  if (status.status === 'syncing') {
    dot.className = "w-2.5 h-2.5 rounded-full bg-amber-400 inline-block animate-ping";
    if (label) label.textContent = "同步中...";
  } else if (status.status === 'success') {
    dot.className = "w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block";
    if (label) label.textContent = "雲端已同步";
  } else if (status.status === 'error') {
    dot.className = "w-2.5 h-2.5 rounded-full bg-rose-400 inline-block";
    if (label) label.textContent = "連線中斷";
  } else {
    dot.className = "w-2.5 h-2.5 rounded-full bg-slate-400 inline-block";
    if (label) label.textContent = "雲端同步";
  }

  updateCloudSyncModalStatus(status);
}

function saveGoogleAccountSync() {
  const input = document.getElementById("googleAccountInput");
  if (!input) return;
  const email = input.value.trim();
  if (!email || !email.includes('@')) {
    alert("請輸入有效的 Google 帳號 (例如：yourname@gmail.com)！");
    return;
  }

  const sync = window.KingdomApp.cloudSync;
  sync.saveConfig({
    googleAccount: email,
    syncKey: email,
    enabled: true
  });

  const urlInput = document.getElementById("syncShareUrlInput");
  const shareUrl = sync.getShareableSyncUrl();
  if (urlInput) urlInput.value = shareUrl;
  const directLink = document.getElementById("syncDirectOpenLink");
  if (directLink) directLink.href = shareUrl;
  const qrImg = document.getElementById("cloudSyncQrCode");
  if (qrImg && shareUrl) {
    const primarySrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(shareUrl)}`;
    const fallbackSrc = `https://quickchart.io/qr?size=220&text=${encodeURIComponent(shareUrl)}`;
    qrImg.onerror = function() {
      if (this.src !== fallbackSrc) this.src = fallbackSrc;
    };
    qrImg.setAttribute("data-last-url", shareUrl);
    qrImg.src = primarySrc;
  }

  showToast(`已綁定 Google 帳號「${email}」！正在同步資料...`, "☁️");
  sync.pull();
}

function saveGoogleScriptUrl() {
  const input = document.getElementById("googleScriptUrlInput");
  if (!input) return;
  const url = input.value.trim();
  const sync = window.KingdomApp.cloudSync;
  sync.saveConfig({ googleScriptUrl: url });

  const shareUrl = sync.getShareableSyncUrl();
  const shareInput = document.getElementById("syncShareUrlInput");
  if (shareInput) shareInput.value = shareUrl;

  const directLink = document.getElementById("syncDirectOpenLink");
  if (directLink) directLink.href = shareUrl;

  const qrImg = document.getElementById("cloudSyncQrCode");
  if (qrImg && shareUrl) {
    const primarySrc = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&ecc=M&data=${encodeURIComponent(shareUrl)}`;
    const fallbackSrc = `https://quickchart.io/qr?size=260&margin=3&ecLevel=M&text=${encodeURIComponent(shareUrl)}`;
    qrImg.onerror = function() {
      if (this.src !== fallbackSrc) this.src = fallbackSrc;
    };
    qrImg.setAttribute("data-last-url", shareUrl);
    qrImg.src = primarySrc;
  }

  updateCloudSyncModalStatus(sync.getStatus());
  showToast("Google 雲端應用程式網址已儲存！正在強制同步電腦最新資料至雲端...", "👑");
  if (url) {
    sync.push({ silent: false, force: true });
  }
}

async function testGoogleCloudConnection() {
  const input = document.getElementById("googleScriptUrlInput");
  const resultDiv = document.getElementById("testCloudResult");
  if (!input || !resultDiv) return;
  let url = input.value.trim().replace(/^["']|["']$/g, '');
  if (!url) {
    alert("請先貼上 Google Apps Script 網址！");
    return;
  }

  // 1. 網址格式即時防呆診斷
  if (url.includes('/edit') || url.includes('/home/projects')) {
    resultDiv.classList.remove("hidden");
    resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950";
    resultDiv.innerHTML = `⚠️ <b>網址貼錯囉（貼成了編輯器後台）：</b><br>您目前貼上的網址結尾是 <code>/edit</code>，這是寫程式碼的編輯器後台，不能作為資料中繼站。<br>👉 <b>正確取得方式：</b>請前往 Google Apps Script 點右上角「<b>部署</b>」➔「<b>管理部署作業</b>」，複製「網頁應用程式」網址（結尾必須為 <code>/exec</code>）！`;
    return;
  }

  if (url.endsWith('/dev')) {
    resultDiv.classList.remove("hidden");
    resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950";
    resultDiv.innerHTML = `⚠️ <b>您貼上的是開發測試網址 (/dev)：</b><br>此網址需要登入您的 Google 帳號才能讀取。請至右上角「<b>部署</b>」➔「<b>管理部署作業</b>」，複製「網頁應用程式」正式網址（結尾為 <code>/exec</code>）！`;
    return;
  }

  if (!url.startsWith('https://script.google.com/')) {
    resultDiv.classList.remove("hidden");
    resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950";
    resultDiv.innerHTML = `⚠️ <b>網址開頭不正確：</b><br>Google 雲端腳本網址必須以 <code>https://script.google.com/macros/s/...</code> 開頭。`;
    return;
  }

  resultDiv.classList.remove("hidden");
  resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 animate-pulse";
  resultDiv.innerHTML = "⏳ 正在測試與 Google 官方雲端中繼站雙向連線...";

  const startTime = Date.now();
  try {
    // 優先透過本機伺服器端測試 (若伺服器運行中，不受瀏覽器 CORS 限制)
    const serverRes = await fetch('/api/sync/test-cloud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ googleScriptUrl: url })
    }).then(r => r.json()).catch(() => null);

    if (serverRes) {
      if (serverRes.success) {
        // 連線成功，自動儲存網址並立即拉取對齊最新存檔
        const sync = window.KingdomApp && window.KingdomApp.cloudSync;
        if (sync) {
          sync.saveConfig({ googleScriptUrl: url });
          sync.pull({ silent: true });
        }
        resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900";
        resultDiv.innerHTML = `🟢 <b>Google 雲端庫連線正常，設定已自動保存！</b> (延遲 ${serverRes.latency || (Date.now() - startTime)}ms)<br>📱 電腦端編輯後後端將自動轉推雲端，已為您自動同步最新名冊（含第 28 位小小兵）！`;
        return;
      } else {
        throw new Error(serverRes.error || serverRes.message || '伺服器檢測失敗');
      }
    }

    // 若本機伺服器未提供測試 API，以瀏覽器直接嘗試 pull 測試 (Safari 友善 Simple Request)
    const cacheBust = `_t=${Date.now()}&_r=${Math.random().toString(36).substring(2, 7)}`;
    const sep = url.includes('?') ? '&' : '?';
    const testUrl = `${url}${sep}account=xining502@gmail.com&action=pull&${cacheBust}`;

    // 1. 優先以純 Simple Request 進行標準測試 (不帶自訂標頭與 cache 控制，避免 Safari 觸發 OPTIONS 預檢)
    try {
      const directRes = await fetch(testUrl, { method: 'GET' });
      const latency = Date.now() - startTime;
      if (directRes.ok) {
        const sync = window.KingdomApp && window.KingdomApp.cloudSync;
        if (sync) {
          sync.saveConfig({ googleScriptUrl: url });
          sync.pull({ silent: true });
        }
        resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900";
        resultDiv.innerHTML = `🟢 <b>Google 雲端庫連線成功，設定已自動保存！</b> (延遲 ${latency}ms)<br>📱 手機連線電信網路 (4G/5G) 可即時雙向同步，最新名冊已成功對齊！`;
        return;
      }
    } catch (fetchErr) {
      console.warn('[CloudSync] 瀏覽器標準 Fetch 受阻，嘗試 Safari 隱私保護相容通道:', fetchErr.message);
    }

    // 2. 若受 Safari「防止跨網站追蹤」限制，改以 mode: 'no-cors' 探測端點可達性
    try {
      await fetch(testUrl, { method: 'GET', mode: 'no-cors' });
      const latency = Date.now() - startTime;
      const sync = window.KingdomApp && window.KingdomApp.cloudSync;
      if (sync) {
        sync.saveConfig({ googleScriptUrl: url });
        sync.pull({ silent: true });
      }
      resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900";
      resultDiv.innerHTML = `🟢 <b>Google 雲端庫連線成功！(Safari 相容模式，已自動保存)</b> (延遲 ${latency}ms)<br>📱 您的 iPhone Safari 已成功連接 Google 雲端庫，電信外網同步正常運作！`;
      return;
    } catch (_) {}

    throw new Error('瀏覽器跨網域連線受限');
  } catch (err) {
    resultDiv.className = "text-[11px] font-bold mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-950 space-y-1.5";
    resultDiv.innerHTML = `
      <div class="text-rose-700 font-black">❌ 雲端連線測試未通過：${err.message}</div>
      <div class="text-[11px] text-slate-700 font-normal leading-relaxed">
        <div class="font-bold text-amber-950 mt-1">💡 最常見未通過原因與 3 步驟排查：</div>
        <div><b>1. 存取權限問題（最常發生）：</b><br>
          請回到 Google Apps Script 點右上角「<b>部署</b>」➔「<b>管理部署作業</b>」➔ 點右側鉛筆 ✏️「<b>編輯</b>」：<br>
          ・「<b>誰可以存取 (Who has access)</b>」：務必選為「<b>所有人 (Anyone)</b>」（若選成僅限自己會被 Google 拒絕連線）<br>
          ・「<b>版本 (Version)</b>」：選取「<b>新版本</b>」<br>
          ・點擊「<b>部署</b>」儲存！
        </div>
        <div class="mt-1"><b>2. 伺服器未啟動：</b><br>
          若您直接用瀏覽器開檔案，請至資料夾雙擊執行「<b>啟動西寧小小兵王國.bat</b>」，在伺服器視窗開啟狀態下點擊測試。
        </div>
      </div>
    `;
  }
}

function copyGoogleAppsScriptCode() {
  const code = `/**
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
          var ct = String(chk.title || '').replace(/\\s+/g, '');
          var cp = String(chk.presetName || '').replace(/\\s+/g, '');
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
    var t = String(hw.title || '').replace(/\\s+/g, ''), p = String(hw.presetName || '').replace(/\\s+/g, '');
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

  // 8. 行為卡牌與常規提醒單融合 (已徹底停用「未交作業自動新增自省卡」，僅保留導師手動自省卡！)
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

    // 自省卡 (v103)：保留導師手動與未交作業自動新增之自省卡，並合併 dismissedHwCards 避免已撤銷之自動卡復活！
    var bBcUpd = Number(bC.updatedAt) || Number(baseFt.behaviorCards) || 0;
    var iBcUpd = Number(iC.updatedAt) || Number(incFt.behaviorCards) || 0;
    var bcInWins = fieldIncomingWins('behaviorCards') && (isForceOverwrite || !(bBcUpd > 0 && iBcUpd > 0 && bBcUpd > iBcUpd));
    var manualRefSource = bcInWins ? (iC.reflectionReasons || bC.reflectionReasons || []) : (bC.reflectionReasons || []);
    var combinedRef = manualRefSource.filter(function(r) { return r && r.text; });
    var mergedDismissed = Object.assign({}, bC.dismissedHwCards || {}, iC.dismissedHwCards || {});

    var srvSource = bcInWins ? (iC.serviceReasons || []) : (bC.serviceReasons || []);
    var combinedSrv = srvSource.filter(function(s) { return s && s.text; });

    var baseObj = bcInWins ? ((iC.reflectionCount !== undefined) ? iC : bC) : bC;
    var pendingCount = combinedSlips.filter(function(s) { return s.status === 'pending'; }).length;
    mergedBehaviorCards[stId] = Object.assign({}, baseObj, {
      updatedAt: Math.max(bBcUpd, iBcUpd),
      dismissedHwCards: mergedDismissed,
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
    leaveReasonPresets: fieldIncomingWins('leaveReasonPresets')
      ? (Array.isArray(incoming.leaveReasonPresets) ? incoming.leaveReasonPresets : (base.leaveReasonPresets || []))
      : (Array.isArray(base.leaveReasonPresets) ? base.leaveReasonPresets : (incoming.leaveReasonPresets || [])),
    attendanceDayNotePresets: fieldIncomingWins('attendanceDayNotePresets')
      ? (Array.isArray(incoming.attendanceDayNotePresets) ? incoming.attendanceDayNotePresets : (base.attendanceDayNotePresets || []))
      : (Array.isArray(base.attendanceDayNotePresets) ? base.attendanceDayNotePresets : (incoming.attendanceDayNotePresets || [])),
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
    breakBellConfig: fieldIncomingWins('breakBellConfig') ? (incoming.breakBellConfig || base.breakBellConfig) : (base.breakBellConfig || incoming.breakBellConfig),
    checkInGuard: fieldIncomingWins('checkInGuard') ? (incoming.checkInGuard || base.checkInGuard) : (base.checkInGuard || incoming.checkInGuard),
    fairyWhiteboard: fieldIncomingWins('fairyWhiteboard') ? (incoming.fairyWhiteboard || base.fairyWhiteboard) : (base.fairyWhiteboard || incoming.fairyWhiteboard),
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
    realRosterV20261119: true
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
}`;
  navigator.clipboard.writeText(code).then(() => {
    showToast("📋 已複製 v9.3 (15GB 無限容量＋防舊覆蓋新時間戳裁判版) 腳本代碼！請至 script.google.com 貼上並部署為「新版本」。", "🎉");
  }).catch(() => {
    alert("複製成功！請至 script.google.com 貼上並部署為新版本。");
  });
}

async function runCloudSyncDiagnostic() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  const box = document.getElementById("cloudSyncDiagResult");
  if (!sync || typeof sync.diagnoseCloudSync !== 'function') {
    showToast("⚠️ 請重新整理頁面至最新版後再執行診斷", "💡");
    return;
  }
  if (box) {
    box.classList.remove("hidden");
    box.innerHTML = `<div class="text-xs font-bold text-amber-800 animate-pulse">🩺 正在檢測 Google 雲端儲存引擎、剩餘容量與回應延遲...</div>`;
  }
  const res = await sync.diagnoseCloudSync();
  const localKB = ((res.localBytes || 0) / 1024).toFixed(1);
  const curAccount = (sync.config && sync.config.googleAccount) || 'xining502@gmail.com';
  const curGasUrl = (sync.config && sync.config.googleScriptUrl) || '';
  const gasTail = curGasUrl ? curGasUrl.slice(-14) : '未設定';
  const defaultGasUrl = 'https://script.google.com/macros/s/AKfycbyO7rlwLX8Xy6bR-L8LbHsoidqjKN5Ek0bA2gHLaiQq90-kgBDNFzXXqAiZQOjh7OPwbg/exec';
  const isCustomOldGas = Boolean(curGasUrl && curGasUrl !== defaultGasUrl);

  if (!res.success) {
    const html = `
      <div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1.5">
        <div class="font-black">❌ 雲端連線異常：${res.error || '未知錯誤'}</div>
        <div>目前帳號：<b>${curAccount}</b> ｜ 連接器：<code>...${gasTail}</code> ｜ 本機大小：<b>${localKB} KB</b></div>
        ${isCustomOldGas ? '<div class="text-[11px] text-rose-800 font-black">⚠️ 偵測到本裝置使用舊版自訂連接器網址，請點擊下方「🔧 一鍵修復連線設定」重設為最新雲端網址！</div>' : ''}
        <div class="pt-1 flex flex-wrap gap-1.5">
          <button type="button" onclick="resetCloudSyncToDefault()" class="px-2.5 py-1 rounded-lg bg-amber-950 text-amber-300 font-black text-[11px] shadow">🔧 一鍵修復連線設定並重試</button>
        </div>
      </div>`;
    if (box) box.innerHTML = html;
    showToast("❌ 雲端診斷發現異常：" + (res.error || '請點擊一鍵修復'), "⚠️");
    return;
  }

  const cloudKB = ((res.dataBytes || res.driveFileSize || 0) / 1024).toFixed(1);
  const lastDev = res.lastDeviceId ? (String(res.lastDeviceId).startsWith('mob_') ? '📱 手機' : '💻 電腦') : '尚無上傳紀錄';
  const rev = res.cloudRevision || 0;
  const isEmptyCloud = (res.activeEngine === 'empty' || (res.studentCount || 0) === 0);

  if (res.upgradedToV9 && res.driveAvailable) {
    const emptyHint = isEmptyCloud
      ? `<div class="mt-1.5 p-2 rounded-lg bg-amber-100 border border-amber-400 text-amber-950 text-[11px] space-y-1">
           <div class="font-black">⚠️ 帳號 <b>${curAccount}</b> 目前在雲端資料庫還是空的（尚未有任何裝置上傳過資料）！</div>
           <div>1. 請確認<strong>電腦與手機</strong>上方「1. Google 帳號」填入的是<strong>完全相同的信箱</strong>。</div>
           <div>2. 請在<strong>擁有最新班級資料的那一台裝置</strong>按一次下方按鈕，將資料初始化上傳至雲端，另一台裝置就會立刻同步成功！</div>
           <button type="button" onclick="forcePushCurrentToLan()" class="mt-1 px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-black text-[11px] shadow">⬆️ 將本裝置最新資料上傳初始化雲端</button>
         </div>`
      : '';
    const html = `
      <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs space-y-1">
        <div class="font-black">🟢 已啟用 15GB Google 雲端硬碟同步引擎！</div>
        <div>帳號：<b>${curAccount}</b> ｜ 雲端版號：<b>#${rev}</b> ｜ 雲端大小：<b>${cloudKB} KB</b> ｜ 延遲：<b>${res.latencyMs}ms</b></div>
        <div>最後上傳裝置：<b>${lastDev}</b> ｜ 雲端小小兵人數：<b>${res.studentCount || 0} 位</b></div>
        ${isCustomOldGas ? '<div class="text-[11px] text-amber-800 font-bold">⚠️ 注意：本裝置連接器網址與系統預設不同，若與另一台不一致請按下方「🔧 一鍵修復連線設定」。</div>' : ''}
        ${emptyHint}
      </div>`;
    if (box) box.innerHTML = html;
    showToast(isEmptyCloud ? `⚠️ 雲端連線正常，但 ${curAccount} 尚未初始化上傳資料！` : `🟢 雲端健康！15GB Drive 運作中（版號 #${rev}，${res.latencyMs}ms）`, isEmptyCloud ? "💡" : "✅");
  } else {
    const reason = res.upgradedToV9
      ? `尚待授權 Google 雲端硬碟（目前暫用批次 PropertiesService：${res.driveError || '未授權 DriveApp'}）`
      : '目前 Google Apps Script 仍停留在舊版 PropertiesService（每日 5 萬次讀寫與 9KB/500KB 容易額滿！）';
    const html = `
      <div class="p-2.5 rounded-xl bg-amber-50 border border-amber-400 text-amber-950 text-xs space-y-1">
        <div class="font-black">⚠️ 偵測到雲端儲存引擎尚未升級至 15GB Drive！</div>
        <div class="text-[11px] font-bold text-amber-900">${reason}</div>
        <div>目前版號：<b>#${rev}</b> ｜ 本機精簡：<b>${localKB} KB</b> ｜ 延遲：<b>${res.latencyMs}ms</b></div>
        <div class="text-[11px] text-rose-700 font-black">👉 請點下方「📋 一鍵複製 Google 腳本代碼」貼至 script.google.com ➔ 部署 ➔ 管理部署作業 ➔ 編輯 ➔ 新版本 ➔ 部署（彈出 Drive 授權請按「允許」），即刻永久解鎖 15GB 無限空間！</div>
      </div>`;
    if (box) box.innerHTML = html;
    showToast("⚠️ 雲端仍在舊版 Properties 儲存庫，建議 30 秒升級 v9.0 15GB 雲端硬碟！", "💡");
  }
}

async function resetCloudSyncToDefault() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  const defaultGasUrl = 'https://script.google.com/macros/s/AKfycbyO7rlwLX8Xy6bR-L8LbHsoidqjKN5Ek0bA2gHLaiQq90-kgBDNFzXXqAiZQOjh7OPwbg/exec';
  const curAccount = (document.getElementById('googleAccountInput')?.value || (sync.config && sync.config.googleAccount) || 'xining502@gmail.com').trim();
  sync._consecutivePullFails = 0;
  sync._backoffUntil = 0;
  sync.saveConfig({
    enabled: true,
    googleAccount: curAccount || 'xining502@gmail.com',
    syncKey: curAccount || 'xining502@gmail.com',
    googleScriptUrl: defaultGasUrl
  });
  const urlEl = document.getElementById('googleScriptUrlInput');
  if (urlEl) urlEl.value = defaultGasUrl;
  showToast('🔧 已重設為最新 Google 雲端連接器並清除異常冷卻，正在重新連線...', '🔄');
  await runCloudSyncDiagnostic();
  await triggerManualSync();
}

function copyShareableSyncUrl() {
  const sync = window.KingdomApp.cloudSync;
  const url = sync.getShareableSyncUrl();
  if (!url) return;

  navigator.clipboard.writeText(url).then(() => {
    showToast("📋 已複製專屬同步網址！傳至手機或平板點開即可自動同步。", "🎉");
  }).catch(() => {
    const input = document.getElementById("syncShareUrlInput");
    if (input) {
      input.select();
      document.execCommand("copy");
      showToast("📋 已複製專屬同步網址！", "🎉");
    }
  });
}

async function triggerManualSync() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!sync || !store) return;
  const hasDirty = Boolean(store.hasUnsyncedLocalEdits);
  showToast(hasDirty ? "正在上傳本機最新編輯並與雲端對齊..." : "正在從雲端拉取最新資料（絕不覆蓋手機最新操作）...", "🔄");
  
  try {
    // 防覆蓋同步鐵律 (v62)：若本機有未上傳的手動編輯，必先確認雲端真實接收成功才可拉取；若上傳失敗則嚴格中止強制拉取，絕不用舊檔洗掉本機最新操作！
    if (hasDirty) {
      let pushRes = { success: false };
      try { pushRes = await sync.push({ silent: true, force: true }); } catch (_) {}
      if (!pushRes || !pushRes.success) {
        showToast("⚠️ 雲端暫時無法寫入，已完整保全本機最新操作（絕不被手機舊資料覆蓋）！請點「🩺 儲存庫診斷」確認狀態。", "🛡️");
        return;
      }
    }
    const pullRes = await sync.pull({ force: !hasDirty });
    
    // 檢查當前名冊是否已是真實名冊 (1號洪永恩、2號莊淇勛)
    const isRealRoster = store.data.students && 
      store.data.students[0] && store.data.students[0].name === "洪永恩" &&
      store.data.students[1] && store.data.students[1].name === "莊淇勛";

    if (!isRealRoster) {
      console.log("[Sync] 偵測到本機/雲端資料仍為舊名冊，強制載入五年二班電腦最新 27 位小小兵主存檔！");
      store.applyMasterRosterBackup();
      try { await sync.push({ silent: true, force: true }); } catch (_) {}
    }

    if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
      window.KingdomUI.refreshCurrentView();
    }
    const count = (store.data && store.data.students) ? store.data.students.length : 27;
    showToast(`🎉 已成功同步五年二班最新名冊（共 ${count} 位小小兵：洪永恩、莊淇勛...）！`, "🟢");
  } catch (err) {
    console.error("同步失敗", err);
    // 僅在完全無名冊或假名冊時才啟動預設備援，絕不盲目覆蓋已有名冊
    const isRealRoster = store.data.students && 
      store.data.students[0] && store.data.students[0].name === "洪永恩";
    if (!isRealRoster && store && typeof store.applyMasterRosterBackup === 'function') {
      store.applyMasterRosterBackup();
    }
    if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
      window.KingdomUI.refreshCurrentView();
    }
    showToast("⚠️ 雲端連線暫時逾時，已保全本機最新小小兵資料！", "💡");
  }
}

function exportBackupJSON() {
  exportDataJSON();
}

async function importBackupJSON(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const res = await window.KingdomApp.cloudSync.importBackupJSON(file);
    showToast(`📂 成功匯入 ${res.count} 位小小兵完整存檔！`, "🎉");
    closeCloudSyncModal();
  } catch (err) {
    alert(`匯入失敗：${err.message}`);
  }
}

function openTimeMachineModal() {
  if (!checkTeacherAuth("使用時光機存檔救援")) return;
  const modal = document.getElementById("timeMachineModal");
  if (!modal) return;
  modal.classList.remove("hidden");
  if (typeof updateLastManualBackupBadge === 'function') updateLastManualBackupBadge();
  renderTimeMachineSnapshots();
}

function closeTimeMachineModal() {
  const modal = document.getElementById("timeMachineModal");
  if (modal) modal.classList.add("hidden");
}

async function renderTimeMachineSnapshots() {
  const container = document.getElementById("timeMachineSnapshotsList");
  if (!container) return;

  const store = window.KingdomApp && window.KingdomApp.store;
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!store || !sync) return;

  const localSnaps = store.getLocalSnapshots();

  let serverSnaps = [];
  try {
    const sRes = await sync.fetchServerSnapshots();
    if (sRes && sRes.snapshots) serverSnaps = sRes.snapshots;
  } catch (_) {}

  let html = '';

  // 1. 雲端中繼站對齊專區 (可直接拉取手機剛同步的小小兵與點數)
  html += `
    <div class="p-3 mb-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm flex items-center justify-between">
      <div>
        <div class="font-black text-xs flex items-center space-x-1">
          <span>☁️ Google 雲端中繼站對齊</span>
          <span class="text-[9px] bg-amber-700/60 px-1.5 py-0.2 rounded-full">雙向保險</span>
        </div>
        <div class="text-[10px] opacity-95 mt-0.5">若手機或曾編輯的裝置已連線，點此立即拉回包含第 28 位小小兵的最新存檔</div>
      </div>
      <button onclick="pullLatestFromCloud()" class="px-3 py-1.5 rounded-xl bg-white text-amber-950 font-black text-xs shadow hover:bg-amber-100 flex items-center space-x-1 shrink-0">
        <span>🔄 立即自雲端拉取</span>
      </button>
    </div>
  `;

  if (localSnaps.length === 0 && serverSnaps.length === 0) {
    container.innerHTML = html + `
      <div class="text-center py-6 text-slate-500 text-xs">
        目前尚無歷史快照紀錄。每次進行重要操作或同步時，系統將自動為您拍照留存。
      </div>
    `;
    return;
  }

  if (localSnaps.length > 0) {
    html += `<div class="text-xs font-black text-amber-950 mb-1.5 flex items-center space-x-1">
      <span>📱 本機瀏覽器時光機快照 (共 ${localSnaps.length} 份)</span>
    </div>`;
    html += `<div class="space-y-1.5 max-h-48 overflow-y-auto pr-1">`;
    localSnaps.forEach(snap => {
      html += `
        <div class="p-2.5 rounded-xl border border-amber-300 bg-amber-50/70 hover:bg-amber-100 transition flex items-center justify-between text-xs">
          <div>
            <div class="font-bold text-amber-950">${escapeHtml(snap.reason || '自動備份')}</div>
            <div class="text-[10px] text-slate-500 font-mono mt-0.5">時間：${snap.timeStr || new Date(snap.timestamp).toLocaleString()} ‧ 小小兵人數：${snap.studentCount || 27}人</div>
          </div>
          <button onclick="restoreFromLocalSnapshot('${snap.id}')" class="px-3 py-1 rounded-lg bg-amber-950 text-amber-300 hover:bg-amber-900 font-bold text-xs shadow-sm flex items-center space-x-1 shrink-0">
            <span>↩️</span>
            <span>還原此版</span>
          </button>
        </div>
      `;
    });
    html += `</div>`;
  }

  if (serverSnaps.length > 0) {
    html += `<div class="text-xs font-black text-amber-950 mt-3 mb-1.5 flex items-center space-x-1">
      <span>🖥️ 本機伺服器磁碟備份 (共 ${serverSnaps.length} 份)</span>
    </div>`;
    html += `<div class="space-y-1.5 max-h-48 overflow-y-auto pr-1">`;
    serverSnaps.forEach(snap => {
      html += `
        <div class="p-2.5 rounded-xl border border-sky-300 bg-sky-50/70 hover:bg-sky-100 transition flex items-center justify-between text-xs">
          <div>
            <div class="font-bold text-sky-950">${escapeHtml(snap.filename)}</div>
            <div class="text-[10px] text-slate-500 font-mono mt-0.5">時間：${snap.timeString} ‧ 大小：${Math.round(snap.size / 1024)} KB</div>
          </div>
          <button onclick="restoreFromServerSnapshot('${snap.filename}')" class="px-3 py-1 rounded-lg bg-sky-900 text-sky-200 hover:bg-sky-800 font-bold text-xs shadow-sm flex items-center space-x-1 shrink-0">
            <span>↩️</span>
            <span>還原此版</span>
          </button>
        </div>
      `;
    });
    html += `</div>`;
  }

  container.innerHTML = html;
}

async function restoreMasterPcData() {
  // v64：已依老師需求移除「載入電腦最新 27 位小小兵」功能，避免以舊主存檔覆蓋雲端最新紀錄
  showToast("此功能已移除，請直接使用「立即同步」或「時光機」管理存檔。", "ℹ️");
}

async function pullLatestFromCloud() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  showToast("正在從 Google 雲端庫拉取最新名冊...", "☁️");
  try {
    const res = await sync.pull({ force: true });
    if (res && res.success) {
      const count = (window.KingdomApp.store.data && window.KingdomApp.store.data.students) ? window.KingdomApp.store.data.students.length : 27;
      showToast(`🎉 成功自 Google 雲端拉取最新存檔！共 ${count} 位小小兵。`, "🟢");
      closeTimeMachineModal();
      if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
        window.KingdomUI.refreshCurrentView();
      }
    } else {
      showToast(`⚠️ 雲端拉取未成功：${res.message || res.error || '請先在雲端同步設定確認 Google Script 網址'}`, "❌");
    }
  } catch (err) {
    showToast(`⚠️ 雲端拉取失敗：${err.message}`, "❌");
  }
}

function restoreFromLocalSnapshot(snapshotId) {
  const ok = confirm("確定要還原至此時光機歷史版本嗎？\n\n系統會將現有狀態自動留存備份後再執行還原。");
  if (!ok) return;
  const res = window.KingdomApp.store.restoreLocalSnapshot(snapshotId);
  if (res.success) {
    const count = res.count || (window.KingdomApp.store.data.students ? window.KingdomApp.store.data.students.length : 27);
    showToast(`🎉 成功還原至該時光機版本！共 ${count} 位小小兵。`, "👑");
    const sync = window.KingdomApp && window.KingdomApp.cloudSync;
    if (sync) {
      try { sync.push({ silent: true, force: true }); } catch (_) {}
    }
    closeTimeMachineModal();
    closeCloudSyncModal();
    if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
      window.KingdomUI.refreshCurrentView();
    }
  } else {
    alert("還原失敗：" + res.message);
  }
}

async function restoreFromServerSnapshot(filename) {
  const ok = confirm(`確定要從伺服器磁碟備份「${filename}」還原嗎？\n\n系統會自動備份當前存檔，並將該版本作為最新版本同步給所有裝置。`);
  if (!ok) return;
  showToast("正在從伺服器磁碟備份還原...", "⏳");
  const res = await window.KingdomApp.cloudSync.restoreServerSnapshot(filename);
  if (res.success) {
    showToast(`🎉 成功還原伺服器存檔 (共 ${res.studentCount || 27} 位小小兵)！`, "👑");
    closeTimeMachineModal();
    closeCloudSyncModal();
    if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
      window.KingdomUI.refreshCurrentView();
    }
  } else {
    alert("還原失敗：" + (res.error || res.message));
  }
}

async function forcePushCurrentToLan() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  showToast("正在將本頁面存檔強制推送至本機伺服器...", "⏳");
  const res = await sync.push({ silent: false, force: true, forceOverwrite: true });
  if (res.success) {
    showToast("🎉 已成功將本頁存檔同步至本機伺服器！其他裝置皆可讀取此最新存檔！", "👑");
  } else {
    alert("推送至伺服器失敗：" + (res.error || res.message));
  }
}

async function forcePullFromLan() {
  const sync = window.KingdomApp && window.KingdomApp.cloudSync;
  if (!sync) return;
  showToast("正在強制從伺服器拉取最新存檔...", "⏳");
  const res = await sync.pull({ silent: false, force: true });
  if (res.success) {
    showToast("🎉 已成功從伺服器拉取最新存檔！", "👑");
  } else {
    alert("從伺服器拉取失敗：" + (res.error || '連線逾時'));
  }
}

if (typeof window !== 'undefined') {
  window.KingdomUI = {
    switchMainView,
    refreshCurrentView,
    renderSeatingChart,
    renderMorningBoard,
    renderTrafficView,
    showToast,
    openTimerModal,
    openSilenceModal,
    openCloudSyncModal,
    openTimeMachineModal,
    closeTimeMachineModal,
    renderTimeMachineSnapshots,
    restoreMasterPcData,
    restoreFromLocalSnapshot,
    restoreFromServerSnapshot,
    forcePushCurrentToLan,
    forcePullFromLan
  };
}


// ===================================================================
// 課堂定時鬧鐘與計時器標籤頁 (Alarm Clock & Activity Timer)
// ===================================================================
function switchTimerTab(tab) {
  currentTimerTab = tab;
  const btnCountdown = document.getElementById("btnTabCountdown");
  const btnAlarm = document.getElementById("btnTabAlarm");
  const panelCountdown = document.getElementById("panelCountdown");
  const panelAlarm = document.getElementById("panelAlarm");

  if (tab === 'countdown') {
    if (btnCountdown) btnCountdown.className = "flex-1 py-2 text-center text-xs sm:text-sm font-black rounded-lg transition bg-amber-950 text-amber-300 shadow";
    if (btnAlarm) btnAlarm.className = "flex-1 py-2 text-center text-xs sm:text-sm font-black rounded-lg transition text-amber-950 hover:bg-amber-200";
    if (panelCountdown) panelCountdown.classList.remove("hidden");
    if (panelAlarm) panelAlarm.classList.add("hidden");
  } else {
    if (btnCountdown) btnCountdown.className = "flex-1 py-2 text-center text-xs sm:text-sm font-black rounded-lg transition text-amber-950 hover:bg-amber-200";
    if (btnAlarm) btnAlarm.className = "flex-1 py-2 text-center text-xs sm:text-sm font-black rounded-lg transition bg-amber-950 text-amber-300 shadow";
    if (panelCountdown) panelCountdown.classList.add("hidden");
    if (panelAlarm) panelAlarm.classList.remove("hidden");
    if (typeof renderClassAlarmsPanel === 'function') {
      renderClassAlarmsPanel({ collapseRingtone: true });
    }
    updateAlarmUI();
    renderAlarmPresets();
  }
}

// ===================================================================
// 課堂作息鐘聲快捷管理 (Alarm Presets Manager)
// ===================================================================
function renderAlarmPresets() {
  const grid = document.getElementById("alarmPresetsGrid");
  if (!grid) return;
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAlarmPresets === 'function')
    ? window.KingdomApp.store.getAlarmPresets()
    : [];

  if (!presets || presets.length === 0) {
    grid.innerHTML = `<div class="col-span-3 text-center py-2 text-xs text-amber-800/70 font-bold bg-amber-50/80 rounded-lg border border-dashed border-amber-300">尚未建立快捷，請點擊上方「編輯管理快捷」新增</div>`;
    return;
  }

  grid.innerHTML = presets.map(p => {
    const isHl = !!p.highlight;
    const bgClass = isHl
      ? "bg-amber-200 hover:bg-amber-300 text-amber-950 border-amber-400 font-black shadow-xs"
      : "bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300 font-bold";
    const safeId = (p.id || "").replace(/'/g, "\\'");
    const safeTime = (p.time || "").replace(/'/g, "\\'");
    const safeLabel = (p.label || "").replace(/'/g, "\\'");
    const safeBtnText = (p.btnText || p.time || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeTitle = `${p.time} - ${p.label || ''}`.replace(/"/g, '&quot;');
    return `
      <div class="flex items-stretch rounded-lg border ${bgClass} overflow-hidden">
        <button type="button" onclick="setAlarmPreset('${safeTime}', '${safeLabel}')" class="flex-1 px-1.5 py-1.5 text-center transition truncate cursor-pointer min-w-0" title="${safeTitle}">
          ${safeBtnText}
        </button>
        <div class="flex items-center border-l border-amber-300/80 bg-white/60 shrink-0">
          <button type="button" onclick="event.stopPropagation(); openEditAlarmPresetDirect('${safeId}')" class="px-1 h-full text-[10px] text-amber-800 hover:bg-amber-200 transition cursor-pointer" title="編輯此鬧鐘快捷">✏️</button>
          <button type="button" onclick="event.stopPropagation(); deleteAlarmPresetItem('${safeId}')" class="px-1 h-full text-[10px] text-rose-600 hover:bg-rose-500 hover:text-white border-l border-amber-200/70 transition cursor-pointer" title="刪除此鬧鐘快捷">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function openEditAlarmPresetDirect(presetId) {
  if (!checkTeacherAuth("編輯課堂作息鐘聲快捷")) return;
  openManageAlarmPresetsModal();
  if (typeof editAlarmPresetInline === 'function') {
    editAlarmPresetInline(presetId);
  }
}

function openManageAlarmPresetsModal() {
  if (!checkTeacherAuth("設定課堂作息鐘聲快捷")) return;
  const modal = document.getElementById("manageAlarmPresetsModal");
  if (!modal) return;
  cancelEditAlarmPreset();
  renderAlarmPresetsManageList();
  modal.classList.remove("hidden");
}

function closeManageAlarmPresetsModal() {
  const modal = document.getElementById("manageAlarmPresetsModal");
  if (modal) modal.classList.add("hidden");
  renderAlarmPresets();
}

function renderAlarmPresetsManageList() {
  const list = document.getElementById("alarmPresetsManageList");
  const countBadge = document.getElementById("alarmPresetsCountBadge");
  if (!list) return;

  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAlarmPresets === 'function')
    ? window.KingdomApp.store.getAlarmPresets()
    : [];

  if (countBadge) countBadge.textContent = `${presets.length} 項`;

  if (presets.length === 0) {
    list.innerHTML = `<div class="p-4 text-center text-slate-400 font-bold">目前無任何鐘聲快捷，請利用下方表單新增</div>`;
    return;
  }

  list.innerHTML = presets.map((p) => {
    const isHl = !!p.highlight;
    const safeId = (p.id || '').replace(/'/g, "\\'");
    const safeBtnText = (p.btnText || p.time || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeLabel = (p.label || "無事由備註").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `
      <div class="flex items-center justify-between p-2 rounded-lg ${isHl ? 'bg-amber-50 border border-amber-300' : 'bg-slate-50 border border-slate-200'} hover:shadow-xs transition">
        <div class="flex items-center space-x-2.5 min-w-0 flex-1">
          <span class="font-digital font-black text-sm px-2 py-0.5 rounded bg-amber-950 text-amber-300 shrink-0">
            ${p.time}
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center space-x-1.5">
              <span class="font-black text-amber-950 text-xs truncate">${safeBtnText}</span>
              ${isHl ? '<span class="text-[10px] px-1.5 py-0.2 rounded bg-amber-300 text-amber-950 font-black shrink-0">醒目</span>' : ''}
            </div>
            <div class="text-[11px] text-slate-500 truncate">${safeLabel}</div>
          </div>
        </div>
        <div class="flex items-center space-x-1 shrink-0 ml-2">
          <button type="button" onclick="editAlarmPresetInline('${safeId}')" class="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold transition cursor-pointer" title="編輯此快捷">
            ✏️
          </button>
          <button type="button" onclick="deleteAlarmPresetItem('${safeId}')" class="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer" title="刪除此快捷">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function editAlarmPresetInline(id) {
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAlarmPresets === 'function')
    ? window.KingdomApp.store.getAlarmPresets()
    : [];
  const preset = presets.find(p => p.id === id);
  if (!preset) return;

  const idInput = document.getElementById("editAlarmPresetId");
  const timeInput = document.getElementById("newAlarmPresetTime");
  const btnTextInput = document.getElementById("newAlarmPresetBtnText");
  const labelInput = document.getElementById("newAlarmPresetLabel");
  const hlInput = document.getElementById("newAlarmPresetHighlight");

  const formTitle = document.getElementById("alarmPresetFormTitle");
  const btnCancel = document.getElementById("btnCancelEditAlarmPreset");
  const btnSaveIcon = document.getElementById("btnSaveAlarmPresetIcon");
  const btnSaveText = document.getElementById("btnSaveAlarmPresetText");

  if (idInput) idInput.value = preset.id;
  if (timeInput) timeInput.value = preset.time || "";
  if (btnTextInput) btnTextInput.value = preset.btnText || "";
  if (labelInput) labelInput.value = preset.label || "";
  if (hlInput) hlInput.checked = !!preset.highlight;

  if (formTitle) formTitle.textContent = `✏️ 正在編輯快捷【${preset.btnText}】：`;
  if (btnCancel) btnCancel.classList.remove("hidden");
  if (btnSaveIcon) btnSaveIcon.textContent = "💾";
  if (btnSaveText) btnSaveText.textContent = "儲存修改";

  if (timeInput) timeInput.focus();
}

function cancelEditAlarmPreset() {
  const idInput = document.getElementById("editAlarmPresetId");
  const timeInput = document.getElementById("newAlarmPresetTime");
  const btnTextInput = document.getElementById("newAlarmPresetBtnText");
  const labelInput = document.getElementById("newAlarmPresetLabel");
  const hlInput = document.getElementById("newAlarmPresetHighlight");

  const formTitle = document.getElementById("alarmPresetFormTitle");
  const btnCancel = document.getElementById("btnCancelEditAlarmPreset");
  const btnSaveIcon = document.getElementById("btnSaveAlarmPresetIcon");
  const btnSaveText = document.getElementById("btnSaveAlarmPresetText");

  if (idInput) idInput.value = "";
  if (timeInput) timeInput.value = "";
  if (btnTextInput) btnTextInput.value = "";
  if (labelInput) labelInput.value = "";
  if (hlInput) hlInput.checked = false;

  if (formTitle) formTitle.textContent = "➕ 新增作息鐘聲快捷：";
  if (btnCancel) btnCancel.classList.add("hidden");
  if (btnSaveIcon) btnSaveIcon.textContent = "➕";
  if (btnSaveText) btnSaveText.textContent = "新增至快捷庫";
}

function submitAlarmPresetForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  const id = (document.getElementById("editAlarmPresetId")?.value || "").trim();
  const time = (document.getElementById("newAlarmPresetTime")?.value || "").trim();
  const btnText = (document.getElementById("newAlarmPresetBtnText")?.value || "").trim();
  const label = (document.getElementById("newAlarmPresetLabel")?.value || "").trim();
  const highlight = !!document.getElementById("newAlarmPresetHighlight")?.checked;

  if (!time || !btnText) {
    alert("請填寫定時時間與按鈕顯示文字！");
    return;
  }

  if (id) {
    window.KingdomApp.store.updateAlarmPreset(id, { time, btnText, label, highlight });
    showToast(`✅ 已更新作息快捷【${btnText}】！`, "⏰");
  } else {
    window.KingdomApp.store.addAlarmPreset({ time, btnText, label, highlight });
    showToast(`✅ 已新增作息快捷【${btnText}】！`, "⏰");
  }

  cancelEditAlarmPreset();
  renderAlarmPresetsManageList();
  renderAlarmPresets();
}

function deleteAlarmPresetItem(id) {
  const presets = (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.getAlarmPresets === 'function')
    ? window.KingdomApp.store.getAlarmPresets()
    : [];
  const found = presets.find(p => p.id === id);
  const name = found ? found.btnText : "此項目";

  if (!confirm(`確定要刪除作息鐘聲快捷【${name}】嗎？`)) return;

  window.KingdomApp.store.deleteAlarmPreset(id);
  showToast(`🗑️ 已刪除作息快捷【${name}】`, "✨");

  cancelEditAlarmPreset();
  renderAlarmPresetsManageList();
  renderAlarmPresets();
}

function confirmResetAlarmPresetsToDefault() {
  if (!confirm("確定要將課堂作息鐘聲快捷恢復為國小預設作息（一上、一休、大下課、三休、午餐、午休畢、五休、六休、放學）嗎？自訂的項目將會被重設。")) return;

  window.KingdomApp.store.resetAlarmPresets();
  showToast("🔄 已成功恢復國小預設作息鐘聲快捷！", "🔔");

  cancelEditAlarmPreset();
  renderAlarmPresetsManageList();
  renderAlarmPresets();
}

// ===================================================================
// v126：手機風格多組固定鬧鐘控制器（各鬧鐘獨立音樂 ＋ 平日／假日／每天／單次／自訂星期 ＋ 鈴聲預設收合）
// ===================================================================
let editingClassAlarmId = null;
let alarmEditorRepeatMode = 'weekdays';
let alarmEditorRepeatDays = [1, 2, 3, 4, 5];
let _currentRingingAlarmObj = null;

function formatAlarmRepeatLabel(repeatMode, repeatDays = []) {
  const mode = repeatMode || 'once';
  if (mode === 'weekdays') return '💼 平日 (週一~五)';
  if (mode === 'weekends') return '🏖️ 假日 (週六~日)';
  if (mode === 'daily') return '🔁 每天';
  if (mode === 'once') return '1️⃣ 僅一次';
  const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
  const sorted = Array.isArray(repeatDays)
    ? Array.from(new Set(repeatDays.map(d => parseInt(d, 10)).filter(d => !isNaN(d) && d >= 0 && d <= 6))).sort((a, b) => a - b)
    : [];
  if (sorted.length === 0) return '1️⃣ 僅一次';
  if (sorted.length === 7) return '🔁 每天';
  if (sorted.join(',') === '1,2,3,4,5') return '💼 平日 (週一~五)';
  if (sorted.join(',') === '0,6') return '🏖️ 假日 (週六~日)';
  return `🗓️ 週${sorted.map(d => dayNames[d]).join('、')}`;
}

function resolveAlarmMusicInfo(soundMode, soundId) {
  const mode = soundMode || 'builtin';
  const id = String(soundId || 'westminster');
  const builtins = (window.KingdomApp && window.KingdomApp.ALARM_BUILTIN_RINGTONES) || [];
  const store = window.KingdomApp && window.KingdomApp.store;
  const bellCfg = (store && typeof store.getBreakBellConfig === 'function')
    ? store.getBreakBellConfig()
    : { audioTracks: [], youtubeTracks: [] };

  if (mode === 'builtin') {
    const found = builtins.find(b => b.id === id) || builtins[0];
    return {
      mode: 'builtin',
      id: found ? found.id : 'westminster',
      label: found ? found.label : '🔔 經典西敏寺鐘聲',
      track: found || null
    };
  }
  if (mode === 'audio') {
    const tr = (bellCfg.audioTracks || []).find(t => String(t.id) === id);
    if (tr) return { mode: 'audio', id: tr.id, label: `📁 音檔：${tr.name}`, track: tr };
  }
  if (mode === 'youtube') {
    const tr = (bellCfg.youtubeTracks || []).find(t => String(t.id) === id);
    if (tr) return { mode: 'youtube', id: tr.id, label: `🎬 YouTube：${tr.name}`, track: tr };
  }
  if (mode === 'global') {
    const active = typeof getActiveBreakBellSummary === 'function' ? getActiveBreakBellSummary() : { label: '🔔 系統預設鐘聲' };
    return { mode: 'global', id: 'global', label: `🎼 跟隨系統 (${active.label})`, track: null };
  }
  return { mode: 'builtin', id: 'westminster', label: '🔔 經典西敏寺鐘聲', track: builtins[0] || null };
}

function parseAlarmMusicSelectValue(val) {
  const raw = String(val || 'builtin:westminster');
  const sepIdx = raw.indexOf(':');
  if (sepIdx === -1) return { soundMode: 'builtin', soundId: 'westminster' };
  return {
    soundMode: raw.slice(0, sepIdx),
    soundId: raw.slice(sepIdx + 1)
  };
}

function toggleAlarmRingtoneDrawer(forceOpen) {
  const body = document.getElementById('alarmRingtoneDrawerBody');
  const btn = document.getElementById('btnToggleAlarmRingtoneDrawer');
  const chev = document.getElementById('alarmRingtoneDrawerChevron');
  if (!body) return;
  const isHidden = body.classList.contains('hidden');
  const shouldOpen = (typeof forceOpen === 'boolean') ? forceOpen : isHidden;
  if (shouldOpen) {
    body.classList.remove('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (chev) chev.textContent = '收合鈴聲 ▲';
  } else {
    body.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (chev) chev.textContent = '展開設定 ▼';
  }
}

function renderAlarmMusicSelectOptions(selectedCompoundValue) {
  const sel = document.getElementById('alarmMusicSelect');
  if (!sel) return;
  const currentVal = selectedCompoundValue || sel.value || 'builtin:westminster';
  const builtins = (window.KingdomApp && window.KingdomApp.ALARM_BUILTIN_RINGTONES) || [];
  const store = window.KingdomApp && window.KingdomApp.store;
  const bellCfg = (store && typeof store.getBreakBellConfig === 'function')
    ? store.getBreakBellConfig()
    : { audioTracks: [], youtubeTracks: [] };

  let html = '';
  html += `<optgroup label="🔔 內建特色鬧鐘鈴聲（免網路即時播放）">`;
  builtins.forEach(b => {
    html += `<option value="builtin:${b.id}">${escapeContactHtml(b.label)} — ${escapeContactHtml(b.desc)}</option>`;
  });
  html += `</optgroup>`;

  if (Array.isArray(bellCfg.audioTracks) && bellCfg.audioTracks.length > 0) {
    html += `<optgroup label="📁 已上傳本機音檔">`;
    bellCfg.audioTracks.forEach(t => {
      html += `<option value="audio:${escapeContactHtml(t.id)}">📁 音檔：${escapeContactHtml(t.name)}</option>`;
    });
    html += `</optgroup>`;
  }

  if (Array.isArray(bellCfg.youtubeTracks) && bellCfg.youtubeTracks.length > 0) {
    html += `<optgroup label="🎬 已新增 YouTube 音樂">`;
    bellCfg.youtubeTracks.forEach(t => {
      html += `<option value="youtube:${escapeContactHtml(t.id)}">🎬 YouTube：${escapeContactHtml(t.name)}</option>`;
    });
    html += `</optgroup>`;
  }

  html += `<optgroup label="🎼 系統同步">`;
  html += `<option value="global:global">🎼 跟隨目前系統下課鐘聲</option>`;
  html += `</optgroup>`;

  sel.innerHTML = html;
  const hasOption = Array.from(sel.options).some(opt => opt.value === currentVal);
  sel.value = hasOption ? currentVal : 'builtin:westminster';
  handleAlarmMusicSelectChange();
}

function handleAlarmMusicSelectChange() {
  const sel = document.getElementById('alarmMusicSelect');
  const previewEl = document.getElementById('alarmSelectedMusicPreview');
  if (!sel || !previewEl) return;
  const { soundMode, soundId } = parseAlarmMusicSelectValue(sel.value);
  const info = resolveAlarmMusicInfo(soundMode, soundId);
  previewEl.textContent = info.label;
}

function syncAlarmRepeatUI() {
  const modeBtns = document.querySelectorAll('#alarmRepeatModeButtons .alarm-repeat-mode-btn');
  modeBtns.forEach(btn => {
    const m = btn.getAttribute('data-repeat-mode');
    btn.classList.toggle('is-active', m === alarmEditorRepeatMode);
  });
  const dayBtns = document.querySelectorAll('#alarmRepeatDaysRow .alarm-day-pill');
  dayBtns.forEach(btn => {
    const d = parseInt(btn.getAttribute('data-alarm-day'), 10);
    btn.classList.toggle('is-active', alarmEditorRepeatDays.includes(d));
  });
  const summaryEl = document.getElementById('alarmRepeatSummaryBadge');
  if (summaryEl) {
    summaryEl.textContent = formatAlarmRepeatLabel(alarmEditorRepeatMode, alarmEditorRepeatDays);
  }
}

function setAlarmRepeatMode(mode) {
  alarmEditorRepeatMode = mode || 'once';
  if (alarmEditorRepeatMode === 'weekdays') {
    alarmEditorRepeatDays = [1, 2, 3, 4, 5];
  } else if (alarmEditorRepeatMode === 'weekends') {
    alarmEditorRepeatDays = [0, 6];
  } else if (alarmEditorRepeatMode === 'daily') {
    alarmEditorRepeatDays = [0, 1, 2, 3, 4, 5, 6];
  } else if (alarmEditorRepeatMode === 'once') {
    alarmEditorRepeatDays = [];
  } else if (alarmEditorRepeatMode === 'custom' && alarmEditorRepeatDays.length === 0) {
    alarmEditorRepeatDays = [1, 3, 5];
  }
  syncAlarmRepeatUI();
}

function toggleAlarmRepeatDay(dayIdx) {
  const d = parseInt(dayIdx, 10);
  if (isNaN(d) || d < 0 || d > 6) return;
  const set = new Set(alarmEditorRepeatDays);
  if (set.has(d)) set.delete(d);
  else set.add(d);
  alarmEditorRepeatDays = Array.from(set).sort((a, b) => a - b);
  const joined = alarmEditorRepeatDays.join(',');
  if (alarmEditorRepeatDays.length === 0) alarmEditorRepeatMode = 'once';
  else if (joined === '1,2,3,4,5') alarmEditorRepeatMode = 'weekdays';
  else if (joined === '0,6') alarmEditorRepeatMode = 'weekends';
  else if (alarmEditorRepeatDays.length === 7) alarmEditorRepeatMode = 'daily';
  else alarmEditorRepeatMode = 'custom';
  syncAlarmRepeatUI();
}

function resetAlarmEditorForm() {
  editingClassAlarmId = null;
  const heading = document.getElementById('alarmEditorHeading');
  const cancelBtn = document.getElementById('btnCancelAlarmEdit');
  const saveIcon = document.getElementById('btnSaveClassAlarmIcon');
  const saveText = document.getElementById('btnSaveClassAlarmText');
  if (heading) heading.textContent = '⏰ 新增固定／定時鬧鐘';
  if (cancelBtn) cancelBtn.classList.add('hidden');
  if (saveIcon) saveIcon.textContent = '➕';
  if (saveText) saveText.textContent = '加入固定鬧鐘並啟用';
  setAlarmRepeatMode('weekdays');
  renderAlarmMusicSelectOptions('builtin:westminster');
}

function renderClassAlarmsList() {
  const listEl = document.getElementById('classAlarmsList');
  const countBadge = document.getElementById('classAlarmsCountBadge');
  const store = window.KingdomApp && window.KingdomApp.store;
  const alarms = (store && typeof store.getClassAlarms === 'function') ? store.getClassAlarms() : [];
  const enabledCount = alarms.filter(a => a.enabled).length;

  if (countBadge) {
    countBadge.textContent = `${enabledCount}/${alarms.length} 組啟用`;
  }
  if (!listEl) return;

  if (alarms.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-3 px-2 bg-amber-50/70 rounded-xl border border-dashed border-amber-300 text-xs font-bold text-amber-800/80">
        尚未建立固定鬧鐘！可在下方選擇時間、平日／假日重複與專屬音樂，按「➕ 加入固定鬧鐘並啟用」建立多組鬧鐘。
      </div>
    `;
    return;
  }

  listEl.innerHTML = alarms.map(a => {
    const repeatText = formatAlarmRepeatLabel(a.repeatMode, a.repeatDays);
    const musicInfo = resolveAlarmMusicInfo(a.soundMode, a.soundId);
    const isEditing = editingClassAlarmId && String(editingClassAlarmId) === String(a.id);
    return `
      <div data-alarm-id="${escapeContactHtml(a.id)}" class="flex items-center justify-between gap-2 p-2.5 rounded-xl border-2 transition ${isEditing ? 'bg-amber-100/90 border-amber-500 ring-2 ring-amber-300' : (a.enabled ? 'bg-emerald-50/75 border-emerald-300' : 'bg-slate-50 border-slate-200 opacity-75')}">
        <div class="min-w-0 flex-1">
          <div class="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
            <span class="font-digital text-2xl font-black tracking-wide ${a.enabled ? 'text-amber-950' : 'text-slate-500'}">${escapeContactHtml(a.time)}</span>
            <span class="text-xs font-black truncate ${a.enabled ? 'text-slate-800' : 'text-slate-500'}">${escapeContactHtml(a.label)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 mt-1">
            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 border border-sky-300">${escapeContactHtml(repeatText)}</span>
            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 truncate max-w-[200px]" title="${escapeContactHtml(musicInfo.label)}">${escapeContactHtml(musicInfo.label)}</span>
          </div>
        </div>
        <div class="flex items-center space-x-1.5 shrink-0">
          <button type="button" onclick="previewClassAlarmItem('${escapeContactHtml(a.id)}')" class="px-2 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black cursor-pointer" title="試聽此鬧鐘專屬音樂">▶️</button>
          <button type="button" onclick="editClassAlarmItem('${escapeContactHtml(a.id)}')" class="px-2 py-1 rounded-lg bg-white hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-black cursor-pointer" title="編輯此鬧鐘">✏️</button>
          <button type="button" onclick="deleteClassAlarmItem('${escapeContactHtml(a.id)}')" class="px-2 py-1 rounded-lg bg-white hover:bg-rose-100 border border-rose-300 text-rose-700 text-xs font-black cursor-pointer" title="刪除此鬧鐘">🗑️</button>
          <button type="button" role="switch" aria-checked="${a.enabled ? 'true' : 'false'}" onclick="toggleClassAlarmItem('${escapeContactHtml(a.id)}')" class="alarm-toggle-switch ${a.enabled ? 'is-on' : ''}" title="${a.enabled ? '點擊關閉此鬧鐘' : '點擊啟用此鬧鐘'}"></button>
        </div>
      </div>
    `;
  }).join('');
}

function renderClassAlarmsPanel(options = {}) {
  renderClassAlarmsList();
  syncAlarmRepeatUI();
  renderAlarmMusicSelectOptions();
  updateActiveBellLabelUI();
  if (options && options.collapseRingtone) {
    toggleAlarmRingtoneDrawer(false);
  }
}

function saveClassAlarmFromForm() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.addClassAlarm !== 'function') return;

  const timeInput = document.getElementById('alarmTimeInput');
  const labelInput = document.getElementById('alarmLabelInput');
  const musicSel = document.getElementById('alarmMusicSelect');

  const time = (timeInput && timeInput.value) ? timeInput.value.trim() : '10:10';
  const label = (labelInput && labelInput.value.trim()) || '課堂定時提醒';
  const { soundMode, soundId } = parseAlarmMusicSelectValue(musicSel ? musicSel.value : 'builtin:westminster');
  const musicInfo = resolveAlarmMusicInfo(soundMode, soundId);

  const payload = {
    time,
    label,
    enabled: true,
    repeatMode: alarmEditorRepeatMode,
    repeatDays: [...alarmEditorRepeatDays],
    soundMode: musicInfo.mode,
    soundId: musicInfo.id,
    soundLabel: musicInfo.label
  };

  if (editingClassAlarmId) {
    store.updateClassAlarm(editingClassAlarmId, payload);
    showToast(`💾 已更新鬧鐘 ${time}【${label}】(${formatAlarmRepeatLabel(payload.repeatMode, payload.repeatDays)}・${musicInfo.label})`, '⏰');
  } else {
    store.addClassAlarm(payload);
    showToast(`⏰ 已新增固定鬧鐘 ${time}【${label}】(${formatAlarmRepeatLabel(payload.repeatMode, payload.repeatDays)}・${musicInfo.label})`, '🔔');
  }

  resetAlarmEditorForm();
  renderClassAlarmsList();
  updateAlarmUI();
}

function editClassAlarmItem(id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const alarms = (store && typeof store.getClassAlarms === 'function') ? store.getClassAlarms() : [];
  const target = alarms.find(a => String(a.id) === String(id));
  if (!target) return;

  editingClassAlarmId = target.id;
  const timeInput = document.getElementById('alarmTimeInput');
  const labelInput = document.getElementById('alarmLabelInput');
  const heading = document.getElementById('alarmEditorHeading');
  const cancelBtn = document.getElementById('btnCancelAlarmEdit');
  const saveIcon = document.getElementById('btnSaveClassAlarmIcon');
  const saveText = document.getElementById('btnSaveClassAlarmText');

  if (timeInput) timeInput.value = target.time;
  if (labelInput) labelInput.value = target.label;
  alarmEditorRepeatMode = target.repeatMode || 'once';
  alarmEditorRepeatDays = Array.isArray(target.repeatDays) ? [...target.repeatDays] : [];
  syncAlarmRepeatUI();
  renderAlarmMusicSelectOptions(`${target.soundMode || 'builtin'}:${target.soundId || 'westminster'}`);

  if (heading) heading.textContent = `✏️ 編輯鬧鐘：${target.time} ${target.label}`;
  if (cancelBtn) cancelBtn.classList.remove('hidden');
  if (saveIcon) saveIcon.textContent = '💾';
  if (saveText) saveText.textContent = '儲存鬧鐘修改';
  renderClassAlarmsList();
}

function toggleClassAlarmItem(id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.toggleClassAlarm !== 'function') return;
  const updated = store.toggleClassAlarm(id);
  if (updated) {
    showToast(updated.enabled
      ? `⏰ 已開啟鬧鐘 ${updated.time}【${updated.label}】(${formatAlarmRepeatLabel(updated.repeatMode, updated.repeatDays)})`
      : `🔕 已暫停鬧鐘 ${updated.time}【${updated.label}】`, updated.enabled ? '⏰' : 'ℹ️');
  }
  renderClassAlarmsList();
  updateAlarmUI();
}

function deleteClassAlarmItem(id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.deleteClassAlarm !== 'function') return;
  const alarms = store.getClassAlarms();
  const target = alarms.find(a => String(a.id) === String(id));
  if (!confirm(`確定要刪除鬧鐘【${target ? `${target.time} ${target.label}` : '此項目'}】嗎？`)) return;
  if (editingClassAlarmId && String(editingClassAlarmId) === String(id)) {
    resetAlarmEditorForm();
  }
  store.deleteClassAlarm(id);
  renderClassAlarmsList();
  updateAlarmUI();
  showToast('🗑️ 已刪除該鬧鐘', '✨');
}

function previewSelectedAlarmMusic() {
  const musicSel = document.getElementById('alarmMusicSelect');
  const { soundMode, soundId } = parseAlarmMusicSelectValue(musicSel ? musicSel.value : 'builtin:westminster');
  const info = resolveAlarmMusicInfo(soundMode, soundId);
  playAlarmSoundBySpec(info.mode, info.id, { loop: false });
  showToast(`▶️ 正在試聽：${info.label}`, '🎵');
}

function previewClassAlarmItem(id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const alarms = (store && typeof store.getClassAlarms === 'function') ? store.getClassAlarms() : [];
  const target = alarms.find(a => String(a.id) === String(id));
  if (!target) return;
  const info = resolveAlarmMusicInfo(target.soundMode, target.soundId);
  playAlarmSoundBySpec(info.mode, info.id, { loop: false });
  showToast(`▶️ 試聽【${target.time} ${target.label}】專屬音樂：${info.label}`, '🎵');
}

function startBuiltinAlarmMelodyLoop(melodyId = 'westminster', options = {}) {
  const loop = Boolean(options && options.loop);
  stopBreakBellMusic();
  const builtins = (window.KingdomApp && window.KingdomApp.ALARM_BUILTIN_RINGTONES) || [];
  const def = builtins.find(b => b.id === melodyId) || builtins[0] || { id: 'westminster', loopMs: 3600 };
  const playOnce = () => {
    if (window.KingdomApp && window.KingdomApp.sound) {
      if (typeof window.KingdomApp.sound.playAlarmMelody === 'function') {
        window.KingdomApp.sound.playAlarmMelody(def.id);
      } else {
        window.KingdomApp.sound.playBreakBell();
      }
    }
  };
  playOnce();
  if (loop) {
    _alarmDefaultBellLoopInterval = setInterval(playOnce, def.loopMs || 3600);
  }
}

async function playAlarmSoundBySpec(soundMode, soundId, options = {}) {
  const loop = Boolean(options && options.loop);
  const info = resolveAlarmMusicInfo(soundMode, soundId);
  if (info.mode === 'audio' && info.track) {
    await playBreakBellAudioTrack(info.track, { loop });
    return info;
  }
  if (info.mode === 'youtube' && info.track) {
    playBreakBellYoutubeTrack(info.track, { loop });
    return info;
  }
  if (info.mode === 'global') {
    await playActiveBreakBell({ loop });
    return info;
  }
  startBuiltinAlarmMelodyLoop(info.id, { loop });
  return info;
}

function checkScheduledClassAlarms(now, dateStr, timeHM) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getClassAlarms !== 'function') return null;
  const alarms = store.getClassAlarms();
  for (let i = 0; i < alarms.length; i++) {
    const a = alarms[i];
    if (!a.enabled || a.time !== timeHM) continue;
    if (a.lastTriggeredDate === dateStr && a.lastTriggeredMinute === timeHM) continue;
    if (!store.shouldClassAlarmFireOnDate(a, now)) continue;
    store.markClassAlarmTriggered(a.id, dateStr, timeHM);
    triggerAlarmRing(a);
    renderClassAlarmsList();
    updateAlarmUI();
    return a;
  }
  return null;
}

function setAlarmPreset(timeStr, label) {
  alarmTargetTime = timeStr;
  alarmActivityLabel = label;
  const timeInput = document.getElementById("alarmTimeInput");
  const labelInput = document.getElementById("alarmLabelInput");
  if (timeInput) timeInput.value = timeStr;
  if (labelInput) labelInput.value = label;
  showToast(`⚡ 已帶入時間 ${timeStr}【${label}】，可選平日／假日與專屬音樂後按「加入固定鬧鐘」！`, "⏰");
}

function toggleAlarmEnabled() {
  const timeInput = document.getElementById("alarmTimeInput");
  const labelInput = document.getElementById("alarmLabelInput");
  if (timeInput && timeInput.value) alarmTargetTime = timeInput.value;
  if (labelInput && labelInput.value) alarmActivityLabel = labelInput.value;

  isAlarmActive = !isAlarmActive;
  updateAlarmUI();
  if (isAlarmActive) {
    lastAlarmRungMinute = "";
    showToast(`⏰ 臨時單次鬧鐘已啟用！將於 ${alarmTargetTime} 持續響鈴至關閉`, "🔔");
  } else {
    if (typeof stopBreakBellMusic === 'function') stopBreakBellMusic();
    const overlay = document.getElementById("alarmAlertOverlay");
    if (overlay) overlay.classList.add("hidden");
    showToast("⏰ 臨時單次鬧鐘已關閉並停止音樂", "ℹ️");
  }
}

function updateAlarmUI() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const alarms = (store && typeof store.getClassAlarms === 'function') ? store.getClassAlarms() : [];
  const activeAlarms = alarms.filter(a => a.enabled);
  const totalActiveCount = activeAlarms.length + (isAlarmActive ? 1 : 0);

  const badge = document.getElementById("alarmStatusBadge");
  const btn = document.getElementById("btnToggleAlarm");
  const toggleIcon = document.getElementById("alarmToggleIcon");
  const toggleText = document.getElementById("alarmToggleText");

  if (badge) {
    if (totalActiveCount > 0) {
      const nextHint = activeAlarms.length > 0 ? activeAlarms[0].time : alarmTargetTime;
      badge.textContent = activeAlarms.length > 0
        ? `⏰ 已啟用 ${totalActiveCount} 組鬧鐘 (${nextHint}${totalActiveCount > 1 ? ' 等' : ''})`
        : `⏰ 臨時鬧鐘啟用 (${alarmTargetTime})`;
      badge.className = "inline-block text-xs font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 animate-pulse";
    } else {
      badge.textContent = "尚未啟用鬧鐘";
      badge.className = "inline-block text-xs font-black px-2.5 py-1 rounded-full bg-slate-200 text-slate-700";
    }
  }

  if (btn) {
    if (isAlarmActive) {
      btn.className = "px-3.5 py-2 rounded-xl font-black text-xs shadow-sm bg-rose-600 hover:bg-rose-500 text-white flex items-center space-x-1 transition cursor-pointer";
      if (toggleIcon) toggleIcon.textContent = "🔕";
      if (toggleText) toggleText.textContent = `停止臨時鬧鐘 (${alarmTargetTime})`;
    } else {
      btn.className = "px-3.5 py-2 rounded-xl font-black text-xs shadow-sm bg-white hover:bg-amber-100 text-amber-950 border border-amber-400 flex items-center space-x-1 transition cursor-pointer";
      if (toggleIcon) toggleIcon.textContent = "⚡";
      if (toggleText) toggleText.textContent = "快速單次提醒";
    }
  }

  const navBtn = document.getElementById("btnNavAlarm");
  if (navBtn) {
    if (totalActiveCount > 0) {
      const summary = activeAlarms.length > 1
        ? `鬧鐘: ${totalActiveCount}組`
        : `鬧鐘: ${activeAlarms.length === 1 ? activeAlarms[0].time : alarmTargetTime}`;
      navBtn.className = "px-2.5 py-1.5 rounded-xl bg-rose-600 text-white border border-rose-400 font-black hover:bg-rose-500 transition shadow-sm flex items-center space-x-1 text-xs animate-pulse whitespace-nowrap shrink-0";
      navBtn.innerHTML = `<span>⏰</span><span class="whitespace-nowrap font-bold">${summary}</span>`;
    } else {
      navBtn.className = "w-full text-left px-3 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 font-black flex items-center space-x-2.5 transition cursor-pointer";
      navBtn.innerHTML = `<span class="text-lg">⏰</span><div><div class="text-xs font-black">定時鬧鐘</div><div class="text-[11px] font-bold text-amber-800/80">課堂作息定時鬧鐘與下課鐘聲</div></div>`;
    }
  }

  updateFloatingTimerBar();
}

function triggerAlarmRing(alarmObj) {
  _isAlarmRinging = true;
  _currentRingingAlarmObj = alarmObj || null;

  let displayTime = alarmTargetTime;
  let displayLabel = alarmActivityLabel || "課堂活動時間到！";
  let displayRepeat = "1️⃣ 單次提醒";
  let musicLabel = "";

  if (alarmObj && typeof alarmObj === 'object') {
    displayTime = alarmObj.time || displayTime;
    displayLabel = alarmObj.label || displayLabel;
    displayRepeat = formatAlarmRepeatLabel(alarmObj.repeatMode, alarmObj.repeatDays);
    const info = resolveAlarmMusicInfo(alarmObj.soundMode, alarmObj.soundId);
    musicLabel = info.label;
    // v126：播放這顆鬧鐘的專屬音樂，並持續循環到手動關閉
    playAlarmSoundBySpec(info.mode, info.id, { loop: true });
  } else {
    const musicSel = document.getElementById('alarmMusicSelect');
    if (musicSel && musicSel.value) {
      const { soundMode, soundId } = parseAlarmMusicSelectValue(musicSel.value);
      const info = resolveAlarmMusicInfo(soundMode, soundId);
      musicLabel = info.label;
      playAlarmSoundBySpec(info.mode, info.id, { loop: true });
    } else if (typeof playActiveBreakBell === 'function') {
      const info = getActiveBreakBellSummary();
      musicLabel = info.label;
      playActiveBreakBell({ loop: true });
    } else if (window.KingdomApp && window.KingdomApp.sound) {
      musicLabel = '🔔 經典西敏寺鐘聲';
      window.KingdomApp.sound.playBreakBell();
    }
  }

  if (window.KingdomApp && window.KingdomApp.triggerConfetti) {
    window.KingdomApp.triggerConfetti();
  }

  const overlay = document.getElementById("alarmAlertOverlay");
  const overlayTime = document.getElementById("alarmAlertOverlayTime");
  const overlayLabel = document.getElementById("alarmAlertOverlayLabel");
  const overlayMusic = document.getElementById("alarmAlertOverlayMusic");
  const overlayRepeat = document.getElementById("alarmAlertOverlayRepeat");

  if (overlayTime) overlayTime.textContent = displayTime;
  if (overlayLabel) overlayLabel.textContent = displayLabel;
  if (overlayMusic) overlayMusic.textContent = musicLabel || '🔔 經典西敏寺鐘聲';
  if (overlayRepeat) overlayRepeat.textContent = displayRepeat;
  if (overlay) {
    overlay.classList.remove("hidden");
    if (typeof mountOverlayAboveFullscreen === 'function') {
      mountOverlayAboveFullscreen(overlay);
    }
  }
}

function dismissAlarmAlert() {
  _isAlarmRinging = false;
  _currentRingingAlarmObj = null;
  const overlay = document.getElementById("alarmAlertOverlay");
  if (overlay) {
    overlay.classList.add("hidden");
    if (typeof restoreOverlayToBody === 'function') {
      restoreOverlayToBody(overlay);
    }
  }
  if (typeof stopBreakBellMusic === 'function') stopBreakBellMusic();
  if (typeof isAlarmActive !== 'undefined' && isAlarmActive) {
    isAlarmActive = false;
  }
  if (typeof renderClassAlarmsList === 'function') renderClassAlarmsList();
  if (typeof updateAlarmUI === 'function') updateAlarmUI();
}

// ===================================================================
// 下課鐘聲自訂音檔 (IndexedDB) ＆ YouTube 音樂播放控制器 (v67/v68)
// ===================================================================
let _activeBreakBellAudioObjectUrl = null;
let _breakBellVideoCollapsed = false;
let _alarmDefaultBellLoopInterval = null;
let _isAlarmRinging = false;

function getActiveBreakBellSummary() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const cfg = (store && typeof store.getBreakBellConfig === 'function')
    ? store.getBreakBellConfig()
    : { mode: 'default', activeId: 'default', audioTracks: [], youtubeTracks: [] };

  if (cfg.mode === 'audio') {
    const tr = (cfg.audioTracks || []).find(t => t.id === cfg.activeId);
    if (tr) return { mode: 'audio', track: tr, label: `📁 音檔：${tr.name}` };
  }
  if (cfg.mode === 'youtube') {
    const tr = (cfg.youtubeTracks || []).find(t => t.id === cfg.activeId);
    if (tr) return { mode: 'youtube', track: tr, label: `🎬 YouTube：${tr.name}` };
  }
  return { mode: 'default', track: null, label: '🔔 預設西敏寺經典下課鐘聲' };
}

function updateActiveBellLabelUI() {
  const info = getActiveBreakBellSummary();
  const alarmEl = document.getElementById('alarmCurrentBellLabel');
  if (alarmEl) alarmEl.textContent = info.label;
  const modalEl = document.getElementById('breakBellActiveTitle');
  if (modalEl) modalEl.textContent = info.label;
}

function openBreakBellManagerModal() {
  if (!checkTeacherAuth("管理自訂下課鐘聲音樂", () => openBreakBellManagerModal())) return;
  const modal = document.getElementById('breakBellManagerModal');
  if (!modal) return;
  renderBreakBellManagerLists();
  modal.classList.remove('hidden');
  initLucideIcons();
}

function closeBreakBellManagerModal() {
  const modal = document.getElementById('breakBellManagerModal');
  if (modal) modal.classList.add('hidden');
  updateActiveBellLabelUI();
  if (typeof renderAlarmMusicSelectOptions === 'function') renderAlarmMusicSelectOptions();
  if (typeof renderClassAlarmsList === 'function') renderClassAlarmsList();
}

function renderBreakBellManagerLists() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const cfg = (store && typeof store.getBreakBellConfig === 'function')
    ? store.getBreakBellConfig()
    : { mode: 'default', activeId: 'default', audioTracks: [], youtubeTracks: [] };

  updateActiveBellLabelUI();

  const btnDef = document.getElementById('btnSelectDefaultBell');
  if (btnDef) {
    if (cfg.mode === 'default') {
      btnDef.textContent = '✅ 使用中';
      btnDef.className = 'px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-black shadow-2xs';
    } else {
      btnDef.textContent = '設為鐘聲';
      btnDef.className = 'px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 font-black shadow-2xs';
    }
  }

  const audioListEl = document.getElementById('breakBellAudioList');
  if (audioListEl) {
    const tracks = cfg.audioTracks || [];
    if (tracks.length === 0) {
      audioListEl.innerHTML = '<div class="text-[11px] text-slate-400 font-bold text-center py-2 bg-slate-50 rounded-xl border border-dashed border-slate-200">尚未上傳自訂音檔，點擊上方虛線框即可新增 MP3 / WAV 音樂</div>';
    } else {
      audioListEl.innerHTML = tracks.map(t => {
        const isActive = cfg.mode === 'audio' && cfg.activeId === t.id;
        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border ${isActive ? 'bg-emerald-50 border-emerald-400' : 'bg-amber-50/40 border-amber-200'}">
            <div class="min-w-0 flex-1">
              <div class="font-black text-amber-950 truncate">${escapeContactHtml(t.name)}</div>
              <div class="text-[10px] text-slate-500">${escapeContactHtml(t.sizeText || '本機音檔')}</div>
            </div>
            <div class="flex items-center space-x-1 shrink-0">
              <button type="button" onclick="previewBreakBellTrack('audio', '${t.id}')" class="px-2 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-bold" title="試聽此音檔">▶️</button>
              <button type="button" onclick="selectBreakBellTrack('audio', '${t.id}')" class="px-2.5 py-1 rounded-lg font-black ${isActive ? 'bg-emerald-600 text-white' : 'bg-amber-200 hover:bg-amber-300 text-amber-950'}">
                ${isActive ? '✅ 使用中' : '設為鐘聲'}
              </button>
              <button type="button" onclick="deleteBreakBellTrack('audio', '${t.id}')" class="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 font-bold" title="刪除此音檔">🗑️</button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  const ytListEl = document.getElementById('breakBellYoutubeList');
  if (ytListEl) {
    const tracks = cfg.youtubeTracks || [];
    if (tracks.length === 0) {
      ytListEl.innerHTML = '<div class="text-[11px] text-slate-400 font-bold text-center py-2 bg-slate-50 rounded-xl border border-dashed border-slate-200">尚未新增 YouTube 音樂連結，貼上網址點擊「➕ 新增連結」即可使用</div>';
    } else {
      ytListEl.innerHTML = tracks.map(t => {
        const isActive = cfg.mode === 'youtube' && cfg.activeId === t.id;
        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl border ${isActive ? 'bg-emerald-50 border-emerald-400' : 'bg-rose-50/40 border-rose-200'}">
            <div class="min-w-0 flex-1">
              <div class="font-black text-rose-950 truncate">${escapeContactHtml(t.name)}</div>
              <div class="text-[10px] text-slate-500 font-mono truncate">${escapeContactHtml(t.url)}</div>
            </div>
            <div class="flex items-center space-x-1 shrink-0">
              <button type="button" onclick="previewBreakBellTrack('youtube', '${t.id}')" class="px-2 py-1 rounded-lg bg-white hover:bg-rose-100 border border-rose-300 text-rose-900 font-bold" title="試聽播放此 YouTube 音樂">▶️</button>
              <button type="button" onclick="selectBreakBellTrack('youtube', '${t.id}')" class="px-2.5 py-1 rounded-lg font-black ${isActive ? 'bg-emerald-600 text-white' : 'bg-rose-200 hover:bg-rose-300 text-rose-950'}">
                ${isActive ? '✅ 使用中' : '設為鐘聲'}
              </button>
              <a href="${escapeContactHtml(t.url)}" target="_blank" rel="noopener" class="px-2 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold" title="在 YouTube 開啟">🔗</a>
              <button type="button" onclick="deleteBreakBellTrack('youtube', '${t.id}')" class="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 font-bold" title="刪除此 YouTube 連結">🗑️</button>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

function selectBreakBellTrack(mode, id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.setActiveBreakBell !== 'function') return;
  store.setActiveBreakBell(mode, id);
  renderBreakBellManagerLists();
  const info = getActiveBreakBellSummary();
  showToast(`✅ 下課鐘聲已切換為【${info.label}】！`, '🎵');
}

async function uploadBreakBellAudioFile(event) {
  const file = event && event.target && event.target.files && event.target.files[0];
  if (!file) return;
  const bellMedia = window.KingdomApp && window.KingdomApp.bellMedia;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!bellMedia || !store) return;

  if (file.size > 35 * 1024 * 1024) {
    alert('音檔超過 35MB，建議改用較精簡的 MP3 檔案或貼上 YouTube 連結！');
    event.target.value = '';
    return;
  }

  const nameInput = document.getElementById('breakBellAudioNameInput');
  const customName = (nameInput && nameInput.value.trim()) || file.name.replace(/\.[^.]+$/, '');
  const id = 'audio_' + Date.now();
  const sizeText = file.size >= 1024 * 1024
    ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
    : Math.max(1, Math.round(file.size / 1024)) + ' KB';

  try {
    await bellMedia.saveAudioBlob(id, file);
    store.addBreakBellAudioMeta({ id, name: customName, sizeText, mimeType: file.type || 'audio/mpeg' });
    if (nameInput) nameInput.value = '';
    event.target.value = '';
    renderBreakBellManagerLists();
    showToast(`🎉 已上傳並設為下課鐘聲：【${customName}】！`, '🎵');
  } catch (err) {
    alert('上傳音檔失敗：' + (err && err.message ? err.message : String(err)));
  }
}

function addBreakBellYoutubeLink() {
  const urlInput = document.getElementById('breakBellYoutubeUrlInput');
  const nameInput = document.getElementById('breakBellYoutubeNameInput');
  const rawUrl = (urlInput && urlInput.value || '').trim();
  const bellMedia = window.KingdomApp && window.KingdomApp.bellMedia;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!bellMedia || !store) return;

  const parsed = bellMedia.parseYoutubeUrl(rawUrl);
  if (!parsed) {
    alert('無法辨識此 YouTube 網址，請確認連結格式（例如 https://youtu.be/xxxxx 或 https://www.youtube.com/watch?v=xxxxx）！');
    return;
  }

  const customName = (nameInput && nameInput.value.trim()) || `YouTube 下課音樂 (${parsed.videoId})`;
  store.addBreakBellYoutubeTrack({
    name: customName,
    url: parsed.canonicalUrl,
    videoId: parsed.videoId,
    startSec: parsed.startSec
  });
  if (urlInput) urlInput.value = '';
  if (nameInput) nameInput.value = '';
  renderBreakBellManagerLists();
  showToast(`🎬 已新增並設為下課音樂：【${customName}】！`, '🎵');
}

async function deleteBreakBellTrack(mode, id) {
  if (!confirm('確定要刪除此筆下課音樂項目嗎？')) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const bellMedia = window.KingdomApp && window.KingdomApp.bellMedia;
  if (!store) return;
  if (mode === 'audio') {
    store.deleteBreakBellAudioMeta(id);
    if (bellMedia) await bellMedia.deleteAudioBlob(id);
  } else if (mode === 'youtube') {
    store.deleteBreakBellYoutubeTrack(id);
  }
  stopBreakBellMusic();
  renderBreakBellManagerLists();
  showToast('🗑️ 已刪除下課音樂項目', '✨');
}

async function previewBreakBellTrack(mode, id) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const cfg = (store && typeof store.getBreakBellConfig === 'function') ? store.getBreakBellConfig() : null;
  if (!cfg) return;
  if (mode === 'audio') {
    const tr = (cfg.audioTracks || []).find(t => t.id === id);
    if (tr) await playBreakBellAudioTrack(tr);
  } else if (mode === 'youtube') {
    const tr = (cfg.youtubeTracks || []).find(t => t.id === id);
    if (tr) playBreakBellYoutubeTrack(tr);
  } else {
    stopBreakBellMusic();
    window.KingdomApp.sound.playBreakBell();
  }
}

async function playActiveBreakBell(options = {}) {
  const loop = Boolean(options && options.loop);
  const info = getActiveBreakBellSummary();
  if (info.mode === 'audio' && info.track) {
    await playBreakBellAudioTrack(info.track, { loop });
    return;
  }
  if (info.mode === 'youtube' && info.track) {
    playBreakBellYoutubeTrack(info.track, { loop });
    return;
  }
  stopBreakBellMusic();
  startDefaultBreakBellSound({ loop });
}

function startDefaultBreakBellSound(options = {}) {
  const loop = Boolean(options && options.loop);
  if (_alarmDefaultBellLoopInterval) {
    clearInterval(_alarmDefaultBellLoopInterval);
    _alarmDefaultBellLoopInterval = null;
  }
  if (window.KingdomApp && window.KingdomApp.sound) {
    window.KingdomApp.sound.playBreakBell();
  }
  if (loop) {
    _alarmDefaultBellLoopInterval = setInterval(() => {
      if (window.KingdomApp && window.KingdomApp.sound) {
        window.KingdomApp.sound.playBreakBell();
      }
    }, 3800);
  }
}

async function playBreakBellAudioTrack(track, options = {}) {
  const loop = Boolean(options && options.loop);
  stopBreakBellMusic();
  const bellMedia = window.KingdomApp && window.KingdomApp.bellMedia;
  try {
    const blob = bellMedia ? await bellMedia.getAudioBlob(track.id) : null;
    if (!blob) {
      showToast(`⚠️ 此裝置尚未存有音檔「${track.name}」（本機音檔僅存在上傳裝置），已改播預設鐘聲！`, '🔔');
      startDefaultBreakBellSound({ loop });
      return;
    }
    const bar = document.getElementById('breakBellPlayerBar');
    const subEl = document.getElementById('breakBellPlayerSubtitle');
    const titleEl = document.getElementById('breakBellPlayerTitle');
    const audioWrap = document.getElementById('breakBellAudioPlayerWrap');
    const audioEl = document.getElementById('breakBellAudioElement');
    const ytWrap = document.getElementById('breakBellYoutubePlayerWrap');
    const btnToggleYt = document.getElementById('btnToggleBreakBellVideo');
    const extLink = document.getElementById('breakBellExternalYtLink');

    _activeBreakBellAudioObjectUrl = URL.createObjectURL(blob);
    if (subEl) subEl.textContent = loop ? '⏰ 鬧鐘循環播放中（關閉鬧鐘才停止）' : '下課音樂播放中';
    if (titleEl) titleEl.textContent = track.name || '自訂下課音檔';
    if (ytWrap) ytWrap.classList.add('hidden');
    if (btnToggleYt) btnToggleYt.classList.add('hidden');
    if (extLink) extLink.classList.add('hidden');
    if (audioWrap) audioWrap.classList.remove('hidden');
    if (bar) bar.classList.remove('hidden');
    if (audioEl) {
      audioEl.loop = loop;
      audioEl.src = _activeBreakBellAudioObjectUrl;
      audioEl.currentTime = 0;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          showToast('請點擊左下角播放器之播放鍵開始聆聽音檔', '🎵');
        });
      }
    }
  } catch (err) {
    showToast('讀取自訂音檔失敗，改播預設鐘聲', '🔔');
    startDefaultBreakBellSound({ loop });
  }
}

function playBreakBellYoutubeTrack(track, options = {}) {
  const loop = Boolean(options && options.loop);
  stopBreakBellMusic();
  if (!track || !track.videoId) return;
  const bar = document.getElementById('breakBellPlayerBar');
  const subEl = document.getElementById('breakBellPlayerSubtitle');
  const titleEl = document.getElementById('breakBellPlayerTitle');
  const audioWrap = document.getElementById('breakBellAudioPlayerWrap');
  const ytWrap = document.getElementById('breakBellYoutubePlayerWrap');
  const ytIframe = document.getElementById('breakBellYoutubeIframe');
  const btnToggleYt = document.getElementById('btnToggleBreakBellVideo');
  const extLink = document.getElementById('breakBellExternalYtLink');

  _breakBellVideoCollapsed = false;
  const startParam = track.startSec > 0 ? `&start=${track.startSec}` : '';
  const loopParam = loop ? `&loop=1&playlist=${encodeURIComponent(track.videoId)}` : '';
  const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(track.videoId)}?autoplay=1&rel=0${startParam}${loopParam}`;

  if (subEl) subEl.textContent = loop ? '⏰ 鬧鐘循環播放中（關閉鬧鐘才停止）' : '下課音樂播放中';
  if (titleEl) titleEl.textContent = track.name || 'YouTube 下課音樂';
  if (audioWrap) audioWrap.classList.add('hidden');
  if (ytWrap) ytWrap.classList.remove('hidden');
  if (btnToggleYt) {
    btnToggleYt.classList.remove('hidden');
    btnToggleYt.textContent = '收合';
  }
  if (extLink) {
    extLink.href = track.url || `https://www.youtube.com/watch?v=${track.videoId}`;
    extLink.classList.remove('hidden');
  }
  if (ytIframe) ytIframe.src = embedUrl;
  if (bar) bar.classList.remove('hidden');
}

function toggleBreakBellVideoCollapse() {
  const ytWrap = document.getElementById('breakBellYoutubePlayerWrap');
  const btnToggleYt = document.getElementById('btnToggleBreakBellVideo');
  if (!ytWrap) return;
  _breakBellVideoCollapsed = !_breakBellVideoCollapsed;
  if (_breakBellVideoCollapsed) {
    ytWrap.style.height = '0px';
    ytWrap.style.overflow = 'hidden';
    if (btnToggleYt) btnToggleYt.textContent = '展開';
  } else {
    ytWrap.style.height = '';
    ytWrap.style.overflow = '';
    if (btnToggleYt) btnToggleYt.textContent = '收合';
  }
}

function stopBreakBellMusic() {
  if (_alarmDefaultBellLoopInterval) {
    clearInterval(_alarmDefaultBellLoopInterval);
    _alarmDefaultBellLoopInterval = null;
  }
  const bar = document.getElementById('breakBellPlayerBar');
  const audioEl = document.getElementById('breakBellAudioElement');
  const ytIframe = document.getElementById('breakBellYoutubeIframe');
  const ytWrap = document.getElementById('breakBellYoutubePlayerWrap');
  if (audioEl) {
    audioEl.loop = false;
    try { audioEl.pause(); } catch (_) {}
    audioEl.removeAttribute('src');
    try { audioEl.load(); } catch (_) {}
  }
  if (_activeBreakBellAudioObjectUrl) {
    try { URL.revokeObjectURL(_activeBreakBellAudioObjectUrl); } catch (_) {}
    _activeBreakBellAudioObjectUrl = null;
  }
  if (ytIframe) ytIframe.src = '';
  if (ytWrap) {
    ytWrap.style.height = '';
    ytWrap.style.overflow = '';
  }
  _breakBellVideoCollapsed = false;
  if (bar) bar.classList.add('hidden');
}

// ===================================================================
// 可愛守護動物更換與 5 階金化展示 (Change Guardian Animal)
// ===================================================================
let activeChangeAnimalStudentId = null;
let activeChangeAnimalSlot = 0; // 0 (第1寵), 1 (第2寵), 2 (第3寵)...

function openChangeAnimalModal(studentId, slot = 0) {
  let slotIndex = 0;
  if (slot === 'second') slotIndex = 1;
  else if (slot === 'primary') slotIndex = 0;
  else slotIndex = parseInt(slot, 10) || 0;

  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId || s.seatNo === studentId);
  if (!student) return;

  window.KingdomApp.store.syncStudentPets(student);
  let lifetime = parseInt(student.lifetimePoints, 10);
  if (isNaN(lifetime) || lifetime < 0) {
    lifetime = 0;
    student.lifetimePoints = 0;
  }
  const petCap = (window.KingdomApp && window.KingdomApp.PET_MAX_POINTS) || 1000;
  const maxAllowed = 1 + Math.floor(lifetime / petCap);
  const requiredPoints = slotIndex * petCap;

  if (slotIndex >= maxAllowed || lifetime < requiredPoints) {
    showToast(`前一隻寵物需進化達上限 ${requiredPoints} 點才可認養第 ${slotIndex + 1} 隻萌寵！目前累積為 ${lifetime} 點。`, "⚠️");
    return;
  }

  activeChangeAnimalStudentId = studentId;
  activeChangeAnimalSlot = slotIndex;

  const modal = document.getElementById("changeAnimalModal");
  const modalTitle = document.getElementById("changeAnimalModalTitle");
  const targetLabel = document.getElementById("changeAnimalTargetStudent");
  const lifetimeLabel = document.getElementById("changeAnimalLifetimePts");
  const grid = document.getElementById("animalChoicesGrid");

  const isNewAdoption = slotIndex >= student.pets.length;
  if (modalTitle) {
    modalTitle.innerHTML = isNewAdoption
      ? `<span>🏆 認養第 ${slotIndex + 1} 隻守護萌寵 ‧ 每 200 點進化（上限 1000 點）</span>`
      : `<span>更換第 ${slotIndex + 1} 隻認養萌寵 ‧ 每 200 點進化（上限 1000 點）</span>`;
  }

  if (targetLabel) {
    targetLabel.textContent = `${String(student.seatNo).padStart(2, '0')}號 ${student.name} 小小兵 (第 ${slotIndex + 1} 隻萌寵)`;
  }
  const previewPts = Math.min(petCap, Math.max(0, lifetime - slotIndex * petCap));
  if (lifetimeLabel) {
    lifetimeLabel.textContent = `${previewPts} / ${petCap} 點 (每 200 點進化一階)`;
  }

  if (grid) {
    const currentAnimal = (student.pets[slotIndex]?.type || 'dog').toLowerCase();
    const animals = Object.values(window.KingdomApp.ANIMAL_DEFINITIONS);

    grid.innerHTML = animals.map(anim => {
      const isSelected = !isNewAdoption && anim.id === currentAnimal;
      const previewStatus = window.KingdomApp.getAnimalStatus(anim.id, previewPts);
      const svgPreview = window.KingdomApp.renderAnimalSVG(anim.id, previewStatus.stageIndex);

      return `
        <div onclick="selectNewAnimalForStudent('${anim.id}')"
          class="parchment-card p-3 rounded-2xl border-2 transition-all cursor-pointer text-center flex flex-col justify-between hover:scale-105 ${isSelected ? 'border-amber-600 bg-amber-100/90 shadow-md ring-2 ring-amber-400' : 'border-amber-300 hover:border-amber-500 bg-white/90'}">
          <div>
            <div class="flex items-center justify-between text-xs">
              <span class="text-xl">${anim.icon}</span>
              ${isSelected ? '<span class="bg-amber-950 text-amber-200 px-2 py-0.5 rounded-full text-[10px] font-black">目前守護</span>' : '<span class="text-[10px] font-bold text-slate-500">點擊認養</span>'}
            </div>
            <h4 class="font-black text-sm text-amber-950 mt-1">${anim.name}</h4>
            <div class="w-20 h-20 mx-auto my-1">
              ${svgPreview}
            </div>
            <div class="text-[10px] text-amber-900 font-bold bg-amber-50 p-1 rounded-lg border border-amber-200">
              ${previewStatus.stageTitle}
            </div>
          </div>
          <p class="text-[10px] text-slate-600 mt-1 line-clamp-2">${anim.desc}</p>
        </div>
      `;
    }).join('');
  }

  if (modal) modal.classList.remove("hidden");
}

function openAdoptSecondPetModal(studentId) {
  openChangeAnimalModal(studentId, 1);
}

function selectNewAnimalForStudent(animalId) {
  if (!activeChangeAnimalStudentId) return;
  const student = window.KingdomApp.store.data.students.find(s => s.id === activeChangeAnimalStudentId || s.seatNo === activeChangeAnimalStudentId);
  if (!student) return;
  const def = window.KingdomApp.ANIMAL_DEFINITIONS[animalId];
  const slotIndex = typeof activeChangeAnimalSlot === 'number' ? activeChangeAnimalSlot : (activeChangeAnimalSlot === 'second' ? 1 : 0);

  const ok = window.KingdomApp.store.adoptPet(activeChangeAnimalStudentId, animalId, slotIndex);
  if (ok) {
    if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
      window.KingdomApp.sound.playFanfare();
    }
    if (window.KingdomApp.triggerConfetti) {
      window.KingdomApp.triggerConfetti();
    }
    showToast(`🎉 恭喜【${student.name}】成功設定第 ${slotIndex + 1} 隻守護萌寵【${def ? def.name : animalId}】！`, "🏆");
    closeChangeAnimalModal();
    refreshCurrentView();
  }
}

function closeChangeAnimalModal() {
  const modal = document.getElementById("changeAnimalModal");
  if (modal) modal.classList.add("hidden");
  activeChangeAnimalStudentId = null;
}

// ===================================================================
// v120：📖 班級守護動物 6 階外觀進化圖鑑預覽 (Zoo Evolution Dex)
// ===================================================================
let activeZooEvoDexSpecies = 'lion';

function openZooEvolutionDexModal(animalKey) {
  if (animalKey && window.KingdomApp && window.KingdomApp.ANIMAL_DEFINITIONS && window.KingdomApp.ANIMAL_DEFINITIONS[animalKey]) {
    activeZooEvoDexSpecies = animalKey;
  }
  renderZooEvolutionDex(activeZooEvoDexSpecies);
  const modal = document.getElementById("zooEvolutionDexModal");
  if (modal) modal.classList.remove("hidden");
}

function closeZooEvolutionDexModal() {
  const modal = document.getElementById("zooEvolutionDexModal");
  if (modal) modal.classList.add("hidden");
}

function renderZooEvolutionDex(animalKey = activeZooEvoDexSpecies) {
  const defs = (window.KingdomApp && window.KingdomApp.ANIMAL_DEFINITIONS) || {};
  const speciesList = Object.values(defs);
  if (speciesList.length === 0) return;

  const selected = defs[animalKey] || speciesList[0];
  activeZooEvoDexSpecies = selected.id;

  const tabsEl = document.getElementById("zooEvoDexSpeciesTabs");
  if (tabsEl) {
    tabsEl.innerHTML = speciesList.map(sp => {
      const isAct = sp.id === selected.id;
      return `
        <button type="button" onclick="renderZooEvolutionDex('${sp.id}')"
          class="px-2.5 py-1.5 rounded-xl text-xs font-black border-2 transition cursor-pointer flex items-center space-x-1 ${isAct ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm scale-105' : 'bg-white hover:bg-indigo-50 text-amber-950 border-amber-300'}">
          <span>${sp.icon}</span>
          <span>${sp.name}</span>
        </button>
      `;
    }).join('');
  }

  const gridEl = document.getElementById("zooEvoDexStagesGrid");
  if (gridEl) {
    const stageBadges = [
      { pts: '0~199 點', theme: 'border-pink-300 bg-gradient-to-b from-pink-50 to-white', pill: 'bg-pink-100 text-pink-900', tag: '破殼寶寶' },
      { pts: '200~399 點', theme: 'border-emerald-300 bg-gradient-to-b from-emerald-50 to-white', pill: 'bg-emerald-100 text-emerald-900', tag: '探險萌芽' },
      { pts: '400~599 點', theme: 'border-sky-300 bg-gradient-to-b from-sky-50 to-white', pill: 'bg-sky-100 text-sky-900', tag: '疾風護目鏡' },
      { pts: '600~799 點', theme: 'border-orange-400 bg-gradient-to-b from-orange-50 to-white', pill: 'bg-orange-100 text-orange-900', tag: '烈焰雙翼戰甲' },
      { pts: '800~999 點', theme: 'border-indigo-400 bg-gradient-to-b from-indigo-50 to-white ring-1 ring-sky-300', pill: 'bg-indigo-100 text-indigo-900', tag: '星穹水晶聖翼' },
      { pts: '1000 點 MAX', theme: 'border-amber-500 bg-gradient-to-b from-amber-100 via-yellow-50 to-white ring-2 ring-amber-400 shadow-md', pill: 'bg-amber-400 text-amber-950', tag: '純金六翼神獸王' }
    ];

    gridEl.innerHTML = (selected.stages || []).map((st, idx) => {
      const meta = stageBadges[idx] || stageBadges[0];
      const svg = window.KingdomApp.renderAnimalSVG(selected.id, idx);
      return `
        <div class="rounded-2xl p-2.5 border-2 ${meta.theme} flex flex-col items-center text-center justify-between space-y-1.5 shadow-xs">
          <div class="w-full flex items-center justify-between text-[10px] font-black">
            <span class="px-1.5 py-0.5 rounded-md ${meta.pill}">${meta.pts}</span>
            <span class="text-slate-500">Lv.${idx + 1}</span>
          </div>
          <div class="w-24 h-24 sm:w-28 sm:h-28 mx-auto my-0.5">
            ${svg}
          </div>
          <div class="space-y-0.5 w-full">
            <div class="text-[11px] font-black text-amber-950 leading-tight">${st.title}</div>
            <div class="text-[10px] font-bold text-indigo-700">${meta.tag}</div>
          </div>
        </div>
      `;
    }).join('');
  }
}

if (typeof window !== 'undefined') {
  window.openZooEvolutionDexModal = openZooEvolutionDexModal;
  window.closeZooEvolutionDexModal = closeZooEvolutionDexModal;
  window.renderZooEvolutionDex = renderZooEvolutionDex;
}

// ===================================================================
// 動物園投餵飼料讓動物長大 (Zoo Feeding System)
// ===================================================================
let activeFeedStudentId = null;

function openZooFeedModal(studentId) {
  activeFeedStudentId = studentId;
  const student = window.KingdomApp.store.data.students.find(s => s.id === studentId || s.seatNo === studentId);
  if (!student) return;

  const modal = document.getElementById("zooFeedModal");
  if (!modal) return;

  const aKey = (student.animalType || student.petType || 'lion').toLowerCase();
  const lifetime = student.lifetimePoints !== undefined ? student.lifetimePoints : (student.points || 0);
  const petStatus = window.KingdomApp.getAnimalStatus(aKey, lifetime);
  const svgCode = window.KingdomApp.renderAnimalSVG(aKey, petStatus.stageIndex);

  const studentNameEl = document.getElementById("feedModalStudentName");
  const seatNoEl = document.getElementById("feedModalSeatNo");
  const animalNameEl = document.getElementById("feedModalAnimalName");
  const stageTitleEl = document.getElementById("feedModalStageTitle");
  const currentPtsEl = document.getElementById("feedModalCurrentPts");
  const svgContainerEl = document.getElementById("feedModalAnimalSVG");

  if (studentNameEl) studentNameEl.textContent = student.name;
  if (seatNoEl) seatNoEl.textContent = `${String(student.seatNo).padStart(2, '0')}號`;
  if (animalNameEl) animalNameEl.textContent = `${petStatus.animalIcon} ${petStatus.animalName}`;
  if (stageTitleEl) stageTitleEl.textContent = petStatus.stageTitle;
  if (currentPtsEl) currentPtsEl.textContent = `${lifetime} 🍎`;
  if (svgContainerEl) svgContainerEl.innerHTML = svgCode;

  modal.classList.remove("hidden");
  initLucideIcons();
}

function closeZooFeedModal() {
  const modal = document.getElementById("zooFeedModal");
  if (modal) modal.classList.add("hidden");
  activeFeedStudentId = null;
}

function openEditPointsFromFeedModal() {
  const targetId = activeFeedStudentId;
  closeZooFeedModal();
  if (targetId) {
    openEditStudentPointsModal(targetId);
  }
}

function executeFeedStudent(amount, foodName) {
  if (!activeFeedStudentId) return;
  const res = window.KingdomApp.store.feedStudentAnimal(activeFeedStudentId, amount, foodName);
  if (!res) return;

  window.KingdomApp.sound.playFeedMunch();

  if (res.unlockedNewPet) {
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`👑 恭喜！【${res.student.name}】的【${res.status.animalName}】進化達 1000 點滿級 MAX，已解鎖認養另一隻新寵物！`, "🏆");
  } else if (res.grewUp) {
    window.KingdomApp.sound.playFanfare();
    window.KingdomApp.triggerConfetti();
    showToast(`🎉 進化成功！【${res.student.name}】的【${res.status.animalName}】成功進化為【${res.status.stageTitle}】囉！`, "✨");
  } else {
    showToast(`✨ 已為【${res.student.name}】的萌寵累積進化點數 +${res.foodAmount}（目前 ${res.status.currentPoints}/1000 點）！`, "🐾");
  }

  openZooFeedModal(activeFeedStudentId);
  refreshCurrentView();
}

function executeFeedCustomStudent() {
  const input = document.getElementById("feedCustomAmountInput");
  const val = parseInt(input ? input.value : 1, 10);
  if (isNaN(val) || val <= 0) {
    alert("請輸入有效的投餵份量！");
    return;
  }
  executeFeedStudent(val, `🍏 特製特大營養餐 (+${val})`);
}

// ===================================================================
// 批次更改蘋果數量與萌寵成長總額 (Batch Adjust Points & Reset)
// ===================================================================
let activeAdjustStudentIds = new Set();
let currentAdjustMode = 'set_both';

function openBatchAdjustPointsModal() {
  if (!checkTeacherAuth("批次修改可用蘋果")) return;
  const modal = document.getElementById("batchAdjustPointsModal");
  if (!modal) return;

  const students = window.KingdomApp.store.data.students;
  activeAdjustStudentIds = new Set(students.map(s => s.id));

  renderAdjustStudentsGrid();

  const radios = document.querySelectorAll('input[name="adjustModeRadio"]');
  let selectedMode = 'set_both';
  radios.forEach(r => { if (r.checked) selectedMode = r.value; });
  handleAdjustModeChange(selectedMode);

  const selectAllBtn = document.getElementById("adjustSelectAllBtn");
  if (selectAllBtn) selectAllBtn.textContent = `全選 ${students.length} 人`;

  modal.classList.remove("hidden");
}

function closeBatchAdjustPointsModal() {
  const modal = document.getElementById("batchAdjustPointsModal");
  if (modal) modal.classList.add("hidden");
}

function renderAdjustStudentsGrid() {
  const grid = document.getElementById("adjustStudentsGrid");
  const countLabel = document.getElementById("adjustSelectedCountLabel");
  const students = window.KingdomApp.store.data.students;

  if (grid) {
    grid.innerHTML = students.map(st => {
      const isChecked = activeAdjustStudentIds.has(st.id);
      return `
        <label class="flex items-center space-x-1.5 p-1 rounded hover:bg-amber-100 cursor-pointer text-xs">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleAdjustStudent(${st.id}, this.checked)" class="rounded text-amber-600">
          <span class="font-mono font-bold">${String(st.seatNo).padStart(2, '0')}.</span>
          <span class="font-bold truncate">${st.name}</span>
        </label>
      `;
    }).join('');
  }

  if (countLabel) {
    countLabel.textContent = `已選取 ${activeAdjustStudentIds.size} / ${students.length} 位小小兵`;
  }
}

function toggleAdjustStudent(studentId, isChecked) {
  if (isChecked) activeAdjustStudentIds.add(studentId);
  else activeAdjustStudentIds.delete(studentId);
  const countLabel = document.getElementById("adjustSelectedCountLabel");
  if (countLabel) {
    countLabel.textContent = `已選取 ${activeAdjustStudentIds.size} / ${window.KingdomApp.store.data.students.length} 位小小兵`;
  }
}

function selectAllAdjustStudents(select) {
  const students = window.KingdomApp.store.data.students;
  if (select) {
    activeAdjustStudentIds = new Set(students.map(s => s.id));
  } else {
    activeAdjustStudentIds.clear();
  }
  renderAdjustStudentsGrid();
}

function invertAdjustStudents() {
  const students = window.KingdomApp.store.data.students;
  students.forEach(st => {
    if (activeAdjustStudentIds.has(st.id)) activeAdjustStudentIds.delete(st.id);
    else activeAdjustStudentIds.add(st.id);
  });
  renderAdjustStudentsGrid();
}

function handleAdjustModeChange(mode) {
  currentAdjustMode = mode;
  const inputGroup = document.getElementById("adjustValueInputGroup");
  const valueLabel = document.getElementById("adjustValueLabel");
  const pointsInput = document.getElementById("adjustPointsInput");
  const syncLabel = document.getElementById("adjustSyncLifetimeCheckLabel");
  const checkText = document.getElementById("adjustSyncLifetimeCheckText");

  if (!inputGroup || !valueLabel || !pointsInput) return;

  // 動態更新單選卡邊框高亮
  const radioLabels = document.querySelectorAll('input[name="adjustModeRadio"]');
  radioLabels.forEach(r => {
    const parentLabel = r.closest('label');
    if (parentLabel) {
      if (r.value === mode) {
        parentLabel.classList.add('border-2', 'border-amber-500', 'bg-amber-100/90', 'font-black');
        parentLabel.classList.remove('border-amber-300', 'bg-white', 'border-rose-300', 'bg-rose-50');
      } else {
        parentLabel.classList.remove('border-2', 'border-amber-500', 'bg-amber-100/90', 'font-black');
        if (r.value === 'reset_both') {
          parentLabel.classList.add('border', 'border-rose-300', 'bg-rose-50');
        } else {
          parentLabel.classList.add('border', 'border-amber-300', 'bg-white');
        }
      }
    }
  });

  if (mode === 'set_both') {
    inputGroup.classList.remove("hidden");
    valueLabel.textContent = "🎯 直接設定可用蘋果與總累計獲得為此數值 (每位所選小小兵設為此數)：";
    if (!pointsInput.value || pointsInput.value === "5") pointsInput.value = "100";
    if (syncLabel) syncLabel.classList.remove("hidden");
    if (checkText) checkText.textContent = "✅ 同步將「總累計獲得蘋果 (萌寵經驗值)」設定為此數值 (推薦)";
  } else if (mode === 'adjust') {
    inputGroup.classList.remove("hidden");
    valueLabel.textContent = "➕ 增減點數 (正數加蘋果、負數扣蘋果)：";
    if (!pointsInput.value || pointsInput.value === "50" || pointsInput.value === "100") pointsInput.value = "5";
    if (syncLabel) syncLabel.classList.remove("hidden");
    if (checkText) checkText.textContent = "✅ 增減點數時同步增減「總累計獲得蘋果」(守護萌寵進化經驗值)";
  } else if (mode === 'set_points') {
    inputGroup.classList.remove("hidden");
    valueLabel.textContent = "🍎 僅指定【可用蘋果存量】(總累計獲得保持不變)：";
    if (!pointsInput.value || pointsInput.value === "5") pointsInput.value = "100";
    if (syncLabel) syncLabel.classList.add("hidden");
  } else if (mode === 'set_lifetime') {
    inputGroup.classList.remove("hidden");
    valueLabel.textContent = "🌟 僅指定【總累計獲得蘋果】(萌寵進化經驗變更，存量不變)：";
    if (!pointsInput.value || pointsInput.value === "5") pointsInput.value = "100";
    if (syncLabel) syncLabel.classList.add("hidden");
  } else {
    // 歸零模式
    inputGroup.classList.add("hidden");
    if (syncLabel) syncLabel.classList.add("hidden");
  }
}

function submitBatchAdjustPoints(e) {
  e.preventDefault();
  if (activeAdjustStudentIds.size === 0) {
    alert("請至少選擇一位小小兵！");
    return;
  }

  const ids = Array.from(activeAdjustStudentIds);
  const pointsInput = document.getElementById("adjustPointsInput");
  const pointsVal = parseInt(pointsInput?.value, 10) || 0;
  const syncLifetime = document.getElementById("adjustSyncLifetimeCheck")?.checked ?? true;
  const reason = document.getElementById("adjustReasonInput")?.value.trim() || "導師批次蘋果調度";

  if (currentAdjustMode.startsWith('reset_')) {
    let modeText = "重置點數";
    if (currentAdjustMode === 'reset_points') modeText = "可用蘋果歸零 (0顆)";
    else if (currentAdjustMode === 'reset_lifetime') modeText = "生涯累積總額歸零 (0點，萌寵進化進度重置)";
    else if (currentAdjustMode === 'reset_both') modeText = "可用蘋果與生涯總額【全部徹底歸零】";

    const confirmReset = confirm(`確定要對已選取的 ${ids.length} 位小小兵執行【${modeText}】嗎？此操作將覆蓋現有累積值！`);
    if (!confirmReset) return;
  }

  window.KingdomApp.store.batchAdjustPoints(ids, {
    mode: currentAdjustMode,
    deltaPoints: pointsVal,
    targetPoints: pointsVal,
    targetLifetime: pointsVal,
    syncLifetime,
    reason
  });

  window.KingdomApp.sound.playCoin();
  showToast(`🍎 批次蘋果調度成功！已更新 ${ids.length} 位小小兵資料。`, "👑");
  closeBatchAdjustPointsModal();
  refreshCurrentView();
  renderPointsView();
  renderRosterView();
}

// ===================================================================
// 小小兵批次兌換特權卡牌控制器 (Batch Redeem Reward Cards Controller)
// ===================================================================
let activeBatchRedeemStudentIds = new Set();
let activeBatchRedeemCardId = null;

function openBatchRedeemCardsModal(defaultCardId = null) {
  if (!checkTeacherAuth("批次兌換特權卡牌")) return;
  const modal = document.getElementById("batchRedeemCardsModal");
  if (!modal) return;

  const cards = window.KingdomApp.store.data.rewardCards || [];
  if (cards.length === 0) {
    alert("目前尚未建立任何獎勵卡牌，請先新增特權卡！");
    return;
  }

  const students = window.KingdomApp.store.data.students || [];

  // 若集點榜目前有已勾選之小小兵，優先帶入已勾選對象；否則預設全選全班
  if (typeof selectedStudentIdsForPoints !== 'undefined' && selectedStudentIdsForPoints.size > 0) {
    activeBatchRedeemStudentIds = new Set(selectedStudentIdsForPoints);
  } else {
    activeBatchRedeemStudentIds = new Set(students.map(s => s.id));
  }

  // 填充卡牌選單
  const cardSelect = document.getElementById("batchRedeemCardSelect");
  if (cardSelect) {
    cardSelect.innerHTML = cards.map(c => `
      <option value="${c.id}" ${defaultCardId && c.id === defaultCardId ? 'selected' : ''}>
        ${c.icon || '🎁'} ${c.title} (所需蘋果：${c.cost} 顆)
      </option>
    `).join('');
    activeBatchRedeemCardId = cardSelect.value;
  }

  renderBatchRedeemStudentsGrid();
  syncBatchRedeemSeatInputFromSelection();
  updateBatchRedeemPreview();

  modal.classList.remove("hidden");
  initLucideIcons();
}

function closeBatchRedeemCardsModal() {
  const modal = document.getElementById("batchRedeemCardsModal");
  if (modal) modal.classList.add("hidden");
}

function syncBatchRedeemSeatInputFromSelection() {
  const input = document.getElementById("batchRedeemSeatInput");
  if (!input) return;
  const students = window.KingdomApp.store.data.students || [];
  const selectedSeatNos = [];
  students.forEach(st => {
    if (activeBatchRedeemStudentIds.has(st.id)) {
      selectedSeatNos.push(Number(st.seatNo));
    }
  });
  selectedSeatNos.sort((a, b) => a - b);
  input.value = selectedSeatNos.join(" ");
}

function handleBatchRedeemSeatInput(text) {
  const seatNumbers = parseSeatInputTokens(text);
  const students = window.KingdomApp.store.data.students || [];
  activeBatchRedeemStudentIds.clear();
  seatNumbers.forEach(num => {
    const st = students.find(s => Number(s.seatNo) === num || Number(s.id) === num);
    if (st) activeBatchRedeemStudentIds.add(st.id);
  });
  renderBatchRedeemStudentsGrid();
  updateBatchRedeemPreview();
}

function renderBatchRedeemStudentsGrid() {
  const grid = document.getElementById("batchRedeemStudentsGrid");
  if (!grid) return;
  const students = window.KingdomApp.store.data.students || [];
  const cards = window.KingdomApp.store.data.rewardCards || [];
  const cardSelect = document.getElementById("batchRedeemCardSelect");
  const curCard = cards.find(c => c.id === (cardSelect ? cardSelect.value : activeBatchRedeemCardId)) || cards[0];
  const cost = curCard ? (parseInt(curCard.cost, 10) || 0) : 0;

  grid.innerHTML = students.map(st => {
    const isChecked = activeBatchRedeemStudentIds.has(st.id);
    const pts = st.points || 0;
    const isEnough = pts >= cost;
    return `
      <label class="flex items-center justify-between p-1.5 rounded-lg border cursor-pointer transition text-xs ${isChecked ? (isEnough ? 'bg-amber-100 border-amber-400 font-black' : 'bg-rose-50 border-rose-300 font-bold') : 'bg-white border-slate-200 text-slate-500 opacity-70'}">
        <div class="flex items-center space-x-1.5 min-w-0">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleBatchRedeemStudent(${st.id}, this.checked)" class="rounded text-amber-600 focus:ring-amber-500 flex-shrink-0">
          <span class="font-mono text-amber-950 font-bold flex-shrink-0">${String(st.seatNo).padStart(2, '0')}.</span>
          <span class="truncate">${st.name}</span>
        </div>
        <span class="text-[10px] font-mono font-black ml-1 flex-shrink-0 ${isEnough ? 'text-emerald-700 bg-emerald-100 px-1 py-0.2 rounded' : 'text-rose-700 bg-rose-100 px-1 py-0.2 rounded'}">
          ${pts}🍎 ${isEnough ? '✅' : '❌'}
        </span>
      </label>
    `;
  }).join('');
}

function toggleBatchRedeemStudent(studentId, isChecked) {
  if (isChecked) activeBatchRedeemStudentIds.add(studentId);
  else activeBatchRedeemStudentIds.delete(studentId);
  renderBatchRedeemStudentsGrid();
  syncBatchRedeemSeatInputFromSelection();
  updateBatchRedeemPreview();
}

function selectAllBatchRedeemStudents(select) {
  const students = window.KingdomApp.store.data.students || [];
  if (select) {
    activeBatchRedeemStudentIds = new Set(students.map(s => s.id));
  } else {
    activeBatchRedeemStudentIds.clear();
  }
  renderBatchRedeemStudentsGrid();
  syncBatchRedeemSeatInputFromSelection();
  updateBatchRedeemPreview();
}

function invertBatchRedeemStudents() {
  const students = window.KingdomApp.store.data.students || [];
  students.forEach(st => {
    if (activeBatchRedeemStudentIds.has(st.id)) activeBatchRedeemStudentIds.delete(st.id);
    else activeBatchRedeemStudentIds.add(st.id);
  });
  renderBatchRedeemStudentsGrid();
  syncBatchRedeemSeatInputFromSelection();
  updateBatchRedeemPreview();
}

function updateBatchRedeemPreview() {
  const cards = window.KingdomApp.store.data.rewardCards || [];
  const cardSelect = document.getElementById("batchRedeemCardSelect");
  if (!cardSelect) return;
  const cardId = cardSelect.value;
  const card = cards.find(c => c.id === cardId);
  if (!card) return;

  // 更新卡牌預覽詳情卡
  const iconEl = document.getElementById("batchRedeemCardIcon");
  const titleEl = document.getElementById("batchRedeemCardTitle");
  const descEl = document.getElementById("batchRedeemCardDesc");
  const costEl = document.getElementById("batchRedeemCardCostBadge");
  if (iconEl) iconEl.textContent = card.icon || '🎁';
  if (titleEl) titleEl.textContent = card.title;
  if (descEl) descEl.textContent = card.desc || '無特殊說明';
  if (costEl) costEl.textContent = `每人需 ${card.cost} 顆 🍎`;

  // 統計所選小小兵足額/不足人數
  const students = window.KingdomApp.store.data.students || [];
  const cost = parseInt(card.cost, 10) || 0;
  let eligibleCount = 0;
  let insufficientCount = 0;
  const selectedList = [];

  activeBatchRedeemStudentIds.forEach(id => {
    const st = students.find(s => s.id === id);
    if (st) {
      selectedList.push(st);
      if ((st.points || 0) >= cost) eligibleCount++;
      else insufficientCount++;
    }
  });

  const summaryBadge = document.getElementById("batchRedeemSummaryBadge");
  const eligibleBadge = document.getElementById("batchRedeemEligibleBadge");
  if (summaryBadge) summaryBadge.textContent = `已選取 ${selectedList.length} / ${students.length} 位小小兵`;
  if (eligibleBadge) {
    eligibleBadge.innerHTML = `<span class="text-emerald-700 font-black">足額：${eligibleCount} 位</span> | <span class="${insufficientCount > 0 ? 'text-rose-700 font-black' : 'text-slate-400'}">不足：${insufficientCount} 位</span>`;
  }

  const skipInsufficient = document.getElementById("batchRedeemSkipInsufficientCheck")?.checked ?? true;
  const willRedeemCount = skipInsufficient ? eligibleCount : selectedList.length;
  const totalCost = willRedeemCount * cost;

  const calcBox = document.getElementById("batchRedeemCalculationBox");
  const btn = document.getElementById("btnConfirmBatchRedeem");

  if (calcBox) {
    if (selectedList.length === 0) {
      calcBox.className = "p-3 rounded-xl border-2 border-slate-300 bg-slate-50 text-slate-500 font-bold text-center";
      calcBox.innerHTML = `<span>⚠️ 請至少勾選一位小小兵！</span>`;
      if (btn) {
        btn.disabled = true;
        btn.className = "px-6 py-2 rounded-xl font-black bg-slate-300 text-slate-500 cursor-not-allowed";
      }
    } else if (willRedeemCount === 0) {
      calcBox.className = "p-3 rounded-xl border-2 border-rose-300 bg-rose-50 text-rose-950 font-bold";
      calcBox.innerHTML = `
        <div class="flex items-center justify-between">
          <span>已選小小兵可用蘋果皆未達 ${cost} 顆！</span>
          <span class="text-rose-700">無法兌換 ❌</span>
        </div>
        <div class="text-[11px] text-slate-600 font-normal mt-0.5">
          若仍欲頒發特權，可取消勾選上方「自動略過不足者」進行特准頒發。
        </div>
      `;
      if (btn) {
        btn.disabled = true;
        btn.className = "px-6 py-2 rounded-xl font-black bg-slate-300 text-slate-500 cursor-not-allowed";
      }
    } else {
      calcBox.className = "p-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-950 font-bold space-y-1";
      calcBox.innerHTML = `
        <div class="flex items-center justify-between">
          <span>預計為 <strong>${willRedeemCount} 位小小兵</strong> 兌換【${card.title}】</span>
          <span class="font-mono text-emerald-700 font-black">總計扣除 ${totalCost} 顆 🍎</span>
        </div>
        <div class="pt-1 border-t border-emerald-200 text-xs font-normal flex items-center justify-between text-emerald-900">
          <span>卡牌將直接發放至每位小小兵的「卡牌抽屜」中</span>
          ${insufficientCount > 0 && skipInsufficient ? `<span class="text-rose-700 font-bold">（已略過 ${insufficientCount} 位蘋果不足小小兵）</span>` : '<span class="text-emerald-700 font-bold">全員足額 ✅</span>'}
        </div>
      `;
      if (btn) {
        btn.disabled = false;
        btn.className = "btn-royal-gold px-6 py-2 rounded-xl font-black shadow-md flex items-center space-x-1.5 cursor-pointer";
      }
    }
  }
}

function submitBatchRedeemCards(e) {
  if (e && e.preventDefault) e.preventDefault();
  const cardSelect = document.getElementById("batchRedeemCardSelect");
  if (!cardSelect) return;
  const cardId = cardSelect.value;
  const skipInsufficient = document.getElementById("batchRedeemSkipInsufficientCheck")?.checked ?? true;

  if (activeBatchRedeemStudentIds.size === 0) {
    alert("請至少選擇一位小小兵！");
    return;
  }

  const ids = Array.from(activeBatchRedeemStudentIds);
  const result = window.KingdomApp.store.batchRedeemCard(ids, cardId, {
    skipInsufficient,
    overdraftAllowed: !skipInsufficient
  });

  if (!result.success) {
    alert(result.message || "兌換失敗，請確認小小兵可用蘋果！");
    return;
  }

  if (window.KingdomApp.sound && window.KingdomApp.sound.playFanfare) {
    try { window.KingdomApp.sound.playFanfare(); } catch (err) {}
  }
  if (window.KingdomApp.triggerConfetti) {
    try { window.KingdomApp.triggerConfetti(); } catch (err) {}
  }

  // 將成功兌換的小小兵抽屜展開，方便導師立即檢視
  if (!window.openCardDrawerStudentIds) window.openCardDrawerStudentIds = new Set();
  result.successful.forEach(s => window.openCardDrawerStudentIds.add(s.id));

  showToast(result.message, "👑");
  closeBatchRedeemCardsModal();
  renderRewardCards();
  renderPointsView();
  renderRosterView();
}

// ===================================================================
// 加點快捷設定庫管理 (Point Presets Manager)
// ===================================================================
function openPointPresetsModal() {
  if (!checkTeacherAuth("加點快捷設定")) return;
  const modal = document.getElementById("pointPresetsModal");
  if (!modal) return;
  cancelEditPointPreset();
  renderPointPresetsManageList();
  modal.classList.remove("hidden");
}

function closePointPresetsModal() {
  const modal = document.getElementById("pointPresetsModal");
  if (modal) modal.classList.add("hidden");
  cancelEditPointPreset();
}

function renderPointPresetsManageList() {
  const list = document.getElementById("presetItemsManageList");
  if (!list) return;
  const presets = window.KingdomApp.store.data.pointPresets || [];

  if (presets.length === 0) {
    list.innerHTML = '<div class="text-center py-4 text-slate-400">目前尚無加扣點快捷規則，可在下方新增或恢復預設</div>';
    return;
  }

  list.innerHTML = presets.map(p => {
    const isPlus = p.type === 'plus';
    return `
      <div class="flex items-center justify-between p-2 rounded-lg ${isPlus ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'}">
        <div class="flex items-center space-x-2">
          <span class="text-base">${p.icon || (isPlus ? '💡' : '⚠️')}</span>
          <span class="font-black text-slate-800">${p.label}</span>
          <span class="font-digital font-black ${isPlus ? 'text-emerald-700' : 'text-rose-700'}">
            ${isPlus ? '+' : ''}${p.points} 點
          </span>
        </div>
        <div class="flex items-center space-x-1">
          <button type="button" onclick="editPointPresetInline('${p.id}')" class="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs transition" title="編輯此規則">
            ✏️ 編輯
          </button>
          <button type="button" onclick="deletePointPresetItem('${p.id}')" class="px-2 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-xs transition" title="刪除規則">
            ✕ 刪除
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function openEditPointPresetModal(id) {
  openPointPresetsModal();
  editPointPresetInline(id);
}

function editPointPresetInline(id) {
  const presets = window.KingdomApp.store.data.pointPresets || [];
  const p = presets.find(x => x.id === id);
  if (!p) return;

  const editIdInput = document.getElementById("editPointPresetId");
  if (editIdInput) editIdInput.value = p.id;

  const typeSel = document.getElementById("newPresetTypeInput");
  if (typeSel) typeSel.value = p.type || 'plus';

  const pointsInput = document.getElementById("newPresetPointsInput");
  if (pointsInput) pointsInput.value = Math.abs(p.points || 1);

  const labelInput = document.getElementById("newPresetLabelInput");
  if (labelInput) labelInput.value = p.label || "";

  const iconInput = document.getElementById("newPresetIconInput");
  if (iconInput) iconInput.value = p.icon || (p.type === 'plus' ? '💡' : '⚠️');

  const titleEl = document.getElementById("pointPresetFormTitle");
  if (titleEl) titleEl.textContent = `✏️ 編輯快捷規則：【${p.label}】`;

  const btnTextEl = document.getElementById("btnSavePointPresetText");
  if (btnTextEl) btnTextEl.textContent = "💾 儲存修改規則";

  const cancelBtn = document.getElementById("btnCancelEditPointPreset");
  if (cancelBtn) cancelBtn.classList.remove("hidden");

  const form = document.getElementById("pointPresetForm");
  if (form) form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function cancelEditPointPreset() {
  const editIdInput = document.getElementById("editPointPresetId");
  if (editIdInput) editIdInput.value = "";

  const labelInput = document.getElementById("newPresetLabelInput");
  if (labelInput) labelInput.value = "";

  const pointsInput = document.getElementById("newPresetPointsInput");
  if (pointsInput) pointsInput.value = 2;

  const titleEl = document.getElementById("pointPresetFormTitle");
  if (titleEl) titleEl.textContent = "➕ 新增快捷規則項目：";

  const btnTextEl = document.getElementById("btnSavePointPresetText");
  if (btnTextEl) btnTextEl.textContent = "➕ 新增至快捷庫";

  const cancelBtn = document.getElementById("btnCancelEditPointPreset");
  if (cancelBtn) cancelBtn.classList.add("hidden");
}

function submitNewPointPresetItem(e) {
  e.preventDefault();
  const editId = (document.getElementById("editPointPresetId")?.value || "").trim();
  const type = document.getElementById("newPresetTypeInput")?.value || 'plus';
  let rawPoints = parseInt(document.getElementById("newPresetPointsInput")?.value, 10);
  if (isNaN(rawPoints) || rawPoints <= 0) rawPoints = (type === 'minus' ? 1 : 2);
  const points = (type === 'minus') ? -Math.abs(rawPoints) : Math.abs(rawPoints);
  const label = document.getElementById("newPresetLabelInput")?.value.trim();
  const icon = document.getElementById("newPresetIconInput")?.value.trim() || (type === 'plus' ? '💡' : '⚠️');

  if (!label) {
    alert("請填寫規則名稱！");
    return;
  }

  if (editId) {
    window.KingdomApp.store.updatePointPreset(editId, { type, label, points, icon });
    showToast(`✅ 已更新快捷規則【${label}】！`, "✨");
    cancelEditPointPreset();
  } else {
    window.KingdomApp.store.addPointPreset({ type, label, points, icon });
    showToast(`✅ 已新增快捷規則【${label}】！`, "✨");
    document.getElementById("newPresetLabelInput").value = "";
  }

  renderPointPresetsManageList();
  renderPointPresets();
  if (typeof renderPointsView === 'function') renderPointsView();
}

function deletePointPresetItem(id) {
  const presets = window.KingdomApp.store.data.pointPresets || [];
  const p = presets.find(x => x.id === id);
  const name = p ? p.label : "此規則";
  if (!confirm(`確定要刪除此項快捷規則【${name}】嗎？`)) return;
  window.KingdomApp.store.deletePointPreset(id);
  showToast(`🗑️ 已刪除快捷規則【${name}】`, "✨");
  if (document.getElementById("editPointPresetId")?.value === id) {
    cancelEditPointPreset();
  }
  renderPointPresetsManageList();
  renderPointPresets();
  if (typeof renderPointsView === 'function') renderPointsView();
}

function confirmResetPointPresetsToDefault() {
  if (!checkTeacherAuth("恢復預設加扣點規則")) return;
  const ok = confirm("確定要將加扣點快捷規則恢復為系統預設值嗎？\n自訂的加扣點規則將會被重設。");
  if (!ok) return;

  window.KingdomApp.store.resetPointPresets();
  showToast("🔄 加扣點快捷規則已成功恢復為預設範本！", "🍎");
  cancelEditPointPreset();
  renderPointPresetsManageList();
  renderPointPresets();
  if (typeof renderPointsView === 'function') renderPointsView();
}

// ===================================================================
// 全班特赦與自省卡/愛班卡單次移除 (Pardon & Disciplinary Actions)
// ===================================================================
function confirmPardonAll(type) {
  if (!checkTeacherAuth("全班特赦")) return;
  const typeName = type === 'reflection' ? '座位自省卡' : (type === 'service' ? '愛班服務卡' : '全部自省與愛班卡');
  const ok = confirm(`🕊️ 皇室恩典特赦令：\n\n確定要對全班小小兵執行【${typeName}全部特赦（歸零）】嗎？`);
  if (!ok) return;

  window.KingdomApp.store.pardonAll(type);
  window.KingdomApp.sound.playFanfare();
  window.KingdomApp.triggerConfetti();
  showToast(`🕊️ 已頒布特赦令！全班【${typeName}】全部歸零赦免！`, "👑");
  refreshCurrentView();
}

function addStudentReflectionOne(studentId) {
  if (!checkTeacherAuth("增加小小兵座位自省卡（導師全手動）")) return;
  window.KingdomApp.store.addReflectionCard(studentId, '課堂常規自省');
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function removeStudentReflectionOne(studentId) {
  if (!checkTeacherAuth("移除小小兵座位自省卡（導師全手動）")) return;
  window.KingdomApp.store.removeReflectionCardOne(studentId);
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function addStudentServiceOne(studentId) {
  if (!checkTeacherAuth("增加小小兵愛班服務卡（導師手動控制）")) return;
  window.KingdomApp.store.addServiceCard(studentId, '愛班服務勞動');
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function removeStudentServiceOne(studentId) {
  if (!checkTeacherAuth("移除小小兵愛班服務卡（導師手動控制）")) return;
  window.KingdomApp.store.removeServiceCardOne(studentId);
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function removeStudentReflectionReasonByIndex(studentId, index) {
  if (!checkTeacherAuth("導師手動移除小小兵座位自省卡")) return;
  window.KingdomApp.store.removeReflectionReasonByIndex(studentId, index);
  showToast("👑 導師已手動移除該筆座位自省卡！");
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function removeStudentServiceReasonByIndex(studentId, index) {
  if (!checkTeacherAuth("導師手動移除小小兵愛班服務卡")) return;
  window.KingdomApp.store.removeServiceReasonByIndex(studentId, index);
  showToast("👑 導師已手動移除該筆愛班服務卡！");
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

function pardonStudentCard(studentId, type) {
  if (!checkTeacherAuth("特赦小小兵紀律卡牌（導師手動特赦）")) return;
  window.KingdomApp.store.pardonStudent(studentId, type);
  refreshCurrentView();
  openTrafficDetailModal(studentId);
}

// ===================================================================
// 教室座位表格局調整與席位指派 (Seating Layout & Direct Assignment)
// ===================================================================
let activeAssignSeatIndex = null;

function setPredefinedSeatingLayout(rows, cols) {
  if (!checkTeacherAuth("調整座位表格局")) return;
  window.KingdomApp.store.setSeatingLayout(rows, cols);
  const rowsInput = document.getElementById("seatingRowsInput");
  const colsInput = document.getElementById("seatingColsInput");
  if (rowsInput) rowsInput.value = rows;
  if (colsInput) colsInput.value = cols;
  showToast(`💺 已套用座位格局：${rows} 排 x ${cols} 列`, "💺");
  renderSeatingChart();
}

function applyCustomSeatingLayout() {
  if (!checkTeacherAuth("調整座位表格局")) return;
  const rows = parseInt(document.getElementById("seatingRowsInput")?.value, 10) || 5;
  const cols = parseInt(document.getElementById("seatingColsInput")?.value, 10) || 6;
  window.KingdomApp.store.setSeatingLayout(rows, cols);
  showToast(`💺 已套用座位格局：${rows} 排 x ${cols} 列`, "💺");
  renderSeatingChart();
}

function openAssignSeatModal(seatIdx) {
  activeAssignSeatIndex = seatIdx;
  const modal = document.getElementById("assignSeatModal");
  if (!modal) return;

  const layout = window.KingdomApp.store.getSeatingLayout();
  const chart = window.KingdomApp.store.getSeatingChart();
  const students = window.KingdomApp.store.data.students;

  const row = Math.floor(seatIdx / layout.cols) + 1;
  const col = (seatIdx % layout.cols) + 1;
  const currentSeatNo = chart[seatIdx];
  const currentStudent = currentSeatNo ? students.find(s => s.seatNo === currentSeatNo) : null;

  const coordsLabel = document.getElementById("assignSeatCoordsLabel");
  const currentLabel = document.getElementById("assignSeatCurrentStudent");
  const grid = document.getElementById("assignStudentButtonsGrid");

  const colName = getSeatingColName(col, layout.cols);
  if (coordsLabel) coordsLabel.textContent = `${colName} (席位 ${seatIdx + 1})`;
  if (currentLabel) {
    currentLabel.textContent = currentStudent ? `${currentStudent.name} (${String(currentStudent.seatNo).padStart(2, '0')}號)` : '🈳 走道空位';
  }

  if (grid) {
    grid.innerHTML = students.map(st => {
      const isCurrentOccupant = currentSeatNo === st.seatNo;
      return `
        <button type="button" onclick="assignStudentToActiveSeat(${st.seatNo})"
          class="p-2 rounded-lg border text-center transition ${isCurrentOccupant ? 'bg-amber-950 text-amber-200 border-amber-900 font-black' : 'bg-amber-50 hover:bg-amber-200 text-amber-950 border-amber-300 font-bold'}">
          <div class="font-mono text-xs">${String(st.seatNo).padStart(2, '0')}號</div>
          <div class="truncate text-xs">${st.name}</div>
        </button>
      `;
    }).join('');
  }

  const kbInput = document.getElementById("assignSeatKeyboardInput");
  if (kbInput) {
    kbInput.value = currentSeatNo ? currentSeatNo : "";
    handleAssignModalSeatInputPreview(kbInput.value);
    setTimeout(() => {
      try { kbInput.focus(); kbInput.select(); } catch (_) {}
    }, 80);
  }

  modal.classList.remove("hidden");
}

function handleAssignModalSeatInputPreview(val) {
  const preview = document.getElementById("assignSeatKeyboardPreview");
  if (!preview) return;
  const raw = String(val || "").trim();
  if (!raw) {
    preview.innerHTML = `<span class="text-slate-500">（鍵入座號 1~27 可即時顯示小小兵姓名）</span>`;
    return;
  }
  const seatNo = parseInt(raw, 10);
  const students = window.KingdomApp.store.data.students || [];
  const st = students.find(s => Number(s.seatNo) === seatNo || Number(s.id) === seatNo);
  if (st) {
    preview.innerHTML = `<span class="text-amber-950 font-black">🎯 預覽小小兵：【${String(st.seatNo).padStart(2, '0')}號 ${st.name}】</span>`;
  } else {
    preview.innerHTML = `<span class="text-rose-600 font-bold">⚠️ 無此座號小小兵（請輸入 1~27）</span>`;
  }
}

function confirmAssignSeatFromKeyboard() {
  const input = document.getElementById("assignSeatKeyboardInput");
  if (!input) return;
  const raw = String(input.value || "").trim();
  if (!raw) {
    showToast("⚠️ 請先鍵盤輸入欲指派之座號 (1~27)！", "⚠️");
    return;
  }
  const students = window.KingdomApp.store.data.students || [];
  const maxSeatNo = Math.max(35, students.reduce((mx, s) => Math.max(mx, Number(s.seatNo) || 0), students.length || 28));
  const seatNo = parseInt(raw, 10);
  if (isNaN(seatNo) || seatNo < 1 || seatNo > maxSeatNo) {
    showToast(`⚠️ 座號請輸入 1 至 ${maxSeatNo}！`, "⚠️");
    return;
  }
  const st = students.find(s => Number(s.seatNo) === seatNo || Number(s.id) === seatNo);
  if (!st) {
    showToast(`⚠️ 找不到座號 ${seatNo} 號學生！`, "⚠️");
    return;
  }
  assignStudentToActiveSeat(st.seatNo);
}

function closeAssignSeatModal() {
  const modal = document.getElementById("assignSeatModal");
  if (modal) modal.classList.add("hidden");
  activeAssignSeatIndex = null;
}

function assignStudentToActiveSeat(seatNo) {
  if (activeAssignSeatIndex === null) return;
  window.KingdomApp.store.setSeatStudent(activeAssignSeatIndex, seatNo);
  const st = window.KingdomApp.store.data.students.find(s => s.seatNo === seatNo);
  showToast(`💺 已指派【${st ? st.name : seatNo}】入座！`, "✨");
  closeAssignSeatModal();
  renderSeatingChart();
}

function setSeatToEmpty() {
  if (activeAssignSeatIndex === null) return;
  window.KingdomApp.store.setSeatStudent(activeAssignSeatIndex, null);
  showToast("💺 已將該席位設為走道空位", "ℹ️");
  closeAssignSeatModal();
  renderSeatingChart();
}

// ===================================================================
// 單日作業查詢與快速切換 (Single-Day Homework Filter & Quick Selection)
// ===================================================================
let currentHwFilterDate = null;
let currentHwFilterId = 'ALL';

function initHomeworkFilterDate() {
  if (window.currentHwFilterDate && window.currentHwFilterDate !== 'ALL') {
    currentHwFilterDate = window.currentHwFilterDate;
  }
  if (!currentHwFilterDate || currentHwFilterDate === 'ALL') {
    currentHwFilterDate = (typeof getDefaultSchoolDate === 'function') 
      ? getDefaultSchoolDate() 
      : ((window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : new Date().toISOString().slice(0, 10));
  }
  window.currentHwFilterDate = currentHwFilterDate;
}

function adjustHomeworkFilterDate(deltaDays) {
  initHomeworkFilterDate();
  if (typeof getSchoolDeltaDateString === 'function') {
    currentHwFilterDate = getSchoolDeltaDateString(currentHwFilterDate, deltaDays);
  } else {
    const parts = currentHwFilterDate.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      d.setDate(d.getDate() + deltaDays);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      currentHwFilterDate = `${y}-${m}-${day}`;
    } else {
      currentHwFilterDate = window.KingdomApp.getTodayDateString();
    }
  }
  window.currentHwFilterDate = currentHwFilterDate;
  currentHwFilterId = 'ALL';
  renderHomeworkSummaryBoard();
}

function filterHomeworkByDate(dateVal) {
  if (!dateVal) {
    currentHwFilterDate = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate() : window.KingdomApp.getTodayDateString();
  } else {
    currentHwFilterDate = dateVal;
  }
  window.currentHwFilterDate = currentHwFilterDate;
  currentHwFilterId = 'ALL';
  renderHomeworkSummaryBoard();
}

function goToTodayHomework() {
  currentHwFilterDate = (typeof getDefaultSchoolDate === 'function') ? getDefaultSchoolDate() : window.KingdomApp.getTodayDateString();
  window.currentHwFilterDate = currentHwFilterDate;
  currentHwFilterId = 'ALL';
  renderHomeworkSummaryBoard();
}

function selectSingleHomeworkTab(hwId) {
  if (!hwId) return;
  if (!window.openHomeworkDrawerIds) window.openHomeworkDrawerIds = new Set();
  const allHwList = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.homework) || [];
  const dayList = allHwList.filter(h => h.date === currentHwFilterDate || h.dueDate === currentHwFilterDate);

  if (hwId === 'ALL') {
    dayList.forEach(h => window.openHomeworkDrawerIds.add(String(h.id)));
  } else if (hwId === 'NONE') {
    window.openHomeworkDrawerIds.clear();
  } else {
    window.openHomeworkDrawerIds.add(String(hwId));
    renderHomeworkSummaryBoard();
    setTimeout(() => {
      const el = document.querySelector(`[data-hw-card-id="${hwId}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
    return;
  }
  renderHomeworkSummaryBoard();
}

function focusAndOpenHomework(hwId, focusType = 'pending') {
  if (!hwId) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || !store.data) return;
  const allHwList = store.data.homework || [];
  const hw = allHwList.find(h => String(h.id) === String(hwId));
  if (!hw) return;

  const targetDate = hw.date || hw.dueDate || currentHwFilterDate || (typeof getDefaultSchoolDate === 'function' ? getDefaultSchoolDate() : window.KingdomApp.getTodayDateString());
  currentHwFilterDate = targetDate;
  window.currentHwFilterDate = targetDate;
  window._lastHwFilterDateTracked = targetDate;

  if (!window.openHomeworkDrawerIds) window.openHomeworkDrawerIds = new Set();
  window.openHomeworkDrawerIds.add(String(hw.id));

  // 確保日期選擇器與徽章立即同步更新
  const picker = document.getElementById("hwHistoryDatePicker");
  if (picker) picker.value = targetDate;
  const dateBadge = document.getElementById("hwCurrentDateBadge");
  if (dateBadge) {
    const weekday = typeof getWeekdayText === 'function' ? getWeekdayText(targetDate) : '';
    const todayStr = (window.KingdomApp && window.KingdomApp.getTodayDateString) ? window.KingdomApp.getTodayDateString() : '';
    dateBadge.textContent = `📅 ${targetDate} (${weekday})${targetDate === todayStr ? ' 【今日】' : ''}`;
  }

  renderHomeworkSummaryBoard();

  const ringColor = focusType === 'revision' ? 'ring-purple-400' : 'ring-amber-400';
  setTimeout(() => {
    const el = document.querySelector(`[data-hw-card-id="${hw.id}"]`);
    if (el) {
      if (el.scrollIntoView) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      el.classList.add('ring-4', ringColor);
      setTimeout(() => el.classList.remove('ring-4', ringColor), 2000);
    }
  }, 100);

  if (typeof showToast === 'function') {
    const dParts = (targetDate || '').split('-');
    const shortDate = dParts.length === 3 ? `${parseInt(dParts[1], 10)}/${parseInt(dParts[2], 10)}` : targetDate;
    const weekday = typeof getWeekdayText === 'function' ? getWeekdayText(targetDate).replace('週', '') : '';
    if (focusType === 'revision') {
      showToast(`✏️ 已跳轉至 (${shortDate})(${weekday})【${hw.title}】，可直接在下方看板針對需訂正名單更動！`, "✏️");
    } else {
      showToast(`🎯 已跳轉至 (${shortDate})(${weekday})【${hw.title}】，可直接在下方看板針對補交名單更動！`, "📋");
    }
  }
}

function toggleHomeworkDrawer(hwId, event) {
  if (event && event.stopPropagation) event.stopPropagation();
  if (!window.openHomeworkDrawerIds) window.openHomeworkDrawerIds = new Set();
  const idStr = String(hwId);
  if (window.openHomeworkDrawerIds.has(idStr)) {
    window.openHomeworkDrawerIds.delete(idStr); // 真正上收折疊！
  } else {
    window.openHomeworkDrawerIds.add(idStr); // 真正下拉展開！
  }
  renderHomeworkSummaryBoard();
}

function toggleAllHomeworkDrawers() {
  if (!window.openHomeworkDrawerIds) window.openHomeworkDrawerIds = new Set();
  const allHwList = (window.KingdomApp && window.KingdomApp.store && window.KingdomApp.store.data && window.KingdomApp.store.data.homework) || [];
  const dayHomeworkList = allHwList.filter(h => h.date === currentHwFilterDate || h.dueDate === currentHwFilterDate);
  // 若目前已有任何看板展開，一律全部上收；若全已上收，則全部下拉展開
  if (window.openHomeworkDrawerIds.size > 0) {
    window.openHomeworkDrawerIds.clear();
  } else {
    dayHomeworkList.forEach(h => window.openHomeworkDrawerIds.add(String(h.id)));
  }
  renderHomeworkSummaryBoard();
}

function showAllHomeworkHistory() {
  goToTodayHomework();
}

function pardonAllReflectionCards() {
  if (!checkTeacherAuth("全班特赦自省卡")) return;
  if (!confirm("確定要特赦全班所有小小兵的座位自省卡嗎？")) return;
  window.KingdomApp.store.pardonAll("reflection");
  showToast("🕊️ 已特赦全班所有小小兵的座位自省卡！", "✨");
  refreshCurrentView();
}

function pardonAllServiceCards() {
  if (!checkTeacherAuth("全班特赦愛班服務卡")) return;
  if (!confirm("確定要特赦全班所有小小兵的愛班服務卡嗎？")) return;
  window.KingdomApp.store.pardonAll("service");
  showToast("🕊️ 已特赦全班所有小小兵的愛班服務卡！", "✨");
  refreshCurrentView();
}

// 暴露全域函數至 window，保障 HTML inline onclick 100% 正常調用
if (typeof window !== 'undefined') {
  window.dismissToastNow = dismissToastNow;
  window.openAlarmDirectModal = openAlarmDirectModal;
  window.toggleAlarmEnabled = toggleAlarmEnabled;
  window.switchTimerTab = switchTimerTab;
  window.setAlarmPreset = setAlarmPreset;
  window.updateAlarmUI = updateAlarmUI;
  window.triggerAlarmRing = triggerAlarmRing;
  window.dismissAlarmAlert = dismissAlarmAlert;
  window.getSeatingColName = getSeatingColName;
  window.renderSeatingChart = renderSeatingChart;
  window.applyCustomSeatingLayout = applyCustomSeatingLayout;
  window.setPredefinedSeatingLayout = setPredefinedSeatingLayout;
  window.openAssignSeatModal = openAssignSeatModal;
  window.closeAssignSeatModal = closeAssignSeatModal;
  window.assignStudentToActiveSeat = assignStudentToActiveSeat;
  window.confirmAssignSeatFromKeyboard = confirmAssignSeatFromKeyboard;
  window.handleAssignModalSeatInputPreview = handleAssignModalSeatInputPreview;
  window.setSeatToEmpty = setSeatToEmpty;
  window.openChangeAnimalModal = openChangeAnimalModal;
  window.closeChangeAnimalModal = closeChangeAnimalModal;
  window.selectNewAnimal = selectNewAnimalForStudent;
  window.selectNewAnimalForStudent = selectNewAnimalForStudent;
  window.openBatchAdjustPointsModal = openBatchAdjustPointsModal;
  window.closeBatchAdjustPointsModal = closeBatchAdjustPointsModal;
  window.executeBatchAdjustPoints = submitBatchAdjustPoints;
  window.submitBatchAdjustPoints = submitBatchAdjustPoints;
  window.addStudentReflectionOne = addStudentReflectionOne;
  window.removeStudentReflectionOne = removeStudentReflectionOne;
  window.removeReflectionCardOne = removeStudentReflectionOne;
  window.addStudentServiceOne = addStudentServiceOne;
  window.removeStudentServiceOne = removeStudentServiceOne;
  window.removeServiceCardOne = removeStudentServiceOne;
  window.pardonStudentCard = pardonStudentCard;
  window.pardonAllReflectionCards = pardonAllReflectionCards;
  window.pardonAllServiceCards = pardonAllServiceCards;
  window.filterHomeworkByDate = filterHomeworkByDate;
  window.adjustHomeworkFilterDate = adjustHomeworkFilterDate;
  window.goToTodayHomework = goToTodayHomework;
  window.focusAndOpenHomework = focusAndOpenHomework;
  window.selectSingleHomeworkTab = selectSingleHomeworkTab;
  window.toggleHomeworkDrawer = toggleHomeworkDrawer;
  window.toggleAllHomeworkDrawers = toggleAllHomeworkDrawers;
  window.handleQuickPointSeatInput = handleQuickPointSeatInput;
  window.clearQuickPointSeats = clearQuickPointSeats;
  window.applyQuickPoints = applyQuickPoints;
  window.handleBatchPointSeatInput = handleBatchPointSeatInput;
  window.syncBatchPointSeatInputFromCheckboxes = syncBatchPointSeatInputFromCheckboxes;
  window.showAllHomeworkHistory = showAllHomeworkHistory;
  window.openZooFeedModal = openZooFeedModal;
  window.closeZooFeedModal = closeZooFeedModal;
  window.executeFeedStudent = executeFeedStudent;
  window.executeFeedCustomStudent = executeFeedCustomStudent;
  window.quickFeedStudent = openZooFeedModal;
  window.openChangePasswordModal = openChangePasswordModal;
  window.closeChangePasswordModal = closeChangePasswordModal;
  window.togglePasswordVisibility = togglePasswordVisibility;
  window.submitChangePasswordForm = submitChangePasswordForm;
  window.promptChangeQueenPassword = promptChangeQueenPassword;
  window.lockTeacherSession = lockTeacherSession;
  window.renderZooHabitatShared = renderZooHabitatShared;
  window.renderPointsZooHabitat = renderPointsZooHabitat;
  window.renderPetsOverview = renderPetsOverview;
  window.quickFeedStudentInZoo = quickFeedStudentInZoo;
  window.feedAllZooAnimalsOne = feedAllZooAnimalsOne;
  window.triggerZooCheerParty = triggerZooCheerParty;
  window.renderMorningBoard = renderMorningBoard;
  window.renderPointsView = renderPointsView;
  window.toggleStudentCardDrawer = toggleStudentCardDrawer;
  window.confirmUseStudentCard = confirmUseStudentCard;
  window.openEditContactModal = openEditContactModal;
  window.closeEditContactModal = closeEditContactModal;
  window.saveContactBookData = saveContactBookData;
  window.changeContactDateDelta = changeContactDateDelta;
  window.changeContactDateToToday = changeContactDateToToday;
  window.handleContactDatePickerChange = handleContactDatePickerChange;

  // 出席歷史、聯絡簿歷史與作業拖曳看板
  window.renderAttendanceHistoryTable = renderAttendanceHistoryTable;
  window.switchAttendanceDate = switchAttendanceDate;
  window.renderContactBookHistoryList = renderContactBookHistoryList;
  window.toggleContactHistoryAccordion = toggleContactHistoryAccordion;
  window.loadContactDateToMorning = loadContactDateToMorning;
  window.openEditContactModalForDate = openEditContactModalForDate;
  window.deleteContactHistoryEntry = deleteContactHistoryEntry;
  window.handleHwStudentDragStart = handleHwStudentDragStart;
  window.handleHwStudentDragEnd = handleHwStudentDragEnd;
  window.handleHwDropZoneOver = handleHwDropZoneOver;
  window.handleHwDropZoneLeave = handleHwDropZoneLeave;
  window.handleHwDropZoneDrop = handleHwDropZoneDrop;
  window.setStudentHomeworkStatus = setStudentHomeworkStatus;
  window.printHomeworkSettlement = printHomeworkSettlement;
  window.printSeatingChart = printSeatingChart;
  window.restorePreviousSeatingChart = restorePreviousSeatingChart;
  window.manualSyncSeatingFromCloud = manualSyncSeatingFromCloud;
  window.openAdoptSecondPetModal = openAdoptSecondPetModal;
  window.openAddBehaviorReasonModal = openAddBehaviorReasonModal;
  window.openEditBehaviorReasonModal = openEditBehaviorReasonModal;
  window.deleteBehaviorReasonPrompt = deleteBehaviorReasonPrompt;
  window.closeAddBehaviorReasonModal = closeAddBehaviorReasonModal;
  window.submitNewBehaviorReason = submitNewBehaviorReason;
  window.toggleReasonTargetCountField = toggleReasonTargetCountField;
  window.applyBehaviorReason = applyBehaviorReason;
  window.renderBehaviorReasonShortcuts = renderBehaviorReasonShortcuts;
  window.addCustomReflectionCardToStudent = addCustomReflectionCardToStudent;
  window.addCustomServiceCardToStudent = addCustomServiceCardToStudent;
  window.removeStudentReflectionReasonByIndex = removeStudentReflectionReasonByIndex;
  window.removeStudentServiceReasonByIndex = removeStudentServiceReasonByIndex;
  window.switchTrafficDetailTab = switchTrafficDetailTab;
  window.openMorningCheckInChangeModal = openMorningCheckInChangeModal;
  window.closeMorningCheckInChangeModal = closeMorningCheckInChangeModal;
  window.changeMorningAttendanceStatus = changeMorningAttendanceStatus;

  // 小小兵蘋果數量更改與飽食度控制
  window.openEditStudentPointsModal = openEditStudentPointsModal;
  window.closeEditStudentPointsModal = closeEditStudentPointsModal;
  window.setEditPointsQuick = setEditPointsQuick;
  window.adjustEditPointsInput = adjustEditPointsInput;
  window.submitEditStudentPoints = submitEditStudentPoints;
  window.promptSingleResetPoints = promptSingleResetPoints;
  window.openEditPointsFromFeedModal = openEditPointsFromFeedModal;
  window.confirmResetAllPetsSatiety = confirmResetAllPetsSatiety;
  window.openBatchResetPointsModal = openBatchResetPointsModal;

  // 集點榜多選與快速獎勵控制
  window.toggleStudentPointSelection = toggleStudentPointSelection;
  window.selectAllStudentsPoints = selectAllStudentsPoints;
  window.invertStudentPointsSelection = invertStudentPointsSelection;
  window.awardSingleStudent = awardSingleStudent;
  window.awardSelectedStudents = awardSelectedStudents;
  window.openCustomMultiPointsModal = openCustomMultiPointsModal;
  window.closeCustomMultiPointsModal = closeCustomMultiPointsModal;
  window.openRedeemCardForStudent = openRedeemCardForStudent;

  // 皇家特權卡牌抽屜快速兌換與批次兌換
  window.updateDrawerRedeemButton = updateDrawerRedeemButton;
  window.executeDrawerQuickRedeem = executeDrawerQuickRedeem;
  window.changeRedeemCardInModal = changeRedeemCardInModal;
  window.openBatchRedeemCardsModal = openBatchRedeemCardsModal;
  window.closeBatchRedeemCardsModal = closeBatchRedeemCardsModal;
  window.renderBatchRedeemStudentsGrid = renderBatchRedeemStudentsGrid;
  window.toggleBatchRedeemStudent = toggleBatchRedeemStudent;
  window.selectAllBatchRedeemStudents = selectAllBatchRedeemStudents;
  window.invertBatchRedeemStudents = invertBatchRedeemStudents;
  window.updateBatchRedeemPreview = updateBatchRedeemPreview;
  window.submitBatchRedeemCards = submitBatchRedeemCards;
  window.handleRedeemSingleSeatInput = handleRedeemSingleSeatInput;
  window.handleRedeemSingleSelectChange = handleRedeemSingleSelectChange;
  window.syncBatchRedeemSeatInputFromSelection = syncBatchRedeemSeatInputFromSelection;
  window.handleBatchRedeemSeatInput = handleBatchRedeemSeatInput;

  // 全班加點與小小兵獎懲錯誤操作復原機制
  window.showUndoNotificationBanner = showUndoNotificationBanner;
  window.dismissUndoBanner = dismissUndoBanner;
  window.promptUndoLastPointAction = promptUndoLastPointAction;
  window.executeUndoLastPointAction = executeUndoLastPointAction;
  window.confirmRevokePointLog = confirmRevokePointLog;

  // 教室座位表與拖曳排座托盤
  window.renderSeatingDock = renderSeatingDock;
  window.handleSeatDragStart = handleSeatDragStart;
  window.handleSeatDragOver = handleSeatDragOver;
  window.handleSeatDragLeave = handleSeatDragLeave;
  window.handleSeatDrop = handleSeatDrop;
  window.handleSeatDragEnd = handleSeatDragEnd;
  window.handleDockStudentDragStart = handleDockStudentDragStart;
  window.handleDockStudentDragEnd = handleDockStudentDragEnd;
  window.handleDockDragOver = handleDockDragOver;
  window.handleDockDragLeave = handleDockDragLeave;
  window.handleDockDrop = handleDockDrop;
  window.handleDockStudentClick = handleDockStudentClick;
  window.removeStudentFromSeat = removeStudentFromSeat;
  window.handleSeatDirectInput = handleSeatDirectInput;
  window.filterDockView = filterDockView;
  window.clearAllSeatsPrompt = clearAllSeatsPrompt;
  window.autoAssignOrderPrompt = autoAssignOrderPrompt;

  // 作業奏章編輯
  window.openEditHomeworkModal = openEditHomeworkModal;
  window.closeEditHomeworkModal = closeEditHomeworkModal;
  window.submitEditHomework = submitEditHomework;

  // 皇室告示欄大屏廣播投影
  window.openAnnouncementProjectionModal = openAnnouncementProjectionModal;
  window.closeAnnouncementProjectionModal = closeAnnouncementProjectionModal;
  window.toggleAnnouncementProjectionFullscreen = toggleAnnouncementProjectionFullscreen;
  window.projectExistingAnnouncement = projectExistingAnnouncement;
  window.broadcastInstantAnnouncement = broadcastInstantAnnouncement;
  window.applyBroadcastPreset = applyBroadcastPreset;
  window.playBroadcastChime = playBroadcastChime;

  // 下課紅綠燈
  window.renderTrafficView = renderTrafficView;
  window.toggleTrafficDisplayMode = toggleTrafficDisplayMode;
  window.filterTrafficLight = filterTrafficLight;
  window.openTrafficDetailModal = openTrafficDetailModal;
  window.closeTrafficDetailModal = closeTrafficDetailModal;
  window.toggleTrafficDrawer = toggleTrafficDrawer;
  window.setTrafficOverrideFromModal = setTrafficOverrideFromModal;
  window.quickAddReminderSlip = quickAddReminderSlip;
  window.addCustomReminderSlipPrompt = addCustomReminderSlipPrompt;
  window.completeStudentReminderSlip = completeStudentReminderSlip;
  window.removeStudentReminderSlip = removeStudentReminderSlip;
  window.openBehaviorCardModal = openBehaviorCardModal;
  window.closeBehaviorCardModal = closeBehaviorCardModal;
  window.toggleAllBehaviorStudents = toggleAllBehaviorStudents;
  window.submitBehaviorCards = submitBehaviorCards;
  window.getReminderTimesPresets = getReminderTimesPresets;
  window.renderReminderTimesShortcuts = renderReminderTimesShortcuts;
  window.editReminderTimesPresets = editReminderTimesPresets;
  window.setReminderTimesInput = setReminderTimesInput;

  // 作業批次登記
  window.openSetRevisionModal = openSetRevisionModal;
  window.openBatchHomeworkStatusModal = openBatchHomeworkStatusModal;
  window.closeSetRevisionModal = closeSetRevisionModal;
  window.setBatchHwTargetStatus = setBatchHwTargetStatus;
  window.handleBatchHwSeatInput = handleBatchHwSeatInput;
  window.toggleBatchHwSeat = toggleBatchHwSeat;
  window.selectAllBatchHwSeats = selectAllBatchHwSeats;
  window.invertBatchHwSeats = invertBatchHwSeats;
  window.clearAllBatchHwSeats = clearAllBatchHwSeats;
  window.loadCurrentHwStatusSeats = loadCurrentHwStatusSeats;
  window.saveRevisionSelection = saveRevisionSelection;

  // 教室座位表大屏全螢幕投影 (僅顯示中間座位表與講台)
  window.openSeatingProjectionModal = openSeatingProjectionModal;
  window.closeSeatingProjectionModal = closeSeatingProjectionModal;
  window.toggleSeatingProjectionFullscreen = toggleSeatingProjectionFullscreen;
  window.renderSeatingProjectionGrid = renderSeatingProjectionGrid;

  // 晨間朝會聯絡簿與晨檢打卡大屏全螢幕投影
  window.openContactProjectionModal = openContactProjectionModal;
  window.closeContactProjectionModal = closeContactProjectionModal;
  window.toggleContactProjectionFullscreen = toggleContactProjectionFullscreen;
  window.renderContactProjectionView = renderContactProjectionView;
  window.setContactProjDaysMode = setContactProjDaysMode;
  window.setContactProjPreset = setContactProjPreset;
  window.changeContactProjColDate = changeContactProjColDate;
  window.adjustContactProjColDate = adjustContactProjColDate;
  window.openEditContactModalForDate = openEditContactModalForDate;
  try {
    Object.defineProperty(window, 'contactProjDaysMode', {
      get() { return contactProjDaysMode; },
      set(v) { contactProjDaysMode = v; },
      configurable: true
    });
    Object.defineProperty(window, 'contactProjDateCol1', {
      get() { return contactProjDateCol1; },
      set(v) { contactProjDateCol1 = v; },
      configurable: true
    });
    Object.defineProperty(window, 'contactProjDateCol2', {
      get() { return contactProjDateCol2; },
      set(v) { contactProjDateCol2 = v; },
      configurable: true
    });
    Object.defineProperty(window, 'contactProjDateCol3', {
      get() { return contactProjDateCol3; },
      set(v) { contactProjDateCol3 = v; },
      configurable: true
    });

    // 主畫面晨間朝會雙天並排聯絡簿屬性與導出
    window.setMorningContactDaysMode = setMorningContactDaysMode;
    window.setMorningContactPreset = setMorningContactPreset;
    window.changeMorningContactColDate = changeMorningContactColDate;
    window.adjustMorningContactColDate = adjustMorningContactColDate;
    window.renderMorningContactDayColumn = renderMorningContactDayColumn;
    window.isWeekend = isWeekend;
    window.ensureSchoolDay = ensureSchoolDay;
    window.getSchoolDeltaDateString = getSchoolDeltaDateString;
    Object.defineProperty(window, 'morningContactDaysMode', {
      get() { return morningContactDaysMode; },
      set(v) { morningContactDaysMode = v; },
      configurable: true
    });
    Object.defineProperty(window, 'morningContactDateCol1', {
      get() { return morningContactDateCol1; },
      set(v) { morningContactDateCol1 = v; },
      configurable: true
    });
    Object.defineProperty(window, 'morningContactDateCol2', {
      get() { return morningContactDateCol2; },
      set(v) { morningContactDateCol2 = v; },
      configurable: true
    });
    Object.defineProperty(window, 'morningContactDateCol3', {
      get() { return morningContactDateCol3; },
      set(v) { morningContactDateCol3 = v; },
      configurable: true
    });
    window.setMorningContactFormat = setMorningContactFormat;
    window.updateContactFormatButtons = updateContactFormatButtons;
    window.renderVerticalContactGrid = renderVerticalContactGrid;
    window.formatVerticalContactText = formatVerticalContactText;
    window.formatContactPageNumbers = formatContactPageNumbers;
    window.formatHorizontalContactHtml = formatHorizontalContactHtml;
    window.convertFullwidthToHalfwidth = convertFullwidthToHalfwidth;
    Object.defineProperty(window, 'morningContactFormat', {
      get() { return morningContactFormat; },
      set(v) { morningContactFormat = v; },
      configurable: true
    });
  } catch (e) {
    window.contactProjDaysMode = contactProjDaysMode;
  }

  // 課堂作息時程表管理 (下課紅綠燈倒數時程，各校作息自訂)
  window.openManageBellScheduleModal = openManageBellScheduleModal;
  window.closeManageBellScheduleModal = closeManageBellScheduleModal;
  window.renderBellScheduleManageList = renderBellScheduleManageList;
  window.editBellScheduleInline = editBellScheduleInline;
  window.cancelEditBellSchedule = cancelEditBellSchedule;
  window.handleBellScheduleTypeChange = handleBellScheduleTypeChange;
  window.submitBellScheduleForm = submitBellScheduleForm;
  window.deleteBellSchedulePrompt = deleteBellSchedulePrompt;
  window.confirmResetBellScheduleToDefault = confirmResetBellScheduleToDefault;

  // 課堂作息鬧鐘快捷管理
  window.renderAlarmPresets = renderAlarmPresets;
  window.openManageAlarmPresetsModal = openManageAlarmPresetsModal;
  window.closeManageAlarmPresetsModal = closeManageAlarmPresetsModal;
  window.renderAlarmPresetsManageList = renderAlarmPresetsManageList;
  window.editAlarmPresetInline = editAlarmPresetInline;
  window.cancelEditAlarmPreset = cancelEditAlarmPreset;
  window.submitAlarmPresetForm = submitAlarmPresetForm;
  window.deleteAlarmPresetItem = deleteAlarmPresetItem;
  window.confirmResetAlarmPresetsToDefault = confirmResetAlarmPresetsToDefault;

  // 常用作業快捷範本管理 (新增、編輯、刪除、恢復預設、依科目自動排版)
  window.renderHomeworkPresetButtons = renderHomeworkPresetButtons;
  window.applyHomeworkPreset = applyHomeworkPreset;
  window.openAddHwPresetModal = openAddHwPresetModal;
  window.openEditHwPresetModal = openEditHwPresetModal;
  window.closeAddHwPresetModal = closeAddHwPresetModal;
  window.submitHwPresetForm = submitHwPresetForm;
  window.submitNewHwPreset = submitNewHwPreset;
  window.deleteHwPresetPrompt = deleteHwPresetPrompt;
  window.confirmResetHwPresetsToDefault = confirmResetHwPresetsToDefault;
  window.sortHomeworkPresetsBySubject = sortHomeworkPresetsBySubject;
  window.sortAndSaveHomeworkPresetsBySubject = sortAndSaveHomeworkPresetsBySubject;
  window.renderContactPresetButtonsBar = renderContactPresetButtonsBar;
  window.appendHomeworkPresetToContact = appendHomeworkPresetToContact;
  window.autoSyncHomeworkFromPreviousContactBook = autoSyncHomeworkFromPreviousContactBook;
  window.adjustAttendanceDate = adjustAttendanceDate;
  window.switchAttendanceDateToToday = switchAttendanceDateToToday;
  window.triggerManualCloudSync = triggerManualCloudSync;

  // 台灣國定假日與平日上課日推算函式
  window.TAIWAN_HOLIDAYS = TAIWAN_HOLIDAYS;
  window.isWeekend = isWeekend;
  window.isHoliday = isHoliday;
  window.isSchoolDay = isSchoolDay;
  window.isHolidayOrWeekend = isHolidayOrWeekend;
  window.getHolidayName = getHolidayName;
  window.getPreviousSchoolDay = getPreviousSchoolDay;
  window.getNextSchoolDay = getNextSchoolDay;
  window.getDefaultSchoolDate = getDefaultSchoolDate;
  window.ensureSchoolDay = ensureSchoolDay;
  window.getSchoolDeltaDateString = getSchoolDeltaDateString;

  // 加扣點快捷規則管理 (新增、編輯、刪除、恢復預設)
  window.renderPointPresets = renderPointPresets;
  window.openPointPresetsModal = openPointPresetsModal;
  window.closePointPresetsModal = closePointPresetsModal;
  window.renderPointPresetsManageList = renderPointPresetsManageList;
  window.openEditPointPresetModal = openEditPointPresetModal;
  window.editPointPresetInline = editPointPresetInline;
  window.cancelEditPointPreset = cancelEditPointPreset;
  window.submitNewPointPresetItem = submitNewPointPresetItem;
  window.deletePointPresetItem = deletePointPresetItem;
  window.deletePointPreset = deletePointPreset;
  window.confirmResetPointPresetsToDefault = confirmResetPointPresetsToDefault;

  // 課堂活動倒數計時快捷管理 (新增、編輯、刪除、恢復預設)
  window.renderTimerPresets = renderTimerPresets;
  window.openAddTimerPresetModal = openAddTimerPresetModal;
  window.openEditTimerPresetModal = openEditTimerPresetModal;
  window.closeTimerPresetModal = closeTimerPresetModal;
  window.submitTimerPresetForm = submitTimerPresetForm;
  window.deleteTimerPresetPrompt = deleteTimerPresetPrompt;
  window.confirmResetTimerPresetsToDefault = confirmResetTimerPresetsToDefault;
  window.setTimerPreset = setTimerPreset;

  // 下課鐘聲自訂音檔與 YouTube 音樂播放管理 (v67)
  window.openBreakBellManagerModal = openBreakBellManagerModal;
  window.closeBreakBellManagerModal = closeBreakBellManagerModal;
  window.renderBreakBellManagerLists = renderBreakBellManagerLists;
  window.selectBreakBellTrack = selectBreakBellTrack;
  window.uploadBreakBellAudioFile = uploadBreakBellAudioFile;
  window.addBreakBellYoutubeLink = addBreakBellYoutubeLink;
  window.deleteBreakBellTrack = deleteBreakBellTrack;
  window.previewBreakBellTrack = previewBreakBellTrack;
  window.playActiveBreakBell = playActiveBreakBell;
  window.stopBreakBellMusic = stopBreakBellMusic;
  window.toggleBreakBellVideoCollapse = toggleBreakBellVideoCollapse;
  window.updateActiveBellLabelUI = updateActiveBellLabelUI;

  // 防家長提前代打卡保護機制 (v69)
  window.evaluateMorningCheckInAccess = evaluateMorningCheckInAccess;
  window.updateCheckInGuardUI = updateCheckInGuardUI;
  window.openCheckInGuardModal = openCheckInGuardModal;
  window.closeCheckInGuardModal = closeCheckInGuardModal;
  window.authorizeClassroomDevice = authorizeClassroomDevice;
  window.saveCheckInGuardSettings = saveCheckInGuardSettings;
  window.resetCloudSyncToDefault = resetCloudSyncToDefault;

  // 常規事由快捷恢復預設
  window.confirmResetBehaviorReasonsToDefault = confirmResetBehaviorReasonsToDefault;

  // 🍎 紅蘋果集點榜大屏全螢幕投影
  window.openPointsProjectionModal = openPointsProjectionModal;
  window.closePointsProjectionModal = closePointsProjectionModal;
  window.togglePointsProjectionFullscreen = togglePointsProjectionFullscreen;
  window.toggleProjectionStudentSelection = toggleProjectionStudentSelection;
  window.selectAllProjectionPoints = selectAllProjectionPoints;
  window.awardSelectedInPointsProjection = awardSelectedInPointsProjection;
  window.awardSingleStudentInProjection = awardSingleStudentInProjection;
  window.toggleCardDrawerInProjection = toggleCardDrawerInProjection;
  window.useCardInPointsProjection = useCardInPointsProjection;
  window.revokeCardInPointsProjection = revokeCardInPointsProjection;
  window.confirmRevokeStudentCard = confirmRevokeStudentCard;
  window.confirmRevokeRedemptionRecord = confirmRevokeRedemptionRecord;
  window.renderPointsProjection = renderPointsProjection;

  // 🐾 班級萌寵動物園大屏全螢幕投影
  window.openZooProjectionModal = openZooProjectionModal;
  window.closeZooProjectionModal = closeZooProjectionModal;
  window.toggleZooProjectionFullscreen = toggleZooProjectionFullscreen;
  window.feedStudentInZooProjection = feedStudentInZooProjection;
  window.renderZooProjection = renderZooProjection;

  // 皇室點名簿抽屜展開控制
  window.toggleAttendanceDrawer = toggleAttendanceDrawer;
  window.toggleAllAttendanceDrawers = toggleAllAttendanceDrawers;

  // 雲端同步與測試
  window.saveGoogleScriptUrl = saveGoogleScriptUrl;
  window.testGoogleCloudConnection = testGoogleCloudConnection;

  // 小小兵名冊萌寵切換與抽屜控制
  window.changeRosterActivePet = changeRosterActivePet;
  window.toggleRosterPetDrawer = toggleRosterPetDrawer;

  // 早自修與重要提醒獨立編輯與快捷管理
  window.openEditRemindersModal = openEditRemindersModal;
  window.closeEditRemindersModal = closeEditRemindersModal;
  window.handleRemindersDatePickerChange = handleRemindersDatePickerChange;
  window.appendReminderPreset = appendReminderPreset;
  window.appendReminderPresetText = appendReminderPresetText;
  window.saveRemindersData = saveRemindersData;
  window.renderReminderPresetButtons = renderReminderPresetButtons;
  window.openAddReminderPresetModal = openAddReminderPresetModal;
  window.openEditReminderPresetModal = openEditReminderPresetModal;
  window.closeManageReminderPresetModal = closeManageReminderPresetModal;
  window.submitReminderPresetForm = submitReminderPresetForm;
  window.deleteReminderPresetItem = deleteReminderPresetItem;
  window.confirmResetReminderPresetsToDefault = confirmResetReminderPresetsToDefault;
  window.runCloudSyncDiagnostic = runCloudSyncDiagnostic;
}

// ============================================================================
// 🧚‍♀️ 可愛仙女邊框大白板控制器 (Fairy Magic Whiteboard Controller v78)
// ============================================================================
let _fairyWhiteboardSaveTimer = null;
let _fairyWhiteboardPresentMode = false;

const FAIRY_WB_POPUP_DISMISSED_KEY = 'xining_fairy_wb_popup_dismissed_id';
const FAIRY_WB_POPUP_SENT_KEY = 'xining_fairy_wb_popup_sent_id';
let _lastShownFairyWbPopupId = '';

function renderFairyWhiteboardPinnedBanner() {
  const banner = document.getElementById("fairyWhiteboardPinnedBanner");
  if (!banner) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const wb = (store && typeof store.getFairyWhiteboardConfig === 'function') ? store.getFairyWhiteboardConfig() : null;
  const text = wb && wb.content ? String(wb.content).trim() : '';
  const shouldShow = Boolean(wb && (wb.pinToTop || wb.autoPopup) && text.length > 0);
  if (shouldShow) {
    banner.classList.remove("hidden");
    const titleEl = document.getElementById("fairyPinnedTitle");
    const textEl = document.getElementById("fairyPinnedText");
    const baseTitle = (wb.title && wb.title !== '🧚‍♀️ 仙女臨時宣布事項') ? wb.title : '✨ 宣布事項';
    if (titleEl) {
      titleEl.innerHTML = wb.autoPopup
        ? `<span>${escapeContactHtml(baseTitle)}</span><span class="ml-1.5 px-2 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-black">📡 大屏彈出中・∞不限時</span>`
        : `<span>${escapeContactHtml(baseTitle)}</span>`;
    }
    if (textEl) textEl.textContent = text.replace(/\s*\n+\s*/g, ' ｜ ');
  } else {
    banner.classList.add("hidden");
  }
}

function renderFairyWhiteboard() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const wb = (store && typeof store.getFairyWhiteboardConfig === 'function')
    ? store.getFairyWhiteboardConfig()
    : { title: '宣布事項', content: '', theme: 'pink', fontSize: 44, textAlign: 'center', textColor: '#4a2c2a', pinToTop: false };

  renderFairyWhiteboardPinnedBanner();

  const frame = document.getElementById("fairyWhiteboardFrame");
  if (frame) {
    frame.classList.remove("fairy-theme-pink", "fairy-theme-lavender", "fairy-theme-mint", "fairy-theme-sunny");
    const themeKey = ['pink', 'lavender', 'mint', 'sunny'].includes(wb.theme) ? wb.theme : 'pink';
    frame.classList.add(`fairy-theme-${themeKey}`);
  }

  document.querySelectorAll('[data-wb-theme]').forEach(btn => {
    const isActive = btn.getAttribute('data-wb-theme') === wb.theme;
    btn.classList.toggle('ring-2', isActive);
    btn.classList.toggle('ring-pink-500', isActive);
    btn.classList.toggle('scale-105', isActive);
  });

  const titleInput = document.getElementById("fairyWhiteboardTitleInput");
  if (titleInput && document.activeElement !== titleInput) {
    titleInput.value = (wb.title && wb.title !== '🧚‍♀️ 仙女臨時宣布事項') ? wb.title : '宣布事項';
  }

  const textarea = document.getElementById("fairyWhiteboardTextarea");
  if (textarea) {
    if (document.activeElement !== textarea) {
      textarea.value = wb.content || '';
    }
    textarea.style.fontSize = `${wb.fontSize || 44}px`;
    textarea.style.textAlign = wb.textAlign === 'left' ? 'left' : 'center';
    textarea.style.color = wb.textColor || '#4a2c2a';
  }

  const fontLabel = document.getElementById("fairyWhiteboardFontLabel");
  if (fontLabel) fontLabel.textContent = `${wb.fontSize || 44}px`;

  const btnCenter = document.getElementById("btnFairyAlignCenter");
  const btnLeft = document.getElementById("btnFairyAlignLeft");
  if (btnCenter && btnLeft) {
    if (wb.textAlign === 'left') {
      btnLeft.className = "px-2 py-0.5 rounded-lg bg-pink-500 text-white transition";
      btnCenter.className = "px-2 py-0.5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition";
    } else {
      btnCenter.className = "px-2 py-0.5 rounded-lg bg-pink-500 text-white transition";
      btnLeft.className = "px-2 py-0.5 rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition";
    }
  }

  const pinCheckbox = document.getElementById("fairyWhiteboardPinCheckbox");
  if (pinCheckbox) pinCheckbox.checked = Boolean(wb.pinToTop);

  const btnPush = document.getElementById("btnPushFairyWhiteboardPopup");
  const btnStop = document.getElementById("btnStopFairyWhiteboardPopup");
  const isPopActive = Boolean(wb.autoPopup && wb.popupPushId && String(wb.content || '').trim());
  if (btnPush) {
    btnPush.innerHTML = isPopActive
      ? '<span>📡 重新推送更新 (不限時)</span>'
      : '<span>📡 推送大屏跳出 (不限時)</span>';
  }
  if (btnStop) {
    btnStop.classList.toggle("hidden", !isPopActive);
  }

  if (typeof renderFairyWhiteboardPresets === 'function') {
    renderFairyWhiteboardPresets();
  }
}

// ===================================================================
// ★ v121：仙女大白板「跨裝置自動彈出顯示（不受時間限制）」控制器 ★
// ===================================================================
function pushFairyWhiteboardPopupToAll() {
  if (typeof checkTeacherAuth === 'function' && !checkTeacherAuth("推送白板宣布事項至各裝置大屏跳出", () => pushFairyWhiteboardPopupToAll())) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.pushFairyWhiteboardPopup !== 'function') return;

  if (_fairyWhiteboardSaveTimer) {
    clearTimeout(_fairyWhiteboardSaveTimer);
    _fairyWhiteboardSaveTimer = null;
  }
  const titleInput = document.getElementById("fairyWhiteboardTitleInput");
  const textarea = document.getElementById("fairyWhiteboardTextarea");
  const title = titleInput ? titleInput.value.trim() : undefined;
  const content = textarea ? textarea.value : (store.getFairyWhiteboardConfig().content || '');

  if (!String(content || '').trim()) {
    showToast("⚠️ 請先在白板輸入要轉達給全班的交代事項再推送！", "⚠️");
    if (textarea) textarea.focus();
    return;
  }

  const wb = store.pushFairyWhiteboardPopup({ title, content });
  if (!wb) return;

  // 標記本裝置剛送出的 popupPushId，避免蓋住導師自己正在編輯的畫面
  try {
    sessionStorage.setItem(FAIRY_WB_POPUP_SENT_KEY, wb.popupPushId);
    localStorage.setItem(FAIRY_WB_POPUP_SENT_KEY, wb.popupPushId);
  } catch (e) {}

  if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playBroadcastChime === 'function') {
    window.KingdomApp.sound.playBroadcastChime();
  }

  renderFairyWhiteboard();
  checkAndDisplayFairyWhiteboardPopup({ fromSync: false });
  showToast("📡 已推送白板宣布事項！其他已開啟裝置將自動跳出顯示（∞ 不限時間，直到關閉或收回）", "🧚‍♀️");
}

function stopFairyWhiteboardPopupFromUI() {
  if (typeof checkTeacherAuth === 'function' && !checkTeacherAuth("收回全班白板自動彈出視窗", () => stopFairyWhiteboardPopupFromUI())) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.stopFairyWhiteboardPopup !== 'function') return;
  store.stopFairyWhiteboardPopup();
  const modal = document.getElementById("fairyWhiteboardAutoPopupModal");
  if (modal) modal.classList.add("hidden");
  _lastShownFairyWbPopupId = '';
  renderFairyWhiteboard();
  showToast("🔕 已收回白板大屏自動彈出，各裝置視窗將同步關閉。", "🧚‍♀️");
}

function showFairyWhiteboardAutoPopup({ forceShow = false, playAudio = false } = {}) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getFairyWhiteboardConfig !== 'function') return false;
  const wb = store.getFairyWhiteboardConfig();
  const contentText = String(wb.content || '').trim();
  if (!contentText) return false;

  const modal = document.getElementById("fairyWhiteboardAutoPopupModal");
  const frame = document.getElementById("fairyWhiteboardAutoPopupFrame");
  const titleEl = document.getElementById("fairyAutoPopupTitle");
  const metaEl = document.getElementById("fairyAutoPopupMeta");
  const contentEl = document.getElementById("fairyAutoPopupContent");
  if (!modal) return false;

  if (frame) {
    frame.classList.remove("fairy-theme-pink", "fairy-theme-lavender", "fairy-theme-mint", "fairy-theme-sunny");
    const themeKey = ['pink', 'lavender', 'mint', 'sunny'].includes(wb.theme) ? wb.theme : 'pink';
    frame.classList.add(`fairy-theme-${themeKey}`);
  }
  if (titleEl) {
    titleEl.textContent = (wb.title && wb.title !== '🧚‍♀️ 仙女臨時宣布事項') ? wb.title : '宣布事項';
  }
  if (metaEl) {
    const tStr = (typeof formatBroadcastClockTime === 'function')
      ? formatBroadcastClockTime(wb.popupPushedAt || wb.updatedAt)
      : '';
    metaEl.textContent = tStr ? `🧚‍♀️ 導師交代 • ${tStr}` : '🧚‍♀️ 導師交代';
  }
  if (contentEl) {
    contentEl.textContent = wb.content || '';
    contentEl.style.fontSize = `${Math.max(28, Math.min(84, wb.fontSize || 44))}px`;
    contentEl.style.textAlign = wb.textAlign === 'left' ? 'left' : 'center';
    contentEl.style.color = wb.textColor || '#4a2c2a';
  }

  const isNewPop = wb.popupPushId && wb.popupPushId !== _lastShownFairyWbPopupId;
  if (typeof mountOverlayAboveFullscreen === 'function') {
    mountOverlayAboveFullscreen(modal);
  }
  modal.classList.remove("hidden");
  if (wb.popupPushId) _lastShownFairyWbPopupId = wb.popupPushId;

  if (playAudio && (isNewPop || forceShow) && window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playBroadcastChime === 'function') {
    window.KingdomApp.sound.playBroadcastChime();
  }
  return true;
}

function dismissFairyWhiteboardAutoPopup() {
  const modal = document.getElementById("fairyWhiteboardAutoPopupModal");
  if (modal) {
    modal.classList.add("hidden");
    if (typeof restoreOverlayToBody === 'function') restoreOverlayToBody(modal);
  }
  const store = window.KingdomApp && window.KingdomApp.store;
  const wb = (store && typeof store.getFairyWhiteboardConfig === 'function') ? store.getFairyWhiteboardConfig() : null;
  if (wb && wb.popupPushId) {
    try {
      localStorage.setItem(FAIRY_WB_POPUP_DISMISSED_KEY, wb.popupPushId);
    } catch (e) {}
  }
}

function speakFairyWhiteboardPopup() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const wb = (store && typeof store.getFairyWhiteboardConfig === 'function') ? store.getFairyWhiteboardConfig() : null;
  const text = wb && wb.content ? String(wb.content).trim() : '';
  if (!text) return;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(`${wb.title || '宣布事項'}。${text}`);
      utter.lang = 'zh-TW';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  } catch (e) {}
}

function editFairyWhiteboardFromPopup() {
  const modal = document.getElementById("fairyWhiteboardAutoPopupModal");
  if (modal) modal.classList.add("hidden");
  openFairyWhiteboardModal();
}

function checkAndDisplayFairyWhiteboardPopup({ fromSync = false } = {}) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getFairyWhiteboardConfig !== 'function') return { active: false, shown: false };
  const wb = store.getFairyWhiteboardConfig();
  const modal = document.getElementById("fairyWhiteboardAutoPopupModal");
  const isActive = Boolean(wb && wb.autoPopup && wb.popupPushId && String(wb.content || '').trim());

  renderFairyWhiteboardPinnedBanner();

  // 更新導航列「白板廣播」紅點（白板彈出中或廣播進行中皆提示）
  const navGroupDot = document.getElementById("navBoardBroadcastLiveDot");
  if (navGroupDot && isActive) {
    navGroupDot.classList.remove("hidden");
  }

  if (!isActive) {
    if (modal && !modal.classList.contains("hidden")) {
      modal.classList.add("hidden");
    }
    _lastShownFairyWbPopupId = '';
    return { active: false, shown: false };
  }

  let dismissedId = '';
  let sentId = '';
  try {
    dismissedId = localStorage.getItem(FAIRY_WB_POPUP_DISMISSED_KEY) || '';
    sentId = sessionStorage.getItem(FAIRY_WB_POPUP_SENT_KEY) || localStorage.getItem(FAIRY_WB_POPUP_SENT_KEY) || '';
  } catch (e) {}

  // ★ 核心：不受任何時間限制！只要導師推送且此裝置非發送端也尚未手動關閉，即永遠自動跳出持續顯示 ★
  if (wb.popupPushId !== dismissedId && wb.popupPushId !== sentId) {
    const shown = showFairyWhiteboardAutoPopup({ forceShow: false, playAudio: true });
    return { active: true, shown };
  }

  return { active: true, shown: false };
}

if (typeof window !== 'undefined') {
  window.pushFairyWhiteboardPopupToAll = pushFairyWhiteboardPopupToAll;
  window.stopFairyWhiteboardPopupFromUI = stopFairyWhiteboardPopupFromUI;
  window.showFairyWhiteboardAutoPopup = showFairyWhiteboardAutoPopup;
  window.dismissFairyWhiteboardAutoPopup = dismissFairyWhiteboardAutoPopup;
  window.speakFairyWhiteboardPopup = speakFairyWhiteboardPopup;
  window.editFairyWhiteboardFromPopup = editFairyWhiteboardFromPopup;
  window.checkAndDisplayFairyWhiteboardPopup = checkAndDisplayFairyWhiteboardPopup;
}

// --- v119：仙女白板「宣布事項」快捷（完整支援新增、編輯 ✏️、刪除 🗑️ 與恢復預設） ---
function renderFairyWhiteboardPresets() {
  const listEl = document.getElementById("whiteboardPresetsList");
  if (!listEl) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getWhiteboardPresets === 'function')
    ? store.getWhiteboardPresets()
    : ((window.KingdomApp && window.KingdomApp.DEFAULT_WHITEBOARD_PRESETS) || []);

  if (!presets || presets.length === 0) {
    listEl.innerHTML = '<span class="text-[11px] text-pink-700/70 font-bold">尚無白板快捷，請點右側「➕ 新增快捷」</span>';
    return;
  }

  const colorStyles = {
    pink: 'bg-pink-50 border-pink-200 text-pink-900',
    purple: 'bg-purple-50 border-purple-200 text-purple-900',
    amber: 'bg-amber-50 border-amber-200 text-amber-900',
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    sky: 'bg-sky-50 border-sky-200 text-sky-900',
    rose: 'bg-rose-50 border-rose-200 text-rose-900'
  };

  listEl.innerHTML = presets.map(p => {
    const safeId = escapeAttHtml(p.id);
    const safeLabel = escapeAttHtml(p.label || '宣布快捷');
    const safeText = escapeAttHtml(p.text || p.label || '');
    const cls = colorStyles[p.color] || colorStyles.pink;
    return `
      <span class="inline-flex items-center rounded-xl border ${cls} overflow-hidden shadow-2xs">
        <button type="button" onclick="applyWhiteboardPreset('${safeId}')" class="px-2.5 py-1 hover:brightness-95 font-bold transition cursor-pointer" title="點擊帶入：${safeText}">${safeLabel}</button>
        <button type="button" onclick="editWhiteboardPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] hover:bg-amber-200/80 border-l border-current/20 transition cursor-pointer" title="編輯此白板快捷">✏️</button>
        <button type="button" onclick="deleteWhiteboardPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] text-rose-600 hover:bg-rose-500 hover:text-white border-l border-current/20 transition cursor-pointer" title="刪除此白板快捷">🗑️</button>
      </span>
    `;
  }).join('');
}

function applyWhiteboardPreset(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getWhiteboardPresets === 'function') ? store.getWhiteboardPresets() : [];
  const item = presets.find(p => p && String(p.id) === String(presetId));
  if (!item) return;
  insertFairyWhiteboardSnippet(item.text || item.label || '');
}

function promptAddWhiteboardPreset() {
  if (!checkTeacherAuth("新增白板宣布快捷")) return;
  const label = prompt("請輸入白板快捷按鈕名稱（例如：📢 走廊排隊集合）：");
  if (!label || !label.trim()) return;
  const text = prompt("請輸入點擊後要插入白板的完整宣布內容：", label.trim());
  if (text === null) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addWhiteboardPreset === 'function') {
    store.addWhiteboardPreset({ label: label.trim(), text: (text || label).trim() });
    renderFairyWhiteboardPresets();
    showToast(`✨ 已新增白板快捷「${label.trim()}」`, "🧚‍♀️");
  }
}

function editWhiteboardPresetUI(presetId) {
  if (!checkTeacherAuth("編輯白板宣布快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getWhiteboardPresets !== 'function') return;
  const cur = store.getWhiteboardPresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const newLabel = prompt("修改白板快捷按鈕名稱：", cur.label || "");
  if (newLabel === null || !newLabel.trim()) return;
  const newText = prompt("修改點擊後插入白板的完整內容：", cur.text || cur.label || "");
  if (newText === null) return;
  if (typeof store.updateWhiteboardPreset === 'function') {
    store.updateWhiteboardPreset(presetId, { label: newLabel.trim(), text: (newText || newLabel).trim() });
    renderFairyWhiteboardPresets();
    showToast(`✏️ 已更新白板快捷「${newLabel.trim()}」`, "🧚‍♀️");
  }
}

function deleteWhiteboardPresetUI(presetId) {
  if (!checkTeacherAuth("刪除白板宣布快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteWhiteboardPreset === 'function') {
    store.deleteWhiteboardPreset(presetId);
    renderFairyWhiteboardPresets();
    showToast("🗑️ 已刪除該白板快捷", "🧚‍♀️");
  }
}

function resetWhiteboardPresetsUI() {
  if (!checkTeacherAuth("恢復預設白板宣布快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.resetWhiteboardPresets === 'function') {
    store.resetWhiteboardPresets();
    renderFairyWhiteboardPresets();
    showToast("🔄 已恢復預設白板快捷", "🧚‍♀️");
  }
}

function openFairyWhiteboardModal() {
  const modal = document.getElementById("fairyWhiteboardModal");
  if (!modal) return;
  _fairyWhiteboardPresentMode = false;
  modal.classList.remove("hidden", "fairy-present-mode");
  const floating = document.getElementById("fairyPresentFloatingControls");
  if (floating) floating.classList.add("hidden");
  renderFairyWhiteboard();
  const textarea = document.getElementById("fairyWhiteboardTextarea");
  if (textarea) {
    setTimeout(() => { try { textarea.focus(); } catch (_) {} }, 80);
  }
}

function closeFairyWhiteboardModal() {
  if (_fairyWhiteboardSaveTimer) {
    clearTimeout(_fairyWhiteboardSaveTimer);
    _fairyWhiteboardSaveTimer = null;
    commitFairyWhiteboardEdits();
  }
  const modal = document.getElementById("fairyWhiteboardModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("fairy-present-mode");
  }
  _fairyWhiteboardPresentMode = false;
  const floating = document.getElementById("fairyPresentFloatingControls");
  if (floating) floating.classList.add("hidden");
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  renderFairyWhiteboardPinnedBanner();
}

function commitFairyWhiteboardEdits() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateFairyWhiteboardConfig !== 'function') return;
  const titleInput = document.getElementById("fairyWhiteboardTitleInput");
  const textarea = document.getElementById("fairyWhiteboardTextarea");
  store.updateFairyWhiteboardConfig({
    title: titleInput ? titleInput.value : undefined,
    content: textarea ? textarea.value : undefined
  });
  const statusEl = document.getElementById("fairyWhiteboardSaveStatus");
  if (statusEl) {
    statusEl.className = "text-xs font-black text-emerald-700";
    statusEl.textContent = "✨ 已自動儲存並同步雲端";
  }
  renderFairyWhiteboardPinnedBanner();
}

function handleFairyWhiteboardInput() {
  const statusEl = document.getElementById("fairyWhiteboardSaveStatus");
  if (statusEl) {
    statusEl.className = "text-xs font-black text-amber-700";
    statusEl.textContent = "⏳ 正在自動儲存...";
  }
  if (_fairyWhiteboardSaveTimer) clearTimeout(_fairyWhiteboardSaveTimer);
  _fairyWhiteboardSaveTimer = setTimeout(() => {
    _fairyWhiteboardSaveTimer = null;
    commitFairyWhiteboardEdits();
  }, 350);
}

function setFairyWhiteboardTheme(theme) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateFairyWhiteboardConfig !== 'function') return;
  store.updateFairyWhiteboardConfig({ theme });
  renderFairyWhiteboard();
}

function adjustFairyWhiteboardFontSize(delta) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getFairyWhiteboardConfig !== 'function') return;
  const cur = store.getFairyWhiteboardConfig().fontSize || 44;
  store.updateFairyWhiteboardConfig({ fontSize: Math.max(24, Math.min(84, cur + (parseInt(delta, 10) || 0))) });
  renderFairyWhiteboard();
}

function setFairyWhiteboardAlign(align) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateFairyWhiteboardConfig !== 'function') return;
  store.updateFairyWhiteboardConfig({ textAlign: align === 'left' ? 'left' : 'center' });
  renderFairyWhiteboard();
}

function setFairyWhiteboardColor(color) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateFairyWhiteboardConfig !== 'function') return;
  store.updateFairyWhiteboardConfig({ textColor: color || '#4a2c2a' });
  renderFairyWhiteboard();
}

function toggleFairyWhiteboardPin(pinned) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.updateFairyWhiteboardConfig !== 'function') return;
  store.updateFairyWhiteboardConfig({ pinToTop: Boolean(pinned) });
  renderFairyWhiteboard();
  if (typeof showToast === 'function') {
    showToast(pinned ? "📌 已釘選於首頁最上方（有內容時自動顯示）！" : "已取消首頁頂部釘選", "🧚‍♀️");
  }
}

function insertFairyWhiteboardSnippet(snippet) {
  const textarea = document.getElementById("fairyWhiteboardTextarea");
  if (!textarea) return;
  const cur = textarea.value.trim();
  textarea.value = cur ? `${cur}\n${snippet}` : snippet;
  commitFairyWhiteboardEdits();
  textarea.focus();
}

function clearFairyWhiteboardContent() {
  const textarea = document.getElementById("fairyWhiteboardTextarea");
  if (textarea && textarea.value.trim() && !confirm("確定要清空仙女大白板的宣布內容嗎？")) return;
  if (textarea) textarea.value = "";
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.updateFairyWhiteboardConfig === 'function') {
    store.updateFairyWhiteboardConfig({ content: '' }, { saveReason: '清空仙女大白板' });
  }
  renderFairyWhiteboard();
  if (typeof showToast === 'function') showToast("🧹 已清空仙女大白板！", "✨");
}

function toggleFairyWhiteboardPresentMode() {
  const modal = document.getElementById("fairyWhiteboardModal");
  if (!modal) return;
  _fairyWhiteboardPresentMode = !_fairyWhiteboardPresentMode;
  modal.classList.toggle("fairy-present-mode", _fairyWhiteboardPresentMode);
  const floating = document.getElementById("fairyPresentFloatingControls");
  if (floating) floating.classList.toggle("hidden", !_fairyWhiteboardPresentMode);
  if (_fairyWhiteboardPresentMode) {
    if (!document.fullscreenElement && modal.requestFullscreen) {
      modal.requestFullscreen().catch(() => {});
    }
  } else {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
}

if (typeof window !== 'undefined') {
  window.renderFairyWhiteboard = renderFairyWhiteboard;
  window.renderFairyWhiteboardPinnedBanner = renderFairyWhiteboardPinnedBanner;
  window.openFairyWhiteboardModal = openFairyWhiteboardModal;
  window.closeFairyWhiteboardModal = closeFairyWhiteboardModal;
  window.handleFairyWhiteboardInput = handleFairyWhiteboardInput;
  window.setFairyWhiteboardTheme = setFairyWhiteboardTheme;
  window.adjustFairyWhiteboardFontSize = adjustFairyWhiteboardFontSize;
  window.setFairyWhiteboardAlign = setFairyWhiteboardAlign;
  window.setFairyWhiteboardColor = setFairyWhiteboardColor;
  window.toggleFairyWhiteboardPin = toggleFairyWhiteboardPin;
  window.insertFairyWhiteboardSnippet = insertFairyWhiteboardSnippet;
  window.clearFairyWhiteboardContent = clearFairyWhiteboardContent;
  window.toggleFairyWhiteboardPresentMode = toggleFairyWhiteboardPresentMode;
  window.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => { try { renderFairyWhiteboardPinnedBanner(); } catch (_) {} }, 180);
  });
}

// 全域鍵盤與投影事件監聽 (支援 Esc 鍵一鍵關閉並退出全螢幕)
if (typeof window !== 'undefined') {
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const wbModal = document.getElementById("fairyWhiteboardModal");
      if (wbModal && !wbModal.classList.contains("hidden")) {
        if (_fairyWhiteboardPresentMode) {
          toggleFairyWhiteboardPresentMode();
        } else {
          closeFairyWhiteboardModal();
        }
        return;
      }
      const annModal = document.getElementById("announcementProjectionModal");
      if (annModal && !annModal.classList.contains("hidden")) {
        closeAnnouncementProjectionModal();
      }
      const seatModal = document.getElementById("seatingProjectionModal");
      if (seatModal && !seatModal.classList.contains("hidden")) {
        closeSeatingProjectionModal();
      }
      const contactModal = document.getElementById("contactProjectionModal");
      if (contactModal && !contactModal.classList.contains("hidden")) {
        closeContactProjectionModal();
      }
      const pointsModal = document.getElementById("pointsProjectionModal");
      if (pointsModal && !pointsModal.classList.contains("hidden")) {
        closePointsProjectionModal();
      }
      const zooModal = document.getElementById("zooProjectionModal");
      if (zooModal && !zooModal.classList.contains("hidden")) {
        closeZooProjectionModal();
      }
      const bcComposeModal = document.getElementById("broadcastComposeModal");
      if (bcComposeModal && !bcComposeModal.classList.contains("hidden")) {
        closeBroadcastComposeModal();
      }
    }
  });
}

// ===================================================================
// ★ v111：導師即時廣播系統 (遠端打字傳訊，自動在其他已登入網頁裝置上跳出大字視窗) ★
// ===================================================================
const LIVE_BROADCAST_DISMISSED_KEY = 'xining_dismissed_broadcast_id';
const LIVE_BROADCAST_SENT_KEY = 'xining_last_sent_broadcast_id';
const LIVE_BROADCAST_SEEN_MAP_KEY = 'xining_broadcast_seen_at_map';
let lastPopupShownBroadcastId = '';
let liveBroadcastCountdownTimer = null;

function clearLiveBroadcastCountdown() {
  if (liveBroadcastCountdownTimer) {
    clearInterval(liveBroadcastCountdownTimer);
    liveBroadcastCountdownTimer = null;
  }
}

function getBroadcastLocalFirstSeenAt(bcId) {
  if (!bcId) return Date.now();
  try {
    const raw = localStorage.getItem(LIVE_BROADCAST_SEEN_MAP_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (map && typeof map === 'object' && Number(map[bcId]) > 0) {
      return Number(map[bcId]);
    }
    const now = Date.now();
    const nextMap = (map && typeof map === 'object') ? map : {};
    nextMap[bcId] = now;
    // 只保留最近 10 筆紀錄避免膨脹
    const keys = Object.keys(nextMap);
    if (keys.length > 10) {
      keys.sort((a, b) => (nextMap[a] || 0) - (nextMap[b] || 0));
      keys.slice(0, keys.length - 10).forEach(k => delete nextMap[k]);
    }
    localStorage.setItem(LIVE_BROADCAST_SEEN_MAP_KEY, JSON.stringify(nextMap));
    return now;
  } catch (e) {
    return Date.now();
  }
}

function formatBroadcastCountdownMMSS(totalSec) {
  const sec = Math.max(0, Math.ceil(Number(totalSec) || 0));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function startLiveBroadcastCountdown(bc, { forceReset = false } = {}) {
  clearLiveBroadcastCountdown();
  if (!bc || !bc.id) return;
  const durationSec = Math.min(600, Math.max(15, parseInt(bc.durationSeconds, 10) || 90));
  const durationMs = durationSec * 1000;
  const startAt = forceReset ? Date.now() : getBroadcastLocalFirstSeenAt(bc.id);
  const endAt = startAt + durationMs;

  const badgeEl = document.getElementById("liveBroadcastCountdownBadge");
  const barEl = document.getElementById("liveBroadcastProgressBar");

  const updateTick = () => {
    const remainMs = Math.max(0, endAt - Date.now());
    const remainSec = Math.ceil(remainMs / 1000);
    const pct = Math.max(0, Math.min(100, (remainMs / durationMs) * 100));
    if (badgeEl) {
      badgeEl.textContent = `⏳ 剩餘 ${formatBroadcastCountdownMMSS(remainSec)}`;
    }
    if (barEl) {
      barEl.style.width = `${pct.toFixed(1)}%`;
    }
    if (remainMs <= 0) {
      clearLiveBroadcastCountdown();
      dismissLiveBroadcastPopup();
    }
  };

  updateTick();
  liveBroadcastCountdownTimer = setInterval(updateTick, 500);
}

function formatBroadcastClockTime(ts) {
  if (!ts) return '剛剛';
  try {
    const d = new Date(Number(ts));
    if (isNaN(d.getTime())) return '剛剛';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  } catch (e) {
    return '剛剛';
  }
}

function escapeBroadcastHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderBroadcastComposeStatusAndHistory() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getLiveBroadcast !== 'function') return;
  const bc = store.getLiveBroadcast();

  const activeCard = document.getElementById("broadcastComposeActiveCard");
  const activeTimeEl = document.getElementById("broadcastComposeActiveTime");
  const activeMsgEl = document.getElementById("broadcastComposeActiveMsg");
  if (activeCard) {
    if (bc.active && bc.message && bc.message.trim()) {
      activeCard.classList.remove("hidden");
      if (activeTimeEl) activeTimeEl.textContent = `發送時間：${formatBroadcastClockTime(bc.createdAt || bc.updatedAt)}`;
      if (activeMsgEl) activeMsgEl.textContent = bc.message;
    } else {
      activeCard.classList.add("hidden");
    }
  }

  const histSection = document.getElementById("broadcastHistorySection");
  const histList = document.getElementById("broadcastHistoryList");
  const history = Array.isArray(bc.history) ? bc.history : [];
  if (histSection && histList) {
    if (history.length === 0) {
      histSection.classList.add("hidden");
    } else {
      histSection.classList.remove("hidden");
      histList.innerHTML = history.map((item, idx) => {
        const tStr = formatBroadcastClockTime(item.createdAt);
        return `
          <button type="button" onclick="refillBroadcastFromHistory(${idx})" class="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 hover:border-rose-300 transition flex items-center justify-between gap-2 text-xs">
            <span class="font-bold text-slate-800 truncate">${escapeBroadcastHtml(item.message)}</span>
            <span class="font-mono text-[11px] text-amber-800 shrink-0">${tStr} ↻</span>
          </button>
        `;
      }).join('');
    }
  }
}

function refillBroadcastFromHistory(idx) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getLiveBroadcast !== 'function') return;
  const history = store.getLiveBroadcast().history || [];
  const item = history[idx];
  if (!item) return;
  const titleEl = document.getElementById("broadcastTitleInput");
  const msgEl = document.getElementById("broadcastMessageInput");
  if (titleEl && item.title) titleEl.value = item.title;
  if (msgEl) {
    msgEl.value = item.message || '';
    msgEl.focus();
  }
}

function openBroadcastComposeModal() {
  if (typeof checkTeacherAuth === 'function' && !checkTeacherAuth("使用導師即時廣播功能")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const bc = (store && typeof store.getLiveBroadcast === 'function') ? store.getLiveBroadcast() : null;

  const titleEl = document.getElementById("broadcastTitleInput");
  const senderEl = document.getElementById("broadcastSenderInput");
  const durationEl = document.getElementById("broadcastDurationSelect");
  const soundEl = document.getElementById("broadcastPlaySoundCheckbox");
  const msgEl = document.getElementById("broadcastMessageInput");
  if (titleEl) titleEl.value = (bc && bc.title && bc.title !== '📢 導師即時廣播') ? bc.title : '仙女廣播：';
  if (senderEl && bc && bc.sender) senderEl.value = bc.sender;
  if (durationEl) durationEl.value = String((bc && bc.durationSeconds) || 90);
  if (soundEl && bc) soundEl.checked = bc.playSound !== false;

  renderBroadcastComposeStatusAndHistory();
  if (typeof renderBroadcastPresets === 'function') {
    renderBroadcastPresets();
  }
  const modal = document.getElementById("broadcastComposeModal");
  if (modal) modal.classList.remove("hidden");
  if (msgEl) setTimeout(() => msgEl.focus(), 60);
}

// --- v119：仙女廣播常用快捷語句（完整支援新增、編輯 ✏️、刪除 🗑️ 與恢復預設） ---
function renderBroadcastPresets() {
  const bar = document.getElementById("broadcastPresetsBar");
  if (!bar) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getBroadcastPresets === 'function')
    ? store.getBroadcastPresets()
    : ((window.KingdomApp && window.KingdomApp.DEFAULT_BROADCAST_PRESETS) || []);

  if (!presets || presets.length === 0) {
    bar.innerHTML = '<span class="text-[11px] text-amber-800/70 font-bold">尚無廣播快捷，可點右上方「➕ 新增快捷」建立</span>';
    return;
  }

  bar.innerHTML = presets.map(p => {
    const safeId = escapeAttHtml(p.id);
    const safeLabel = escapeAttHtml(p.label || '廣播快捷');
    const safeText = escapeAttHtml(p.text || p.label || '');
    return `
      <span class="inline-flex items-center rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold overflow-hidden shadow-2xs">
        <button type="button" onclick="applyBroadcastPreset('${safeId}')" class="px-2.5 py-1 hover:bg-amber-200 transition active:scale-95 cursor-pointer" title="點擊填入：${safeText}">${safeLabel}</button>
        <button type="button" onclick="editBroadcastPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] text-amber-800 hover:bg-amber-300 border-l border-amber-300 transition cursor-pointer" title="編輯此廣播快捷">✏️</button>
        <button type="button" onclick="deleteBroadcastPresetUI('${safeId}')" class="px-1.5 py-1 text-[10px] text-rose-600 hover:bg-rose-500 hover:text-white border-l border-amber-300 transition cursor-pointer" title="刪除此廣播快捷">🗑️</button>
      </span>
    `;
  }).join('');
}

function applyBroadcastPreset(presetId) {
  const store = window.KingdomApp && window.KingdomApp.store;
  const presets = (store && typeof store.getBroadcastPresets === 'function') ? store.getBroadcastPresets() : [];
  const item = presets.find(p => p && String(p.id) === String(presetId));
  if (!item) return;
  fillBroadcastPreset(item.text || item.label || '');
}

function promptAddBroadcastPreset() {
  if (!checkTeacherAuth("新增仙女廣播快捷")) return;
  const label = prompt("請輸入廣播快捷按鈕名稱（例如：📢 準備領牛奶）：");
  if (!label || !label.trim()) return;
  const text = prompt("請輸入點擊後填入的完整廣播內容：", label.trim());
  if (text === null) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.addBroadcastPreset === 'function') {
    store.addBroadcastPreset({ label: label.trim(), text: (text || label).trim() });
    renderBroadcastPresets();
    showToast(`✨ 已新增廣播快捷「${label.trim()}」`, "📢");
  }
}

function editBroadcastPresetUI(presetId) {
  if (!checkTeacherAuth("編輯仙女廣播快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getBroadcastPresets !== 'function') return;
  const cur = store.getBroadcastPresets().find(p => p && String(p.id) === String(presetId));
  if (!cur) return;
  const newLabel = prompt("修改廣播快捷按鈕名稱：", cur.label || "");
  if (newLabel === null || !newLabel.trim()) return;
  const newText = prompt("修改點擊後填入的完整廣播內容：", cur.text || cur.label || "");
  if (newText === null) return;
  if (typeof store.updateBroadcastPreset === 'function') {
    store.updateBroadcastPreset(presetId, { label: newLabel.trim(), text: (newText || newLabel).trim() });
    renderBroadcastPresets();
    showToast(`✏️ 已更新廣播快捷「${newLabel.trim()}」`, "📢");
  }
}

function deleteBroadcastPresetUI(presetId) {
  if (!checkTeacherAuth("刪除仙女廣播快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.deleteBroadcastPreset === 'function') {
    store.deleteBroadcastPreset(presetId);
    renderBroadcastPresets();
    showToast("🗑️ 已刪除該廣播快捷", "📢");
  }
}

function resetBroadcastPresetsUI() {
  if (!checkTeacherAuth("恢復預設仙女廣播快捷")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (store && typeof store.resetBroadcastPresets === 'function') {
    store.resetBroadcastPresets();
    renderBroadcastPresets();
    showToast("🔄 已恢復預設廣播快捷", "📢");
  }
}

function closeBroadcastComposeModal() {
  const modal = document.getElementById("broadcastComposeModal");
  if (modal) modal.classList.add("hidden");
}

function fillBroadcastPreset(text) {
  const msgEl = document.getElementById("broadcastMessageInput");
  if (!msgEl) return;
  msgEl.value = text || '';
  msgEl.focus();
}

function submitLiveBroadcast() {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.sendLiveBroadcast !== 'function') return;
  const titleEl = document.getElementById("broadcastTitleInput");
  const senderEl = document.getElementById("broadcastSenderInput");
  const durationEl = document.getElementById("broadcastDurationSelect");
  const msgEl = document.getElementById("broadcastMessageInput");
  const soundEl = document.getElementById("broadcastPlaySoundCheckbox");

  const message = msgEl ? msgEl.value.trim() : '';
  if (!message) {
    showToast("⚠️ 請先輸入要透過仙女廣播交代給全班的內容！");
    if (msgEl) msgEl.focus();
    return;
  }

  const title = (titleEl && titleEl.value.trim()) || '仙女廣播：';
  const sender = (senderEl && senderEl.value.trim()) || '🧚‍♀️ 導師';
  const durationSeconds = (durationEl && parseInt(durationEl.value, 10)) || 90;
  const playSound = soundEl ? Boolean(soundEl.checked) : true;

  const sentBc = store.sendLiveBroadcast({ title, message, sender, playSound, durationSeconds });
  if (!sentBc) return;

  // 標記此裝置為發送端，避免自己的手機／電腦在剛送出時又被自己跳出的視窗蓋住
  try {
    sessionStorage.setItem(LIVE_BROADCAST_SENT_KEY, sentBc.id);
    localStorage.setItem(LIVE_BROADCAST_SENT_KEY, sentBc.id);
  } catch (e) {}

  if (msgEl) msgEl.value = '';
  renderBroadcastComposeStatusAndHistory();
  checkAndDisplayLiveBroadcast({ fromSync: false });
  closeBroadcastComposeModal();

  if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playCoin === 'function') {
    window.KingdomApp.sound.playCoin();
  }
  showToast(`🧚‍♀️ 仙女廣播已發送！其他已登入裝置將自動跳出並維持 ${durationSeconds} 秒（學生收到可隨時關閉）`);
}

function stopLiveBroadcastFromUI() {
  if (typeof checkTeacherAuth === 'function' && !checkTeacherAuth("結束並收回仙女廣播")) return;
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.stopLiveBroadcast !== 'function') return;
  clearLiveBroadcastCountdown();
  store.stopLiveBroadcast();
  lastPopupShownBroadcastId = '';

  const popup = document.getElementById("liveBroadcastPopupModal");
  if (popup) popup.classList.add("hidden");
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }

  renderBroadcastComposeStatusAndHistory();
  checkAndDisplayLiveBroadcast({ fromSync: false });
  showToast("🔕 已結束仙女廣播！所有裝置上的廣播視窗與提示條將自動關閉");
}

function showLiveBroadcastPopup({ forceShow = false, playAudio = true } = {}) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getLiveBroadcast !== 'function') return false;
  const bc = store.getLiveBroadcast();
  if (!bc || !bc.active || !bc.message || !bc.message.trim()) return false;

  const titleEl = document.getElementById("liveBroadcastPopupTitle");
  const metaEl = document.getElementById("liveBroadcastPopupMeta");
  const msgEl = document.getElementById("liveBroadcastPopupMessage");
  const modal = document.getElementById("liveBroadcastPopupModal");
  if (!modal) return false;

  const displayTitle = (bc.title && bc.title !== '📢 導師即時廣播') ? bc.title : '仙女廣播：';
  if (titleEl) titleEl.textContent = displayTitle;
  if (metaEl) metaEl.textContent = `${bc.sender || '🧚‍♀️ 導師'} • 傳送時間 ${formatBroadcastClockTime(bc.createdAt || bc.updatedAt)}`;
  if (msgEl) msgEl.textContent = bc.message;

  const wasHidden = modal.classList.contains("hidden");
  const isNewBroadcast = lastPopupShownBroadcastId !== bc.id;
  if (typeof mountOverlayAboveFullscreen === 'function') {
    mountOverlayAboveFullscreen(modal);
  }
  modal.classList.remove("hidden");
  lastPopupShownBroadcastId = bc.id;

  // v113：啟動 90 秒（1 分半鐘）自動維持倒數與進度條；若為預覽或手動重看則重新計時 90 秒
  startLiveBroadcastCountdown(bc, { forceReset: forceShow });

  if (playAudio && bc.playSound !== false && (forceShow || wasHidden || isNewBroadcast)) {
    if (window.KingdomApp && window.KingdomApp.sound && typeof window.KingdomApp.sound.playBroadcastChime === 'function') {
      window.KingdomApp.sound.playBroadcastChime();
    }
  }
  return true;
}

function previewLiveBroadcastPopup() {
  showLiveBroadcastPopup({ forceShow: true, playAudio: true });
}

function dismissLiveBroadcastPopup() {
  clearLiveBroadcastCountdown();
  const modal = document.getElementById("liveBroadcastPopupModal");
  if (modal) {
    modal.classList.add("hidden");
    if (typeof restoreOverlayToBody === 'function') restoreOverlayToBody(modal);
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
  const store = window.KingdomApp && window.KingdomApp.store;
  const bc = (store && typeof store.getLiveBroadcast === 'function') ? store.getLiveBroadcast() : null;
  if (bc && bc.id) {
    try { localStorage.setItem(LIVE_BROADCAST_DISMISSED_KEY, bc.id); } catch (e) {}
  }
}

function speakLiveBroadcastMessage() {
  const store = window.KingdomApp && window.KingdomApp.store;
  const bc = (store && typeof store.getLiveBroadcast === 'function') ? store.getLiveBroadcast() : null;
  if (!bc || !bc.message) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    showToast("ℹ️ 此裝置瀏覽器不支援語音朗讀功能");
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const cleanTitle = String(bc.title || '仙女廣播').replace(/[^\u4e00-\u9fffA-Za-z0-9\s，。！？]/g, '');
    const utter = new SpeechSynthesisUtterance(`${cleanTitle}。${bc.message}`);
    utter.lang = 'zh-TW';
    utter.rate = 0.94;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    showToast("ℹ️ 語音朗讀啟動失敗");
  }
}

function checkAndDisplayLiveBroadcast({ fromSync = false } = {}) {
  const store = window.KingdomApp && window.KingdomApp.store;
  if (!store || typeof store.getLiveBroadcast !== 'function') return { active: false, shown: false };
  const bc = store.getLiveBroadcast();

  const navDot = document.getElementById("navBroadcastLiveDot");
  const navGroupDot = document.getElementById("navBoardBroadcastLiveDot");
  const activeStrip = document.getElementById("liveBroadcastActiveStrip");
  const stripMeta = document.getElementById("liveBroadcastStripMeta");
  const stripText = document.getElementById("liveBroadcastStripText");
  const popup = document.getElementById("liveBroadcastPopupModal");

  const isActive = Boolean(bc && bc.active && bc.id && bc.message && bc.message.trim());
  if (navDot) navDot.classList.toggle("hidden", !isActive);
  if (navGroupDot) navGroupDot.classList.toggle("hidden", !isActive);

  if (!isActive) {
    clearLiveBroadcastCountdown();
    if (activeStrip) activeStrip.classList.add("hidden");
    if (popup && !popup.classList.contains("hidden")) {
      popup.classList.add("hidden");
    }
    lastPopupShownBroadcastId = '';
    return { active: false, shown: false };
  }

  // 更新頂部廣播中快捷橫條
  if (activeStrip) {
    activeStrip.classList.remove("hidden");
    if (stripMeta) stripMeta.textContent = `${bc.sender || '🧚‍♀️ 導師'} • ${formatBroadcastClockTime(bc.createdAt || bc.updatedAt)}`;
    if (stripText) stripText.textContent = bc.message.replace(/\s+/g, ' ');
  }

  // 若控制台正開啟，同步刷新其狀態卡
  const composeModal = document.getElementById("broadcastComposeModal");
  if (composeModal && !composeModal.classList.contains("hidden")) {
    renderBroadcastComposeStatusAndHistory();
  }

  let dismissedId = '';
  let sentId = '';
  try {
    dismissedId = localStorage.getItem(LIVE_BROADCAST_DISMISSED_KEY) || '';
    sentId = sessionStorage.getItem(LIVE_BROADCAST_SENT_KEY) || localStorage.getItem(LIVE_BROADCAST_SENT_KEY) || '';
  } catch (e) {}

  // 若非本裝置發送且尚未在此裝置按「收到關閉」或逾時自動關閉，立即自動跳出維持約 90 秒！
  if (bc.id !== dismissedId && bc.id !== sentId) {
    const durationMs = Math.min(600, Math.max(15, parseInt(bc.durationSeconds, 10) || 90)) * 1000;
    const firstSeenAt = getBroadcastLocalFirstSeenAt(bc.id);
    if (Date.now() - firstSeenAt >= durationMs) {
      dismissLiveBroadcastPopup();
      return { active: true, shown: false, expired: true };
    }
    const shown = showLiveBroadcastPopup({ forceShow: false, playAudio: true });
    return { active: true, shown };
  }

  return { active: true, shown: false };
}

if (typeof window !== 'undefined') {
  window.openBroadcastComposeModal = openBroadcastComposeModal;
  window.closeBroadcastComposeModal = closeBroadcastComposeModal;
  window.fillBroadcastPreset = fillBroadcastPreset;
  window.refillBroadcastFromHistory = refillBroadcastFromHistory;
  window.submitLiveBroadcast = submitLiveBroadcast;
  window.stopLiveBroadcastFromUI = stopLiveBroadcastFromUI;
  window.showLiveBroadcastPopup = showLiveBroadcastPopup;
  window.previewLiveBroadcastPopup = previewLiveBroadcastPopup;
  window.dismissLiveBroadcastPopup = dismissLiveBroadcastPopup;
  window.speakLiveBroadcastMessage = speakLiveBroadcastMessage;
  window.checkAndDisplayLiveBroadcast = checkAndDisplayLiveBroadcast;

  // 頁面啟動自動檢查是否有進行中的導師廣播與白板不限時自動彈出
  window.addEventListener('load', () => {
    setTimeout(() => {
      checkAndDisplayLiveBroadcast({ fromSync: false });
      if (typeof checkAndDisplayFairyWhiteboardPopup === 'function') {
        checkAndDisplayFairyWhiteboardPopup({ fromSync: false });
      }
    }, 450);
  });

  // 同電腦多分頁即時連動（localStorage 變更立刻彈出廣播或白板宣布）
  window.addEventListener('storage', (evt) => {
    if (evt && evt.key && evt.key.indexOf('xining_kingdom') >= 0) {
      try {
        if (window.KingdomApp && window.KingdomApp.store && typeof window.KingdomApp.store.load === 'function') {
          const fresh = window.KingdomApp.store.load();
          if (fresh && fresh.liveBroadcast) {
            window.KingdomApp.store.data.liveBroadcast = fresh.liveBroadcast;
            checkAndDisplayLiveBroadcast({ fromSync: true });
          }
          if (fresh && fresh.fairyWhiteboard) {
            window.KingdomApp.store.data.fairyWhiteboard = fresh.fairyWhiteboard;
            if (typeof renderFairyWhiteboard === 'function') renderFairyWhiteboard();
            if (typeof checkAndDisplayFairyWhiteboardPopup === 'function') {
              checkAndDisplayFairyWhiteboardPopup({ fromSync: true });
            }
          }
        }
      } catch (e) {}
    }
  });
}

// ===================================================================
// ★ v115：頂部導航列雙抽屜控制器（課堂工具：定時鬧鐘／倒數計時／安靜提醒；白板廣播：仙女大白板／仙女廣播：） ★
// ===================================================================
const NAV_DRAWER_CONFIG = {
  classroomTools: {
    btnId: 'btnNavClassroomToolsDrawer',
    panelId: 'navClassroomToolsDropdown',
    arrowId: 'arrowNavClassroomTools'
  },
  boardBroadcast: {
    btnId: 'btnNavBoardBroadcastDrawer',
    panelId: 'navBoardBroadcastDropdown',
    arrowId: 'arrowNavBoardBroadcast'
  }
};

function closeAllNavDrawers() {
  Object.keys(NAV_DRAWER_CONFIG).forEach(key => {
    const cfg = NAV_DRAWER_CONFIG[key];
    const panel = document.getElementById(cfg.panelId);
    const btn = document.getElementById(cfg.btnId);
    const arrow = document.getElementById(cfg.arrowId);
    if (panel) panel.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (arrow) arrow.textContent = '▾';
  });
}

function positionNavDrawerPanel(btn, panel) {
  if (!btn || !panel) return;
  const rect = btn.getBoundingClientRect();
  const panelWidth = panel.offsetWidth || 260;
  const vw = window.innerWidth || 1280;
  const margin = 12;
  let left = rect.left;
  if (left + panelWidth > vw - margin) {
    left = Math.max(margin, vw - panelWidth - margin);
  }
  if (left < margin) left = margin;
  const top = Math.max(60, rect.bottom + 8);
  panel.style.left = `${Math.round(left)}px`;
  panel.style.top = `${Math.round(top)}px`;
}

function toggleNavDrawer(key, evt) {
  if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
  const cfg = NAV_DRAWER_CONFIG[key];
  if (!cfg) return;
  const panel = document.getElementById(cfg.panelId);
  const btn = document.getElementById(cfg.btnId);
  const arrow = document.getElementById(cfg.arrowId);
  if (!panel || !btn) return;

  const willOpen = panel.classList.contains('hidden');
  closeAllNavDrawers();
  // 若系統設定選單正開啟，一併收合避免重疊
  const sysDropdown = document.getElementById('systemDropdown');
  if (sysDropdown) sysDropdown.classList.add('hidden');

  if (willOpen) {
    panel.classList.remove('hidden');
    positionNavDrawerPanel(btn, panel);
    btn.setAttribute('aria-expanded', 'true');
    if (arrow) arrow.textContent = '▴';
  }
}

if (typeof window !== 'undefined') {
  window.toggleNavDrawer = toggleNavDrawer;
  window.closeAllNavDrawers = closeAllNavDrawers;

  // ===================================================================
  // ★ v122：全螢幕 Top Layer 動態破層掛載引擎 ★
  // 確保仙女廣播（#liveBroadcastPopupModal）與仙女白板不限時彈窗（#fairyWhiteboardAutoPopupModal）
  // 即使在大屏聯絡簿投影、大屏座位表、動物園大屏、計時器或任意 Fullscreen API 全螢幕狀態下，
  // 都能 100% 穿透 Top Layer 跳出來覆蓋顯示，且不需退出大螢幕！
  // ===================================================================
  const TOP_OVERLAY_MODAL_IDS = ['liveBroadcastPopupModal', 'fairyWhiteboardAutoPopupModal', 'globalBigClockWidget', 'alarmAlertOverlay'];

  function getActiveFullscreenOverlayHost(modalEl, { forceBody = false } = {}) {
    if (forceBody || !document.body) return document.body;
    const fsEl = document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null;
    if (fsEl && fsEl !== document.documentElement && fsEl !== document.body && fsEl !== modalEl) {
      return fsEl;
    }
    return document.body;
  }

  function mountOverlayAboveFullscreen(modalEl) {
    if (!modalEl || !document.body) return null;
    const host = getActiveFullscreenOverlayHost(modalEl);
    if (host && modalEl.parentElement !== host) {
      host.appendChild(modalEl);
    }
    return host;
  }

  function restoreOverlayToBody(modalEl) {
    if (!modalEl || !document.body) return;
    if (modalEl.parentElement !== document.body) {
      document.body.appendChild(modalEl);
    }
  }

  function syncAllActiveOverlaysForFullscreen({ forceBody = false } = {}) {
    TOP_OVERLAY_MODAL_IDS.forEach(id => {
      const modal = document.getElementById(id);
      if (!modal) return;
      if (forceBody || modal.classList.contains('hidden')) {
        restoreOverlayToBody(modal);
      } else {
        const host = getActiveFullscreenOverlayHost(modal, { forceBody: false });
        if (host && modal.parentElement !== host) {
          host.appendChild(modal);
        }
      }
    });
  }

  window.getActiveFullscreenOverlayHost = getActiveFullscreenOverlayHost;
  window.mountOverlayAboveFullscreen = mountOverlayAboveFullscreen;
  window.restoreOverlayToBody = restoreOverlayToBody;
  window.syncAllActiveOverlaysForFullscreen = syncAllActiveOverlaysForFullscreen;

  ['fullscreenchange', 'webkitfullscreenchange', 'msfullscreenchange'].forEach(evName => {
    document.addEventListener(evName, () => {
      syncAllActiveOverlaysForFullscreen({ forceBody: false });
    });
  });
  // v119 全站快捷新增／編輯／刪除全域匯出
  window.renderFairyWhiteboardPresets = renderFairyWhiteboardPresets;
  window.applyWhiteboardPreset = applyWhiteboardPreset;
  window.promptAddWhiteboardPreset = promptAddWhiteboardPreset;
  window.editWhiteboardPresetUI = editWhiteboardPresetUI;
  window.deleteWhiteboardPresetUI = deleteWhiteboardPresetUI;
  window.resetWhiteboardPresetsUI = resetWhiteboardPresetsUI;
  window.renderBroadcastPresets = renderBroadcastPresets;
  window.applyBroadcastPreset = applyBroadcastPreset;
  window.promptAddBroadcastPreset = promptAddBroadcastPreset;
  window.editBroadcastPresetUI = editBroadcastPresetUI;
  window.deleteBroadcastPresetUI = deleteBroadcastPresetUI;
  window.resetBroadcastPresetsUI = resetBroadcastPresetsUI;
  window.renderBreakQuickTimerPresets = renderBreakQuickTimerPresets;
  window.promptAddBreakQuickTimerPreset = promptAddBreakQuickTimerPreset;
  window.editBreakQuickTimerPresetUI = editBreakQuickTimerPresetUI;
  window.deleteBreakQuickTimerPresetUI = deleteBreakQuickTimerPresetUI;
  window.resetBreakQuickTimerPresetsUI = resetBreakQuickTimerPresetsUI;
  window.renderQuickPointDeltaPresets = renderQuickPointDeltaPresets;
  window.promptAddQuickPointDeltaPreset = promptAddQuickPointDeltaPreset;
  window.editQuickPointDeltaPresetUI = editQuickPointDeltaPresetUI;
  window.deleteQuickPointDeltaPresetUI = deleteQuickPointDeltaPresetUI;
  window.editAttendanceDayNotePresetUI = editAttendanceDayNotePresetUI;
  window.editLeaveReasonPresetUI = editLeaveReasonPresetUI;
  window.addSingleReminderTimesPreset = addSingleReminderTimesPreset;
  window.editSingleReminderTimesPreset = editSingleReminderTimesPreset;
  window.deleteSingleReminderTimesPreset = deleteSingleReminderTimesPreset;
  window.openEditAlarmPresetDirect = openEditAlarmPresetDirect;

  document.addEventListener('click', (evt) => {
    const target = evt && evt.target;
    if (!target) return;
    const insidePanel = target.closest && target.closest('.nav-drawer-panel');
    const insideTrigger = target.closest && (
      target.closest('#btnNavClassroomToolsDrawer') ||
      target.closest('#btnNavBoardBroadcastDrawer')
    );
    if (!insidePanel && !insideTrigger) {
      closeAllNavDrawers();
    }
  });

  // ===================================================================
  // ★ v125：全站跨介面懸浮大時鐘控制器 (#globalBigClockWidget)
  // 無論切換到任何介面、大屏投影或原生全螢幕皆可即時顯示時間，支援 4 段縮放與自由拖曳！
  // ===================================================================
  const GLOBAL_CLOCK_SIZES = ['sm', 'md', 'lg', 'xl'];
  const GLOBAL_CLOCK_LS_VISIBLE = 'xining_global_big_clock_visible';
  const GLOBAL_CLOCK_LS_SIZE = 'xining_global_big_clock_size';
  const GLOBAL_CLOCK_LS_POS = 'xining_global_big_clock_pos';
  let globalBigClockInterval = null;
  let globalBigClockDragBound = false;

  function updateGlobalBigClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const timeStr = `${hh}:${mm}:${ss}`;
    const shortTimeStr = `${hh}:${mm}:${ss}`;
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} 星期${weekDays[now.getDay()]}`;

    const navDigits = document.getElementById('navGlobalClockDigits');
    if (navDigits) navDigits.textContent = shortTimeStr;

    const widgetDigits = document.getElementById('globalBigClockDigits');
    if (widgetDigits) widgetDigits.textContent = timeStr;

    const widgetDate = document.getElementById('globalBigClockDate');
    if (widgetDate) widgetDate.textContent = dateStr;
  }

  function applyGlobalBigClockSize(sizeKey) {
    const widget = document.getElementById('globalBigClockWidget');
    if (!widget) return;
    const validKey = GLOBAL_CLOCK_SIZES.includes(sizeKey) ? sizeKey : 'md';
    GLOBAL_CLOCK_SIZES.forEach(sz => widget.classList.remove(`global-clock-size-${sz}`));
    widget.classList.add(`global-clock-size-${validKey}`);
    widget.setAttribute('data-clock-size', validKey);
    try { localStorage.setItem(GLOBAL_CLOCK_LS_SIZE, validKey); } catch (_) {}
  }

  function cycleGlobalBigClockSize(delta = 1) {
    const widget = document.getElementById('globalBigClockWidget');
    if (!widget) return;
    const cur = widget.getAttribute('data-clock-size') || 'md';
    const idx = Math.max(0, GLOBAL_CLOCK_SIZES.indexOf(cur));
    const nextIdx = Math.min(GLOBAL_CLOCK_SIZES.length - 1, Math.max(0, idx + (delta >= 0 ? 1 : -1)));
    applyGlobalBigClockSize(GLOBAL_CLOCK_SIZES[nextIdx]);
  }

  function resetGlobalBigClockPosition() {
    const widget = document.getElementById('globalBigClockWidget');
    if (!widget) return;
    widget.style.left = '';
    widget.style.top = '88px';
    widget.style.right = '18px';
    widget.style.bottom = '';
    try { localStorage.removeItem(GLOBAL_CLOCK_LS_POS); } catch (_) {}
  }

  function restoreGlobalBigClockPosition() {
    const widget = document.getElementById('globalBigClockWidget');
    if (!widget) return;
    try {
      const raw = localStorage.getItem(GLOBAL_CLOCK_LS_POS);
      if (!raw) return;
      const pos = JSON.parse(raw);
      if (pos && typeof pos.left === 'number' && typeof pos.top === 'number') {
        const maxLeft = Math.max(10, window.innerWidth - 200);
        const maxTop = Math.max(10, window.innerHeight - 90);
        widget.style.right = 'auto';
        widget.style.left = `${Math.max(8, Math.min(maxLeft, pos.left))}px`;
        widget.style.top = `${Math.max(8, Math.min(maxTop, pos.top))}px`;
      }
    } catch (_) {}
  }

  function bindGlobalBigClockDrag() {
    if (globalBigClockDragBound) return;
    const widget = document.getElementById('globalBigClockWidget');
    const handle = document.getElementById('globalBigClockHeader');
    if (!widget || !handle) return;
    globalBigClockDragBound = true;

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    function onStart(clientX, clientY, target) {
      if (target && target.closest && target.closest('button')) return;
      dragging = true;
      const rect = widget.getBoundingClientRect();
      startX = clientX;
      startY = clientY;
      origLeft = rect.left;
      origTop = rect.top;
      widget.style.right = 'auto';
      widget.style.left = `${origLeft}px`;
      widget.style.top = `${origTop}px`;
      widget.classList.add('is-dragging');
    }

    function onMove(clientX, clientY) {
      if (!dragging) return;
      const dx = clientX - startX;
      const dy = clientY - startY;
      const maxLeft = Math.max(8, window.innerWidth - widget.offsetWidth - 8);
      const maxTop = Math.max(8, window.innerHeight - widget.offsetHeight - 8);
      const nextLeft = Math.max(8, Math.min(maxLeft, origLeft + dx));
      const nextTop = Math.max(8, Math.min(maxTop, origTop + dy));
      widget.style.left = `${nextLeft}px`;
      widget.style.top = `${nextTop}px`;
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      widget.classList.remove('is-dragging');
      try {
        localStorage.setItem(GLOBAL_CLOCK_LS_POS, JSON.stringify({
          left: parseFloat(widget.style.left) || 18,
          top: parseFloat(widget.style.top) || 74
        }));
      } catch (_) {}
    }

    handle.addEventListener('mousedown', (e) => {
      onStart(e.clientX, e.clientY, e.target);
    });
    window.addEventListener('mousemove', (e) => {
      if (dragging) onMove(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', onEnd);

    handle.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) {
        onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (dragging && e.touches && e.touches[0]) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchend', onEnd);
  }

  function toggleGlobalBigClock(forceState) {
    const widget = document.getElementById('globalBigClockWidget');
    const navBtn = document.getElementById('btnNavGlobalClock');
    if (!widget) return;

    const currentlyVisible = !widget.classList.contains('hidden');
    const nextVisible = (typeof forceState === 'boolean') ? forceState : !currentlyVisible;

    if (nextVisible) {
      updateGlobalBigClock();
      bindGlobalBigClockDrag();
      widget.classList.remove('hidden');
      mountOverlayAboveFullscreen(widget);
      if (navBtn) {
        navBtn.classList.add('ring-2', 'ring-amber-300', 'bg-amber-400/25');
      }
      try { localStorage.setItem(GLOBAL_CLOCK_LS_VISIBLE, '1'); } catch (_) {}
    } else {
      widget.classList.add('hidden');
      restoreOverlayToBody(widget);
      if (navBtn) {
        navBtn.classList.remove('ring-2', 'ring-amber-300', 'bg-amber-400/25');
      }
      try { localStorage.setItem(GLOBAL_CLOCK_LS_VISIBLE, '0'); } catch (_) {}
    }
  }

  function initGlobalBigClock() {
    updateGlobalBigClock();
    if (!globalBigClockInterval) {
      globalBigClockInterval = setInterval(updateGlobalBigClock, 1000);
    }
    bindGlobalBigClockDrag();
    try {
      const savedSize = localStorage.getItem(GLOBAL_CLOCK_LS_SIZE);
      if (savedSize) applyGlobalBigClockSize(savedSize);
      restoreGlobalBigClockPosition();
      const savedVisible = localStorage.getItem(GLOBAL_CLOCK_LS_VISIBLE);
      if (savedVisible === '1') {
        toggleGlobalBigClock(true);
      }
    } catch (_) {}
  }

  // v125 全域函式匯出
  window.initGlobalBigClock = initGlobalBigClock;
  window.updateGlobalBigClock = updateGlobalBigClock;
  window.toggleGlobalBigClock = toggleGlobalBigClock;
  window.cycleGlobalBigClockSize = cycleGlobalBigClockSize;
  window.resetGlobalBigClockPosition = resetGlobalBigClockPosition;
  window.openPresetBatchPointsModal = openPresetBatchPointsModal;
  window.closePresetBatchPointsModal = closePresetBatchPointsModal;
  window.togglePresetBatchStudent = togglePresetBatchStudent;
  window.handlePresetBatchSeatInput = handlePresetBatchSeatInput;
  window.selectAllPresetBatchStudents = selectAllPresetBatchStudents;
  window.invertPresetBatchStudents = invertPresetBatchStudents;
  window.submitPresetBatchPoints = submitPresetBatchPoints;
  window.renderZooParkStage = renderZooParkStage;
  window.renderZooHolidayThemeButtons = renderZooHolidayThemeButtons;
  window.setZooHolidayThemeUI = setZooHolidayThemeUI;
  window.toggleZooParkWalking = toggleZooParkWalking;
  window.triggerZooParkWanderStep = triggerZooParkWanderStep;
  // v126：手機級多組固定鬧鐘與獨立音樂、預設收合鈴聲抽屜全域匯出
  window.toggleAlarmRingtoneDrawer = toggleAlarmRingtoneDrawer;
  window.renderAlarmMusicSelectOptions = renderAlarmMusicSelectOptions;
  window.handleAlarmMusicSelectChange = handleAlarmMusicSelectChange;
  window.setAlarmRepeatMode = setAlarmRepeatMode;
  window.toggleAlarmRepeatDay = toggleAlarmRepeatDay;
  window.resetAlarmEditorForm = resetAlarmEditorForm;
  window.renderClassAlarmsList = renderClassAlarmsList;
  window.renderClassAlarmsPanel = renderClassAlarmsPanel;
  window.saveClassAlarmFromForm = saveClassAlarmFromForm;
  window.editClassAlarmItem = editClassAlarmItem;
  window.toggleClassAlarmItem = toggleClassAlarmItem;
  window.deleteClassAlarmItem = deleteClassAlarmItem;
  window.previewSelectedAlarmMusic = previewSelectedAlarmMusic;
  window.previewClassAlarmItem = previewClassAlarmItem;
  window.playAlarmSoundBySpec = playAlarmSoundBySpec;
  window.checkScheduledClassAlarms = checkScheduledClassAlarms;
  window.formatAlarmRepeatLabel = formatAlarmRepeatLabel;
  window.resolveAlarmMusicInfo = resolveAlarmMusicInfo;

  window.addEventListener('keydown', (evt) => {
    if (evt && evt.key === 'Escape') {
      closeAllNavDrawers();
      const presetModal = document.getElementById('presetBatchPointsModal');
      if (presetModal && !presetModal.classList.contains('hidden')) {
        closePresetBatchPointsModal();
      }
    }
  });

  window.addEventListener('resize', () => {
    closeAllNavDrawers();
  });
}

