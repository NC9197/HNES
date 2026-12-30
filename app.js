/**
 * 西寧國小五年二班 ‧ 西寧小小兵王國 (27人旗艦完整版)
 * 核心數據架構、可愛守護動物九大神獸 (五階金化進化)、雲端即時同步、歷史紀錄與狀態管理
 */

// ============================================================================
// 1. 27位小小兵初始名冊資料 (支援雙軌金幣制度：可用金幣 points 與生涯累積總額 lifetimePoints)
// ============================================================================
const DEFAULT_STUDENTS_27 = [
  { id: 1, seatNo: 1, name: "洪永恩", gender: "M", title: "漱口水發放官", birthday: "0315", points: 85, lifetimePoints: 85, animalType: "dog", petType: "dog", petExp: 85, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 2, seatNo: 2, name: "莊淇勛", gender: "M", title: "晨間小隊長", birthday: "0520", points: 160, lifetimePoints: 160, animalType: "dog", petType: "dog", petExp: 160, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 3, seatNo: 3, name: "黃胤哲", gender: "M", title: "設備掌管官", birthday: "0812", points: 210, lifetimePoints: 210, animalType: "dog", petType: "dog", petExp: 210, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 4, seatNo: 4, name: "吳秉叡", gender: "M", title: "清運小隊長", birthday: "1104", points: 65, lifetimePoints: 65, animalType: "dog", petType: "dog", petExp: 65, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 5, seatNo: 5, name: "王添福", gender: "M", title: "午休巡查官", birthday: "0228", points: 130, lifetimePoints: 130, animalType: "dog", petType: "dog", petExp: 130, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 6, seatNo: 6, name: "王邑丞", gender: "M", title: "清潔指揮官", birthday: "0709", points: 520, lifetimePoints: 520, animalType: "dog", petType: "dog", petExp: 520, secondPetType: "cat", secondPetExp: 20, pets: [{ type: "dog" }, { type: "cat" }] },
  { id: 7, seatNo: 7, name: "王識齊", gender: "M", title: "體能大將軍", birthday: "0923", points: 95, lifetimePoints: 95, animalType: "dog", petType: "dog", petExp: 95, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 8, seatNo: 8, name: "陳楷衡", gender: "M", title: "歸位巡查員", birthday: "0416", points: 145, lifetimePoints: 145, animalType: "dog", petType: "dog", petExp: 145, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 9, seatNo: 9, name: "王少謙", gender: "M", title: "回收清理官", birthday: "1205", points: 50, lifetimePoints: 50, animalType: "dog", petType: "dog", petExp: 50, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 10, seatNo: 10, name: "李承翰", gender: "M", title: "掌電小侍衛", birthday: "0630", points: 175, lifetimePoints: 175, animalType: "dog", petType: "dog", petExp: 175, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 11, seatNo: 11, name: "巫律杋", gender: "M", title: "香蕉御廚長", birthday: "0118", points: 115, lifetimePoints: 115, animalType: "dog", petType: "dog", petExp: 115, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 12, seatNo: 12, name: "陳彥廷", gender: "M", title: "值日勤務官", birthday: "1010", points: 240, lifetimePoints: 240, animalType: "dog", petType: "dog", petExp: 240, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 13, seatNo: 13, name: "林詰程", gender: "M", title: "日誌紀錄官", birthday: "0403", points: 190, lifetimePoints: 190, animalType: "dog", petType: "dog", petExp: 190, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 14, seatNo: 14, name: "顏珦菲", gender: "F", title: "清潔指揮官", birthday: "0825", points: 155, lifetimePoints: 155, animalType: "dog", petType: "dog", petExp: 155, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 15, seatNo: 15, name: "王瑜嫣", gender: "F", title: "作業點收官", birthday: "0614", points: 535, lifetimePoints: 535, animalType: "dog", petType: "dog", petExp: 535, secondPetType: "rabbit", secondPetExp: 35, pets: [{ type: "dog" }, { type: "rabbit" }] },
  { id: 16, seatNo: 16, name: "李堇夢", gender: "F", title: "體能大將軍", birthday: "0329", points: 80, lifetimePoints: 80, animalType: "dog", petType: "dog", petExp: 80, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 17, seatNo: 17, name: "廖妘熙", gender: "F", title: "潔牙督導官", birthday: "1119", points: 125, lifetimePoints: 125, animalType: "dog", petType: "dog", petExp: 125, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 18, seatNo: 18, name: "方庭妤", gender: "F", title: "餐具小總長", birthday: "0508", points: 205, lifetimePoints: 205, animalType: "dog", petType: "dog", petExp: 205, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 19, seatNo: 19, name: "楊晏熏", gender: "F", title: "訂正審查官", birthday: "0915", points: 140, lifetimePoints: 140, animalType: "dog", petType: "dog", petExp: 140, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 20, seatNo: 20, name: "吳沛岑", gender: "F", title: "清潔指揮官", birthday: "0722", points: 165, lifetimePoints: 165, animalType: "dog", petType: "dog", petExp: 165, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 21, seatNo: 21, name: "林倢希", gender: "F", title: "暖心小小兵", birthday: "0107", points: 280, lifetimePoints: 280, animalType: "dog", petType: "dog", petExp: 280, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 22, seatNo: 22, name: "廖紫婷", gender: "F", title: "公告佈達官", birthday: "1224", points: 90, lifetimePoints: 90, animalType: "dog", petType: "dog", petExp: 90, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 23, seatNo: 23, name: "吳欣菲", gender: "F", title: "秩序執法官", birthday: "0214", points: 135, lifetimePoints: 135, animalType: "dog", petType: "dog", petExp: 135, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 24, seatNo: 24, name: "林詠泓", gender: "F", title: "最高指揮官", birthday: "1002", points: 70, lifetimePoints: 70, animalType: "dog", petType: "dog", petExp: 70, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 25, seatNo: 25, name: "王子芸", gender: "F", title: "小小兵宰相", birthday: "0606", points: 225, lifetimePoints: 225, animalType: "dog", petType: "dog", petExp: 225, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 26, seatNo: 26, name: "梁語倢", gender: "F", title: "香蕉點數官", birthday: "0918", points: 110, lifetimePoints: 110, animalType: "dog", petType: "dog", petExp: 110, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] },
  { id: 27, seatNo: 27, name: "楊淳閔", gender: "F", title: "公告佈達官", birthday: "0425", points: 140, lifetimePoints: 140, animalType: "dog", petType: "dog", petExp: 140, secondPetType: null, secondPetExp: 0, pets: [{ type: "dog" }] }
];

// 預設自訂集點項目庫 (加分 & 扣分，導師可自由新增、修改、刪除)
const DEFAULT_POINT_PRESETS = [
  // 加分項目
  { id: 'p1', type: 'plus', label: '課堂積極發表', points: 2, icon: '💡' },
  { id: 'p2', type: 'plus', label: '遵守班級常規', points: 2, icon: '🛡️' },
  { id: 'p3', type: 'plus', label: '皇宮整潔認真', points: 3, icon: '🧹' },
  { id: 'p4', type: 'plus', label: '友愛互助同儕', points: 3, icon: '🤝' },
  { id: 'p5', type: 'plus', label: '奏章字跡優良', points: 3, icon: '📜' },
  { id: 'p6', type: 'plus', label: '特殊卓越貢獻', points: 5, icon: '👑' },
  // 扣分項目
  { id: 'm1', type: 'minus', label: '上課分心聊天', points: -1, icon: '🤐' },
  { id: 'm2', type: 'minus', label: '忘記帶學用品', points: -1, icon: '🎒' },
  { id: 'm3', type: 'minus', label: '走廊危險奔跑', points: -2, icon: '🏃' },
  { id: 'm4', type: 'minus', label: '作業未按時交', points: -2, icon: '⚠️' }
];

// 預設作業常用快捷項目庫
const DEFAULT_HOMEWORK_PRESETS = [
  { id: 'hw_pre_1', subject: '國語', name: '國習', fullName: '國語習作完成' },
  { id: 'hw_pre_2', subject: '國語', name: '造詞', fullName: '生字造詞甲乙本' },
  { id: 'hw_pre_3', subject: '國語', name: '圈詞', fullName: '國語圈詞隨堂本' },
  { id: 'hw_pre_4', subject: '數學', name: '數習', fullName: '數學習作進度' },
  { id: 'hw_pre_5', subject: '數學', name: '數練', fullName: '數學隨堂練習本' },
  { id: 'hw_pre_6', subject: '自然', name: '自習', fullName: '自然習作觀察記錄' },
  { id: 'hw_pre_7', subject: '社會', name: '社習', fullName: '社會習作重點作業' },
  { id: 'hw_pre_8', subject: '綜合', name: '聯絡簿', fullName: '家長簽名聯絡簿' }
];

// 預設行為登記原因庫 (支援自省卡、愛班卡與常規提醒單快捷，導師可自由新增、編輯、刪除)
const DEFAULT_BEHAVIOR_REASONS = [
  { id: 'br_ref_1', type: 'reflection', label: '作業未交', text: '作業未交留座反省' },
  { id: 'br_ref_2', type: 'reflection', label: '上課分心聊私事', text: '上課分心聊私事' },
  { id: 'br_ref_3', type: 'reflection', label: '未帶課堂學用品', text: '未帶課堂學用品' },
  { id: 'br_ref_4', type: 'reflection', label: '未經許可擅離位', text: '未經許可擅離位' },
  { id: 'br_ref_5', type: 'reflection', label: '走廊危險奔跑追逐', text: '走廊危險奔跑追逐' },
  { id: 'br_srv_1', type: 'service', label: '遲到', text: '遲到' },
  { id: 'br_srv_2', type: 'service', label: '個人座位整潔不佳', text: '個人座位周遭整潔不佳' },
  { id: 'br_srv_3', type: 'service', label: '打掃責任區未落實', text: '打掃責任區未落實' },
  { id: 'br_srv_4', type: 'service', label: '忘記清空抽屜置物櫃', text: '忘記抽屜與置物櫃清空' },
  { id: 'br_srv_5', type: 'service', label: '公物使用後未歸位', text: '公物使用後未歸位' },
  // 常規提醒單快捷 (自我提醒書寫，支援指定書寫目標次數)
  { id: 'br_rem_1', type: 'reminder', label: '聽寫記得簽名', text: '聽寫要記得簽名', targetCount: 50 },
  { id: 'br_rem_2', type: 'reminder', label: '聯絡簿未簽名', text: '聯絡簿要記得請家長簽名', targetCount: 30 },
  { id: 'br_rem_3', type: 'reminder', label: '學用品記得帶', text: '每天出門前檢查書包學用品', targetCount: 30 },
  { id: 'br_rem_4', type: 'reminder', label: '走廊慢行不奔跑', text: '走廊常規慢行不奔跑', targetCount: 50 },
  { id: 'br_rem_5', type: 'reminder', label: '課堂專心不聊天', text: '上課專心聽講不說話', targetCount: 30 },
  { id: 'br_rem_6', type: 'reminder', label: '座位周遭保持整潔', text: '隨手撿垃圾保持座位整潔', targetCount: 30 }
];

// 預設早自修與重要提醒快捷項目庫 (導師可自由新增、修改、刪除、恢復預設)
const DEFAULT_REMINDER_PRESETS = [
  { id: 'rem_pre_1', label: '📖 專注靜心自修', text: '早自修：全班保持專注靜心自修' },
  { id: 'rem_pre_2', label: '✍️ 國語生字練習', text: '早自修：國語生字造詞隨堂練習' },
  { id: 'rem_pre_3', label: '➗ 數學隨堂演練', text: '早自修：數學隨堂演練計算題' },
  { id: 'rem_pre_4', label: '📚 閱讀班書日誌', text: '早自修：閱讀班書並記錄閱讀日誌' },
  { id: 'rem_pre_5', label: '🏃 明穿運動服鞋', text: '重要提醒：明日有體育課，請穿著西寧王國運動服與運動鞋' },
  { id: 'rem_pre_6', label: '📝 聯絡簿簽名', text: '重要提醒：請檢查家長聯絡簿簽名並繳交' },
  { id: 'rem_pre_7', label: '🎨 攜帶美勞用具', text: '重要提醒：攜帶美勞課所需用具與剪刀色紙' },
  { id: 'rem_pre_8', label: '🪥 餐後潔牙整理', text: '生活提醒：用餐完畢徹底潔牙並整理桌面' }
];

// v119：預設仙女白板宣布事項快捷庫（可自由新增、編輯、刪除、恢復預設，不會自動復活已刪項目）
const DEFAULT_WHITEBOARD_PRESETS = [
  { id: 'wb_pre_1', label: '📢 鐘響回座', text: '📢 鐘響囉！請各位小小兵立刻回座位安靜坐好！', color: 'pink' },
  { id: 'wb_pre_2', label: '🚶‍♀️ 專科教室集合', text: '🚶‍♀️ 下一節課請帶好課本與鉛筆盒，至走廊排隊前往專科教室！', color: 'purple' },
  { id: 'wb_pre_3', label: '🍱 午餐打菜提醒', text: '🍱 午餐時間到！請抬餐小幫手洗手準備打菜，其餘同學拿出餐具！', color: 'amber' },
  { id: 'wb_pre_4', label: '🧹 放學整潔檢查', text: '🧹 放學前請檢查：抽屜清空、地板乾淨、椅子靠攏、水壺餐袋帶回家！', color: 'emerald' },
  { id: 'wb_pre_5', label: '📝 補抄聯絡簿', text: '📝 臨時通知：請打開聯絡簿，補抄最新宣布事項！', color: 'sky' },
  { id: 'wb_pre_6', label: '🎉 嘉獎全班', text: '🎉 太棒了！今天全班表現超級優秀，給自己一個愛的鼓勵！', color: 'rose' }
];

// v119：預設仙女廣播常用快捷語句庫（可自由新增、編輯、刪除、恢復預設）
const DEFAULT_BROADCAST_PRESETS = [
  { id: 'bc_pre_1', label: '⏳ 老師晚 5 分鐘進教室', text: '老師正在開會／處理事務，會晚 5 分鐘進教室，請大家先安靜自習！' },
  { id: 'bc_pre_2', label: '📚 請先收齊聯絡簿與作業', text: '請班長與各科小老師先帶領全班收齊聯絡簿與作業，放上講台！' },
  { id: 'bc_pre_3', label: '🏃 準備前往科任教室／集合', text: '請全班整理桌面、帶齊學用品，準備排隊前往科任教室／操場集合！' },
  { id: 'bc_pre_4', label: '🤫 回座位保持安靜等老師', text: '請大家先回到座位保持安靜，等老師回到教室再宣布重要事項！' },
  { id: 'bc_pre_5', label: '📖 安靜閱讀預習加分', text: '請先拿出課本安靜預習或閱讀課外書，表現優異的組別老師回來加分！' }
];

// v119：預設下課快速倒數快捷庫（可自由新增、編輯、刪除、恢復預設）
const DEFAULT_BREAK_QUICK_TIMER_PRESETS = [
  { id: 'bq_pre_1', minutes: 5, label: '5分鐘短下課', btnText: '⏱️ 5分', highlight: false },
  { id: 'bq_pre_2', minutes: 10, label: '10分鐘下課', btnText: '⏱️ 10分', highlight: false },
  { id: 'bq_pre_3', minutes: 20, label: '20分鐘大下課', btnText: '🌟 20分大下課', highlight: true }
];

// v119：預設手動輸入座號快捷加減點按鈕庫（可自由新增、編輯、刪除、恢復預設）
const DEFAULT_QUICK_POINT_DELTA_PRESETS = [
  { id: 'qpd_pre_1', delta: 1, label: '+1 🍎' },
  { id: 'qpd_pre_2', delta: 2, label: '+2 🍎' },
  { id: 'qpd_pre_3', delta: 3, label: '+3 🍎' },
  { id: 'qpd_pre_4', delta: 5, label: '+5 🍎' },
  { id: 'qpd_pre_5', delta: -1, label: '-1 ⚠️' },
  { id: 'qpd_pre_6', delta: -2, label: '-2 ⚠️' }
];

// v105：預設個別學生未出席／請假原因快捷鍵（導師可一鍵套用、自由新增、編輯、刪除與恢復預設）
const DEFAULT_LEAVE_REASON_PRESETS = [
  { id: 'lv_pre_1', leaveType: 'sick', label: '🤒 發燒就醫', text: '發燒身體不適，門診就醫休養' },
  { id: 'lv_pre_2', leaveType: 'sick', label: '🤧 感冒休養', text: '感冒咳嗽流鼻水，在家休養' },
  { id: 'lv_pre_3', leaveType: 'sick', label: '🤢 腸胃不適', text: '腸胃炎／腹痛不適，門診休養' },
  { id: 'lv_pre_4', leaveType: 'sick', label: '🦷 牙科／回診', text: '牙科或醫院定期回診追蹤' },
  { id: 'lv_pre_5', leaveType: 'personal', label: '✈️ 家庭旅遊', text: '家庭出遊／外縣市行程請事假' },
  { id: 'lv_pre_6', leaveType: 'personal', label: '🏠 家中有事', text: '家中有要事需處理請事假' },
  { id: 'lv_pre_7', leaveType: 'official', label: '🏆 代表參賽', text: '代表學校參加競賽或公出活動' },
  { id: 'lv_pre_8', leaveType: 'bereavement', label: '🕊️ 家中治喪', text: '家中長輩治喪請喪假' }
];

// v105：預設全班未出席／免打卡原因快捷鍵（導師可一鍵套用、自由新增、刪除與恢復預設）
const DEFAULT_ATTENDANCE_DAY_NOTE_PRESETS = [
  { id: 'dn_pre_1', type: 'national_holiday', icon: '🇹🇼', label: '🇹🇼 國定假日（免打卡）', reason: '國定假日放假，全班不需打卡' },
  { id: 'dn_pre_2', type: 'makeup_holiday', icon: '🗓️', label: '🗓️ 彈性放假／補假', reason: '連假彈性放假或補假，全班免打卡' },
  { id: 'dn_pre_3', type: 'school_holiday', icon: '🏫', label: '🏫 校慶／運動會補假', reason: '校慶或運動會補假一天，全班免打卡' },
  { id: 'dn_pre_4', type: 'typhoon', icon: '🌀', label: '🌀 颱風／停班停課', reason: '天然災害停班停課，全班免打卡' },
  { id: 'dn_pre_5', type: 'field_trip', icon: '🚌', label: '🚌 校外教學日', reason: '全班校外教學／戶外教育，免晨間打卡' },
  { id: 'dn_pre_6', type: 'school_event', icon: '🎉', label: '🎉 全校活動（免晨檢）', reason: '全校大型活動（園遊會／運動會等），免晨間打卡' },
  { id: 'dn_pre_7', type: 'system_issue', icon: '💻', label: '💻 設備／網路維護', reason: '教室大屏或網路維護，本日未開放自主打卡' },
  { id: 'dn_pre_8', type: 'other', icon: '✏️', label: '✏️ 其他自訂原因', reason: '' }
];

// 預設課堂作息鐘聲快捷項目庫 (導師可自由新增、修改、刪除、恢復預設)
const DEFAULT_ALARM_PRESETS = [
  { id: 'alarm_pre_1', time: '08:40', btnText: '08:40 一上', label: '第一節上課', highlight: false },
  { id: 'alarm_pre_2', time: '09:20', btnText: '09:20 一休', label: '第一節下課', highlight: false },
  { id: 'alarm_pre_3', time: '10:10', btnText: '10:10 大下課 🌟', label: '第二節下課 (大下課)', highlight: true },
  { id: 'alarm_pre_4', time: '11:10', btnText: '11:10 三休', label: '第三節下課', highlight: false },
  { id: 'alarm_pre_5', time: '12:00', btnText: '12:00 午餐 🍱', label: '午餐御膳時間', highlight: false },
  { id: 'alarm_pre_6', time: '13:20', btnText: '13:20 午休畢', label: '午休結束醒盹', highlight: false },
  { id: 'alarm_pre_7', time: '14:10', btnText: '14:10 五休', label: '第五節下課', highlight: false },
  { id: 'alarm_pre_8', time: '15:00', btnText: '15:00 六休', label: '第六節下課', highlight: false },
  { id: 'alarm_pre_9', time: '15:55', btnText: '15:55 放學 🎒', label: '放學鐘聲回家', highlight: true }
];

// v126：內建 6 種不同風格鬧鐘鈴聲旋律（每個鬧鐘可獨立指定不同音樂，亦可選用本機音檔或 YouTube 歌曲）
const ALARM_BUILTIN_RINGTONES = [
  { id: 'westminster', label: '🔔 經典西敏寺鐘聲', desc: '清脆優雅的校園上下課經典鐘聲', loopMs: 3600 },
  { id: 'musicbox', label: '🎵 夢幻八音盒', desc: '柔和溫馨的高音八音盒叮噹旋律（適合午休醒盹）', loopMs: 3200 },
  { id: 'cheerful', label: '🎺 活力晨間號角', desc: '元氣滿滿的上行號角（適合早自修與集合提醒）', loopMs: 2800 },
  { id: 'chime', label: '✨ 空靈水晶風鈴', desc: '輕柔空靈的舒心風鈴和弦（適合靜心閱讀結束）', loopMs: 3400 },
  { id: 'piano', label: '🎹 歡樂小星星鋼琴', desc: '活潑可愛的雙音小星星鋼琴旋律（適合下課放學）', loopMs: 3400 },
  { id: 'digital', label: '⏰ 精神電子鬧鈴', desc: '清脆俐落的四連音電子鈴（重要事務絕不漏聽）', loopMs: 2200 }
];

// 預設課堂活動倒數計時情境快捷庫 (導師可自由新增、修改、刪除、恢復預設)
const DEFAULT_TIMER_PRESETS = [
  { id: 'tm_1', label: '抄寫家庭聯絡簿', btnText: '📜 寫聯絡簿 (5分)', seconds: 300 },
  { id: 'tm_2', label: '課堂小組討論', btnText: '👥 小組討論 (10分)', seconds: 600 },
  { id: 'tm_3', label: '隨堂練習測驗', btnText: '✏️ 課堂測驗 (15分)', seconds: 900 },
  { id: 'tm_4', label: '晨間寧靜閱讀', btnText: '📖 晨讀專注 (20分)', seconds: 1200 },
  { id: 'tm_5', label: '課間下課倒數', btnText: '🔔 下課倒數 (10分)', seconds: 600 }
];

// 預設下課紅綠燈課堂作息時程表 (各校作息時間可由導師自訂編輯、新增、刪除、恢復預設)
const DEFAULT_BELL_SCHEDULE = [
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

// 預設教室座位表 (5行 x 6列 = 30格)
// 最右邊為第一排 (1~5號)，向左依序為第二排 (6~10號)、第三排 (11~15號)、第四排 (16~20號)，最左邊兩排皆為第五排 (21~27號)
const DEFAULT_SEATING_CHART = [
  22, 21, 16, 11,  6,  1,
  24, 23, 17, 12,  7,  2,
  26, 25, 18, 13,  8,  3,
  null, 27, 19, 14,  9,  4,
  null, null, 20, 15, 10,  5
];

// 檢查是否為系統初始預設排位 (1~27依直排由右至左順序排列)
function isDefaultSeatingChart(chart) {
  if (!Array.isArray(chart) || chart.length !== DEFAULT_SEATING_CHART.length) return false;
  for (let i = 0; i < DEFAULT_SEATING_CHART.length; i++) {
    if (chart[i] !== DEFAULT_SEATING_CHART[i]) return false;
  }
  return true;
}


// 預設今日聯絡簿資料 (全手動純淨版，作業由導師每日自行填寫發布，系統絕不自動生成任何假作業)
const DEFAULT_CONTACT_BOOK = {
  date: getTodayDateString(),
  homeworkItems: [],
  reminders: [],
  fairyNote: "",
  queenMotto: ""
};

// 歷日聯絡簿歷史紀錄 (全手動純淨版，完全由導師手動發布與保存)
const DEFAULT_CONTACT_BOOK_HISTORY = {};

// ============================================================================
// 2. 可愛守護動物九大神獸進化庫 (v119 進化制：每累積 200 點進化一階，上限 1000 點滿級即可認養另一隻寵物！)
// 進化門檻：0 (萌芽寶寶) ➔ 200 (冒險小將) ➔ 400 (疾風騎士) ➔ 600 (烈焰戰士) ➔ 800 (閃耀英雄) ➔ 1000 (傳說王者 MAX)
// ============================================================================
const PET_EVOLUTION_STEP = 200;
const PET_MAX_POINTS = 1000;

// v127：班級萌寵公園 8 大台灣特色節日主題與動物配件定義（無萬聖節；支援藍天綠地／聖誕節／新年／元宵節／情人節／端午節／中秋節／國慶日）
const ZOO_HOLIDAY_THEMES = {
  sunny: {
    id: 'sunny',
    name: '陽光藍天綠地',
    shortName: '藍天綠地',
    icon: '☀️',
    badgeText: '☀️ 陽光藍天綠地公園',
    accessoryLabel: '原味自然造型',
    skyEmoji: '☀️',
    desc: '晴朗藍天白雲、翠綠草地與溫暖陽光，動物們悠哉漫步！'
  },
  christmas: {
    id: 'christmas',
    name: '聖誕雪地派對',
    shortName: '聖誕節',
    icon: '🎄',
    badgeText: '🎄 聖誕雪地萌寵公園',
    accessoryLabel: '紅白聖誕帽 🎅',
    skyEmoji: '❄️',
    desc: '浪漫飄雪、聖誕樹與禮物盒，全班動物換上可愛紅白聖誕帽！'
  },
  newyear: {
    id: 'newyear',
    name: '農曆新年賀歲',
    shortName: '新年',
    icon: '🧧',
    badgeText: '🧧 農曆新年賀歲公園',
    accessoryLabel: '紅金拜年福帽 🏮',
    skyEmoji: '🎆',
    desc: '喜氣紅金燈籠、璀璨煙火與桃花樹，動物們戴上喜氣拜年帽！'
  },
  lantern: {
    id: 'lantern',
    name: '元宵天燈花燈',
    shortName: '元宵節',
    icon: '🏮',
    badgeText: '🏮 元宵天燈花燈公園',
    accessoryLabel: '發光小花燈髮飾 🏮',
    skyEmoji: '🏮',
    desc: '溫馨星夜裡冉冉升空的祈福天燈與猜燈謎花燈，動物頭頂發光小紅燈籠！'
  },
  valentine: {
    id: 'valentine',
    name: '浪漫情人節',
    shortName: '情人節',
    icon: '💝',
    badgeText: '💝 浪漫情人節愛心公園',
    accessoryLabel: '粉紅愛心蝴蝶結 🎀',
    skyEmoji: '💖',
    desc: '夢幻粉紫晴空、飄浮愛心與玫瑰花瓣，動物戴上超甜美愛心蝴蝶結！'
  },
  dragonboat: {
    id: 'dragonboat',
    name: '端午龍舟粽香',
    shortName: '端午節',
    icon: '🐉',
    badgeText: '🐉 端午龍舟粽香公園',
    accessoryLabel: '超萌三角肉粽帽 🍙',
    skyEmoji: '🐉',
    desc: '初夏晴空碧水河畔與彩繪龍舟，全班動物戴上超可愛翠綠三角肉粽帽！'
  },
  midautumn: {
    id: 'midautumn',
    name: '中秋賞月星夜',
    shortName: '中秋節',
    icon: '🌕',
    badgeText: '🌕 中秋賞月星夜公園',
    accessoryLabel: '呆萌柚子帽 🍈',
    skyEmoji: '🌕',
    desc: '皎潔大滿月與璀璨星空，全班動物戴上超萌翠綠柚子帽賞月！'
  },
  nationalday: {
    id: 'nationalday',
    name: '雙十國慶煙火',
    shortName: '國慶日',
    icon: '🇹🇼',
    badgeText: '🇹🇼 雙十國慶煙火公園',
    accessoryLabel: '雙十彩星小帽 🎉',
    skyEmoji: '🎆',
    desc: '晴空彩旗飄揚與璀璨雙十國慶煙火，動物們戴上喜慶彩星派對帽慶生！'
  }
};

const ANIMAL_DEFINITIONS = {
  lion: {
    id: "lion",
    name: "威風獅王",
    icon: "🦁",
    color: "#f59e0b",
    bgGradient: "from-amber-400 to-amber-600",
    desc: "象徵勇氣、正義與領導力，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・包巾小獅 (0~199)", icon: "🍼", desc: "剛喝完奶的包巾獅嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・搖擺小獅 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！剛學會走路，搖搖擺擺超可愛！" },
      { min: 400, title: "🎒 活力兒童・背書包小獅 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！背起小書包戴護目鏡，天天準時上學！" },
      { min: 600, title: "🔥 熱血少年・烈焰獅少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！穿上烈焰戰甲展翅起飛，熱血滿點！" },
      { min: 800, title: "🌟 閃耀青年・星光獅青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！展開水晶星翼，離傳說大人物只差一步！" },
      { min: 1000, title: "👑 傳說大人物・黃金獅王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  dog: {
    id: "dog",
    name: "忠誠柴犬",
    icon: "🐶",
    color: "#f97316",
    bgGradient: "from-orange-400 to-amber-600",
    desc: "象徵忠誠、守望與溫暖，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・包巾小柴 (0~199)", icon: "🍼", desc: "毛茸茸剛出生的柴柴嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・搖尾小柴 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！剛學會跌跌撞撞跑步，元氣滿滿！" },
      { min: 400, title: "🎒 活力兒童・柴柴小學生 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！披風飄揚、認真上課又愛幫助同學！" },
      { min: 600, title: "🔥 熱血少年・守護柴少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！身穿烈焰戰甲，是最可靠的熱血夥伴！" },
      { min: 800, title: "🌟 閃耀青年・星光柴青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！散發閃耀神采，即將成為大人物！" },
      { min: 1000, title: "👑 傳說大人物・黃金柴王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  cat: {
    id: "cat",
    name: "敏捷靈貓",
    icon: "🐱",
    color: "#a855f7",
    bgGradient: "from-purple-400 to-indigo-600",
    desc: "象徵敏捷、智慧與冷靜，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・呼嚕小貓 (0~199)", icon: "🍼", desc: "掌心大愛睡覺的貓咪嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・撲球小貓 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！對世界充滿好奇，蹦蹦跳跳超靈巧！" },
      { min: 400, title: "🎒 活力兒童・機靈貓同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！戴上酷炫護目鏡，上課專心又聰明！" },
      { min: 600, title: "🔥 熱血少年・幻光貓少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！展翅披甲、氣場全開，帥氣耀眼！" },
      { min: 800, title: "🌟 閃耀青年・星辰貓青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！星光雙翼加身，距離傳說大人物只剩一步！" },
      { min: 1000, title: "👑 傳說大人物・黃金貓王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  rabbit: {
    id: "rabbit",
    name: "活潑飛兔",
    icon: "🐰",
    color: "#ec4899",
    bgGradient: "from-pink-400 to-rose-600",
    desc: "象徵純潔、友善與蓬勃生機，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・軟綿小白兔 (0~199)", icon: "🍼", desc: "雪白蓬鬆的小兔嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・跳跳小兔 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！長耳朵一晃一晃學跳躍，可愛爆表！" },
      { min: 400, title: "🎒 活力兒童・飛躍兔同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！輕輕一躍飛過操場，活力滿分！" },
      { min: 600, title: "🔥 熱血少年・彩虹兔少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！烈焰戰翼守護班級，勇往直前！" },
      { min: 800, title: "🌟 閃耀青年・月光兔青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！散發璀璨星月光輝，即將成為大人物！" },
      { min: 1000, title: "👑 傳說大人物・黃金兔王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  bear: {
    id: "bear",
    name: "勇猛棕熊",
    icon: "🐻",
    color: "#854d0e",
    bgGradient: "from-amber-600 to-yellow-800",
    desc: "象徵穩健、勇敢與堅毅，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・抱抱小熊 (0~199)", icon: "🍼", desc: "圓滾滾愛撒嬌的小熊嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・愛吃小熊 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！愛吃蜂蜜與紅蘋果，開始抽高長壯！" },
      { min: 400, title: "🎒 活力兒童・大力熊同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！身披小披風，是最講義氣的好同學！" },
      { min: 600, title: "🔥 熱血少年・鐵壁熊少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！厚實戰甲與烈焰雙翼，氣勢磅礴！" },
      { min: 800, title: "🌟 閃耀青年・星盾熊青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！星光護盾閃耀全場，邁向傳說大人物！" },
      { min: 1000, title: "👑 傳說大人物・黃金熊王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  penguin: {
    id: "penguin",
    name: "極光企鵝",
    icon: "🐧",
    color: "#0284c7",
    bgGradient: "from-sky-400 to-blue-600",
    desc: "象徵冷靜、秩序與不屈毅力，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・絨毛小企鵝 (0~199)", icon: "🍼", desc: "毛絨絨的企鵝嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・搖擺小企鵝 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！左右搖擺學走路，超級逗趣！" },
      { min: 400, title: "🎒 活力兒童・衝浪鵝同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！戴上護目鏡衝浪滑行，飛快前進！" },
      { min: 600, title: "🔥 熱血少年・極光鵝少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！身穿戰甲展翅起飛，氣宇軒昂！" },
      { min: 800, title: "🌟 閃耀青年・星辰鵝青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！身披星辰極光聖翼，帥氣破表！" },
      { min: 1000, title: "👑 傳說大人物・黃金企鵝王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  owl: {
    id: "owl",
    name: "智慧貓頭鷹",
    icon: "🦉",
    color: "#0d9488",
    bgGradient: "from-teal-400 to-emerald-600",
    desc: "象徵智慧、博學與遠見，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・大眼小雛鷹 (0~199)", icon: "🍼", desc: "圓滾大眼睛的貓頭鷹嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・拍翅小鷹 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！拍拍小翅膀練習起飛！" },
      { min: 400, title: "🎒 活力兒童・愛書鷹同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！背書包戴護目鏡，最愛閱讀探索！" },
      { min: 600, title: "🔥 熱血少年・智慧鷹少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！智慧與勇氣兼具的熱血守護者！" },
      { min: 800, title: "🌟 閃耀青年・星光鷹青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！羽翼閃耀星辰光彩，即將成為大人物！" },
      { min: 1000, title: "👑 傳說大人物・黃金鷹王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  fox: {
    id: "fox",
    name: "機智靈狐",
    icon: "🦊",
    color: "#ea580c",
    bgGradient: "from-orange-500 to-red-600",
    desc: "象徵機靈、創意與靈活變通，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・捲尾小狐狸 (0~199)", icon: "🍼", desc: "捲著小尾巴睡覺的小狐嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・好奇小狐狸 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！尖耳朵立起，東張西望超機靈！" },
      { min: 400, title: "🎒 活力兒童・機靈狐同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！奔跑如風、鬼點子特別多！" },
      { min: 600, title: "🔥 熱血少年・烈火狐少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！毛色如烈火耀眼，戰力滿點！" },
      { min: 800, title: "🌟 閃耀青年・星尾狐青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！星光圍繞，距離傳說大人物只差一步！" },
      { min: 1000, title: "👑 傳說大人物・黃金狐王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  },
  hamster: {
    id: "hamster",
    name: "勤奮倉鼠",
    icon: "🐹",
    color: "#eab308",
    bgGradient: "from-yellow-400 to-amber-500",
    desc: "象徵勤奮累積、踏實與自律，每累積 200 點一路長大進化，滿 1000 點成為傳說大人物！",
    stages: [
      { min: 0, title: "🍼 萌萌嬰兒・拇指小倉鼠 (0~199)", icon: "🍼", desc: "巴掌大的軟綿倉鼠嬰兒，累積滿 200 點就能長大變成學步幼兒！" },
      { min: 200, title: "🐥 學步幼兒・塞頰小倉鼠 (200+)", icon: "🐥", desc: "滿 200 點升級幼兒期！臉頰塞滿點心，搖擺學走路！" },
      { min: 400, title: "🎒 活力兒童・奔跑鼠同學 (400+)", icon: "🎒", desc: "滿 400 點升級兒童期！戴上護目鏡滾輪飛奔，勤奮第一名！" },
      { min: 600, title: "🔥 熱血少年・金甲鼠少年 (600+)", icon: "🔥", desc: "滿 600 點升級少年期！穿上酷炫戰甲與雙翼，勇氣爆棚！" },
      { min: 800, title: "🌟 閃耀青年・星輝鼠青年 (800+)", icon: "🌟", desc: "滿 800 點升級青年期！星光閃耀全班，即將成為傳說大人物！" },
      { min: 1000, title: "👑 傳說大人物・黃金鼠王 (MAX)", icon: "👑", desc: "達成 1000 點榮耀畢業成為傳說大人物！已解鎖認養下一隻全新守護夥伴！" }
    ]
  }
};

// 舊神獸名稱相容指標
const PET_DEFINITIONS = ANIMAL_DEFINITIONS;

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// 歷日出席歷史紀錄 (全手動純淨版，完全依賴學生自主打卡或導師手動操作)
const DEFAULT_ATTENDANCE = {};

// 預設作業項目 (全手動純淨版，由導師手動派發，系統絕不預設假作業)
const DEFAULT_HOMEWORK = [];

// 歷次集點與扣分紀錄 (全手動純淨版，完全依賴課堂即時加減分操作)
const DEFAULT_POINT_LOGS = [];

const DEFAULT_REWARD_CARDS = [
  { id: 'rc_1', title: '榮譽免死金牌 (免罰卡)', cost: 30, icon: '🛡️', desc: '可抵銷一次未帶學用品或遲到愛班服務登記', category: 'special' },
  { id: 'rc_2', title: '一日皇家座位特權卡', cost: 45, icon: '💺', desc: '可自主挑選一日心儀王位（需經導師核可）', category: 'privilege' },
  { id: 'rc_3', title: '御膳房優先盛飯令', cost: 20, icon: '🍱', desc: '享有當日午餐第一順位盛飯與加菜特權', category: 'item' },
  { id: 'rc_4', title: '御花園特別免差役令', cost: 25, icon: '🧹', desc: '可免除一日外掃或教室值日生職務', category: 'privilege' },
  { id: 'rc_5', title: '宮廷圖書館自由閱覽證', cost: 15, icon: '📚', desc: '午休或早自習可至班級圖書角借閱傳奇秘笈', category: 'study' },
  { id: 'rc_6', title: '國王特赦奏章豁免卷', cost: 50, icon: '📜', desc: '可減免一項指定短篇日常作業（不含段考與作文）', category: 'special' }
];

// 行為卡累計資料 (座位自省卡：作業未交自動新增/導師手動控制；愛班服務卡：打卡遲到自動設定為「遲到」/導師手動控制，全班預設全數歸零)
const DEFAULT_BEHAVIOR_CARDS = {};

// 皇室公佈欄公告 (由導師全手動發布，系統不自行強加假公告)
const DEFAULT_ANNOUNCEMENTS = [];

const STORAGE_KEY = "xining_kingdom_v3_dashboard";

// ============================================================================
// 3. KingdomStore (狀態管理核心)
// ============================================================================
const MASTER_ROSTER_BACKUP_20261119 = {"queenPassword":"queen","lateThreshold":"07:40","students":[{"id":1,"seatNo":1,"name":"洪永恩","gender":"M","title":"漱口水發放官","birthday":"0315","points":85,"lifetimePoints":85,"animalType":"dog","petType":"dog","petExp":85,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":2,"seatNo":2,"name":"莊淇勛","gender":"M","title":"晨間小隊長","birthday":"0520","points":160,"lifetimePoints":160,"animalType":"dog","petType":"dog","petExp":160,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":3,"seatNo":3,"name":"黃胤哲","gender":"M","title":"設備掌管官","birthday":"0812","points":210,"lifetimePoints":210,"animalType":"dog","petType":"dog","petExp":210,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":4,"seatNo":4,"name":"吳秉叡","gender":"M","title":"清運小隊長","birthday":"1104","points":65,"lifetimePoints":65,"animalType":"dog","petType":"dog","petExp":65,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":5,"seatNo":5,"name":"王添福","gender":"M","title":"午休巡查官","birthday":"0228","points":130,"lifetimePoints":130,"animalType":"dog","petType":"dog","petExp":130,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":6,"seatNo":6,"name":"王邑丞","gender":"M","title":"清潔指揮官","birthday":"0709","points":520,"lifetimePoints":520,"animalType":"dog","petType":"dog","petExp":520,"secondPetType":"cat","secondPetExp":20,"pets":[{"type":"dog"},{"type":"cat"}]},{"id":7,"seatNo":7,"name":"王識齊","gender":"M","title":"體能大將軍","birthday":"0923","points":95,"lifetimePoints":95,"animalType":"dog","petType":"dog","petExp":95,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":8,"seatNo":8,"name":"陳楷衡","gender":"M","title":"歸位巡查員","birthday":"0416","points":145,"lifetimePoints":145,"animalType":"dog","petType":"dog","petExp":145,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":9,"seatNo":9,"name":"王少謙","gender":"M","title":"回收清理官","birthday":"1205","points":50,"lifetimePoints":50,"animalType":"dog","petType":"dog","petExp":50,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":10,"seatNo":10,"name":"李承翰","gender":"M","title":"掌電小侍衛","birthday":"0630","points":175,"lifetimePoints":175,"animalType":"dog","petType":"dog","petExp":175,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":11,"seatNo":11,"name":"巫律杋","gender":"M","title":"香蕉御廚長","birthday":"0118","points":115,"lifetimePoints":115,"animalType":"dog","petType":"dog","petExp":115,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":12,"seatNo":12,"name":"陳彥廷","gender":"M","title":"值日勤務官","birthday":"1010","points":240,"lifetimePoints":240,"animalType":"dog","petType":"dog","petExp":240,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":13,"seatNo":13,"name":"林詰程","gender":"M","title":"日誌紀錄官","birthday":"0403","points":190,"lifetimePoints":190,"animalType":"dog","petType":"dog","petExp":190,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":14,"seatNo":14,"name":"顏珦菲","gender":"F","title":"清潔指揮官","birthday":"0825","points":155,"lifetimePoints":155,"animalType":"dog","petType":"dog","petExp":155,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":15,"seatNo":15,"name":"王瑜嫣","gender":"F","title":"作業點收官","birthday":"0614","points":535,"lifetimePoints":535,"animalType":"dog","petType":"dog","petExp":535,"secondPetType":"rabbit","secondPetExp":35,"pets":[{"type":"dog"},{"type":"rabbit"}]},{"id":16,"seatNo":16,"name":"李堇夢","gender":"F","title":"體能大將軍","birthday":"0329","points":80,"lifetimePoints":80,"animalType":"dog","petType":"dog","petExp":80,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":17,"seatNo":17,"name":"廖妘熙","gender":"F","title":"潔牙督導官","birthday":"1119","points":125,"lifetimePoints":125,"animalType":"dog","petType":"dog","petExp":125,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":18,"seatNo":18,"name":"方庭妤","gender":"F","title":"餐具小總長","birthday":"0508","points":205,"lifetimePoints":205,"animalType":"dog","petType":"dog","petExp":205,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":19,"seatNo":19,"name":"楊晏熏","gender":"F","title":"訂正審查官","birthday":"0915","points":140,"lifetimePoints":140,"animalType":"dog","petType":"dog","petExp":140,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":20,"seatNo":20,"name":"吳沛岑","gender":"F","title":"清潔指揮官","birthday":"0722","points":165,"lifetimePoints":165,"animalType":"dog","petType":"dog","petExp":165,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":21,"seatNo":21,"name":"林倢希","gender":"F","title":"暖心小小兵","birthday":"0107","points":280,"lifetimePoints":280,"animalType":"dog","petType":"dog","petExp":280,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":22,"seatNo":22,"name":"廖紫婷","gender":"F","title":"公告佈達官","birthday":"1224","points":90,"lifetimePoints":90,"animalType":"dog","petType":"dog","petExp":90,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":23,"seatNo":23,"name":"吳欣菲","gender":"F","title":"秩序執法官","birthday":"0214","points":135,"lifetimePoints":135,"animalType":"dog","petType":"dog","petExp":135,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":24,"seatNo":24,"name":"林詠泓","gender":"F","title":"最高指揮官","birthday":"1002","points":70,"lifetimePoints":70,"animalType":"dog","petType":"dog","petExp":70,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":25,"seatNo":25,"name":"王子芸","gender":"F","title":"小小兵宰相","birthday":"0606","points":225,"lifetimePoints":225,"animalType":"dog","petType":"dog","petExp":225,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":26,"seatNo":26,"name":"梁語倢","gender":"F","title":"香蕉點數官","birthday":"0918","points":110,"lifetimePoints":110,"animalType":"dog","petType":"dog","petExp":110,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]},{"id":27,"seatNo":27,"name":"楊淳閔","gender":"F","title":"公告佈達官","birthday":"0425","points":140,"lifetimePoints":140,"animalType":"dog","petType":"dog","petExp":140,"secondPetType":null,"secondPetExp":0,"pets":[{"type":"dog"}]}],"pointPresets":[{"id":"p1","type":"plus","label":"課堂積極發表","points":2,"icon":"💡"},{"id":"p2","type":"plus","label":"遵守班級常規","points":2,"icon":"🛡️"},{"id":"p3","type":"plus","label":"皇宮整潔認真","points":3,"icon":"🧹"},{"id":"p4","type":"plus","label":"友愛互助同儕","points":3,"icon":"🤝"},{"id":"p5","type":"plus","label":"奏章字跡優良","points":3,"icon":"📜"},{"id":"p6","type":"plus","label":"特殊卓越貢獻","points":5,"icon":"👑"},{"id":"m1","type":"minus","label":"上課分心聊天","points":-1,"icon":"🤐"},{"id":"m2","type":"minus","label":"忘記帶學用品","points":-1,"icon":"🎒"},{"id":"m3","type":"minus","label":"走廊危險奔跑","points":-2,"icon":"🏃"},{"id":"m4","type":"minus","label":"作業未按時交","points":-2,"icon":"⚠️"}],"homeworkPresets":[{"id":"hw_pre_1","subject":"國語","name":"國習","fullName":"國語習作完成"},{"id":"hw_pre_2","subject":"國語","name":"造詞","fullName":"生字造詞甲乙本"},{"id":"hw_pre_3","subject":"國語","name":"圈詞","fullName":"國語圈詞隨堂本"},{"id":"hw_pre_4","subject":"數學","name":"數習","fullName":"數學習作進度"},{"id":"hw_pre_5","subject":"數學","name":"數練","fullName":"數學隨堂練習本"},{"id":"hw_pre_6","subject":"自然","name":"自習","fullName":"自然習作觀察記錄"},{"id":"hw_pre_7","subject":"社會","name":"社習","fullName":"社會習作重點作業"},{"id":"hw_pre_8","subject":"綜合","name":"聯絡簿","fullName":"家長簽名聯絡簿"}],"behaviorReasons":[{"id":"br_ref_1","type":"reflection","label":"上課分心聊私事","text":"上課分心聊私事"},{"id":"br_ref_2","type":"reflection","label":"未帶課堂學用品","text":"未帶課堂學用品"},{"id":"br_ref_3","type":"reflection","label":"未經許可擅離位","text":"未經許可擅離位"},{"id":"br_ref_4","type":"reflection","label":"走廊危險奔跑追逐","text":"走廊危險奔跑追逐"},{"id":"br_ref_5","type":"reflection","label":"對師長同儕禮貌欠佳","text":"對師長同儕禮貌欠佳"},{"id":"br_srv_1","type":"service","label":"超過07:40未打卡","text":"超過07:40未打卡（留班補打掃）"},{"id":"br_srv_2","type":"service","label":"個人座位周遭整潔不佳","text":"個人座位周遭整潔不佳"},{"id":"br_srv_3","type":"service","label":"打掃責任區未落實","text":"打掃責任區未落實"},{"id":"br_srv_4","type":"service","label":"忘記抽屜與置物櫃清空","text":"忘記抽屜與置物櫃清空"},{"id":"br_srv_5","type":"service","label":"公物使用後未歸位","text":"公物使用後未歸位"}],"contactBook":{"date":"2026-11-20","homeworkItems":[],"reminders":[],"queenMotto":"👑 小小兵每週佳句：細心成就卓越，今日的每一筆認真都是明日的榮譽徽章！"},"contactBookHistory":{},"attendance":{},"homework":[],"pointLogs":[],"announcements":[{"id":1,"title":"五年二班班親會將於本週五晚間隆重召開","content":"歡迎全體皇親國戚（各位家長）蒞臨王國議政廳，共同研商小兵成長大計！","date":"2026-11-12","important":true},{"id":2,"title":"下週即將迎來王國期中學力大評量","content":"請全體小小兵調養精神、溫故知新，發揮平素所學爭取至高榮譽！","date":"2026-11-10","important":false}],"rewardCards":[{"id":"rc_1","title":"榮譽免死金牌 (免罰卡)","cost":30,"icon":"🛡️","desc":"可抵銷一次未帶學用品或遲到愛班服務登記","category":"special"},{"id":"rc_2","title":"一日皇家座位特權卡","cost":45,"icon":"💺","desc":"可自主挑選一日心儀王位（需經導師核可）","category":"privilege"},{"id":"rc_3","title":"御膳房優先盛飯令","cost":20,"icon":"🍱","desc":"享有當日午餐第一順位盛飯與加菜特權","category":"item"},{"id":"rc_4","title":"御花園特別免差役令","cost":25,"icon":"🧹","desc":"可免除一日外掃或教室值日生職務","category":"privilege"},{"id":"rc_5","title":"宮廷圖書館自由閱覽證","cost":15,"icon":"📚","desc":"午休或早自習可至班級圖書角借閱傳奇秘笈","category":"study"},{"id":"rc_6","title":"國王特赦奏章豁免卷","cost":50,"icon":"📜","desc":"可減免一項指定短篇日常作業（不含段考與作文）","category":"special"}],"rewardRedemptions":[],"behaviorCards":{},"trafficOverrides":{},"seatingLayout":{"rows":5,"cols":6},"seatingChart":[22,21,16,11,6,1,24,23,17,12,7,2,26,25,18,13,8,3,null,27,19,14,9,4,null,null,20,15,10,5],"lastModified":1795175485119,"satietyResetV20261116":true,"petDefaultDogV20261116":true,"seatingColsV20261117":true,"updatedAt":"2026-11-19T13:47:02.078Z","realRosterV20261119":true,"pointActionHistory":[]};

class KingdomStore {
  // 檢查是否為系統初始預設排位 (1~27依直排由右至左順序排列)
  isDefaultSeatingChart(chart) {
    if (!Array.isArray(chart) || chart.length !== DEFAULT_SEATING_CHART.length) return false;
    for (let i = 0; i < DEFAULT_SEATING_CHART.length; i++) {
      if (chart[i] !== DEFAULT_SEATING_CHART[i]) return false;
    }
    return true;
  }

  // 座位表獨立保險箱雙向持久化 (手動更動優先鎖：絕不以預設排位覆蓋老師手動排好的保險箱，並保留最近 10 筆歷史座位供一鍵還原)
  _persistSeatingVault({ manual = false } = {}) {
    if (typeof localStorage === 'undefined') return;
    try {
      if (this.data && Array.isArray(this.data.seatingChart)) {
        const isCurrentDefault = this.isDefaultSeatingChart(this.data.seatingChart);
        const existingStr = localStorage.getItem('xining_custom_seating_chart');
        let existingIsCustom = false;
        if (existingStr) {
          try {
            existingIsCustom = !this.isDefaultSeatingChart(JSON.parse(existingStr));
          } catch (_) {}
        }
        // 非手動重置時，嚴禁以預設順序覆蓋已存在之老師自訂座位表！
        if (!manual && isCurrentDefault && existingIsCustom) {
          return;
        }
        localStorage.setItem('xining_custom_seating_chart', JSON.stringify(this.data.seatingChart));
        if (this.data.seatingLayout) {
          localStorage.setItem('xining_custom_seating_layout', JSON.stringify(this.data.seatingLayout));
        }
        if (this.data.seatingUpdatedAt) {
          localStorage.setItem('xining_custom_seating_updated_at', String(this.data.seatingUpdatedAt));
        }
        // 老師手動更動且非空/非預設時，自動留存一份至座位歷史備份 (最近 10 筆)
        if (manual && !isCurrentDefault) {
          try {
            const rawHist = localStorage.getItem('xining_seating_history');
            const hist = rawHist ? JSON.parse(rawHist) : [];
            const chartJson = JSON.stringify(this.data.seatingChart);
            const lastJson = hist.length > 0 ? JSON.stringify(hist[0].seatingChart) : '';
            if (chartJson !== lastJson) {
              hist.unshift({
                time: Date.now(),
                seatingChart: JSON.parse(chartJson),
                seatingLayout: this.data.seatingLayout ? { ...this.data.seatingLayout } : { rows: 5, cols: 6 }
              });
              localStorage.setItem('xining_seating_history', JSON.stringify(hist.slice(0, 10)));
            }
          } catch (_) {}
        }
      }
    } catch (e) {
      console.warn("寫入座位表獨立保險鎖失敗", e);
    }
  }

  // 作業快捷獨立保險箱雙向持久化 (Triple-Guard 專屬防護鎖，永不隨系統更新或同步丟失)
  _persistHomeworkPresetsVault() {
    if (typeof localStorage === 'undefined' || !this.data) return;
    try {
      if (Array.isArray(this.data.homeworkPresets) && this.data.homeworkPresets.length > 0) {
        localStorage.setItem('xining_custom_homework_presets', JSON.stringify(this.data.homeworkPresets));
        localStorage.setItem('xining_custom_homework_presets_updated_at', String(Date.now()));
      }
    } catch (e) {
      console.warn("寫入作業快捷獨立保險鎖失敗", e);
    }
  }

  _getVaultHomeworkPresets() {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem('xining_custom_homework_presets');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return null;
  }

  isDefaultHomeworkPresets(presets) {
    if (!Array.isArray(presets)) return false;
    if (presets.length !== DEFAULT_HOMEWORK_PRESETS.length && presets.length !== 5) return false;
    const baseNames = DEFAULT_HOMEWORK_PRESETS.map(d => d.name);
    return presets.every(p => p && baseNames.includes(p.name));
  }

  _recoverHomeworkPresetsFromSnapshots() {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem('xining_502_kingdom_snapshots') || localStorage.getItem('xining_kingdom_snapshots_v1');
      if (!raw) return null;
      const snaps = JSON.parse(raw);
      if (!Array.isArray(snaps) || snaps.length === 0) return null;
      for (let i = 0; i < snaps.length; i++) {
        const snap = snaps[i];
        if (snap && snap.data && Array.isArray(snap.data.homeworkPresets) && snap.data.homeworkPresets.length > 0) {
          if (!this.isDefaultHomeworkPresets(snap.data.homeworkPresets) || snap.data.homeworkPresets.length > 5) {
            console.log(`[Store] 🛡️ 成功自時光機快照 (${snap.reason || snap.timestamp}) 尋回自訂作業快捷！共 ${snap.data.homeworkPresets.length} 項`);
            return snap.data.homeworkPresets;
          }
        }
      }
    } catch (_) {}
    return null;
  }

  applyMasterRosterBackup() {
    try {
      this.recordLocalSnapshot("載入五年二班電腦主存檔前快照");
    } catch (_) {}
    // 保全當前議政廳所有內容（作業快捷、提醒、集點、作業、聯絡簿、公告等，絕對不可隨意覆蓋）
    const existingData = this.data ? JSON.parse(JSON.stringify(this.data)) : {};

    // 密碼保護鎖：先保存導師現有的自訂密碼
    const currentPass = existingData.queenPassword || 
      (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || 
      "queen";
    
    // 座位表保全：保留老師排定之座位表與格局，絕不覆蓋回初始順序
    let currentChart = (existingData.seatingChart && Array.isArray(existingData.seatingChart) && !this.isDefaultSeatingChart(existingData.seatingChart)) ? existingData.seatingChart : null;
    let currentLayout = existingData.seatingLayout || null;
    let currentSeatTime = existingData.seatingUpdatedAt || 0;
    if (typeof localStorage !== 'undefined') {
      try {
        const vChartStr = localStorage.getItem('xining_custom_seating_chart');
        const vLayoutStr = localStorage.getItem('xining_custom_seating_layout');
        const vTimeStr = localStorage.getItem('xining_custom_seating_updated_at');
        if (vChartStr) {
          const parsedVChart = JSON.parse(vChartStr);
          const parsedVTime = Number(vTimeStr) || 0;
          if (parsedVTime >= currentSeatTime || (!currentChart && !this.isDefaultSeatingChart(parsedVChart))) {
            currentChart = parsedVChart;
            currentSeatTime = Math.max(currentSeatTime, parsedVTime);
            if (vLayoutStr) currentLayout = JSON.parse(vLayoutStr);
          }
        }
      } catch (_) {}
    }

    // 核心安全保全：保全現有名冊中超過 27 號的小小兵（如導師或手機手動新增之第 28 號小小兵）
    const extraStudents = [];
    if (Array.isArray(existingData.students)) {
      existingData.students.forEach(st => {
        if (st && (Number(st.seatNo) > 27 || (st.id && !MASTER_ROSTER_BACKUP_20261119.students.some(m => m.id === st.id || m.seatNo === st.seatNo)))) {
          extraStudents.push(JSON.parse(JSON.stringify(st)));
        }
      });
    }

    const masterCopy = JSON.parse(JSON.stringify(MASTER_ROSTER_BACKUP_20261119));
    extraStudents.forEach(extra => {
      if (!masterCopy.students.some(s => s.seatNo === extra.seatNo || s.id === extra.id)) {
        masterCopy.students.push(extra);
      }
    });
    masterCopy.students.sort((a, b) => (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0));

    // 議政廳全域保全：將現存之作業快捷、提醒快捷、集點、作業、聯絡簿完整繼承，絕不丟失！
    const currentHwPresets = this._getVaultHomeworkPresets() || existingData.homeworkPresets || null;
    if (currentHwPresets && Array.isArray(currentHwPresets) && currentHwPresets.length > 0) {
      masterCopy.homeworkPresets = currentHwPresets;
    } else if (existingData.homeworkPresets) {
      masterCopy.homeworkPresets = existingData.homeworkPresets;
    }
    if (existingData.reminderPresets) masterCopy.reminderPresets = existingData.reminderPresets;
    if (existingData.pointPresets) masterCopy.pointPresets = existingData.pointPresets;
    if (existingData.behaviorReasons) masterCopy.behaviorReasons = existingData.behaviorReasons;
    if (existingData.alarmPresets) masterCopy.alarmPresets = existingData.alarmPresets;
    if (existingData.timerPresets) masterCopy.timerPresets = existingData.timerPresets;
    if (existingData.bellSchedule) masterCopy.bellSchedule = existingData.bellSchedule;
    if (existingData.announcements) masterCopy.announcements = existingData.announcements;
    if (existingData.contactBook) masterCopy.contactBook = existingData.contactBook;
    if (existingData.contactBookHistory) masterCopy.contactBookHistory = existingData.contactBookHistory;
    if (existingData.homework) masterCopy.homework = existingData.homework;
    if (existingData.deletedHomeworkIds) masterCopy.deletedHomeworkIds = existingData.deletedHomeworkIds;
    if (existingData.attendance) masterCopy.attendance = existingData.attendance;
    if (existingData.pointLogs) masterCopy.pointLogs = existingData.pointLogs;
    if (existingData.rewardRedemptions) masterCopy.rewardRedemptions = existingData.rewardRedemptions;
    if (existingData.behaviorCards) masterCopy.behaviorCards = existingData.behaviorCards;

    if (currentChart) {
      masterCopy.seatingChart = currentChart;
      if (currentLayout) masterCopy.seatingLayout = currentLayout;
      masterCopy.seatingUpdatedAt = currentSeatTime || 0;
    }

    masterCopy.lastModified = Math.max(Date.now(), existingData.lastModified || 0, 1795096022078);
    masterCopy.realRosterV20261119 = true;
    if (currentPass && currentPass !== 'queen') {
      masterCopy.queenPassword = currentPass;
    }
    this.data = this.normalizeData(masterCopy);
    if (currentPass && currentPass !== 'queen') {
      this.data.queenPassword = currentPass;
      if (typeof localStorage !== 'undefined') {
        try { localStorage.setItem('xining_custom_queen_password', currentPass); } catch (_) {}
      }
    }
    this._persistSeatingVault();
    this._persistHomeworkPresetsVault();
    this.saveInternal({ updateTimestamp: true, triggerPush: false });
    return this.data;
  }

  constructor() {
    this.lastLocalHomeworkEditTime = 0;
    this.lastLocalEditTime = 0;
    this.localEditSeq = 0;
    this.hasUnsyncedLocalEdits = false;
    this._lastSyncedSnapshot = null;
    this._lastSavedSnapshot = null;
    this._serverClockOffsetMs = 0;
    this.deviceId = this._initDeviceId();
    this.tabSessionId = this._initTabSessionId();
    if (typeof localStorage !== 'undefined') {
      try {
        this.hasUnsyncedLocalEdits = localStorage.getItem('xining_has_unsynced_local_edits') === '1';
        const snapRaw = localStorage.getItem('xining_last_synced_snapshot');
        if (snapRaw) this._lastSyncedSnapshot = JSON.parse(snapRaw);
        const offsetRaw = Number(localStorage.getItem('xining_server_clock_offset_ms'));
        if (Number.isFinite(offsetRaw) && Math.abs(offsetRaw) < 86400000) {
          this._serverClockOffsetMs = offsetRaw;
        }
      } catch (_) {}
    }
    this.data = this.load();
    this.syncAllHomeworkReflectionCards({ saveQuietly: true });
    this._updateLastSavedSnapshot(this.data);
    if (!this._lastSyncedSnapshot && !this.hasUnsyncedLocalEdits && this.data) {
      this.captureSyncedSnapshot(this.data);
    }
  }

  _initDeviceId() {
    if (typeof localStorage !== 'undefined') {
      try {
        let id = localStorage.getItem('xining_device_id');
        if (id && id.length >= 6) return id;
        const isMobile = (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ''));
        id = (isMobile ? 'mob_' : 'pc_') + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
        localStorage.setItem('xining_device_id', id);
        return id;
      } catch (_) {}
    }
    return 'dev_' + Math.random().toString(36).slice(2, 10);
  }

  _initTabSessionId() {
    if (typeof sessionStorage !== 'undefined') {
      try {
        let tid = sessionStorage.getItem('xining_tab_session_id');
        if (tid && tid.length >= 6) return tid;
        tid = 'tab_' + Math.random().toString(36).slice(2, 8) + '_' + Date.now().toString(36);
        sessionStorage.setItem('xining_tab_session_id', tid);
        return tid;
      } catch (_) {}
    }
    return 'tab_' + Math.random().toString(36).slice(2, 8);
  }

  // 伺服器時鐘對齊 (v76)：消除電腦與手機系統時鐘誤差，確保跨裝置時間戳裁判 100% 精準！
  calibrateServerClock(serverTimestampMs, rttMs = 0) {
    const srv = Number(serverTimestampMs);
    if (!Number.isFinite(srv) || srv < 1700000000000) return;
    if (rttMs > 12000) return; // 忽略過度延遲的冷啟動樣本
    const estimatedServerNow = srv + Math.min(3000, Math.max(0, Math.round((Number(rttMs) || 0) / 2)));
    const newOffset = estimatedServerNow - Date.now();
    if (!Number.isFinite(newOffset) || Math.abs(newOffset) > 86400000 * 7) return;
    this._serverClockOffsetMs = Math.round(newOffset);
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem('xining_server_clock_offset_ms', String(this._serverClockOffsetMs)); } catch (_) {}
    }
  }

  getSyncedNow() {
    return Date.now() + (Number(this._serverClockOffsetMs) || 0);
  }

  _updateLastSavedSnapshot(dataObj) {
    if (!dataObj || typeof dataObj !== 'object') return;
    try {
      const slim = Object.assign({}, dataObj);
      delete slim.pointActionHistory;
      delete slim.syncMeta;
      this._lastSavedSnapshot = JSON.parse(JSON.stringify(slim));
    } catch (_) {}
  }

  // 自動細粒度時間戳戳印器 (v76)：每次導師/學生操作儲存時，只對「真正變動」的欄位、座號、打卡格、作業格、聯絡簿日期蓋上伺服器校準時間戳！
  stampChangedFieldTimestamps(nowTs) {
    const cur = this.data;
    if (!cur || typeof cur !== 'object') return;
    if (!cur.fieldTimestamps || typeof cur.fieldTimestamps !== 'object') {
      cur.fieldTimestamps = {};
    }
    const prev = this._lastSavedSnapshot;
    const STAMP_KEYS = [
      'students', 'attendance', 'attendanceDayNotes', 'toothBrushing', 'dateCountdowns', 'homework', 'deletedHomeworkIds',
      'contactBook', 'contactBookHistory', 'pointLogs',
      'pointPresets', 'homeworkPresets', 'behaviorReasons',
      'alarmPresets', 'classAlarms', 'timerPresets', 'bellSchedule', 'reminderPresets', 'deletedReminderPresetIds', 'leaveReasonPresets', 'attendanceDayNotePresets', 'breakBellConfig', 'checkInGuard', 'fairyWhiteboard', 'liveBroadcast',
      'announcements', 'rewardCards', 'rewardRedemptions',
      'behaviorCards', 'trafficOverrides',
      'seatingChart', 'seatingLayout', 'lateThreshold', 'queenPassword'
    ];
    if (!prev || typeof prev !== 'object') return;

    const changedKeys = [];
    STAMP_KEYS.forEach(k => {
      try {
        if (JSON.stringify(cur[k] === undefined ? null : cur[k]) !== JSON.stringify(prev[k] === undefined ? null : prev[k])) {
          cur.fieldTimestamps[k] = nowTs;
          changedKeys.push(k);
        }
      } catch (_) {
        cur.fieldTimestamps[k] = nowTs;
        changedKeys.push(k);
      }
    });

    // 1. 學生個體時間戳 (student.updatedAt)
    if (changedKeys.includes('students') && Array.isArray(cur.students)) {
      const prevStMap = new Map();
      (prev.students || []).forEach(s => { if (s) prevStMap.set(Number(s.seatNo || s.id), s); });
      cur.students.forEach(s => {
        if (!s) return;
        const sn = Number(s.seatNo || s.id);
        const ps = prevStMap.get(sn);
        if (!ps || JSON.stringify(s) !== JSON.stringify(ps)) {
          s.updatedAt = nowTs;
        }
      });
    }

    // 2. 每日每座號打卡時間戳 (attendance[date][seatKey].updatedAt)
    if (changedKeys.includes('attendance') && cur.attendance && typeof cur.attendance === 'object') {
      const pAtt = prev.attendance || {};
      Object.keys(cur.attendance).forEach(d => {
        const cDay = cur.attendance[d] || {};
        const pDay = pAtt[d] || {};
        Object.keys(cDay).forEach(sk => {
          const cRec = cDay[sk];
          if (cRec && typeof cRec === 'object' && JSON.stringify(cRec) !== JSON.stringify(pDay[sk] || null)) {
            cRec.updatedAt = nowTs;
          }
        });
      });
    }

    // 3. 作業主體與每座號繳交格時間戳 (hw.updatedAt & hw.recordUpdatedAt[seatKey])
    if (changedKeys.includes('homework') && Array.isArray(cur.homework)) {
      const pHwMap = new Map();
      (prev.homework || []).forEach(h => { if (h && h.id) pHwMap.set(String(h.id), h); });
      cur.homework.forEach(h => {
        if (!h || !h.id) return;
        const ph = pHwMap.get(String(h.id));
        if (!ph) {
          h.updatedAt = nowTs;
          if (!h.recordUpdatedAt || typeof h.recordUpdatedAt !== 'object') h.recordUpdatedAt = {};
          Object.keys(h.records || {}).forEach(sk => { h.recordUpdatedAt[sk] = nowTs; });
        } else if (JSON.stringify(h) !== JSON.stringify(ph)) {
          h.updatedAt = nowTs;
          if (!h.recordUpdatedAt || typeof h.recordUpdatedAt !== 'object') h.recordUpdatedAt = Object.assign({}, ph.recordUpdatedAt || {});
          const pr = ph.records || {};
          const cr = h.records || {};
          const allSk = new Set([...Object.keys(pr), ...Object.keys(cr)]);
          allSk.forEach(sk => {
            if (JSON.stringify(cr[sk] === undefined ? null : cr[sk]) !== JSON.stringify(pr[sk] === undefined ? null : pr[sk])) {
              h.recordUpdatedAt[sk] = nowTs;
            }
          });
        }
      });
    }

    // 4. 聯絡簿與歷日聯絡簿時間戳（作業與早自修提醒分別戳印 hwUpdatedAt / remUpdatedAt，雙端各改一邊互不覆蓋！）
    if (changedKeys.includes('contactBook') && cur.contactBook && typeof cur.contactBook === 'object') {
      const pCb = prev.contactBook || {};
      cur.contactBook.updatedAt = nowTs;
      if (JSON.stringify(cur.contactBook.homeworkItems || []) !== JSON.stringify(pCb.homeworkItems || [])) {
        cur.contactBook.hwUpdatedAt = nowTs;
      }
      if (JSON.stringify(cur.contactBook.reminders || []) !== JSON.stringify(pCb.reminders || []) ||
          String(cur.contactBook.queenMotto || '') !== String(pCb.queenMotto || '') ||
          String(cur.contactBook.fairyNote || '') !== String(pCb.fairyNote || '')) {
        cur.contactBook.remUpdatedAt = nowTs;
      }
    }
    if (changedKeys.includes('contactBookHistory') && cur.contactBookHistory && typeof cur.contactBookHistory === 'object') {
      const pHist = prev.contactBookHistory || {};
      Object.keys(cur.contactBookHistory).forEach(d => {
        const cEntry = cur.contactBookHistory[d];
        const pEntry = pHist[d];
        if (cEntry && typeof cEntry === 'object' && JSON.stringify(cEntry) !== JSON.stringify(pEntry || null)) {
          cEntry.updatedAt = nowTs;
          if (!pEntry || JSON.stringify(cEntry.homeworkItems || []) !== JSON.stringify(pEntry.homeworkItems || [])) {
            cEntry.hwUpdatedAt = nowTs;
          }
          if (!pEntry || JSON.stringify(cEntry.reminders || []) !== JSON.stringify(pEntry.reminders || []) ||
              String(cEntry.queenMotto || '') !== String(pEntry.queenMotto || '') ||
              String(cEntry.fairyNote || '') !== String(pEntry.fairyNote || '')) {
            cEntry.remUpdatedAt = nowTs;
          }
        }
      });
    }

    // 5. 行為卡牌時間戳 (behaviorCards[id].updatedAt)
    if (changedKeys.includes('behaviorCards') && cur.behaviorCards && typeof cur.behaviorCards === 'object') {
      const pBc = prev.behaviorCards || {};
      Object.keys(cur.behaviorCards).forEach(id => {
        const cObj = cur.behaviorCards[id];
        if (cObj && typeof cObj === 'object' && JSON.stringify(cObj) !== JSON.stringify(pBc[id] || null)) {
          cObj.updatedAt = nowTs;
        }
      });
    }
  }

  // 三方比對基準快照 (3-Way Diff Baseline)：每次成功與雲端對齊後記錄基準，精準判別「本裝置到底改了哪幾個欄位與格子」
  captureSyncedSnapshot(dataObj) {
    if (!dataObj || typeof dataObj !== 'object') return;
    try {
      const slim = Object.assign({}, dataObj);
      delete slim.pointActionHistory;
      delete slim.syncMeta;
      const cloned = JSON.parse(JSON.stringify(slim));
      this._lastSyncedSnapshot = cloned;
      if (typeof localStorage !== 'undefined') {
        try { localStorage.setItem('xining_last_synced_snapshot', JSON.stringify(cloned)); } catch (_) {}
      }
    } catch (_) {}
  }

  // 計算本裝置自上次雲端對齊以來「真正被老師手動修改過」的欄位與格子 (3-Way Diff)
  computeLocalDiff() {
    const base = this._lastSyncedSnapshot;
    const cur = this.data || {};
    const DIFF_KEYS = [
      'students', 'attendance', 'attendanceDayNotes', 'toothBrushing', 'dateCountdowns', 'homework', 'deletedHomeworkIds',
      'contactBook', 'contactBookHistory', 'pointLogs',
      'pointPresets', 'homeworkPresets', 'behaviorReasons',
      'alarmPresets', 'classAlarms', 'timerPresets', 'bellSchedule', 'reminderPresets', 'deletedReminderPresetIds', 'leaveReasonPresets', 'attendanceDayNotePresets', 'breakBellConfig', 'checkInGuard', 'fairyWhiteboard', 'liveBroadcast',
      'announcements', 'rewardCards', 'rewardRedemptions',
      'behaviorCards', 'trafficOverrides',
      'seatingChart', 'seatingLayout', 'lateThreshold', 'queenPassword'
    ];
    if (!base || typeof base !== 'object') {
      return {
        hasBaseline: false,
        hasAnyChange: Boolean(this.hasUnsyncedLocalEdits),
        changedFields: this.hasUnsyncedLocalEdits ? [...DIFF_KEYS] : [],
        studentSeatNos: [],
        attendanceCells: [],
        homeworkCells: [],
        homeworkChangedIds: [],
        contactDates: [],
        behaviorCardIds: []
      };
    }

    const changedFields = [];
    DIFF_KEYS.forEach(k => {
      try {
        if (JSON.stringify(cur[k] === undefined ? null : cur[k]) !== JSON.stringify(base[k] === undefined ? null : base[k])) {
          changedFields.push(k);
        }
      } catch (_) {
        changedFields.push(k);
      }
    });

    // 精細比對 1：哪些座號小小兵被改過點數／基本資料
    const studentSeatNos = [];
    if (changedFields.includes('students')) {
      const baseStMap = new Map();
      (base.students || []).forEach(s => { if (s) baseStMap.set(Number(s.seatNo || s.id), s); });
      (cur.students || []).forEach(s => {
        if (!s) return;
        const sn = Number(s.seatNo || s.id);
        const bs = baseStMap.get(sn);
        if (!bs || JSON.stringify(s) !== JSON.stringify(bs)) {
          studentSeatNos.push(sn);
        }
      });
    }

    // 精細比對 2：哪些日期＋座號的打卡格子被改過
    const attendanceCells = [];
    if (changedFields.includes('attendance')) {
      const bAtt = base.attendance || {};
      const cAtt = cur.attendance || {};
      const allD = new Set([...Object.keys(bAtt), ...Object.keys(cAtt)]);
      allD.forEach(d => {
        const bDay = bAtt[d] || {};
        const cDay = cAtt[d] || {};
        const allS = new Set([...Object.keys(bDay), ...Object.keys(cDay)]);
        allS.forEach(sk => {
          if (JSON.stringify(bDay[sk] || null) !== JSON.stringify(cDay[sk] || null)) {
            attendanceCells.push(`${d}|${sk}`);
          }
        });
      });
    }

    // 精細比對 3：哪些作業與座號繳交狀態格子被改過
    const homeworkCells = [];
    const homeworkChangedIds = [];
    if (changedFields.includes('homework')) {
      const bHwMap = new Map();
      (base.homework || []).forEach(h => { if (h && h.id) bHwMap.set(String(h.id), h); });
      (cur.homework || []).forEach(h => {
        if (!h || !h.id) return;
        const hid = String(h.id);
        const bh = bHwMap.get(hid);
        if (!bh) {
          homeworkChangedIds.push(hid);
        } else if (JSON.stringify(h) !== JSON.stringify(bh)) {
          homeworkChangedIds.push(hid);
          const br = bh.records || {};
          const cr = h.records || {};
          const allS = new Set([...Object.keys(br), ...Object.keys(cr)]);
          allS.forEach(sk => {
            if (JSON.stringify(br[sk] || null) !== JSON.stringify(cr[sk] || null)) {
              homeworkCells.push(`${hid}|${sk}`);
            }
          });
        }
      });
    }

    // 精細比對 4：哪些日期的聯絡簿歷史被改過
    const contactDates = [];
    if (changedFields.includes('contactBookHistory')) {
      const bHist = base.contactBookHistory || {};
      const cHist = cur.contactBookHistory || {};
      const allD = new Set([...Object.keys(bHist), ...Object.keys(cHist)]);
      allD.forEach(d => {
        if (JSON.stringify(bHist[d] || null) !== JSON.stringify(cHist[d] || null)) {
          contactDates.push(d);
        }
      });
    }

    // 精細比對 5 (v143)：哪些學生的自省卡／愛班卡／提醒單被實質修改過，防止修改單一學生時覆蓋他端其他學生既有卡牌
    const behaviorCardIds = [];
    if (changedFields.includes('behaviorCards')) {
      const bBc = base.behaviorCards || {};
      const cBc = cur.behaviorCards || {};
      const allBcKeys = new Set([...Object.keys(bBc), ...Object.keys(cBc)]);
      allBcKeys.forEach(k => {
        if (JSON.stringify(bBc[k] || null) !== JSON.stringify(cBc[k] || null)) {
          behaviorCardIds.push(String(k));
        }
      });
    }

    return {
      hasBaseline: true,
      hasAnyChange: changedFields.length > 0,
      changedFields,
      studentSeatNos,
      attendanceCells,
      homeworkCells,
      homeworkChangedIds,
      contactDates,
      behaviorCardIds
    };
  }

  markLocalEditsDirty() {
    this.hasUnsyncedLocalEdits = true;
    this.lastLocalEditTime = Date.now();
    this.localEditSeq = (this.localEditSeq || 0) + 1;
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem('xining_has_unsynced_local_edits', '1'); } catch (_) {}
    }
  }

  clearLocalEditsDirty(expectedSeq = null) {
    if (expectedSeq !== null && (this.localEditSeq || 0) !== expectedSeq) return;
    this.hasUnsyncedLocalEdits = false;
    if (typeof localStorage !== 'undefined') {
      try { localStorage.removeItem('xining_has_unsynced_local_edits'); } catch (_) {}
    }
  }

  /**
   * 智能遠端數據雙向融合 (Smart Non-Destructive 3-Way Merge)
   * 保證跨裝置（平板、手機、電腦）互不覆蓋，本機未上傳之最新操作 100% 受欄位級保護鎖守護！
   */
  mergeRemoteData(remoteData, options = {}) {
    if (!remoteData || typeof remoteData !== 'object') return this.data;
    const local = this.data;
    const remote = this.normalizeData(remoteData);
    if (!remote) return local;
    const forceRemoteWin = Boolean(options && options.forceRemoteWin);
    const protectLocalUnsynced = Boolean(this.hasUnsyncedLocalEdits && !forceRemoteWin);
    const localDiff = protectLocalUnsynced ? this.computeLocalDiff() : {
      hasBaseline: false, hasAnyChange: false, changedFields: [],
      studentSeatNos: [], attendanceCells: [], homeworkCells: [], homeworkChangedIds: [], contactDates: []
    };
    const dirtyFieldSet = new Set(localDiff.changedFields || []);
    const dirtyStudentSet = new Set((localDiff.studentSeatNos || []).map(Number));
    const dirtyAttCellSet = new Set(localDiff.attendanceCells || []);
    const dirtyHwCellSet = new Set(localDiff.homeworkCells || []);
    const dirtyHwIdSet = new Set(localDiff.homeworkChangedIds || []);
    const dirtyContactDateSet = new Set(localDiff.contactDates || []);

    const remoteIsAuthoritative = Boolean(
      forceRemoteWin ||
      (!protectLocalUnsynced && ((options && options.remoteIsAuthoritative) || !this.hasUnsyncedLocalEdits))
    );

    // 1. 密碼保護鎖：永遠尊重自訂密碼
    const localPass = (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || local.queenPassword;
    const finalPassword = (localPass && localPass !== 'queen') ? localPass : (remote.queenPassword || 'queen');

    const rTime = Number(remote.lastModified) || 0;
    const lTime = Number(local.lastModified) || 0;
    const rRev = Number(remote.cloudRevision) || 0;
    const lRev = Number(local.cloudRevision) || 0;
    const remoteHasNewer = (rRev > lRev) || (rTime > lTime) || (rRev === lRev && rTime >= lTime);
    // 核心同步鐵律 (v62/v72/v76)：未編輯欄位一律採納遠端最新；本機未上傳之已編輯欄位受 3-Way Diff 與伺服器校時細粒度時間戳雙重鐵鎖保護，絕不被舊資料倒灌覆蓋！
    const isRemoteNewer = remoteIsAuthoritative || (!protectLocalUnsynced && remoteHasNewer);

    // v76：細粒度欄位時間戳 (fieldTimestamps) 合併與裁判工具
    const localFt = (local.fieldTimestamps && typeof local.fieldTimestamps === 'object') ? local.fieldTimestamps : {};
    const remoteFt = (remote.fieldTimestamps && typeof remote.fieldTimestamps === 'object') ? remote.fieldTimestamps : {};
    const mergedFieldTimestamps = Object.assign({}, localFt);
    Object.keys(remoteFt).forEach(k => {
      mergedFieldTimestamps[k] = Math.max(Number(mergedFieldTimestamps[k]) || 0, Number(remoteFt[k]) || 0);
    });
    const getFieldTs = (obj, ft, k) => Number(ft[k]) || Number(obj && obj.lastModified) || 0;
    const remoteFieldWinsByTs = (fieldName) => {
      if (forceRemoteWin) return true;
      const lTs = Number(localFt[fieldName]) || 0;
      const rTs = Number(remoteFt[fieldName]) || 0;
      const isLocalDirtyField = protectLocalUnsynced && dirtyFieldSet.has(fieldName);
      if (isLocalDirtyField) {
        // 兩端同時編輯同一欄位：只有遠端伺服器校時時間戳「明確較新」才讓遠端勝出，否則嚴格保留本機最新修改！
        return Boolean(rTs > 0 && lTs > 0 && rTs > lTs);
      }
      if (rTs > 0 && lTs > 0 && rTs !== lTs) {
        return rTs > lTs;
      }
      if (rRev > 0 && lRev > 0 && rRev < lRev && !remoteIsAuthoritative) {
        return false;
      }
      return isRemoteNewer;
    };

    // 2. 獎勵卡兌換紀錄智能雙向融合 (撤銷 revoked 與使用 used 狀態具絕對最高不可逆權限，絕不倒退回 pending！)
    const redMap = new Map();
    const allRedemptions = [
      ...(remote.rewardRedemptions || []),
      ...(local.rewardRedemptions || [])
    ];
    allRedemptions.forEach(r => {
      if (!r || !r.id) return;
      const key = String(r.id);
      if (!redMap.has(key)) {
        redMap.set(key, { ...r });
      } else {
        const existing = redMap.get(key);
        let finalStatus = 'pending';
        let revokedAt = r.revokedAt || existing.revokedAt;
        let usedAt = r.usedAt || existing.usedAt;

        // 規則：revoked > used > pending (跨裝置只要有一端撤銷或核銷，即鎖定為最高不可逆狀態)
        if (r.status === 'revoked' || existing.status === 'revoked') {
          finalStatus = 'revoked';
          if (!revokedAt) revokedAt = getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5);
        } else if (r.status === 'used' || existing.status === 'used') {
          finalStatus = 'used';
          if (!usedAt) usedAt = getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5);
        } else if (r.status === 'pending' || existing.status === 'pending') {
          finalStatus = 'pending';
        }

        redMap.set(key, {
          ...existing,
          ...r,
          status: finalStatus,
          revokedAt: revokedAt,
          usedAt: usedAt
        });
      }
    });
    const mergedRedemptions = Array.from(redMap.values());

    // 建立所有已核銷 (used) 與已撤銷 (revoked) 卡牌的 ID 集合，供卡牌抽屜過濾清洗
    const inactiveCardIds = new Set();
    mergedRedemptions.forEach(r => {
      if (r && (r.status === 'used' || r.status === 'revoked') && r.id) {
        inactiveCardIds.add(String(r.id));
      }
    });

    // 3. 學生名冊與點數智能雙向融合 (全方位支援手機/平板/電腦雙向同步、新增小小兵如28號、點數自由調度與卡牌抽屜乾淨同步)
    const allStudentsMap = new Map();

    // 先填入本地現有名冊
    (local.students || []).forEach(localSt => {
      if (localSt && (localSt.id !== undefined || localSt.seatNo !== undefined)) {
        allStudentsMap.set(localSt.seatNo || localSt.id, { ...localSt });
      }
    });

    // 融合遠端最新資料 (若遠端有新小小兵直接追加，若已有則以遠端最新數值與點數覆寫融合)
    (remote.students || []).forEach(remoteSt => {
      if (!remoteSt || (remoteSt.id === undefined && remoteSt.seatNo === undefined)) return;
      const key = remoteSt.seatNo || remoteSt.id;
      const localSt = allStudentsMap.get(key);

      if (!localSt) {
        // 本地沒有的全新小小兵（例如手機新增的第28號小小兵）：直接完整加入並清洗已撤銷卡牌
        const newSt = JSON.parse(JSON.stringify(remoteSt));
        if (Array.isArray(newSt.redeemedCards)) {
          newSt.redeemedCards = newSt.redeemedCards.filter(c => c && c.id && !inactiveCardIds.has(String(c.id)));
        } else {
          newSt.redeemedCards = [];
        }
        allStudentsMap.set(key, newSt);
      } else {
        // 雙方皆有的小小兵 (v76)：結合「3-Way Diff 保護 ＋ 伺服器校時個體時間戳 student.updatedAt」雙重裁判！
        // 若兩台裝置同時修改不同座號，互不覆蓋；若修改同一座號，時間戳較新（最後操作者）100% 勝出，絕不舊蓋新！
        const isLocalStudentDirty = protectLocalUnsynced && (dirtyStudentSet.has(Number(localSt.seatNo || localSt.id)) || (!localDiff.hasBaseline && dirtyFieldSet.has('students')));
        const lStUpd = Number(localSt.updatedAt) || Number(localFt.students) || 0;
        const rStUpd = Number(remoteSt.updatedAt) || Number(remoteFt.students) || 0;
        let useRemoteSt;
        if (forceRemoteWin) {
          useRemoteSt = true;
        } else if (isLocalStudentDirty) {
          // 僅當遠端該座號擁有「明確更新的伺服器校時時間戳」才採納遠端，否則 100% 保護本機剛做的修改
          useRemoteSt = Boolean(rStUpd > 0 && lStUpd > 0 && rStUpd > lStUpd);
        } else if (rStUpd > 0 && lStUpd > 0 && rStUpd !== lStUpd && !remoteIsAuthoritative) {
          useRemoteSt = rStUpd > lStUpd;
        } else if (!remoteIsAuthoritative && rRev > 0 && lRev > 0 && rRev < lRev && lStUpd > rStUpd) {
          useRemoteSt = false;
        } else {
          useRemoteSt = (remoteIsAuthoritative || isRemoteNewer || remoteHasNewer || !protectLocalUnsynced);
        }
        const primarySt = useRemoteSt ? remoteSt : localSt;
        const secondarySt = useRemoteSt ? localSt : remoteSt;
        const finalStUpd = Math.max(lStUpd, rStUpd);
        const finalPoints = (primarySt.points !== undefined && primarySt.points !== null) ? Number(primarySt.points) : (Number(secondarySt.points) || 0);
        let finalLifetime = (primarySt.lifetimePoints !== undefined && primarySt.lifetimePoints !== null) ? Number(primarySt.lifetimePoints) : (Number(secondarySt.lifetimePoints) || 0);
        if (finalLifetime <= 0 && finalPoints > 0) {
          finalLifetime = finalPoints;
        }
        const finalPets = (primarySt.pets && primarySt.pets.length > 0) ? primarySt.pets : (secondarySt.pets || [{ type: primarySt.animalType || secondarySt.animalType || 'dog' }]);
        const finalSecondPet = primarySt.secondPetType !== undefined ? primarySt.secondPetType : secondarySt.secondPetType;
        const finalSecondExp = (primarySt.secondPetExp !== undefined && primarySt.secondPetExp !== null) ? Number(primarySt.secondPetExp) : (Number(secondarySt.secondPetExp) || 0);

        // 卡牌抽屜清洗：採用較新端抽屜或本地抽屜，並徹底移除已核銷與已撤銷卡牌
        let baseCards = [];
        if (isRemoteNewer && Array.isArray(remoteSt.redeemedCards)) {
          baseCards = remoteSt.redeemedCards;
        } else if (Array.isArray(localSt.redeemedCards)) {
          baseCards = localSt.redeemedCards;
        } else if (Array.isArray(remoteSt.redeemedCards)) {
          baseCards = remoteSt.redeemedCards;
        }
        const cleanCards = baseCards.filter(c => c && c.id && !inactiveCardIds.has(String(c.id)));

        allStudentsMap.set(key, {
          ...secondarySt,
          ...primarySt,
          id: remoteSt.id || localSt.id,
          seatNo: remoteSt.seatNo || localSt.seatNo,
          name: primarySt.name || secondarySt.name,
          title: primarySt.title || secondarySt.title,
          birthday: primarySt.birthday || secondarySt.birthday,
          gender: primarySt.gender || secondarySt.gender,
          points: finalPoints,
          lifetimePoints: finalLifetime,
          petExp: finalLifetime,
          animalType: primarySt.animalType || secondarySt.animalType || 'dog',
          petType: primarySt.petType || secondarySt.petType || 'dog',
          secondPetType: finalSecondPet,
          secondPetExp: finalSecondExp,
          pets: finalPets,
          redeemedCards: cleanCards,
          updatedAt: finalStUpd || primarySt.updatedAt || secondarySt.updatedAt || 0
        });
      }
    });

    const mergedStudents = Array.from(allStudentsMap.values()).sort((a, b) => (Number(a.seatNo) || 0) - (Number(b.seatNo) || 0));

    // 4. 簽到表按日融合 (多裝置打卡自動合併，並針對第 28 號等新增小小兵自動對齊 id 與 seatNo 雙鍵，絕不遺漏任何座號！)
    const idToCanonical = new Map();
    const registerStudentKeys = (list) => {
      (list || []).forEach(st => {
        if (!st) return;
        const canonical = mergedStudents.find(m => Number(m.seatNo) === Number(st.seatNo)) || st;
        if (st.id !== undefined && st.id !== null) idToCanonical.set(String(st.id), canonical);
        if (st.seatNo !== undefined && st.seatNo !== null) idToCanonical.set(String(st.seatNo), canonical);
      });
    };
    registerStudentKeys(local.students);
    registerStudentKeys(remote.students);
    registerStudentKeys(mergedStudents);

    const writeAttDualKey = (dayObj, rawKey, rec) => {
      if (!rec) return;
      dayObj[rawKey] = rec;
      const st = idToCanonical.get(String(rawKey));
      if (st) {
        if (st.id !== undefined && st.id !== null) dayObj[String(st.id)] = rec;
        if (st.seatNo !== undefined && st.seatNo !== null) dayObj[String(st.seatNo)] = rec;
      }
    };

    const mergedAttendance = {};
    const allAttDates = new Set([
      ...Object.keys(local.attendance || {}),
      ...Object.keys(remote.attendance || {})
    ]);
    allAttDates.forEach(dateKey => {
      const localDay = (local.attendance && local.attendance[dateKey]) || {};
      const remoteDay = (remote.attendance && remote.attendance[dateKey]) || {};
      const hasRemoteDay = Boolean(remote.attendance && Object.prototype.hasOwnProperty.call(remote.attendance, dateKey));
      const combinedDay = {};

      if (remoteIsAuthoritative && hasRemoteDay) {
        // 遠端為權威（本機未編輯或強制拉取）：該日打卡完整對齊遠端（含手機剛新增或剛取消的打卡），並寫入 id/seatNo 雙鍵
        Object.keys(remoteDay).forEach(stKey => {
          writeAttDualKey(combinedDay, stKey, remoteDay[stKey]);
        });
      } else {
        // 先以遠端為基底（接收另一台裝置的打卡），再逐格比對本機未上傳修改與個體時間戳 updatedAt！
        Object.keys(remoteDay).forEach(stKey => {
          writeAttDualKey(combinedDay, stKey, remoteDay[stKey]);
        });
        Object.keys(localDay).forEach(stKey => {
          const st = idToCanonical.get(String(stKey));
          const isDirtyCell = protectLocalUnsynced && (
            dirtyAttCellSet.has(`${dateKey}|${stKey}`) ||
            (st && (dirtyAttCellSet.has(`${dateKey}|${st.id}`) || dirtyAttCellSet.has(`${dateKey}|${st.seatNo}`))) ||
            (!localDiff.hasBaseline && dirtyFieldSet.has('attendance'))
          );
          const lRec = localDay[stKey];
          const rCur = combinedDay[st ? String(st.id) : String(stKey)] || combinedDay[stKey];
          const lAttUpd = Number(lRec && lRec.updatedAt) || 0;
          const rAttUpd = Number(rCur && rCur.updatedAt) || 0;
          const localAttWins = isDirtyCell
            ? !(rAttUpd > 0 && lAttUpd > 0 && rAttUpd > lAttUpd)
            : (!rCur || (lAttUpd > rAttUpd && lAttUpd > 0) || (rCur.status === 'pending' && lRec && lRec.status !== 'pending'));
          if (localAttWins) {
            writeAttDualKey(combinedDay, stKey, lRec);
          }
        });
        // v76：若本機剛「取消打卡」(dirtyAttCellSet 有該格但 localDay 已刪除)，嚴防被遠端舊打卡復活！
        if (protectLocalUnsynced && localDiff.hasBaseline) {
          Object.keys(combinedDay).forEach(stKey => {
            const st = idToCanonical.get(String(stKey));
            const wasClearedLocally = (
              dirtyAttCellSet.has(`${dateKey}|${stKey}`) ||
              (st && (dirtyAttCellSet.has(`${dateKey}|${st.id}`) || dirtyAttCellSet.has(`${dateKey}|${st.seatNo}`)))
            ) && !localDay[stKey] && !(st && (localDay[st.id] || localDay[st.seatNo]));
            if (wasClearedLocally) {
              const rCur = combinedDay[stKey];
              const rAttUpd = Number(rCur && rCur.updatedAt) || 0;
              const lAttFieldTs = Number(localFt.attendance) || lTime || 0;
              if (!(rAttUpd > lAttFieldTs && rAttUpd > 0)) {
                delete combinedDay[stKey];
                if (st) {
                  delete combinedDay[String(st.id)];
                  delete combinedDay[String(st.seatNo)];
                }
              }
            }
          });
        }
      }

      mergedAttendance[dateKey] = combinedDay;
    });

    // 5. 作業與刪除墓碑 (deletedHomeworkIds) 融合 (徹底阻絕已刪除作業與歷史示範假作業跨裝置起死回生)
    const mergedDeletedHwIds = new Set([
      '1', '2', '3', // 歷史示範假作業 ID 永固封殺
      ...(local.deletedHomeworkIds || []).map(String),
      ...(remote.deletedHomeworkIds || []).map(String)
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
    (local.homework || []).forEach(hw => {
      if (hw && hw.id && !isFakeOrDeletedHw(hw)) hwMap.set(String(hw.id), JSON.parse(JSON.stringify(hw)));
    });
    (remote.homework || []).forEach(rHw => {
      if (!rHw || !rHw.id || isFakeOrDeletedHw(rHw)) return;
      const key = String(rHw.id);
      if (!hwMap.has(key)) {
        hwMap.set(key, JSON.parse(JSON.stringify(rHw)));
      } else {
        const lHw = hwMap.get(key);
        // 核心作業防倒灌鎖 (v62/v76)：格子級 3-Way Diff ＋ 伺服器校時 recordUpdatedAt 雙重裁判！
        const isRecentLocalHwEdit = (this.hasUnsyncedLocalEdits && this.lastLocalHomeworkEditTime && (Date.now() - this.lastLocalHomeworkEditTime < 6000));
        const isHwDirtyLocally = protectLocalUnsynced && (dirtyHwIdSet.has(key) || (!localDiff.hasBaseline && dirtyFieldSet.has('homework')));
        const lRecUpdMap = (lHw.recordUpdatedAt && typeof lHw.recordUpdatedAt === 'object') ? lHw.recordUpdatedAt : {};
        const rRecUpdMap = (rHw.recordUpdatedAt && typeof rHw.recordUpdatedAt === 'object') ? rHw.recordUpdatedAt : {};
        const mergedRecUpdMap = Object.assign({}, lRecUpdMap);
        Object.keys(rRecUpdMap).forEach(sk => {
          mergedRecUpdMap[sk] = Math.max(Number(mergedRecUpdMap[sk]) || 0, Number(rRecUpdMap[sk]) || 0);
        });
        let combinedRecords = {};
        if (forceRemoteWin || (remoteIsAuthoritative && !isRecentLocalHwEdit && !isHwDirtyLocally)) {
          combinedRecords = { ...(rHw.records || {}) };
        } else {
          // 逐格裁判：先納入雙方全部座號，再依「dirtyHwCellSet ＋ recordUpdatedAt」決定每格最新狀態，絕不舊蓋新！
          const allRecKeys = new Set([...Object.keys(rHw.records || {}), ...Object.keys(lHw.records || {})]);
          allRecKeys.forEach(sk => {
            const hasL = Object.prototype.hasOwnProperty.call(lHw.records || {}, sk);
            const hasR = Object.prototype.hasOwnProperty.call(rHw.records || {}, sk);
            const lCellUpd = Number(lRecUpdMap[sk]) || Number(lHw.updatedAt) || 0;
            const rCellUpd = Number(rRecUpdMap[sk]) || Number(rHw.updatedAt) || 0;
            const isCellDirty = isHwDirtyLocally && (dirtyHwCellSet.has(`${key}|${sk}`) || !localDiff.hasBaseline || isRecentLocalHwEdit);
            if (isCellDirty) {
              if (rCellUpd > 0 && lCellUpd > 0 && rCellUpd > lCellUpd && hasR) {
                combinedRecords[sk] = rHw.records[sk];
              } else if (hasL) {
                combinedRecords[sk] = lHw.records[sk];
              }
            } else if (hasR && hasL) {
              if (lCellUpd > 0 && rCellUpd > 0 && lCellUpd !== rCellUpd) {
                combinedRecords[sk] = (rCellUpd > lCellUpd) ? rHw.records[sk] : lHw.records[sk];
              } else {
                combinedRecords[sk] = isRemoteNewer ? rHw.records[sk] : lHw.records[sk];
              }
            } else if (hasR) {
              combinedRecords[sk] = rHw.records[sk];
            } else if (hasL) {
              combinedRecords[sk] = lHw.records[sk];
            }
          });
        }
        const lHwUpd = Number(lHw.updatedAt) || 0;
        const rHwUpd = Number(rHw.updatedAt) || 0;
        const localHwMetaWins = !forceRemoteWin && (isRecentLocalHwEdit || isHwDirtyLocally || (lHwUpd > rHwUpd && lHwUpd > 0) || (!isRemoteNewer && rHwUpd <= lHwUpd));
        const mergedSingleHw = localHwMetaWins
          ? { ...rHw, ...lHw, records: combinedRecords, recordUpdatedAt: mergedRecUpdMap, updatedAt: Math.max(lHwUpd, rHwUpd) }
          : { ...lHw, ...rHw, records: combinedRecords, recordUpdatedAt: mergedRecUpdMap, updatedAt: Math.max(lHwUpd, rHwUpd) };
        hwMap.set(key, mergedSingleHw);
      }
    });
    const mergedHomework = Array.from(hwMap.values());

    // 6 & 7. 聯絡簿與歷日聯絡簿融合 (v76：支援「作業項目 hwUpdatedAt」與「早自修提醒 remUpdatedAt」分軌時間戳裁判，雙端各改一邊互不覆蓋！)
    const mergeSingleContactEntry = (lEntry, rEntry, isLocalDirty) => {
      if (!lEntry) return rEntry;
      if (!rEntry) return lEntry;
      if (forceRemoteWin) return rEntry;
      const lUpd = Number(lEntry.updatedAt) || 0;
      const rUpd = Number(rEntry.updatedAt) || 0;
      const lHwUpd = Number(lEntry.hwUpdatedAt) || lUpd;
      const rHwUpd = Number(rEntry.hwUpdatedAt) || rUpd;
      const lRemUpd = Number(lEntry.remUpdatedAt) || lUpd;
      const rRemUpd = Number(rEntry.remUpdatedAt) || rUpd;
      const useRemoteHw = isLocalDirty
        ? Boolean(rHwUpd > lHwUpd && rHwUpd > 0)
        : (rHwUpd !== lHwUpd ? (rHwUpd > lHwUpd) : (remoteIsAuthoritative || isRemoteNewer));
      const useRemoteRem = isLocalDirty
        ? Boolean(rRemUpd > lRemUpd && rRemUpd > 0)
        : (rRemUpd !== lRemUpd ? (rRemUpd > lRemUpd) : (remoteIsAuthoritative || isRemoteNewer));
      const baseObj = (useRemoteHw && useRemoteRem) ? rEntry : ((!useRemoteHw && !useRemoteRem) ? lEntry : (rUpd >= lUpd ? rEntry : lEntry));
      return {
        ...baseObj,
        homeworkItems: useRemoteHw ? (rEntry.homeworkItems || []) : (lEntry.homeworkItems || []),
        reminders: useRemoteRem ? (rEntry.reminders || []) : (lEntry.reminders || []),
        fairyNote: useRemoteRem
          ? (rEntry.fairyNote !== undefined ? String(rEntry.fairyNote) : '')
          : (lEntry.fairyNote !== undefined ? String(lEntry.fairyNote) : ''),
        queenMotto: useRemoteRem
          ? (rEntry.queenMotto !== undefined ? String(rEntry.queenMotto) : '')
          : (lEntry.queenMotto !== undefined ? String(lEntry.queenMotto) : ''),
        hwUpdatedAt: Math.max(lHwUpd, rHwUpd),
        remUpdatedAt: Math.max(lRemUpd, rRemUpd),
        updatedAt: Math.max(lUpd, rUpd)
      };
    };

    const isContactBookDirty = protectLocalUnsynced && dirtyFieldSet.has('contactBook');
    let mergedContactBook = mergeSingleContactEntry(local.contactBook, remote.contactBook, isContactBookDirty);

    // 7. 聯絡簿歷史紀錄 (日期級 3-Way Diff ＋ 作業/提醒分軌時間戳保護)
    const mergedCbHistory = {};
    const localHist = local.contactBookHistory || {};
    const remoteHist = remote.contactBookHistory || {};
    const allHistDates = new Set([...Object.keys(localHist), ...Object.keys(remoteHist)]);
    allHistDates.forEach(dateKey => {
      const lEntry = localHist[dateKey];
      const rEntry = remoteHist[dateKey];
      const isDateDirty = protectLocalUnsynced && (dirtyContactDateSet.has(dateKey) || (!localDiff.hasBaseline && dirtyFieldSet.has('contactBookHistory')));
      mergedCbHistory[dateKey] = mergeSingleContactEntry(lEntry, rEntry, isDateDirty);
    });

    // 8. 歷程日誌融合
    const logMap = new Map();
    (local.pointLogs || []).forEach(l => { if (l && l.id) logMap.set(l.id, l); });
    (remote.pointLogs || []).forEach(l => { if (l && l.id) logMap.set(l.id, l); });
    const mergedPointLogs = Array.from(logMap.values()).sort((a,b) => (b.id || 0) - (a.id || 0)).slice(0, 50);

    const remoteTime = remote.lastModified || 0;
    const localTime = local.lastModified || 0;

    // 8.5. 座位表「教師手動更動優先鎖」(背景雲端同步絕不自動覆寫老師已手動排好的座位表！)
    const localSeatTime = Number(local.seatingUpdatedAt) || 0;
    const remoteSeatTime = Number(remote.seatingUpdatedAt) || 0;

    let vaultChart = null;
    let vaultLayout = null;
    let vaultTime = 0;
    if (typeof localStorage !== 'undefined') {
      try {
        const vChartStr = localStorage.getItem('xining_custom_seating_chart');
        const vLayoutStr = localStorage.getItem('xining_custom_seating_layout');
        const vTimeStr = localStorage.getItem('xining_custom_seating_updated_at');
        if (vChartStr) vaultChart = JSON.parse(vChartStr);
        if (vLayoutStr) vaultLayout = JSON.parse(vLayoutStr);
        if (vTimeStr) vaultTime = Number(vTimeStr) || 0;
      } catch (_) {}
    }

    const isVaultCustom = Boolean(vaultChart && Array.isArray(vaultChart) && !this.isDefaultSeatingChart(vaultChart));
    const isLocalRawCustom = Boolean(local.seatingChart && Array.isArray(local.seatingChart) && !this.isDefaultSeatingChart(local.seatingChart));
    const effectiveLocalSeatTime = Math.max(localSeatTime, vaultTime);
    const effectiveLocalChart = isLocalRawCustom
      ? local.seatingChart
      : (isVaultCustom ? vaultChart : (local.seatingChart || vaultChart));
    const effectiveLocalLayout = isLocalRawCustom
      ? (local.seatingLayout || vaultLayout)
      : (isVaultCustom ? (vaultLayout || local.seatingLayout) : (local.seatingLayout || vaultLayout));

    const isRemoteChartDefault = this.isDefaultSeatingChart(remote.seatingChart);
    const isLocalChartDefault = !effectiveLocalChart || this.isDefaultSeatingChart(effectiveLocalChart);

    let mergedSeatingChart;
    let mergedSeatingLayout;
    let mergedSeatingUpdatedAt;

    if (!isLocalChartDefault) {
      // 核心鐵律：本機已有教師手動排好的座位表時，背景雲端同步一律嚴格保留本機座位表，絕不自動改動！（僅在老師主動點擊「手動同步座位」時才覆寫）
      mergedSeatingChart = effectiveLocalChart;
      mergedSeatingLayout = effectiveLocalLayout || { rows: 5, cols: 6 };
      mergedSeatingUpdatedAt = effectiveLocalSeatTime;
    } else if (remote.seatingChart && !isRemoteChartDefault) {
      // 僅當本機尚未排過座位（仍為空白或預設 1~27 順序）且遠端已有自訂座位時，才於初次載入時帶入遠端座位
      mergedSeatingChart = remote.seatingChart;
      mergedSeatingLayout = remote.seatingLayout || effectiveLocalLayout || { rows: 5, cols: 6 };
      mergedSeatingUpdatedAt = remoteSeatTime;
    } else {
      mergedSeatingChart = effectiveLocalChart || remote.seatingChart || [...DEFAULT_SEATING_CHART];
      mergedSeatingLayout = effectiveLocalLayout || remote.seatingLayout || { rows: 5, cols: 6 };
      mergedSeatingUpdatedAt = Math.max(effectiveLocalSeatTime, remoteSeatTime);
    }

    // 9. 皇室公佈欄公告融合 (保留導師真實發布之公告，不被隨意覆蓋)
    let mergedAnnouncements = local.announcements || remote.announcements || [];
    if (Array.isArray(local.announcements) && Array.isArray(remote.announcements)) {
      const annMap = new Map();
      remote.announcements.forEach(a => { if (a && a.id) annMap.set(a.id, a); });
      local.announcements.forEach(a => { if (a && a.id) annMap.set(a.id, a); });
      mergedAnnouncements = Array.from(annMap.values());
    }

    // 10. 行為卡牌與常規提醒單融合 (v143：逐生精準時間戳＋存在性防覆蓋融合，絕不讓未更動的空白槽位洗掉週五／他端既有自省卡與愛班卡！)
    const mergedBehaviorCards = {};
    const localBc = local.behaviorCards || {};
    const remoteBc = remote.behaviorCards || {};
    const dirtyBcIdSet = new Set((localDiff.behaviorCardIds || []).map(String));
    const allBcStudentIds = new Set([...Object.keys(localBc), ...Object.keys(remoteBc)]);
    const hasAnyBehaviorCards = (obj) => Boolean(obj && (
      (Array.isArray(obj.reflectionReasons) && obj.reflectionReasons.length > 0) ||
      (Array.isArray(obj.serviceReasons) && obj.serviceReasons.length > 0) ||
      (Array.isArray(obj.reminderSlips) && obj.reminderSlips.some(s => s && s.status === 'pending')) ||
      Number(obj.reflectionCount) > 0 ||
      Number(obj.serviceCount) > 0
    ));

    allBcStudentIds.forEach(id => {
      const lHasEntry = Object.prototype.hasOwnProperty.call(localBc, id) && localBc[id] && typeof localBc[id] === 'object';
      const rHasEntry = Object.prototype.hasOwnProperty.call(remoteBc, id) && remoteBc[id] && typeof remoteBc[id] === 'object';
      const l = lHasEntry ? localBc[id] : {};
      const r = rHasEntry ? remoteBc[id] : {};

      // 合併提醒單 (根據 slip.id 去重)
      const slipMap = new Map();
      (r.reminderSlips || []).forEach(s => { if (s && s.id) slipMap.set(s.id, s); });
      (l.reminderSlips || []).forEach(s => {
        if (s && s.id) {
          if (!slipMap.has(s.id)) {
            slipMap.set(s.id, s);
          } else {
            const existing = slipMap.get(s.id);
            if (s.status === 'completed' || existing.status === 'completed') {
              existing.status = 'completed';
            }
          }
        }
      });
      const mergedSlips = Array.from(slipMap.values());

      // 逐生時間戳：嚴格禁止缺漏或空白槽位冒用全域 fieldTimestamps.behaviorCards 蓋掉另一端已存卡牌！
      const lBcUpd = lHasEntry ? (Number(l.updatedAt) || (hasAnyBehaviorCards(l) ? (Number(localFt.behaviorCards) || 1) : 0)) : 0;
      const rBcUpd = rHasEntry ? (Number(r.updatedAt) || (hasAnyBehaviorCards(r) ? (Number(remoteFt.behaviorCards) || 1) : 0)) : 0;
      const isLocalStudentBcDirty = Boolean(protectLocalUnsynced && (dirtyBcIdSet.has(String(id)) || (!localDiff.hasBaseline && dirtyFieldSet.has('behaviorCards') && lHasEntry)));

      let bcRemoteWins;
      if (forceRemoteWin) {
        bcRemoteWins = rHasEntry || !lHasEntry;
      } else if (isLocalStudentBcDirty) {
        bcRemoteWins = Boolean(rHasEntry && rBcUpd > lBcUpd && rBcUpd > 0);
      } else if (rHasEntry && !lHasEntry) {
        bcRemoteWins = true;
      } else if (lHasEntry && !rHasEntry) {
        bcRemoteWins = false;
      } else if (rBcUpd !== lBcUpd) {
        bcRemoteWins = rBcUpd > lBcUpd;
      } else if (hasAnyBehaviorCards(r) && !hasAnyBehaviorCards(l)) {
        bcRemoteWins = true;
      } else if (hasAnyBehaviorCards(l) && !hasAnyBehaviorCards(r)) {
        bcRemoteWins = false;
      } else {
        bcRemoteWins = Boolean(remoteIsAuthoritative || isRemoteNewer);
      }

      const mergedDismissedHw = Object.assign({}, l.dismissedHwCards || {}, r.dismissedHwCards || {});
      const mergedDismissedLate = Object.assign({}, l.dismissedLateDates || {}, r.dismissedLateDates || {});
      const mergedDeletedCards = Object.assign({}, l.deletedCardIds || {}, r.deletedCardIds || {});
      // 控制墓碑容量（保留最新 120 筆）避免膨脹
      const delKeys = Object.keys(mergedDeletedCards);
      if (delKeys.length > 120) {
        delKeys.sort((a, b) => (Number(mergedDeletedCards[b]) || 0) - (Number(mergedDeletedCards[a]) || 0));
        delKeys.slice(120).forEach(k => { delete mergedDeletedCards[k]; });
      }

      // ★ v150：自省卡與愛班卡改採「依卡片 ID 聯集融合 ＋ 明確移除墓碑 deletedCardIds」雙向無損合併！★
      // 任何裝置針對作業未交或課堂常規發出的自省卡／愛班卡絕不會被另一台裝置的空白或舊時間戳覆蓋洗掉；
      // 唯有經導師明確移除／特赦寫入 deletedCardIds 的卡片，才會跨裝置同步核銷且不復活！
      const mergeReasonCardsById = (primaryList, secondaryList, deletedMap, fallbackPrimaryOnly) => {
        const cleanPrimary = (Array.isArray(primaryList) ? primaryList : []).filter(item => item && item.text);
        const cleanSecondary = (Array.isArray(secondaryList) ? secondaryList : []).filter(item => item && item.text);
        const hasIds = cleanPrimary.every(item => item.id) && cleanSecondary.every(item => item.id);
        if (fallbackPrimaryOnly || !hasIds) {
          return cleanPrimary.filter(item => !(item.id && deletedMap[String(item.id)]));
        }
        const byId = new Map();
        const pushCard = (item) => {
          const cid = String(item.id);
          if (deletedMap[cid]) return;
          if (!byId.has(cid)) byId.set(cid, item);
        };
        cleanPrimary.forEach(pushCard);
        cleanSecondary.forEach(pushCard);
        return Array.from(byId.values());
      };

      const refReasons = mergeReasonCardsById(
        bcRemoteWins ? (r.reflectionReasons || []) : (l.reflectionReasons || []),
        bcRemoteWins ? (l.reflectionReasons || []) : (r.reflectionReasons || []),
        mergedDeletedCards,
        Boolean(forceRemoteWin)
      );
      const srvReasons = mergeReasonCardsById(
        bcRemoteWins ? (r.serviceReasons || []) : (l.serviceReasons || []),
        bcRemoteWins ? (l.serviceReasons || []) : (r.serviceReasons || []),
        mergedDeletedCards,
        Boolean(forceRemoteWin)
      );

      const primary = bcRemoteWins ? r : l;
      mergedBehaviorCards[id] = {
        ...primary,
        updatedAt: Math.max(lBcUpd, rBcUpd),
        dismissedHwCards: mergedDismissedHw,
        dismissedLateDates: mergedDismissedLate,
        deletedCardIds: mergedDeletedCards,
        reminderSlips: mergedSlips,
        reminderCount: mergedSlips.filter(s => s && s.status === 'pending').length,
        reflectionReasons: refReasons,
        reflectionCount: refReasons.length,
        reflectionCard: refReasons.length > 0,
        reflectionReason: refReasons.map(rr => rr.text).join('、'),
        serviceReasons: srvReasons,
        serviceCount: srvReasons.length,
        serviceCard: srvReasons.length > 0,
        serviceReason: srvReasons.map(rs => rs.text).join('、')
      };
    });

    // 10.5 常用作業快捷範本智能雙向融合 (Triple Guard 專屬保險箱與自訂防覆蓋)
    let mergedHwPresets = local.homeworkPresets || remote.homeworkPresets || DEFAULT_HOMEWORK_PRESETS;
    const vaultHwPresets = this._getVaultHomeworkPresets();
    if (vaultHwPresets && Array.isArray(vaultHwPresets) && vaultHwPresets.length > 0 && !this.isDefaultHomeworkPresets(vaultHwPresets)) {
      mergedHwPresets = vaultHwPresets;
    } else if (local.homeworkPresets && remote.homeworkPresets) {
      const isLocalDef = this.isDefaultHomeworkPresets(local.homeworkPresets);
      const isRemoteDef = this.isDefaultHomeworkPresets(remote.homeworkPresets);
      if (!isLocalDef && isRemoteDef) {
        mergedHwPresets = local.homeworkPresets;
      } else if (isLocalDef && !isRemoteDef) {
        mergedHwPresets = remote.homeworkPresets;
      } else {
        const presetMap = new Map();
        remote.homeworkPresets.forEach(p => { if (p && p.name) presetMap.set(p.name, p); });
        local.homeworkPresets.forEach(p => { if (p && p.name) presetMap.set(p.name, p); });
        mergedHwPresets = Array.from(presetMap.values());
      }
    } else if (local.homeworkPresets) {
      mergedHwPresets = local.homeworkPresets;
    }

    // 10.6 早自修與重要提醒快捷欄位級權威仲裁 ＋ 刪除墓碑防復原 (v94：徹底移除無條件 Union 聯集，避免已刪除的快捷在背景同步時自動復活！)
    const localHasRemPresets = Array.isArray(local.reminderPresets);
    const remoteHasRemPresets = Array.isArray(remote.reminderPresets);
    const localRemUnsynced = !!(protectLocalUnsynced && (localDiff.changedFields.includes('reminderPresets') || localDiff.changedFields.includes('deletedReminderPresetIds')));
    const remRemoteWins = !localRemUnsynced && remoteFieldWinsByTs('reminderPresets');

    let mergedRemPresets;
    if (remRemoteWins && remoteHasRemPresets) {
      mergedRemPresets = JSON.parse(JSON.stringify(remote.reminderPresets));
    } else if (!remRemoteWins && localHasRemPresets) {
      mergedRemPresets = JSON.parse(JSON.stringify(local.reminderPresets));
    } else if (localHasRemPresets) {
      mergedRemPresets = JSON.parse(JSON.stringify(local.reminderPresets));
    } else if (remoteHasRemPresets) {
      mergedRemPresets = JSON.parse(JSON.stringify(remote.reminderPresets));
    } else {
      mergedRemPresets = JSON.parse(JSON.stringify(DEFAULT_REMINDER_PRESETS));
    }

    const localDelRem = Array.isArray(local.deletedReminderPresetIds) ? local.deletedReminderPresetIds : [];
    const remoteDelRem = Array.isArray(remote.deletedReminderPresetIds) ? remote.deletedReminderPresetIds : [];
    // 若勝出方剛按「恢復預設」清空墓碑且包含全部 8 項預設，以勝出方墓碑為準；否則雙向聯集墓碑徹底封殺已刪項目復活
    const winningDelRem = remRemoteWins ? remoteDelRem : localDelRem;
    const isWinningResetToDefault = winningDelRem.length === 0 && mergedRemPresets.length >= DEFAULT_REMINDER_PRESETS.length
      && DEFAULT_REMINDER_PRESETS.every(dp => mergedRemPresets.some(p => p && p.id === dp.id));
    const mergedDeletedRemIds = isWinningResetToDefault
      ? []
      : Array.from(new Set([...localDelRem, ...remoteDelRem])).slice(-200);
    if (mergedDeletedRemIds.length > 0) {
      const delRemSet = new Set(mergedDeletedRemIds);
      mergedRemPresets = mergedRemPresets.filter(p => p && !delRemSet.has(p.id));
    }

    // 10.7 加扣點與常規事由快捷雙向融合
    let mergedPointPresets = local.pointPresets || remote.pointPresets || DEFAULT_POINT_PRESETS;
    let mergedBehaviorReasons = local.behaviorReasons || remote.behaviorReasons || DEFAULT_BEHAVIOR_REASONS;

    // 絕不在拉取融合時用本機 Date.now() 虛增時間戳；且當遠端為權威時直接對齊雲端真實版號與時間戳，徹底治癒電腦時鐘快於手機或舊版 cloudRevision 膨脹的歷史問題！
    const finalLastModified = (remoteIsAuthoritative && remoteTime > 0)
      ? remoteTime
      : Math.max(localTime, remoteTime);
    const finalCloudRevision = (remoteIsAuthoritative && rRev > 0)
      ? rRev
      : Math.max(Number(remote.cloudRevision) || 0, Number(local.cloudRevision) || 0);

    const mergedData = {
      ...(isRemoteNewer ? local : remote),
      ...(isRemoteNewer ? remote : local),
      cloudRevision: finalCloudRevision,
      queenPassword: finalPassword,
      students: mergedStudents,
      attendance: mergedAttendance,
      attendanceDayNotes: ((protectLocalUnsynced && localDiff.changedFields.includes('attendanceDayNotes')) || !remoteFieldWinsByTs('attendanceDayNotes'))
        ? (local.attendanceDayNotes || remote.attendanceDayNotes || {})
        : (isRemoteNewer ? (remote.attendanceDayNotes || local.attendanceDayNotes || {}) : (local.attendanceDayNotes || remote.attendanceDayNotes || {})),
      toothBrushing: (() => {
        const localTb = (local.toothBrushing && typeof local.toothBrushing === 'object' && !Array.isArray(local.toothBrushing)) ? local.toothBrushing : {};
        const remoteTopTb = (remote.toothBrushing && typeof remote.toothBrushing === 'object' && !Array.isArray(remote.toothBrushing)) ? remote.toothBrushing : {};
        const remoteMirrorTb = (remote.fairyWhiteboard && remote.fairyWhiteboard._toothBrushingMirror && typeof remote.fairyWhiteboard._toothBrushingMirror === 'object') ? remote.fairyWhiteboard._toothBrushingMirror : {};
        const mergedTb = {};
        const allDates = new Set([...Object.keys(localTb), ...Object.keys(remoteTopTb), ...Object.keys(remoteMirrorTb)]);
        const localProtected = Boolean(protectLocalUnsynced && localDiff.changedFields.includes('toothBrushing'));
        allDates.forEach(dateKey => {
          const lDay = (localTb[dateKey] && typeof localTb[dateKey] === 'object') ? localTb[dateKey] : {};
          const rDay = Object.assign({},
            (remoteMirrorTb[dateKey] && typeof remoteMirrorTb[dateKey] === 'object') ? remoteMirrorTb[dateKey] : {},
            (remoteTopTb[dateKey] && typeof remoteTopTb[dateKey] === 'object') ? remoteTopTb[dateKey] : {}
          );
          const mergedDay = {};
          const allKeys = new Set([...Object.keys(lDay), ...Object.keys(rDay)]);
          allKeys.forEach(sk => {
            const lr = lDay[sk];
            const rr = rDay[sk];
            if (lr && !rr) { mergedDay[sk] = lr; return; }
            if (!lr && rr) { mergedDay[sk] = rr; return; }
            const lTs = Number(lr && lr.updatedAt) || 0;
            const rTs = Number(rr && rr.updatedAt) || 0;
            if (rTs > lTs && !(localProtected && lTs >= rTs)) mergedDay[sk] = rr;
            else if (lTs > rTs) mergedDay[sk] = lr;
            else mergedDay[sk] = (localProtected || !remoteFieldWinsByTs('toothBrushing')) ? lr : rr;
          });
          if (Object.keys(mergedDay).length > 0) mergedTb[dateKey] = mergedDay;
        });
        return mergedTb;
      })(),
      dateCountdowns: (() => {
        const localCd = Array.isArray(local.dateCountdowns) ? local.dateCountdowns : [];
        const remoteTopCd = Array.isArray(remote.dateCountdowns) ? remote.dateCountdowns : null;
        const remoteMirrorCd = (remote.fairyWhiteboard && Array.isArray(remote.fairyWhiteboard._dateCountdownsMirror)) ? remote.fairyWhiteboard._dateCountdownsMirror : null;
        const remoteCd = (remoteTopCd && remoteTopCd.length > 0) ? remoteTopCd : (remoteMirrorCd || remoteTopCd || []);
        if ((protectLocalUnsynced && localDiff.changedFields.includes('dateCountdowns')) || !remoteFieldWinsByTs('dateCountdowns')) {
          return localCd.length > 0 ? localCd : remoteCd;
        }
        return remoteCd;
      })(),
      homework: mergedHomework,
      deletedHomeworkIds: Array.from(mergedDeletedHwIds).slice(-200),
      contactBook: mergedContactBook,
      contactBookHistory: mergedCbHistory,
      pointLogs: mergedPointLogs,
      announcements: mergedAnnouncements,
      rewardCards: ((protectLocalUnsynced && localDiff.changedFields.includes('rewardCards')) || !remoteFieldWinsByTs('rewardCards'))
        ? (Array.isArray(local.rewardCards) ? local.rewardCards : (remote.rewardCards || DEFAULT_REWARD_CARDS))
        : (Array.isArray(remote.rewardCards) ? remote.rewardCards : (local.rewardCards || DEFAULT_REWARD_CARDS)),
      rewardRedemptions: mergedRedemptions,
      behaviorCards: mergedBehaviorCards,
      homeworkPresets: mergedHwPresets,
      reminderPresets: mergedRemPresets,
      deletedReminderPresetIds: mergedDeletedRemIds,
      leaveReasonPresets: ((protectLocalUnsynced && localDiff.changedFields.includes('leaveReasonPresets')) || !remoteFieldWinsByTs('leaveReasonPresets'))
        ? (Array.isArray(local.leaveReasonPresets) ? local.leaveReasonPresets : (remote.leaveReasonPresets || []))
        : (Array.isArray(remote.leaveReasonPresets) ? remote.leaveReasonPresets : (local.leaveReasonPresets || [])),
      attendanceDayNotePresets: ((protectLocalUnsynced && localDiff.changedFields.includes('attendanceDayNotePresets')) || !remoteFieldWinsByTs('attendanceDayNotePresets'))
        ? (Array.isArray(local.attendanceDayNotePresets) ? local.attendanceDayNotePresets : (remote.attendanceDayNotePresets || []))
        : (Array.isArray(remote.attendanceDayNotePresets) ? remote.attendanceDayNotePresets : (local.attendanceDayNotePresets || [])),
      breakBellConfig: ((protectLocalUnsynced && localDiff.changedFields.includes('breakBellConfig')) || !remoteFieldWinsByTs('breakBellConfig'))
        ? (local.breakBellConfig || remote.breakBellConfig)
        : (isRemoteNewer ? (remote.breakBellConfig || local.breakBellConfig) : (local.breakBellConfig || remote.breakBellConfig)),
      classAlarms: ((protectLocalUnsynced && localDiff.changedFields.includes('classAlarms')) || !remoteFieldWinsByTs('classAlarms'))
        ? (Array.isArray(local.classAlarms) ? local.classAlarms : (Array.isArray(remote.classAlarms) ? remote.classAlarms : []))
        : (isRemoteNewer ? (Array.isArray(remote.classAlarms) ? remote.classAlarms : (local.classAlarms || [])) : (Array.isArray(local.classAlarms) ? local.classAlarms : (remote.classAlarms || []))),
      checkInGuard: ((protectLocalUnsynced && localDiff.changedFields.includes('checkInGuard')) || !remoteFieldWinsByTs('checkInGuard'))
        ? (local.checkInGuard || remote.checkInGuard)
        : (isRemoteNewer ? (remote.checkInGuard || local.checkInGuard) : (local.checkInGuard || remote.checkInGuard)),
      fairyWhiteboard: ((protectLocalUnsynced && localDiff.changedFields.includes('fairyWhiteboard')) || !remoteFieldWinsByTs('fairyWhiteboard'))
        ? (local.fairyWhiteboard || remote.fairyWhiteboard)
        : (isRemoteNewer ? (remote.fairyWhiteboard || local.fairyWhiteboard) : (local.fairyWhiteboard || remote.fairyWhiteboard)),
      liveBroadcast: (() => {
        const localBc = (local.liveBroadcast && typeof local.liveBroadcast === 'object') ? local.liveBroadcast : null;
        const remoteTopBc = (remote.liveBroadcast && typeof remote.liveBroadcast === 'object') ? remote.liveBroadcast : null;
        const remoteMirrorBc = (remote.fairyWhiteboard && remote.fairyWhiteboard.liveBroadcast && typeof remote.fairyWhiteboard.liveBroadcast === 'object')
          ? remote.fairyWhiteboard.liveBroadcast : null;
        const remoteBc = (remoteTopBc && remoteMirrorBc)
          ? ((Number(remoteTopBc.updatedAt) || 0) >= (Number(remoteMirrorBc.updatedAt) || 0) ? remoteTopBc : remoteMirrorBc)
          : (remoteTopBc || remoteMirrorBc);
        if (protectLocalUnsynced && localDiff.changedFields.includes('liveBroadcast') && localBc) {
          return localBc;
        }
        const lTs = Number(localBc && localBc.updatedAt) || 0;
        const rTs = Number(remoteBc && remoteBc.updatedAt) || 0;
        if (rTs > lTs) {
          const mergedHist = (remoteBc && Array.isArray(remoteBc.history) && remoteBc.history.length > 0)
            ? remoteBc.history
            : ((localBc && Array.isArray(localBc.history)) ? localBc.history : []);
          return Object.assign({}, remoteBc, { history: mergedHist });
        }
        return localBc || remoteBc || { id: '', active: false, title: '仙女廣播：', message: '', sender: '🧚‍♀️ 導師', playSound: true, durationSeconds: 90, createdAt: 0, expiresAt: 0, updatedAt: 0, history: [] };
      })(),
      lateThreshold: remoteFieldWinsByTs('lateThreshold') ? (remote.lateThreshold || local.lateThreshold || '07:40') : (local.lateThreshold || remote.lateThreshold || '07:40'),
      trafficOverrides: remoteFieldWinsByTs('trafficOverrides') ? (remote.trafficOverrides || local.trafficOverrides || {}) : (local.trafficOverrides || remote.trafficOverrides || {}),
      fieldTimestamps: mergedFieldTimestamps,
      pointPresets: mergedPointPresets,
      behaviorReasons: mergedBehaviorReasons,
      seatingLayout: mergedSeatingLayout,
      seatingChart: mergedSeatingChart,
      seatingUpdatedAt: mergedSeatingUpdatedAt,
      lastModified: finalLastModified
    };

    // 在輸出前，以校準後的 mergedRedemptions 對所有小小兵執行抽屜雙向核驗
    if (Array.isArray(mergedData.students)) {
      mergedData.students.forEach(st => {
        this.syncStudentCards(st, mergedData);
      });
    }

    if (typeof localStorage !== 'undefined' && mergedSeatingChart) {
      try {
        localStorage.setItem('xining_custom_seating_chart', JSON.stringify(mergedSeatingChart));
        localStorage.setItem('xining_custom_seating_layout', JSON.stringify(mergedSeatingLayout));
        localStorage.setItem('xining_custom_seating_updated_at', String(mergedSeatingUpdatedAt || Date.now()));
      } catch (_) {}
    }
    this._persistHomeworkPresetsVault();

    return this.normalizeData(mergedData);
  }

  normalizeData(parsed) {
    if (!parsed || typeof parsed !== 'object') return null;

    // --- 導師密碼終身保護鎖 (嚴防被預設值 "queen" 覆蓋) ---
    const localCustomPass = (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || (this.data && this.data.queenPassword);
    if (localCustomPass && localCustomPass !== 'queen') {
      if (!parsed.queenPassword || parsed.queenPassword === 'queen') {
        parsed.queenPassword = localCustomPass;
      }
    }
    if (!parsed.queenPassword) parsed.queenPassword = "queen";
    // 若傳入之資料含有導師自訂密碼（且非預設值），同時同步儲存至獨立雙保險金鑰
    if (parsed.queenPassword && parsed.queenPassword !== 'queen' && typeof localStorage !== 'undefined') {
      try { localStorage.setItem('xining_custom_queen_password', parsed.queenPassword); } catch (_) {}
    }

    if (!parsed.lateThreshold) parsed.lateThreshold = "07:40";
    if (!parsed.pointPresets) parsed.pointPresets = JSON.parse(JSON.stringify(DEFAULT_POINT_PRESETS));
    if (!parsed.homeworkPresets) parsed.homeworkPresets = JSON.parse(JSON.stringify(DEFAULT_HOMEWORK_PRESETS));
    if (!parsed.behaviorReasons || !Array.isArray(parsed.behaviorReasons)) {
      parsed.behaviorReasons = JSON.parse(JSON.stringify(DEFAULT_BEHAVIOR_REASONS));
    } else {
      const hasRem = parsed.behaviorReasons.some(r => r && r.type === 'reminder');
      if (!hasRem) {
        DEFAULT_BEHAVIOR_REASONS.filter(r => r.type === 'reminder').forEach(r => parsed.behaviorReasons.push(JSON.parse(JSON.stringify(r))));
      } else {
        parsed.behaviorReasons.forEach(r => {
          if (r && r.type === 'reminder' && (!r.targetCount || isNaN(r.targetCount))) {
            const def = DEFAULT_BEHAVIOR_REASONS.find(d => d.id === r.id);
            r.targetCount = def ? def.targetCount : 50;
          }
        });
      }
    }
    if (!parsed.alarmPresets || !Array.isArray(parsed.alarmPresets) || parsed.alarmPresets.length === 0) {
      parsed.alarmPresets = JSON.parse(JSON.stringify(DEFAULT_ALARM_PRESETS));
    }
    if (!parsed.timerPresets || !Array.isArray(parsed.timerPresets) || parsed.timerPresets.length === 0) {
      parsed.timerPresets = JSON.parse(JSON.stringify(DEFAULT_TIMER_PRESETS));
    }
    if (!parsed.bellSchedule || !Array.isArray(parsed.bellSchedule) || parsed.bellSchedule.length === 0) {
      parsed.bellSchedule = JSON.parse(JSON.stringify(DEFAULT_BELL_SCHEDULE));
    }
    // v94：僅於 reminderPresets 尚未初始化（非陣列）時補上預設 8 項；若老師已全部刪除成空陣列 []，嚴禁自動復活預設項目！
    if (!Array.isArray(parsed.reminderPresets)) {
      parsed.reminderPresets = JSON.parse(JSON.stringify(DEFAULT_REMINDER_PRESETS));
    }
    if (!Array.isArray(parsed.deletedReminderPresetIds)) {
      parsed.deletedReminderPresetIds = [];
    }
    if (!Array.isArray(parsed.leaveReasonPresets)) {
      parsed.leaveReasonPresets = JSON.parse(JSON.stringify(DEFAULT_LEAVE_REASON_PRESETS));
    }
    if (!Array.isArray(parsed.attendanceDayNotePresets)) {
      parsed.attendanceDayNotePresets = JSON.parse(JSON.stringify(DEFAULT_ATTENDANCE_DAY_NOTE_PRESETS));
    }
    if (!parsed.breakBellConfig || typeof parsed.breakBellConfig !== 'object') {
      parsed.breakBellConfig = { mode: 'default', activeId: 'default', audioTracks: [], youtubeTracks: [] };
    } else {
      if (!parsed.breakBellConfig.mode) parsed.breakBellConfig.mode = 'default';
      if (!parsed.breakBellConfig.activeId) parsed.breakBellConfig.activeId = 'default';
      if (!Array.isArray(parsed.breakBellConfig.audioTracks)) parsed.breakBellConfig.audioTracks = [];
      if (!Array.isArray(parsed.breakBellConfig.youtubeTracks)) parsed.breakBellConfig.youtubeTracks = [];
    }
    if (!parsed.checkInGuard || typeof parsed.checkInGuard !== 'object') {
      parsed.checkInGuard = { requireClassroomDevice: true, enableTimeWindow: true, earliestTime: '07:00', latestTime: '' };
    } else {
      if (parsed.checkInGuard.requireClassroomDevice === undefined) parsed.checkInGuard.requireClassroomDevice = true;
      if (parsed.checkInGuard.enableTimeWindow === undefined) parsed.checkInGuard.enableTimeWindow = true;
      if (!parsed.checkInGuard.earliestTime) parsed.checkInGuard.earliestTime = '07:00';
      if (parsed.checkInGuard.latestTime === undefined) parsed.checkInGuard.latestTime = '';
    }
    if (!parsed.fairyWhiteboard || typeof parsed.fairyWhiteboard !== 'object') {
      parsed.fairyWhiteboard = {
        title: '宣布事項',
        content: '',
        theme: 'pink',
        fontSize: 44,
        textAlign: 'center',
        textColor: '#4a2c2a',
        pinToTop: false,
        updatedAt: 0
      };
    } else {
      if (!parsed.fairyWhiteboard.title || parsed.fairyWhiteboard.title === '🧚‍♀️ 仙女臨時宣布事項') parsed.fairyWhiteboard.title = '宣布事項';
      if (parsed.fairyWhiteboard.content === undefined || parsed.fairyWhiteboard.content === null) parsed.fairyWhiteboard.content = '';
      if (!parsed.fairyWhiteboard.theme) parsed.fairyWhiteboard.theme = 'pink';
      if (!parsed.fairyWhiteboard.fontSize) parsed.fairyWhiteboard.fontSize = 44;
      if (!parsed.fairyWhiteboard.textAlign) parsed.fairyWhiteboard.textAlign = 'center';
      if (!parsed.fairyWhiteboard.textColor) parsed.fairyWhiteboard.textColor = '#4a2c2a';
      if (parsed.fairyWhiteboard.pinToTop === undefined) parsed.fairyWhiteboard.pinToTop = false;
    }

    // ★ v111：導師即時廣播 (liveBroadcast) 正規化（同時相容舊版 GAS 透過 fairyWhiteboard.liveBroadcast 同步之鏡像） ★
    const rawTopBc = (parsed.liveBroadcast && typeof parsed.liveBroadcast === 'object') ? parsed.liveBroadcast : null;
    const rawMirrorBc = (parsed.fairyWhiteboard && parsed.fairyWhiteboard.liveBroadcast && typeof parsed.fairyWhiteboard.liveBroadcast === 'object')
      ? parsed.fairyWhiteboard.liveBroadcast : null;
    const chosenBc = (rawTopBc && rawMirrorBc)
      ? ((Number(rawTopBc.updatedAt) || 0) >= (Number(rawMirrorBc.updatedAt) || 0) ? rawTopBc : rawMirrorBc)
      : (rawTopBc || rawMirrorBc || {});
    const normBcTitle = (t) => {
      const s = String(t || '').trim();
      if (!s || s === '📢 導師即時廣播' || s === '導師即時廣播') return '仙女廣播：';
      return s;
    };
    const isUnlimitedBc = Boolean(chosenBc.unlimited) || chosenBc.durationSeconds === 0 || chosenBc.durationSeconds === '0';
    const normBcDuration = isUnlimitedBc ? 0 : Math.min(600, Math.max(15, parseInt(chosenBc.durationSeconds, 10) || 90));
    const normCreatedAt = Number(chosenBc.createdAt) || 0;
    const normExpiresAt = isUnlimitedBc ? 0 : (Number(chosenBc.expiresAt) || (normCreatedAt ? (normCreatedAt + normBcDuration * 1000) : 0));
    const normBcFontSize = Math.min(120, Math.max(24, parseInt(chosenBc.fontSize, 10) || 56));
    const normBcTextColor = (typeof chosenBc.textColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(chosenBc.textColor.trim()))
      ? chosenBc.textColor.trim()
      : '#0f172a';
    parsed.liveBroadcast = {
      id: String(chosenBc.id || ''),
      active: Boolean(chosenBc.active && String(chosenBc.message || '').trim().length > 0),
      title: normBcTitle(chosenBc.title),
      message: String(chosenBc.message || ''),
      sender: String(chosenBc.sender || '🧚‍♀️ 導師'),
      playSound: chosenBc.playSound !== false,
      autoSpeak: chosenBc.autoSpeak !== false,
      unlimited: isUnlimitedBc,
      durationSeconds: normBcDuration,
      fontSize: normBcFontSize,
      textColor: normBcTextColor,
      createdAt: normCreatedAt,
      expiresAt: normExpiresAt,
      updatedAt: Number(chosenBc.updatedAt) || 0,
      history: Array.isArray(chosenBc.history)
        ? chosenBc.history.slice(0, 6)
        : (Array.isArray(rawTopBc && rawTopBc.history) ? rawTopBc.history.slice(0, 6) : [])
    };

    // --- 聯絡簿純淨全手動模式 (絕不自動生成假作業與預設佳句 v90) ---
    const cleanMottoString = (raw) => {
      if (typeof raw !== 'string') return '';
      const updated = raw
        .replace(/\u5c0f\u5175\u5927\u81e3/g, '小小兵')
        .replace(/\u5927\u81e3/g, '小小兵')
        .replace(/\u7687\u540e/g, '仙女')
        .replace(/仙女每日聖諭|每日聖諭/g, '小小兵每週佳句')
        .trim();
      // v90：移除舊版內建預設佳句文字（導師指示不需要預設佳句，有自行填寫才顯示）
      if (updated === '👑 小小兵每週佳句：細心成就卓越，今日的每一筆認真都是明日的榮譽徽章！' ||
          updated === '細心成就卓越，今日的每一筆認真都是明日的榮譽徽章！') {
        return '';
      }
      return updated;
    };
    const todayStr = getTodayDateString();
    if (!parsed.contactBook || typeof parsed.contactBook !== 'object') {
      parsed.contactBook = {
        date: todayStr,
        homeworkItems: [],
        reminders: [],
        fairyNote: "",
        queenMotto: ""
      };
    } else {
      if (!Array.isArray(parsed.contactBook.homeworkItems)) parsed.contactBook.homeworkItems = [];
      if (!Array.isArray(parsed.contactBook.reminders)) parsed.contactBook.reminders = [];
      if (!parsed.contactBook.date) parsed.contactBook.date = todayStr;
      if (parsed.contactBook.fairyNote === undefined || parsed.contactBook.fairyNote === null) {
        parsed.contactBook.fairyNote = "";
      }
      // 自動清理舊版預設假作業
      if (parsed.contactBook.homeworkItems.length > 0 && parsed.contactBook.homeworkItems[0] === "1. 國語習作第八課 P.58 ~ P.62") {
        parsed.contactBook.homeworkItems = [];
        parsed.contactBook.reminders = [];
      }
      parsed.contactBook.queenMotto = cleanMottoString(parsed.contactBook.queenMotto || '');
    }

    if (!parsed.contactBookHistory || typeof parsed.contactBookHistory !== 'object') {
      parsed.contactBookHistory = {};
    } else {
      // 清理舊版自動注入的示範假聯絡簿歷史
      ["2026-11-16", "2026-11-13", "2026-11-12"].forEach(fakeDate => {
        const item = parsed.contactBookHistory[fakeDate];
        if (item && Array.isArray(item.homeworkItems) && item.homeworkItems.length > 0) {
          if (item.homeworkItems[0] && (item.homeworkItems[0].includes("國語習作第八課") || item.homeworkItems[0].includes("國語習作第 九 課") || item.homeworkItems[0].includes("國語隨堂造句本"))) {
            delete parsed.contactBookHistory[fakeDate];
          }
        }
      });
      Object.keys(parsed.contactBookHistory).forEach(dk => {
        const entry = parsed.contactBookHistory[dk];
        if (entry && typeof entry === 'object') {
          if (typeof entry.queenMotto === 'string') {
            entry.queenMotto = cleanMottoString(entry.queenMotto);
          }
          if (entry.fairyNote === undefined || entry.fairyNote === null) {
            entry.fairyNote = "";
          }
        }
      });
    }
    if (Array.isArray(parsed.announcements)) {
      parsed.announcements.forEach(ann => {
        if (!ann || typeof ann !== 'object') return;
        if (typeof ann.title === 'string') {
          ann.title = ann.title.replace(/\u5c0f\u5175\u5927\u81e3/g, '小小兵').replace(/\u5927\u81e3/g, '小小兵').replace(/\u7687\u540e/g, '仙女');
        }
        if (typeof ann.content === 'string') {
          ann.content = ann.content.replace(/\u5c0f\u5175\u5927\u81e3/g, '小小兵').replace(/\u5927\u81e3/g, '小小兵').replace(/\u7687\u540e/g, '仙女');
        }
      });
    }

    // --- 簽到打卡純淨全手動模式 (絕不自動預設打卡，並自動跳過週末與國定假日，避免產生假 0% 出席紀錄) ---
    if (!parsed.attendanceDayNotes || typeof parsed.attendanceDayNotes !== 'object' || Array.isArray(parsed.attendanceDayNotes)) {
      parsed.attendanceDayNotes = {};
    }
    // ★ v154：潔牙登記表 (toothBrushing) 與倒數日期 (dateCountdowns) 正規化與舊版 GAS 鏡像相容 ★
    if (!parsed.toothBrushing || typeof parsed.toothBrushing !== 'object' || Array.isArray(parsed.toothBrushing)) {
      parsed.toothBrushing = {};
    }
    if (parsed.fairyWhiteboard && parsed.fairyWhiteboard._toothBrushingMirror && typeof parsed.fairyWhiteboard._toothBrushingMirror === 'object') {
      Object.entries(parsed.fairyWhiteboard._toothBrushingMirror).forEach(([dKey, dObj]) => {
        if (!dObj || typeof dObj !== 'object') return;
        if (!parsed.toothBrushing[dKey]) parsed.toothBrushing[dKey] = {};
        Object.entries(dObj).forEach(([sk, rec]) => {
          const curRec = parsed.toothBrushing[dKey][sk];
          if (!curRec || (Number(rec && rec.updatedAt) || 0) > (Number(curRec && curRec.updatedAt) || 0)) {
            parsed.toothBrushing[dKey][sk] = rec;
          }
        });
      });
    }
    if (!Array.isArray(parsed.dateCountdowns)) {
      parsed.dateCountdowns = (parsed.fairyWhiteboard && Array.isArray(parsed.fairyWhiteboard._dateCountdownsMirror))
        ? parsed.fairyWhiteboard._dateCountdownsMirror.slice()
        : [];
    } else if (parsed.dateCountdowns.length === 0 && parsed.fairyWhiteboard && Array.isArray(parsed.fairyWhiteboard._dateCountdownsMirror) && parsed.fairyWhiteboard._dateCountdownsMirror.length > 0) {
      const ftCd = Number(parsed.fieldTimestamps && parsed.fieldTimestamps.dateCountdowns) || 0;
      const mirrorTs = Number(parsed.fairyWhiteboard._dateCountdownsMirrorUpdatedAt) || 0;
      if (mirrorTs > ftCd) {
        parsed.dateCountdowns = parsed.fairyWhiteboard._dateCountdownsMirror.slice();
      }
    }
    if (!parsed.attendance || typeof parsed.attendance !== 'object') {
      parsed.attendance = {};
    } else {
      // 清理舊版本遺留的示範打卡紀錄
      ["2026-11-16", "2026-11-13", "2026-11-12"].forEach(fakeDate => {
        const dayRec = parsed.attendance[fakeDate];
        if (dayRec && typeof dayRec === 'object') {
          if ((dayRec[1] && dayRec[1].checkInTime === '07:21') || (dayRec[1] && dayRec[1].checkInTime === '13:44' && dayRec[2] && dayRec[2].checkInTime === '14:16')) {
            delete parsed.attendance[fakeDate];
          }
        }
      });
      // v101：自動清除週末／國定假日／免打卡日遺留的「全空無打卡物件」，避免歷日點名總表出現 0% 未到假列
      Object.keys(parsed.attendance).forEach(dk => {
        const dayRec = parsed.attendance[dk];
        const hasRealEntry = dayRec && typeof dayRec === 'object' && Object.keys(dayRec).some(k => {
          const r = dayRec[k];
          return r && r.status && r.status !== 'uncheck';
        });
        if (!hasRealEntry && this._isNonSchoolAttendanceDate(dk, parsed)) {
          delete parsed.attendance[dk];
        }
      });
    }
    // 僅於今日為一般上課日（非週末、非國定假日、非全班免打卡日）時才預建當日空物件
    if (!parsed.attendance[todayStr] && !this._isNonSchoolAttendanceDate(todayStr, parsed)) {
      parsed.attendance[todayStr] = {};
    }

    // --- 作業批閱純淨全手動模式 (完全由導師自行派發作業與登記，絕不自動生成假作業) ---
    if (!parsed.deletedHomeworkIds || !Array.isArray(parsed.deletedHomeworkIds)) {
      parsed.deletedHomeworkIds = ['1', '2', '3'];
    } else {
      ['1', '2', '3'].forEach(id => {
        if (!parsed.deletedHomeworkIds.includes(id)) parsed.deletedHomeworkIds.push(id);
      });
    }

    const normDeletedHwSet = new Set(parsed.deletedHomeworkIds.map(String));

    const isNormFakeOrDeletedHw = (hw) => {
      if (!hw) return true;
      const idStr = String(hw.id || '');
      if (normDeletedHwSet.has(idStr)) return true;
      if (idStr === '1' || idStr === '2' || idStr === '3') return true;
      if (hw.date === '2026-11-16' || hw.dueDate === '2026-11-16') return true;
      const t = String(hw.title || '').replace(/\s+/g, '');
      const p = String(hw.presetName || '').replace(/\s+/g, '');
      if (t.includes('國語習作第八課') || t.includes('生字造詞隨堂筆記') || t.includes('數學習作P.62') || t.includes('數學習作P62')) return true;
      if ((t === '國語習作完成' || t === '國習完成') && (idStr === '1' || !hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
      if ((t === '國習' || p === '國習') && (!hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
      return false;
    };

    if (!parsed.homework || !Array.isArray(parsed.homework)) {
      parsed.homework = [];
    } else {
      // 清理舊版示範假作業與已刪除作業
      parsed.homework = parsed.homework.filter(hw => !isNormFakeOrDeletedHw(hw));
    }

    // --- 集點歷程純淨全手動模式 ---
    if (!parsed.pointLogs || !Array.isArray(parsed.pointLogs)) {
      parsed.pointLogs = [];
    } else {
      parsed.pointLogs = parsed.pointLogs.filter(log => {
        if (!log) return false;
        if (log.id >= 101 && log.id <= 104 && (log.reason === "奏章字跡工整端正" || log.reason === "課堂主動發表演練" || log.reason === "熱心指導同儕算術" || log.reason === "主動協助整理班級圖書")) {
          return false;
        }
        return true;
      });
    }
    if (!parsed.pointActionHistory || !Array.isArray(parsed.pointActionHistory)) parsed.pointActionHistory = [];
    if (!parsed.announcements) parsed.announcements = JSON.parse(JSON.stringify(DEFAULT_ANNOUNCEMENTS));
    if (!parsed.rewardCards) parsed.rewardCards = JSON.parse(JSON.stringify(DEFAULT_REWARD_CARDS));
    if (!parsed.rewardRedemptions) parsed.rewardRedemptions = [];
    if (!parsed.behaviorCards || typeof parsed.behaviorCards !== 'object' || Array.isArray(parsed.behaviorCards)) {
      parsed.behaviorCards = {};
    } else {
      // ★ v143/v150：完整保留並正規化所有學生之自省卡、愛班卡、提醒單、唯一卡片 ID 與移除墓碑 deletedCardIds，絕不於雲端拉取時誤清空！★
      Object.keys(parsed.behaviorCards).forEach(stKey => {
        const entry = parsed.behaviorCards[stKey];
        if (!entry || typeof entry !== 'object') {
          delete parsed.behaviorCards[stKey];
          return;
        }
        if (!Array.isArray(entry.reflectionReasons)) entry.reflectionReasons = [];
        if (!Array.isArray(entry.serviceReasons)) entry.serviceReasons = [];
        if (!Array.isArray(entry.reminderSlips)) entry.reminderSlips = [];
        if (!entry.dismissedHwCards || typeof entry.dismissedHwCards !== 'object') entry.dismissedHwCards = {};
        if (!entry.dismissedLateDates || typeof entry.dismissedLateDates !== 'object') entry.dismissedLateDates = {};
        if (!entry.deletedCardIds || typeof entry.deletedCardIds !== 'object') entry.deletedCardIds = {};
        entry.reflectionReasons = entry.reflectionReasons.filter(r => r && r.text).map((r, idx) => {
          if (!r.id) {
            const sig = `${stKey}_${r.hwId || ''}_${r.date || ''}_${r.time || ''}_${String(r.text).slice(0, 12)}_${idx}`;
            r.id = `ref_legacy_${sig}`;
          }
          return r;
        });
        entry.serviceReasons = entry.serviceReasons.filter(s => s && s.text).map((s, idx) => {
          if (!s.id) {
            const sig = `${stKey}_${s.date || ''}_${s.time || ''}_${String(s.text).slice(0, 12)}_${idx}`;
            s.id = `srv_legacy_${sig}`;
          }
          return s;
        });
        entry.reflectionCount = entry.reflectionReasons.length;
        entry.reflectionCard = entry.reflectionCount > 0;
        entry.reflectionReason = entry.reflectionReasons.map(r => (r && r.text) ? r.text : '').filter(Boolean).join('、');
        entry.serviceCount = entry.serviceReasons.length;
        entry.serviceCard = entry.serviceCount > 0;
        entry.serviceReason = entry.serviceReasons.map(r => (r && r.text) ? r.text : '').filter(Boolean).join('、');
        entry.reminderCount = entry.reminderSlips.filter(s => s && s.status === 'pending').length;
      });
    }
    if (!parsed.trafficOverrides) parsed.trafficOverrides = {};
    if (!parsed.seatingLayout || !parsed.seatingLayout.rows || !parsed.seatingLayout.cols) {
      parsed.seatingLayout = { rows: 5, cols: 6 };
    }
    const totalSeats = parsed.seatingLayout.rows * parsed.seatingLayout.cols;
    if (!parsed.seatingChart || !Array.isArray(parsed.seatingChart)) {
      parsed.seatingChart = [...DEFAULT_SEATING_CHART];
    }
    while (parsed.seatingChart.length < totalSeats) {
      parsed.seatingChart.push(null);
    }
    if (!parsed.seatingUpdatedAt) parsed.seatingUpdatedAt = 0;
    if (!parsed.lastModified) parsed.lastModified = 0;
    if (parsed.cloudRevision === undefined) parsed.cloudRevision = 0;
    else parsed.cloudRevision = Number(parsed.cloudRevision) || 0;

    // 確保 27 位小小兵全員齊備且動物全面金化與合規
    const ANIMAL_KEYS = ['lion', 'dog', 'cat', 'rabbit', 'bear', 'penguin', 'owl', 'fox', 'hamster'];
    if (!parsed.students || !Array.isArray(parsed.students) || parsed.students.length < 25) {
      parsed.students = JSON.parse(JSON.stringify(DEFAULT_STUDENTS_27));
    } else {
      // 補齊到 27 位小小兵
      DEFAULT_STUDENTS_27.forEach(defSt => {
        const found = parsed.students.find(s => s.seatNo === defSt.seatNo || s.id === defSt.id);
        if (!found) {
          parsed.students.push(JSON.parse(JSON.stringify(defSt)));
        }
      });
      parsed.students.sort((a, b) => a.seatNo - b.seatNo);
    }

    // 五年二班真實名冊強制校準 (v20261119：全班 27 位小小兵全面升級為「洪永恩、莊淇勛」真實名冊，並精確保留原有累積點數與紀錄)
    if (!parsed.realRosterV20261119 || (parsed.students && parsed.students.some(s => s.name === "王品捷" || s.name === "李宇軒" || s.name === "林冠廷"))) {
      if (Array.isArray(parsed.students)) {
        DEFAULT_STUDENTS_27.forEach((defSt, idx) => {
          const st = parsed.students.find(s => s.seatNo === defSt.seatNo || s.id === defSt.id) || parsed.students[idx];
          if (st) {
            st.name = defSt.name;
            st.title = defSt.title;
            st.gender = defSt.gender;
            st.birthday = defSt.birthday;
          }
        });
        parsed.students.sort((a, b) => a.seatNo - b.seatNo);
      }
      parsed.realRosterV20261119 = true;
      parsed.lastModified = Math.max(parsed.lastModified || 0, Date.now());
    }

    // 寵物飽食度歸零校驗 (v20261116：全班 27 位小小兵萌寵飽食度與成長經驗歸零校準標記)
    if (!parsed.satietyResetV20261116) {
      parsed.satietyResetV20261116 = true;
    }

    // 守護萌寵預設補齊校驗（v143：僅補齊缺漏寵物，絕不覆蓋學生既有選擇之寵物！）
    if (!parsed.petDefaultDogV20261116) {
      if (Array.isArray(parsed.students)) {
        parsed.students.forEach(st => {
          if (!st.animalType && !st.petType) {
            st.animalType = "dog";
            st.petType = "dog";
          }
        });
      }
      parsed.petDefaultDogV20261116 = true;
    }

    // ★ v143 關鍵修復：永久停用舊版 v20261117 歸零腳本（因 GAS 回傳 JSON 未帶該旗標，曾導致每次從雲端同步拉取時整包自省卡與愛班卡被誤歸零消失！）★
    parsed.behaviorCardsResetV20261117 = true;

    // 座位表最右邊第一排校驗遷移 (v20261117: 最右邊為第一排，向左依序為二、三、四排，最左邊兩排皆為第五排)
    if (!parsed.seatingColsV20261117) {
      if (parsed.seatingChart && (parsed.seatingChart[0] === 1 && parsed.seatingChart[5] === 6 && !parsed.seatingUpdatedAt)) {
        parsed.seatingChart = [...DEFAULT_SEATING_CHART];
      }
      parsed.seatingColsV20261117 = true;
    }

    // 確保可用金幣與生涯累積總額 (支援導師手動歸零與從 0 累加)
    parsed.students.forEach((st, idx) => {
      // 五年二班性別標準規範：1~13 號為男生 (M)，14~27 號為女生 (F)，嚴防舊快取/雲端歷史殘留錯誤覆蓋
      const seat = Number(st.seatNo || idx + 1);
      if (seat >= 1 && seat <= 13) {
        st.gender = 'M';
      } else if (seat >= 14 && seat <= 27) {
        st.gender = 'F';
      }

      const ptsVal = Math.max(0, parseInt(st.points, 10) || 0);
      st.points = ptsVal;
      let lifeVal = parseInt(st.lifetimePoints, 10);
      if (isNaN(lifeVal) || lifeVal < 0 || (lifeVal <= 0 && ptsVal > 0)) {
        lifeVal = ptsVal;
      }
      st.lifetimePoints = lifeVal;
      st.petExp = lifeVal;

      // 強制將舊神獸 (dragon, unicorn 等) 或空值徹底遷移至柴犬預設
      let a = (st.animalType || st.petType || '').toLowerCase();
      if (!a || a === 'dragon' || a === 'unicorn' || !ANIMAL_DEFINITIONS[a]) {
        a = 'dog';
      }
      st.animalType = a;
      st.petType = a;

      // 確保第二隻守護萌寵結構 (v119 進化制：單寵進化上限 1000 點，滿 1000 點即可認養下一隻寵物)
      if (st.secondPetType === undefined) st.secondPetType = null;
      if (st.secondPetExp === undefined) st.secondPetExp = Math.max(0, (st.lifetimePoints || 0) - PET_MAX_POINTS);

      // 同步多萌寵防呆結構 (每滿 1000 點可多認養一隻，未達標自動裁切超額認養)
      this.syncStudentPets(st);

      // 同步卡牌抽屜結構 (存放已兌換卡牌)
      this.syncStudentCards(st, parsed);

      // 確保行為卡結構
      if (!parsed.behaviorCards[st.id]) {
        parsed.behaviorCards[st.id] = {
          reflectionCard: false,
          reflectionCount: 0,
          reflectionReason: '',
          reflectionReasons: [],
          serviceCard: false,
          serviceCount: 0,
          serviceReason: '',
          serviceReasons: [],
          reminderSlips: [],
          reminderCount: 0,
          history: []
        };
      } else {
        const b = parsed.behaviorCards[st.id];
        if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') {
          b.dismissedHwCards = {};
        }
        if (b.reflectionReasons && Array.isArray(b.reflectionReasons)) {
          // v103：恢復「未交作業自動新增自省卡（當天未出席不列入）」，保留導師手動與自動作業自省卡
          b.reflectionReasons = b.reflectionReasons.filter(r => r && r.text);
          b.reflectionCount = b.reflectionReasons.length;
          b.reflectionCard = b.reflectionCount > 0;
          b.reflectionReason = b.reflectionReasons.map(r => r.text).join('、');
        }
        if (!Array.isArray(b.reminderSlips)) {
          b.reminderSlips = [];
        }
        b.reminderCount = b.reminderSlips.filter(s => s && s.status === 'pending').length;
      }
    });

    return parsed;
  }

  load() {
    try {
      const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored) {
        const parsed = JSON.parse(stored);
        // 座位表保險鎖回填檢查：若本地保險箱中有自訂排位，且 parsed 裡的排位為預設或缺少，優先使用保險箱
        if (typeof localStorage !== 'undefined') {
          try {
            const vChartStr = localStorage.getItem('xining_custom_seating_chart');
            const vTimeStr = localStorage.getItem('xining_custom_seating_updated_at');
            if (vChartStr) {
              const vChart = JSON.parse(vChartStr);
              const vTime = Number(vTimeStr) || 0;
              const pTime = Number(parsed.seatingUpdatedAt) || 0;
              if (vChart && !this.isDefaultSeatingChart(vChart) && (this.isDefaultSeatingChart(parsed.seatingChart) || vTime > pTime)) {
                parsed.seatingChart = vChart;
                parsed.seatingUpdatedAt = vTime || pTime || 0;
                const vLayoutStr = localStorage.getItem('xining_custom_seating_layout');
                if (vLayoutStr) parsed.seatingLayout = JSON.parse(vLayoutStr);
              }
            }
          } catch (_) {}
        }

        // 常用作業快捷獨立保險鎖回填與時光機自癒復原 (Auto-Healing Recovery)
        let hwPresets = this._getVaultHomeworkPresets();
        if (!hwPresets || hwPresets.length === 0) {
          hwPresets = this._recoverHomeworkPresetsFromSnapshots();
        }
        if (hwPresets && Array.isArray(hwPresets) && hwPresets.length > 0) {
          if (!parsed.homeworkPresets || this.isDefaultHomeworkPresets(parsed.homeworkPresets) || hwPresets.length > parsed.homeworkPresets.length) {
            parsed.homeworkPresets = hwPresets;
          }
        }

        const normalized = this.normalizeData(parsed);
        if (normalized) {
          this.data = normalized;
          this._persistHomeworkPresetsVault();
          return normalized;
        }
      }
    } catch (e) {
      console.warn("讀取本機資料失敗，載入預設值", e);
    }

    const localSavedPass = (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || "queen";
    let initChart = [...DEFAULT_SEATING_CHART];
    let initLayout = { rows: 5, cols: 6 };
    let initSeatTime = 0;
    if (typeof localStorage !== 'undefined') {
      try {
        const vChartStr = localStorage.getItem('xining_custom_seating_chart');
        const vLayoutStr = localStorage.getItem('xining_custom_seating_layout');
        const vTimeStr = localStorage.getItem('xining_custom_seating_updated_at');
        if (vChartStr) {
          initChart = JSON.parse(vChartStr);
          initSeatTime = Number(vTimeStr) || 0;
        }
        if (vLayoutStr) initLayout = JSON.parse(vLayoutStr);
      } catch (_) {}
    }

    let initHwPresets = this._getVaultHomeworkPresets() || this._recoverHomeworkPresetsFromSnapshots() || JSON.parse(JSON.stringify(DEFAULT_HOMEWORK_PRESETS));

    const freshData = this.normalizeData({
      queenPassword: localSavedPass,
      lateThreshold: "07:40",
      students: JSON.parse(JSON.stringify(DEFAULT_STUDENTS_27)),
      attendance: {},
      attendanceDayNotes: {},
      toothBrushing: {},
      dateCountdowns: [],
      homework: [],
      deletedHomeworkIds: ['1', '2', '3'],
      homeworkPresets: initHwPresets,
      pointLogs: [],
      pointActionHistory: [],
      announcements: JSON.parse(JSON.stringify(DEFAULT_ANNOUNCEMENTS)),
      seatingLayout: initLayout,
      seatingChart: initChart,
      seatingUpdatedAt: initSeatTime,
      lastModified: 0,
      _isFreshInit: true
    });
    this.data = freshData;
    this._persistHomeworkPresetsVault();
    return freshData;
  }

  /**
   * 核心儲存邏輯 (支援靜默儲存與本機快照)
   */
  saveInternal({ updateTimestamp = true, triggerPush = true, snapshotReason = '' } = {}) {
    try {
      const syncedNow = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
      if (updateTimestamp) {
        this.data.lastModified = syncedNow;
        // 注意：cloudRevision 專責作為雲端伺服器單調遞增版號，不在本地端自行膨脹，避免雙端版本號脫鉤導致電腦更新被手機拒收！
      }
      if (updateTimestamp && triggerPush) {
        // v76：自動為所有實質變動的欄位、座號、打卡格、作業格、聯絡簿日期蓋上伺服器校準時間戳！
        if (typeof this.stampChangedFieldTimestamps === 'function') {
          this.stampChangedFieldTimestamps(syncedNow);
        }
        // 只有真實使用者手動編輯（非背景拉取寫入）才標記本機有未上傳變動，並附帶裝置、分頁與基底版號指紋！
        this.markLocalEditsDirty();
        const syncObj = (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) ? window.KingdomApp.cloudSync : null;
        this.data.syncMeta = {
          deviceId: this.deviceId,
          tabId: this.tabSessionId || '',
          editedAt: this.data.lastModified || syncedNow,
          baseCloudRev: (syncObj && syncObj._lastSyncedCloudRev) ? syncObj._lastSyncedCloudRev : (Number(this.data.cloudRevision) || 0)
        };
      }
      this._persistSeatingVault();
      this._persistHomeworkPresetsVault();
      if (typeof this._updateLastSavedSnapshot === 'function') {
        this._updateLastSavedSnapshot(this.data);
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        if (snapshotReason) {
          this.recordLocalSnapshot(snapshotReason);
        }
      }
      if (triggerPush && typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush();
      }
    } catch (e) {
      console.error("儲存至 localStorage 失敗", e);
    }
  }

  save(snapshotReason = '') {
    this.saveInternal({ updateTimestamp: true, triggerPush: true, snapshotReason });
  }

  /**
   * 本機滾動式時光機快照 (保留最新 20 次操作)
   */
  recordLocalSnapshot(reason = '操作自動備份') {
    if (typeof localStorage === 'undefined') return;
    // ⚡ 效能極速優化：非同步防抖快照儲存 (Debounced Snapshot)，按鈕響應時間降至 0ms，杜絕同步卡頓
    this._pendingSnapshotReason = reason;
    if (this._snapshotTimer) {
      clearTimeout(this._snapshotTimer);
    }
    this._snapshotTimer = setTimeout(() => {
      this._doRecordLocalSnapshot();
    }, 800);
  }

  _doRecordLocalSnapshot() {
    try {
      const SNAPSHOT_KEY = 'xining_502_kingdom_snapshots';
      let snaps = [];
      const saved = localStorage.getItem(SNAPSHOT_KEY);
      if (saved) {
        try { snaps = JSON.parse(saved); } catch (_) {}
      }
      if (!Array.isArray(snaps)) snaps = [];

      snaps.unshift({
        id: 'snap_' + Date.now(),
        timestamp: Date.now(),
        timeStr: new Date().toLocaleString(),
        reason: this._pendingSnapshotReason || '操作自動備份',
        studentCount: this.data.students ? this.data.students.length : 0,
        data: JSON.parse(JSON.stringify(this.data))
      });

      // 限制快照保留最新 5 份，節省 75% 記憶體與磁碟 I/O，杜絕瀏覽器主線程凍結
      if (snaps.length > 5) snaps = snaps.slice(0, 5);
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snaps));
    } catch (e) {
      console.warn("記錄本機快照失敗", e);
    }
  }

  getLocalSnapshots() {
    if (typeof localStorage === 'undefined') return [];
    try {
      const saved = localStorage.getItem('xining_502_kingdom_snapshots');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  restoreLocalSnapshot(snapshotId) {
    const snaps = this.getLocalSnapshots();
    const target = snaps.find(s => s.id === snapshotId);
    if (!target || !target.data) return { success: false, message: '找不到該快照' };

    this.recordLocalSnapshot('還原前自動備份');
    this.data = this.normalizeData(target.data);
    this.save('還原至快照: ' + (target.timeStr || target.reason));
    return { success: true, count: this.data.students.length };
  }

  reset() {
    const localSavedPass = (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password')) || (this.data && this.data.queenPassword) || "queen";
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    this.data = {
      queenPassword: localSavedPass,
      lateThreshold: "07:40",
      students: JSON.parse(JSON.stringify(DEFAULT_STUDENTS_27)),
      pointPresets: JSON.parse(JSON.stringify(DEFAULT_POINT_PRESETS)),
      homeworkPresets: JSON.parse(JSON.stringify(DEFAULT_HOMEWORK_PRESETS)),
      behaviorReasons: JSON.parse(JSON.stringify(DEFAULT_BEHAVIOR_REASONS)),
      alarmPresets: JSON.parse(JSON.stringify(DEFAULT_ALARM_PRESETS)),
      timerPresets: JSON.parse(JSON.stringify(DEFAULT_TIMER_PRESETS)),
      bellSchedule: JSON.parse(JSON.stringify(DEFAULT_BELL_SCHEDULE)),
      reminderPresets: JSON.parse(JSON.stringify(DEFAULT_REMINDER_PRESETS)),
      deletedReminderPresetIds: [],
      contactBook: JSON.parse(JSON.stringify(DEFAULT_CONTACT_BOOK)),
      contactBookHistory: {},
      attendance: {},
      attendanceDayNotes: {},
      toothBrushing: {},
      dateCountdowns: [],
      homework: [],
      deletedHomeworkIds: ['1', '2', '3'],
      pointLogs: [],
      pointActionHistory: [],
      announcements: JSON.parse(JSON.stringify(DEFAULT_ANNOUNCEMENTS)),
      rewardCards: JSON.parse(JSON.stringify(DEFAULT_REWARD_CARDS)),
      rewardRedemptions: [],
      behaviorCards: {},
      trafficOverrides: {},
      seatingLayout: { rows: 5, cols: 6 },
      seatingChart: [...DEFAULT_SEATING_CHART],
      lastModified: Date.now()
    };
    this.save();
  }

  // --- 教室座位表 (自訂格局與學生座位) ---
  getSeatingLayout() {
    if (!this.data.seatingLayout || !this.data.seatingLayout.rows || !this.data.seatingLayout.cols) {
      this.data.seatingLayout = { rows: 5, cols: 6 };
    }
    return this.data.seatingLayout;
  }

  setSeatingLayout(rows, cols) {
    const r = Math.max(2, Math.min(10, parseInt(rows, 10) || 5));
    const c = Math.max(2, Math.min(10, parseInt(cols, 10) || 6));
    this.data.seatingLayout = { rows: r, cols: c };
    const total = r * c;
    let chart = this.data.seatingChart || [];
    if (chart.length < total) {
      while (chart.length < total) chart.push(null);
    } else if (chart.length > total) {
      chart = chart.slice(0, total);
    }
    this.data.seatingChart = chart;
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("更新座位表格局");
    return this.data.seatingLayout;
  }

  getSeatingChart() {
    const layout = this.getSeatingLayout();
    const total = layout.rows * layout.cols;
    if (!this.data.seatingChart || !Array.isArray(this.data.seatingChart)) {
      this.data.seatingChart = [...DEFAULT_SEATING_CHART];
    }
    while (this.data.seatingChart.length < total) {
      this.data.seatingChart.push(null);
    }
    return this.data.seatingChart;
  }

  swapSeats(fromIdx, toIdx) {
    const chart = this.getSeatingChart();
    if (fromIdx < 0 || fromIdx >= chart.length || toIdx < 0 || toIdx >= chart.length) return false;
    const temp = chart[fromIdx];
    chart[fromIdx] = chart[toIdx];
    chart[toIdx] = temp;
    this.data.seatingChart = chart;
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("互換席位");
    return true;
  }

  setSeatStudent(idx, studentSeatNo) {
    const chart = this.getSeatingChart();
    if (idx < 0 || idx >= chart.length) return false;
    const targetSeatNo = studentSeatNo === null ? null : parseInt(studentSeatNo, 10);
    // 若該座號已在別的座位，進行交換
    if (targetSeatNo !== null) {
      const existingIdx = chart.indexOf(targetSeatNo);
      if (existingIdx !== -1 && existingIdx !== idx) {
        chart[existingIdx] = chart[idx];
      }
    }
    chart[idx] = targetSeatNo;
    this.data.seatingChart = chart;
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("指派座位學生");
    return true;
  }

  randomizeSeats() {
    const layout = this.getSeatingLayout();
    const total = layout.rows * layout.cols;
    const activeSeatNos = this.data.students.map(s => s.seatNo);
    for (let i = activeSeatNos.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [activeSeatNos[i], activeSeatNos[j]] = [activeSeatNos[j], activeSeatNos[i]];
    }
    const newChart = new Array(total).fill(null);
    for (let i = 0; i < total; i++) {
      if (i < activeSeatNos.length) {
        newChart[i] = activeSeatNos[i];
      }
    }
    this.data.seatingChart = newChart;
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("隨機排定座位");
    return newChart;
  }

  resetSeatingChart() {
    this.data.seatingLayout = { rows: 5, cols: 6 };
    this.data.seatingChart = [...DEFAULT_SEATING_CHART];
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("重設為預設座位表");
    return this.data.seatingChart;
  }

  clearAllSeats() {
    const layout = this.getSeatingLayout();
    const total = layout.rows * layout.cols;
    this.data.seatingChart = new Array(total).fill(null);
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("清空全班席位");
    return this.data.seatingChart;
  }

  assignSeatsInOrder() {
    const layout = this.getSeatingLayout();
    const total = layout.rows * layout.cols;
    if (layout.rows === 5 && layout.cols === 6) {
      this.data.seatingChart = [...DEFAULT_SEATING_CHART];
    } else {
      const chart = new Array(total).fill(null);
      const seatNos = this.data.students.map(s => s.seatNo).sort((a, b) => a - b);
      for (let i = 0; i < total && i < seatNos.length; i++) {
        chart[i] = seatNos[i];
      }
      this.data.seatingChart = chart;
    }
    this.data.seatingUpdatedAt = Date.now();
    this._persistSeatingVault({ manual: true });
    this.save("依序排定座位");
    return this.data.seatingChart;
  }

  removeStudentFromSeat(idx) {
    const chart = this.getSeatingChart();
    if (idx >= 0 && idx < chart.length) {
      chart[idx] = null;
      this.data.seatingChart = chart;
      this.data.seatingUpdatedAt = Date.now();
      this._persistSeatingVault({ manual: true });
      this.save("將學生移出座位");
      return true;
    }
    return false;
  }

  // --- 每日聯絡簿按日歷史記錄 (由導師每日填寫更新，系統不自行強加假作業) ---
  getContactBook(dateStr) {
    const targetDate = dateStr || getTodayDateString();
    if (this.data.contactBookHistory && this.data.contactBookHistory[targetDate]) {
      return this.data.contactBookHistory[targetDate];
    }
    // 若該日是當前主要聯絡簿設定的日期，回傳該聯絡簿
    if (this.data.contactBook && this.data.contactBook.date === targetDate) {
      return this.data.contactBook;
    }
    // 若查詢今日且尚未存入歷史，使用目前最新導師儲存之聯絡簿
    if (targetDate === getTodayDateString() && this.data.contactBook) {
      return {
        ...this.data.contactBook,
        date: targetDate
      };
    }
    // 若該特定日期尚未建立，返回純淨空白範本 (v90：無預設佳句、無預設仙女有話說，有填寫才顯示)
    return {
      date: targetDate,
      homeworkItems: [],
      reminders: [],
      fairyNote: "",
      queenMotto: ""
    };
  }

  saveContactBook(dateStr, bookData, legacyReminders, legacyMotto) {
    const targetDate = dateStr || getTodayDateString();
    if (!this.data.contactBookHistory) this.data.contactBookHistory = {};
    const prev = this.data.contactBookHistory[targetDate] || {};
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    // v77 雙重防呆：若呼叫端誤傳舊 4 參數 (dateStr, hwArray, remindersArray, mottoStr)，自動轉為標準物件，絕不靜默吞掉早自修提醒！
    let normalizedBook = {};
    if (Array.isArray(bookData)) {
      normalizedBook = {
        homeworkItems: bookData,
        reminders: Array.isArray(legacyReminders) ? legacyReminders : (prev.reminders || []),
        queenMotto: (typeof legacyMotto === 'string') ? legacyMotto.trim() : (prev.queenMotto || "")
      };
    } else if (bookData && typeof bookData === 'object') {
      normalizedBook = { ...bookData };
    }
    const nextHw = Array.isArray(normalizedBook.homeworkItems) ? normalizedBook.homeworkItems : (prev.homeworkItems || []);
    const nextRem = Array.isArray(normalizedBook.reminders) ? normalizedBook.reminders : (prev.reminders || []);
    const nextMotto = (normalizedBook.queenMotto !== undefined && normalizedBook.queenMotto !== null)
      ? String(normalizedBook.queenMotto).trim()
      : (prev.queenMotto || "");
    const nextFairyNote = (normalizedBook.fairyNote !== undefined && normalizedBook.fairyNote !== null)
      ? String(normalizedBook.fairyNote).trim()
      : (prev.fairyNote || "");
    const hwChanged = JSON.stringify(nextHw) !== JSON.stringify(prev.homeworkItems || []);
    const remChanged = JSON.stringify(nextRem) !== JSON.stringify(prev.reminders || [])
      || nextMotto !== (prev.queenMotto || '')
      || nextFairyNote !== (prev.fairyNote || '');
    const entry = {
      ...prev,
      ...normalizedBook,
      date: targetDate,
      homeworkItems: nextHw,
      reminders: nextRem,
      fairyNote: nextFairyNote,
      queenMotto: nextMotto,
      hwUpdatedAt: hwChanged ? nowTs : (Number(prev.hwUpdatedAt) || Number(prev.updatedAt) || nowTs),
      remUpdatedAt: remChanged ? nowTs : (Number(prev.remUpdatedAt) || Number(prev.updatedAt) || nowTs),
      updatedAt: nowTs
    };
    this.data.contactBookHistory[targetDate] = entry;
    // 無論編輯何日，同時更新當前最新之 contactBook
    this.data.contactBook = entry;
    this.save();
    return entry;
  }

  // --- 小小兵名冊批次更新 ---
  batchUpdateNames(nameArray) {
    if (!Array.isArray(nameArray) || nameArray.length === 0) return;
    const maxSeat = 27;
    for (let i = 0; i < maxSeat; i++) {
      const seatNo = i + 1;
      const newName = (nameArray[i] || "").trim();
      const existing = this.data.students.find(s => s.seatNo === seatNo);
      if (existing) {
        if (newName) existing.name = newName;
      } else if (newName) {
        this.data.students.push({
          id: seatNo,
          seatNo: seatNo,
          name: newName,
          gender: "M",
          title: "守護小小兵",
          birthday: "0101",
          points: 50,
          lifetimePoints: 0,
          animalType: "dog",
          petType: "dog",
          petExp: 0,
          secondPetType: null,
          secondPetExp: 0
        });
      }
    }
    this.data.students.sort((a, b) => a.seatNo - b.seatNo);
    this.save();
  }

  batchUpdateBirthdays(bdayArray) {
    if (!Array.isArray(bdayArray)) return;
    bdayArray.forEach((bday, idx) => {
      const seatNo = idx + 1;
      const student = this.data.students.find(s => s.seatNo === seatNo);
      if (student && bday) {
        student.birthday = String(bday).trim();
      }
    });
    this.save();
  }

  batchUpdateTitles(titleArray) {
    if (!Array.isArray(titleArray)) return;
    titleArray.forEach((title, idx) => {
      const seatNo = idx + 1;
      const student = this.data.students.find(s => s.seatNo === seatNo);
      if (student && title) {
        student.title = String(title).trim();
      }
    });
    this.save();
  }

  batchUpdatePoints(pointsArray) {
    if (!Array.isArray(pointsArray)) return;
    let modifiedCount = 0;
    pointsArray.forEach((ptsStr, idx) => {
      const seatNo = idx + 1;
      const student = this.data.students.find(s => s.seatNo === seatNo);
      if (student && ptsStr !== undefined && ptsStr !== null && String(ptsStr).trim() !== "") {
        const pts = Math.max(0, parseInt(ptsStr, 10) || 0);
        student.points = pts;
        student.lifetimePoints = pts;
        this.syncStudentPets(student);
        modifiedCount++;
      }
    });
    if (modifiedCount > 0) {
      this.data.pointLogs.unshift({
        id: Date.now(),
        studentId: 'batch_adjust',
        points: 0,
        reason: `導師名冊批次更新蘋果 (${modifiedCount} 位小小兵)`,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5)
      });
      this.save();
    }
  }

  // --- 萌寵認養上限計算 (v119 進化制：每 200 點進化一階，上限 1000 點滿級即可認養下一隻寵物：0~999 點 1 隻，滿 1000 點 2 隻，滿 2000 點 3 隻) ---
  getMaxAllowedPets(lifetimePoints, currentPoints) {
    const p1 = Math.max(0, parseInt(lifetimePoints, 10) || 0);
    const p2 = currentPoints !== undefined ? Math.max(0, parseInt(currentPoints, 10) || 0) : p1;
    const pts = Math.min(p1, p2);
    return 1 + Math.floor(pts / PET_MAX_POINTS);
  }

  // --- 計算單隻指定槽位寵物的進化點數 (上限 1000 點) ---
  getPetSlotPoints(lifetimePoints, slotIndex = 0) {
    const lifetime = Math.max(0, parseInt(lifetimePoints, 10) || 0);
    const slot = Math.max(0, parseInt(slotIndex, 10) || 0);
    return Math.min(PET_MAX_POINTS, Math.max(0, lifetime - slot * PET_MAX_POINTS));
  }

  // --- 同步與防呆校驗學生萌寵 (支援生涯累積總額歸零與滿 1000 點認養新寵) ---
  syncStudentPets(student) {
    if (!student) return [];
    let lifetime = parseInt(student.lifetimePoints, 10);
    if (isNaN(lifetime) || lifetime < 0) {
      lifetime = 0;
      student.lifetimePoints = 0;
    }
    student.petExp = Math.min(PET_MAX_POINTS, lifetime);
    const maxAllowed = 1 + Math.floor(lifetime / PET_MAX_POINTS);

    // 初始化 pets 陣列 (至少有一隻預設萌寵)
    if (!Array.isArray(student.pets)) {
      student.pets = [];
      const p1 = (student.animalType || student.petType || 'dog').toLowerCase();
      student.pets.push({ type: ANIMAL_DEFINITIONS[p1] ? p1 : 'dog' });
      if (student.secondPetType && ANIMAL_DEFINITIONS[student.secondPetType.toLowerCase()]) {
        student.pets.push({ type: student.secondPetType.toLowerCase() });
      }
    }

    if (student.pets.length === 0) {
      const p1 = (student.animalType || student.petType || 'dog').toLowerCase();
      student.pets.push({ type: ANIMAL_DEFINITIONS[p1] ? p1 : 'dog' });
    }

    // 核心防呆裁切：單寵上限 1000 點滿級才可額外認養下一隻 (0~999 點 1 隻、1000~1999 點 2 隻、2000 點以上 3 隻)
    if (student.pets.length > maxAllowed) {
      student.pets = student.pets.slice(0, maxAllowed);
    }

    // 同步向下相容欄位
    student.animalType = student.pets[0]?.type || 'dog';
    student.petType = student.animalType;
    student.secondPetType = student.pets[1]?.type || null;
    student.secondPetExp = student.secondPetType ? this.getPetSlotPoints(lifetime, 1) : 0;

    return student.pets;
  }

  syncAllStudentsPets() {
    if (!this.data.students || !Array.isArray(this.data.students)) return;
    this.data.students.forEach(st => this.syncStudentPets(st));
  }

  // --- 卡牌抽屜同步 (管理每位小小兵持有的已兌換特權卡) ---
  syncStudentCards(student, dataObj = null) {
    if (!student) return [];
    if (!Array.isArray(student.redeemedCards)) {
      student.redeemedCards = [];
    }
    const data = dataObj || this.data;
    if (data && Array.isArray(data.rewardRedemptions)) {
      // 1. 如果兌換紀錄已被核銷 (used) 或已被撤銷 (revoked)，確保不留在抽屜中 (以 String 強制比對防型別失真)
      const inactiveIds = new Set(
        data.rewardRedemptions
          .filter(r => r && (r.status === 'used' || r.status === 'revoked') && r.id)
          .map(r => String(r.id))
      );
      if (inactiveIds.size > 0) {
        student.redeemedCards = student.redeemedCards.filter(c => c && c.id && !inactiveIds.has(String(c.id)));
      }

      // 2. 將未核銷 (pending) 且未撤銷之卡牌注入抽屜
      data.rewardRedemptions.forEach(r => {
        if (!r || !r.id) return;
        const matchesStudent = (r.studentId !== undefined && (String(r.studentId) === String(student.id) || String(r.studentId) === String(student.seatNo))) ||
                               (r.seatNo !== undefined && String(r.seatNo) === String(student.seatNo));
        if (matchesStudent && r.status !== 'used' && r.status !== 'revoked') {
          const exists = student.redeemedCards.some(c => c && String(c.id) === String(r.id));
          if (!exists) {
            const cardDef = (data.rewardCards || []).find(cd => cd && String(cd.id) === String(r.cardId));
            student.redeemedCards.push({
              id: r.id,
              cardId: r.cardId,
              title: r.cardTitle || (cardDef ? cardDef.title : '特權獎勵卡'),
              cost: r.cost !== undefined ? r.cost : (cardDef ? cardDef.cost : 0),
              icon: (cardDef && cardDef.icon) || '🎁',
              desc: (cardDef && cardDef.desc) || '',
              category: (cardDef && cardDef.category) || 'special',
              redeemedAt: (r.date && r.time) ? `${r.date} ${r.time}` : (r.date || '')
            });
          }
        }
      });
    }
    return student.redeemedCards;
  }

  syncAllStudentsCards({ saveQuietly = false } = {}) {
    if (!this.data.students || !Array.isArray(this.data.students)) return;
    this.data.students.forEach(st => this.syncStudentCards(st));
    // v76 根治核彈級 Bug：背景拉取完成時呼叫 syncAllStudentsCards({ saveQuietly: true }) 絕不可觸發 this.save() 設髒與反推覆蓋他端！
    if (saveQuietly) {
      this.saveInternal({ updateTimestamp: false, triggerPush: false });
    } else {
      this.save();
    }
  }

  // --- 認養或更換萌寵 (slotIndex: 0 為第1隻主寵，1 為第2隻，2 為第3隻...) ---
  adoptPet(studentId, animalType, slotIndex = 0) {
    const student = this.data.students.find(s => s.id == studentId || s.seatNo == studentId);
    if (!student) return false;
    this.syncStudentPets(student);
    const effectivePts = Math.max(0, parseInt(student.lifetimePoints, 10) || parseInt(student.points, 10) || 0);
    const maxAllowed = 1 + Math.floor(effectivePts / PET_MAX_POINTS);
    const slot = parseInt(slotIndex, 10) || 0;
    const reqPts = slot * PET_MAX_POINTS;

    if (slot >= maxAllowed || effectivePts < reqPts) {
      if (typeof alert === 'function') {
        alert(`前一隻寵物需進化達上限 ${reqPts} 點才可認養第 ${slot + 1} 隻萌寵！目前累積為 ${effectivePts} 點。`);
      } else {
        console.warn(`前一隻寵物需進化達上限 ${reqPts} 點才可認養第 ${slot + 1} 隻萌寵！目前累積為 ${effectivePts} 點。`);
      }
      return false;
    }

    let aKey = (animalType || 'dog').toLowerCase();
    if (aKey === 'dragon') aKey = 'lion';
    if (aKey === 'unicorn') aKey = 'rabbit';
    if (!ANIMAL_DEFINITIONS[aKey]) aKey = 'dog';

    if (slot < student.pets.length) {
      student.pets[slot].type = aKey;
    } else {
      student.pets.push({ type: aKey });
    }

    this.syncStudentPets(student);
    this.save();
    return true;
  }

  // --- 守護動物自選設定 (更換第1隻主寵) ---
  setStudentAnimal(studentId, animalType) {
    return this.adoptPet(studentId, animalType, 0);
  }

  // --- 認養與更換第二隻守護動物 (滿 500 點皇家特權) ---
  adoptSecondPet(studentId, animalType) {
    return this.adoptPet(studentId, animalType, 1);
  }

  setSecondPet(studentId, animalType) {
    return this.adoptPet(studentId, animalType, 1);
  }

  // --- 動物園餵食投餵飼料讓動物長大 (Zoo Feeding) ---
  feedStudentAnimal(studentId, foodAmount = 1, foodName = "🍎 營養蘋果") {
    const pts = parseInt(foodAmount, 10);
    if (isNaN(pts) || pts <= 0) return null;
    const student = this.data.students.find(s => s.id === studentId || s.seatNo === studentId);
    if (!student) return null;

    if (student.lifetimePoints === undefined) student.lifetimePoints = student.points || 0;
    this.syncStudentPets(student);
    const activeSlot = Math.max(0, (student.pets ? student.pets.length - 1 : 0));
    const aKey = ((student.pets && student.pets[activeSlot] && student.pets[activeSlot].type) || student.animalType || student.petType || 'lion').toLowerCase();
    const oldSlotPts = this.getPetSlotPoints(student.lifetimePoints, activeSlot);
    const oldStage = getAnimalStatus(aKey, oldSlotPts).stageIndex;

    student.points = (student.points || 0) + pts;
    student.lifetimePoints = (student.lifetimePoints || 0) + pts;
    this.syncStudentPets(student);

    const newSlotPts = this.getPetSlotPoints(student.lifetimePoints, activeSlot);
    const newStatus = getAnimalStatus(aKey, newSlotPts);

    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: student.id,
      points: pts,
      reason: `✨ 萌寵進化獎勵：${foodName} (+${pts} 進化點數)`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    });

    this.save();
    const evoResult = {
      student,
      oldStage,
      newStage: newStatus.stageIndex,
      grewUp: newStatus.stageIndex > oldStage,
      unlockedNewPet: newStatus.isMaxed && oldSlotPts < PET_MAX_POINTS,
      status: newStatus,
      foodName,
      foodAmount: pts
    };
    if (evoResult.grewUp) {
      const oldStatus = getAnimalStatus(aKey, oldSlotPts);
      const ev = {
        studentId: student.id,
        seatNo: student.seatNo,
        studentName: student.name,
        animalType: aKey,
        animalName: newStatus.animalName,
        slotIndex: activeSlot,
        fromStage: oldStage,
        toStage: newStatus.stageIndex,
        fromTitle: oldStatus.stageTitle,
        toTitle: newStatus.stageTitle,
        unlockedNewPet: evoResult.unlockedNewPet,
        lifetimePoints: student.lifetimePoints
      };
      this.lastEvolutionEvents = [ev];
      if (typeof window !== 'undefined' && typeof window.playPetEvolutionCelebration === 'function') {
        setTimeout(() => window.playPetEvolutionCelebration([ev]), 80);
      }
    }
    return evoResult;
  }

  // v128：偵測學生點數增加前後是否有寵物達成進化門檻（每 200 點進化一階、滿 1000 點王者滿級）
  detectPetEvolutionEvents(student, beforeLifetime, afterLifetime) {
    if (!student || afterLifetime <= beforeLifetime) return [];
    this.syncStudentPets(student);
    const pets = Array.isArray(student.pets) && student.pets.length > 0
      ? student.pets
      : [{ type: (student.animalType || student.petType || 'dog').toLowerCase() }];
    const events = [];
    pets.forEach((p, slotIdx) => {
      const aKey = (p && p.type ? p.type : (student.animalType || 'dog')).toLowerCase();
      const oldPts = this.getPetSlotPoints(beforeLifetime, slotIdx);
      const newPts = this.getPetSlotPoints(afterLifetime, slotIdx);
      const oldStatus = getAnimalStatus(aKey, oldPts);
      const newStatus = getAnimalStatus(aKey, newPts);
      if (newStatus.stageIndex > oldStatus.stageIndex) {
        events.push({
          studentId: student.id,
          seatNo: student.seatNo,
          studentName: student.name,
          animalType: aKey,
          animalName: newStatus.animalName,
          slotIndex: slotIdx,
          fromStage: oldStatus.stageIndex,
          toStage: newStatus.stageIndex,
          fromTitle: oldStatus.stageTitle,
          toTitle: newStatus.stageTitle,
          unlockedNewPet: newStatus.isMaxed && oldPts < PET_MAX_POINTS,
          lifetimePoints: afterLifetime
        });
      }
    });
    return events;
  }

  // --- 加扣點操作記錄器 (支援全班加點與個人加點錯誤復原機制) ---
  recordPointAction(action) {
    if (!this.data.pointActionHistory) this.data.pointActionHistory = [];
    this.data.pointActionHistory.unshift(action);
    if (this.data.pointActionHistory.length > 30) {
      this.data.pointActionHistory = this.data.pointActionHistory.slice(0, 30);
    }
  }

  canUndoPointAction() {
    return Array.isArray(this.data.pointActionHistory) && this.data.pointActionHistory.some(a => !a.undone);
  }

  getLastUndoableAction() {
    if (!Array.isArray(this.data.pointActionHistory)) return null;
    return this.data.pointActionHistory.find(a => !a.undone) || null;
  }

  // --- 全班 27 位小小兵一鍵加點 (支援完整復原制度) ---
  awardAllStudents(points, reason = "全班課堂嘉獎") {
    const allIds = this.data.students.map(s => s.id);
    return this.batchAwardMultipleStudents(allIds, points, reason);
  }

  // --- 雙軌金幣制度：單一小小兵加點 (自動支援復原制度) ---
  awardSingleStudent(studentId, points, reason = "課堂嘉獎") {
    const res = this.batchAwardMultipleStudents([studentId], points, reason);
    return res && res.length > 0;
  }

  // --- 批次/多選/全班小小兵加扣點主函式 (支援加點前快照與 100% 精準復原) ---
  batchAwardMultipleStudents(studentIds, points, reason = "課堂嘉獎") {
    if (!Array.isArray(studentIds) || studentIds.length === 0) return [];
    const pts = parseInt(points, 10);
    if (isNaN(pts)) return [];

    const updatedStudents = [];
    const snapshots = [];
    const evolutionEvents = [];

    studentIds.forEach(id => {
      const student = this.data.students.find(s => String(s.id) === String(id) || String(s.seatNo) === String(id));
      if (student) {
        if (student.lifetimePoints === undefined || student.lifetimePoints === null || isNaN(student.lifetimePoints)) {
          student.lifetimePoints = student.points || 0;
        }
        if (student.lifetimePoints <= 0 && (student.points || 0) > 0) {
          student.lifetimePoints = student.points || 0;
        }

        const beforeLifetime = student.lifetimePoints || 0;
        // 加點前精準快照 (含金幣、總飽食度、第二寵物經驗值)
        snapshots.push({
          studentId: student.id,
          seatNo: student.seatNo,
          name: student.name,
          pointsBefore: student.points || 0,
          lifetimeBefore: beforeLifetime,
          secondPetExpBefore: student.secondPetExp || 0
        });

        if (pts > 0) {
          student.points = (student.points || 0) + pts;
          student.lifetimePoints = beforeLifetime + pts;
          this.syncStudentPets(student);
          const evs = this.detectPetEvolutionEvents(student, beforeLifetime, student.lifetimePoints);
          if (evs.length > 0) {
            evolutionEvents.push(...evs);
          }
        } else if (pts < 0) {
          // ★ v145：除換卡外，所有蘋果扣除皆同步扣除寵物成長點數（lifetimePoints / petExp，最低不低於 0）★
          student.points = Math.max(0, (student.points || 0) + pts);
          student.lifetimePoints = Math.max(0, beforeLifetime + pts);
          this.syncStudentPets(student);
        }
        updatedStudents.push(student);
      }
    });

    if (updatedStudents.length > 0) {
      const isAll = updatedStudents.length === this.data.students.length;
      const namesStr = isAll 
        ? "全班 27 位小小兵" 
        : (updatedStudents.length <= 5 
            ? updatedStudents.map(s => `${String(s.seatNo).padStart(2, '0')}.${s.name}`).join('、')
            : `${updatedStudents.length} 位小小兵 (${updatedStudents.slice(0, 3).map(s => s.name).join('、')}等)`);

      const actionId = Date.now();
      const actionTitle = isAll
        ? `全班 27 位小小兵 ${pts > 0 ? `+${pts}` : pts} 點 (${reason})`
        : (updatedStudents.length === 1
            ? `${updatedStudents[0].name} ${pts > 0 ? `+${pts}` : pts} 點 (${reason})`
            : `${updatedStudents.length} 位小小兵 ${pts > 0 ? `+${pts}` : pts} 點 (${reason})`);

      const action = {
        id: actionId,
        title: actionTitle,
        reason,
        points: pts,
        type: isAll ? 'all' : (updatedStudents.length === 1 ? 'single' : 'batch'),
        targetDesc: namesStr,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5),
        snapshots,
        undone: false
      };

      this.recordPointAction(action);

      this.data.pointLogs.unshift({
        id: actionId,
        actionId: actionId,
        studentId: isAll ? 'all' : (updatedStudents.length === 1 ? updatedStudents[0].id : 'multi'),
        points: pts,
        reason: `${reason} 【對象：${namesStr}】`,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5)
      });

      this.save();
      this.lastEvolutionEvents = evolutionEvents;
      if (evolutionEvents.length > 0 && typeof window !== 'undefined' && typeof window.playPetEvolutionCelebration === 'function') {
        setTimeout(() => window.playPetEvolutionCelebration(evolutionEvents), 90);
      }
    }
    return updatedStudents;
  }

  // --- 加點錯誤復原函式 (Undo Point Action) ---
  undoPointAction(actionId = null) {
    if (!this.data.pointActionHistory || this.data.pointActionHistory.length === 0) {
      return { success: false, message: "目前沒有可復原的加點操作記錄！" };
    }

    let action = null;
    if (actionId) {
      action = this.data.pointActionHistory.find(a => a.id == actionId && !a.undone);
    } else {
      action = this.data.pointActionHistory.find(a => !a.undone);
    }

    if (!action) {
      return { success: false, message: "找不到可復原的操作或該操作先前已被復原過！" };
    }

    let restoredCount = 0;
    if (Array.isArray(action.snapshots)) {
      action.snapshots.forEach(snap => {
        const student = this.data.students.find(s => s.id === snap.studentId || s.seatNo === snap.seatNo);
        if (student) {
          student.points = snap.pointsBefore;
          student.lifetimePoints = snap.lifetimeBefore;
          this.syncStudentPets(student);
          restoredCount++;
        }
      });
    }

    action.undone = true;
    action.undoneAt = new Date().toISOString();

    // 在 pointLogs 中標註原記錄並新增復原沖正記錄
    if (Array.isArray(this.data.pointLogs)) {
      const origLog = this.data.pointLogs.find(l => l.actionId === action.id || l.id === action.id);
      if (origLog) {
        origLog.undone = true;
        if (!origLog.reason.startsWith('[↩️已撤銷]')) {
          origLog.reason = `[↩️已撤銷] ${origLog.reason}`;
        }
      }
      this.data.pointLogs.unshift({
        id: Date.now(),
        actionId: action.id,
        studentId: action.type === 'all' ? 'all' : (action.snapshots.length === 1 ? action.snapshots[0].studentId : 'multi'),
        points: -action.points,
        reason: `↩️ 導師已復原：【${action.title}】(原加扣點已全數沖正)`,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5),
        isUndoLog: true
      });
    }

    this.save();
    return {
      success: true,
      action,
      restoredCount,
      message: `成功復原【${action.title}】！已將 ${restoredCount} 位小小兵蘋果與成長值精準還原！`
    };
  }

  // --- 撤銷指定的記功簿記錄 (Revoke Point Log) ---
  revokePointLog(logId) {
    if (!Array.isArray(this.data.pointLogs)) return { success: false, message: "無記功簿記錄" };
    const log = this.data.pointLogs.find(l => l.id == logId);
    if (!log) return { success: false, message: "找不到該筆記功紀錄" };
    if (log.undone) return { success: false, message: "此筆紀錄先前已被撤回過！" };

    // 若有 actionId，優先使用完整快照復原
    if (log.actionId && Array.isArray(this.data.pointActionHistory)) {
      const act = this.data.pointActionHistory.find(a => a.id == log.actionId && !a.undone);
      if (act) {
        return this.undoPointAction(log.actionId);
      }
    }

    // 否則進行單純數值反向沖銷（v145：非換卡紀錄之加減點撤銷，均同步還原寵物成長點數；換卡紀錄撤銷僅退還可用蘋果）
    const isCardRedeem = Boolean(log.isRedeemCard || (log.reason && log.reason.includes('兌換特權卡')));
    const delta = parseInt(log.points, 10) || 0;
    let count = 0;
    if (log.studentId === 'all') {
      this.data.students.forEach(st => {
        st.points = Math.max(0, (st.points || 0) - delta);
        if (!isCardRedeem && delta !== 0 && st.lifetimePoints !== undefined) {
          st.lifetimePoints = Math.max(0, st.lifetimePoints - delta);
        }
        this.syncStudentPets(st);
        count++;
      });
    } else if (log.studentId === 'batch_adjust' || log.studentId === 'multi') {
      if (Array.isArray(log.batchRecords) && log.batchRecords.length > 0) {
        const perCost = log.cardCost || Math.round(Math.abs(delta) / log.batchRecords.length);
        log.batchRecords.forEach(br => {
          const st = this.data.students.find(s => s.id == br.studentId || s.seatNo == br.studentId);
          if (st) {
            st.points = (st.points || 0) + perCost;
            this.syncStudentPets(st);
            count++;
          }
        });
      }
    } else {
      const st = this.data.students.find(s => s.id == log.studentId || s.seatNo == log.studentId);
      if (st) {
        st.points = Math.max(0, (st.points || 0) - delta);
        if (!isCardRedeem && delta !== 0 && st.lifetimePoints !== undefined) {
          st.lifetimePoints = Math.max(0, st.lifetimePoints - delta);
        }
        this.syncStudentPets(st);
        count++;
      }
    }

    log.undone = true;
    if (!log.reason.startsWith('[↩️已撤銷]')) {
      log.reason = `[↩️已撤銷] ${log.reason}`;
    }

    // 檢查是否為特權卡兌換紀錄，若為是，同步從卡牌抽屜與兌換紀錄移除/標記撤銷
    // 註：此處 refundPoints 設為 false，因為上方的 delta 數值沖銷已經將花費的蘋果退還回小小兵帳戶
    if (isCardRedeem) {
      if (log.studentId === 'batch_adjust' && Array.isArray(log.batchRecords)) {
        log.batchRecords.forEach(br => {
          this.revokeCardRedemption({
            studentId: br.studentId,
            instanceId: br.instanceId,
            cardId: br.cardId,
            refundPoints: false
          });
        });
      } else {
        let fallbackTitle = '';
        const m = log.reason && log.reason.match(/【(.*?)】/);
        if (m) fallbackTitle = m[1];

        this.revokeCardRedemption({
          studentId: log.studentId,
          instanceId: log.cardInstanceId,
          cardId: log.cardId,
          cardTitle: fallbackTitle,
          refundPoints: false
        });
      }
    }

    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: log.studentId,
      points: -delta,
      reason: `↩️ 導師已手動撤銷此筆記功：【${log.reason.replace('[↩️已撤銷] ', '')}】${isCardRedeem ? '（同步自抽屜註銷卡牌）' : ''}`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5),
      isUndoLog: true
    });

    this.save();
    return {
      success: true,
      message: `已成功撤銷該筆紀錄！受影響的小小兵蘋果已沖銷還原${isCardRedeem ? '，卡牌亦已自抽屜安全註銷' : ''}。`
    };
  }

  // --- 批次更改金幣與重置功能 ---
  batchAdjustPoints(studentIds, { mode = 'set_both', deltaPoints = 0, targetPoints = 0, targetLifetime = 0, syncLifetime = true, reason = "導師批次調整" } = {}) {
    if (!Array.isArray(studentIds) || studentIds.length === 0) return [];
    const updated = [];

    studentIds.forEach(id => {
      const st = this.data.students.find(s => s.id === id || s.seatNo === id);
      if (!st) return;
      if (st.lifetimePoints === undefined) st.lifetimePoints = st.points || 0;

      if (mode === 'set_both') {
        const target = Math.max(0, parseInt(targetPoints, 10) || 0);
        st.points = target;
        // 生涯蘋果數量從 0 開始累計，並將設定的 target 蘋果數量加進去
        st.lifetimePoints = target;
        st.petExp = target;
      } else if (mode === 'set_points') {
        const target = Math.max(0, parseInt(targetPoints, 10) || 0);
        const oldPts = st.points || 0;
        const diff = target - oldPts;
        st.points = target;
        // ★ v145：非換卡情況下增減可用蘋果，寵物成長點數（lifetimePoints）一律跟著同步加減（並確保不低於可用蘋果與 0）★
        if (syncLifetime || !st.lifetimePoints || st.lifetimePoints <= 0) {
          st.lifetimePoints = target;
        } else if (diff !== 0) {
          st.lifetimePoints = Math.max(0, (st.lifetimePoints || 0) + diff);
        }
        st.lifetimePoints = Math.max(target, st.lifetimePoints || 0);
        st.petExp = st.lifetimePoints;
      } else if (mode === 'adjust') {
        const pts = parseInt(deltaPoints, 10) || 0;
        st.points = Math.max(0, (st.points || 0) + pts);
        // ★ v145：除換卡外，任何增減蘋果一律同步加減寵物成長點數（最低不低於 0）★
        st.lifetimePoints = Math.max(0, (st.lifetimePoints || 0) + pts);
        st.petExp = st.lifetimePoints;
      } else if (mode === 'set_lifetime') {
        const target = Math.max(0, parseInt(targetLifetime, 10) || 0);
        st.lifetimePoints = target;
        st.petExp = target;
      } else if (mode === 'reset_points') {
        const oldPts = st.points || 0;
        st.points = 0;
        st.lifetimePoints = Math.max(0, (st.lifetimePoints || 0) - oldPts);
        st.petExp = st.lifetimePoints;
      } else if (mode === 'reset_lifetime') {
        const target = Math.max(0, parseInt(targetLifetime, 10) || 0);
        st.lifetimePoints = target;
        st.petExp = target;
        st.secondPetType = null;
        st.secondPetExp = 0;
        if (Array.isArray(st.pets)) st.pets = st.pets.slice(0, 1);
      } else if (mode === 'reset_both') {
        const target = Math.max(0, parseInt(targetPoints, 10) || 0);
        st.points = target;
        st.lifetimePoints = target;
        st.petExp = target;
        st.secondPetType = null;
        st.secondPetExp = 0;
        if (Array.isArray(st.pets)) st.pets = st.pets.slice(0, 1);
      }
      this.syncStudentPets(st);
      updated.push(st);
    });

    if (updated.length > 0) {
      let logPts = 0;
      if (mode === 'adjust') logPts = deltaPoints || 0;
      else if (mode === 'set_points' || mode === 'set_both') logPts = targetPoints || 0;

      let modeDesc = mode;
      if (mode === 'set_both') modeDesc = `同步設定可用與總累計為 ${targetPoints} 顆`;
      else if (mode === 'set_points') modeDesc = `指定可用蘋果為 ${targetPoints} 顆${syncLifetime ? '(同步總累計)' : ''}`;
      else if (mode === 'adjust') modeDesc = `增減 ${deltaPoints} 顆${syncLifetime ? '(同步增減總累計)' : ''}`;
      else if (mode === 'set_lifetime') modeDesc = `指定總累計為 ${targetLifetime} 點`;
      else if (mode === 'reset_points') modeDesc = `可用蘋果歸零`;
      else if (mode === 'reset_lifetime') modeDesc = `總累計總額歸零`;
      else if (mode === 'reset_both') modeDesc = `兩者全部徹底歸零`;

      this.data.pointLogs.unshift({
        id: Date.now(),
        studentId: updated.length === 1 ? updated[0].id : 'batch_adjust',
        points: logPts,
        reason: `${reason} 【${modeDesc}，${updated.length} 位小小兵】`,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5)
      });
      this.save('批次調度小小兵點數');
    }
    return updated;
  }

  batchResetPoints(targetPoints = 0, clearLogs = false, resetLifetime = true) {
    const pts = Math.max(0, parseInt(targetPoints, 10) || 0);
    this.data.students.forEach(s => {
      s.points = pts;
      if (resetLifetime) {
        s.lifetimePoints = pts;
        s.petExp = pts;
        s.secondPetType = null;
        s.secondPetExp = 0;
        if (Array.isArray(s.pets)) s.pets = s.pets.slice(0, 1);
      }
      this.syncStudentPets(s);
    });
    if (clearLogs) {
      this.data.pointLogs = [];
    }
    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: 'batch_adjust',
      points: pts,
      reason: `導師批次重置全班小小兵點數為 ${pts} 顆${resetLifetime ? '（生涯總額同步歸零重設）' : ''}`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    });
    this.save('批次重置全班點數');
  }

  resetSingleStudentPoints(studentId, targetPoints = 0) {
    const student = this.data.students.find(s => s.id === studentId || s.seatNo === studentId);
    if (student) {
      const pts = Math.max(0, parseInt(targetPoints, 10) || 0);
      student.points = pts;
      student.lifetimePoints = pts;
      this.syncStudentPets(student);
      this.save();
    }
  }

  // --- 導師自由設定/更改個別小小兵金幣數量 ---
  setStudentPoints(studentId, targetPoints, reason = "導師調整蘋果") {
    const student = this.data.students.find(s => s.id == studentId || s.seatNo == studentId);
    if (!student) return null;
    const oldPoints = student.points || 0;
    const newPts = Math.max(0, parseInt(targetPoints, 10) || 0);
    const diff = newPts - oldPoints;
    student.points = newPts;
    student.lifetimePoints = newPts; // 導師修正誤植，生涯累積立即同步校正為該數值！
    this.syncStudentPets(student); // 自動防呆裁切超出上限之認養寵物
    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: student.id,
      points: diff,
      reason: `${reason} 【蘋果設為 ${newPts} 顆 (原 ${oldPoints} 顆)】`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    });
    this.save();
    return student;
  }

  // --- 全班萌寵飽食度全數歸零 ---
  resetAllPetsSatiety() {
    this.data.students.forEach(st => {
      st.lifetimePoints = 0;
      st.pets = [{ type: st.animalType || 'dog' }];
      this.syncStudentPets(st);
    });
    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: 'all',
      points: 0,
      reason: '🍎 導師指令：全班萌寵飽食度全數歸零 (重返幼幼期)',
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    });
    this.save();
    return true;
  }

  // --- 加點快捷項目管理 ---
  addPointPreset({ type = 'plus', label, points, icon = '💡' }) {
    if (!label) return false;
    if (!this.data.pointPresets) this.data.pointPresets = [...DEFAULT_POINT_PRESETS];
    const newId = 'p_' + Date.now();
    const pts = parseInt(points, 10) || (type === 'minus' ? -1 : 2);
    this.data.pointPresets.push({
      id: newId,
      type: type === 'minus' ? 'minus' : 'plus',
      label: String(label).trim(),
      points: pts,
      icon: icon || (type === 'minus' ? '⚠️' : '💡')
    });
    this.save('新增加扣點快捷: ' + label);
    return true;
  }

  updatePointPreset(id, data) {
    if (!this.data.pointPresets) return false;
    const item = this.data.pointPresets.find(p => p.id === id);
    if (!item) return false;
    if (data.label) item.label = data.label.trim();
    if (data.points !== undefined) item.points = parseInt(data.points, 10) || 1;
    if (data.icon) item.icon = data.icon.trim();
    if (data.type) item.type = data.type;
    this.save('修改加扣點快捷: ' + item.label);
    return true;
  }

  deletePointPreset(presetId) {
    if (!this.data.pointPresets) return false;
    const found = this.data.pointPresets.find(p => p.id === presetId);
    const name = found ? found.label : presetId;
    this.data.pointPresets = this.data.pointPresets.filter(p => p.id !== presetId);
    this.save('刪除加扣點快捷: ' + name);
    return true;
  }

  resetPointPresets() {
    this.data.pointPresets = JSON.parse(JSON.stringify(DEFAULT_POINT_PRESETS));
    this.save('恢復預設加扣點規則');
    return this.data.pointPresets;
  }

  // --- 課堂作息鐘聲快捷管理 ---
  getAlarmPresets() {
    if (!this.data.alarmPresets || !Array.isArray(this.data.alarmPresets) || this.data.alarmPresets.length === 0) {
      this.data.alarmPresets = JSON.parse(JSON.stringify(DEFAULT_ALARM_PRESETS));
    }
    return this.data.alarmPresets;
  }

  addAlarmPreset({ time, btnText, label, highlight = false }) {
    if (!time) return null;
    if (!this.data.alarmPresets) this.data.alarmPresets = [];
    const newPreset = {
      id: 'alarm_pre_' + Date.now(),
      time: String(time).trim(),
      btnText: String(btnText || time).trim(),
      label: String(label || '課堂鐘聲').trim(),
      highlight: !!highlight
    };
    this.data.alarmPresets.push(newPreset);
    this.save('新增作息鐘聲快捷: ' + newPreset.btnText);
    return newPreset;
  }

  updateAlarmPreset(id, { time, btnText, label, highlight }) {
    if (!this.data.alarmPresets) return false;
    const preset = this.data.alarmPresets.find(p => p.id === id);
    if (!preset) return false;
    if (time !== undefined) preset.time = String(time).trim();
    if (btnText !== undefined) preset.btnText = String(btnText).trim();
    if (label !== undefined) preset.label = String(label).trim();
    if (highlight !== undefined) preset.highlight = !!highlight;
    this.save('修改作息鐘聲快捷: ' + preset.btnText);
    return true;
  }

  deleteAlarmPreset(id) {
    if (!this.data.alarmPresets) return false;
    const found = this.data.alarmPresets.find(p => p.id === id);
    const name = found ? found.btnText : id;
    this.data.alarmPresets = this.data.alarmPresets.filter(p => p.id !== id);
    this.save('刪除作息鐘聲快捷: ' + name);
    return true;
  }

  resetAlarmPresets() {
    this.data.alarmPresets = JSON.parse(JSON.stringify(DEFAULT_ALARM_PRESETS));
    this.save('恢復預設作息鐘聲快捷');
    return this.data.alarmPresets;
  }

  // --- 課堂作息時程管理 (下課紅綠燈倒數時程，可編輯、新增、刪除、恢復預設) ---
  getBellSchedule() {
    if (!this.data.bellSchedule || !Array.isArray(this.data.bellSchedule) || this.data.bellSchedule.length === 0) {
      this.data.bellSchedule = JSON.parse(JSON.stringify(DEFAULT_BELL_SCHEDULE));
    }
    return this.data.bellSchedule.slice().sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  }

  addBellScheduleItem({ label, start, end, isBreak = false, targetLabel = '', isBigBreak = false, type = 'class' }) {
    if (!label || !start || !end) return null;
    if (!this.data.bellSchedule) this.data.bellSchedule = [];
    const resolvedIsBreak = Boolean(isBreak);
    const newItem = {
      id: 'sch_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      label: String(label).trim(),
      start: String(start).trim(),
      end: String(end).trim(),
      isBreak: resolvedIsBreak,
      targetLabel: String(targetLabel || (resolvedIsBreak ? '上課' : '下課')).trim(),
      targetTime: String(end).trim(),
      isBigBreak: Boolean(isBigBreak),
      type: String(type || (resolvedIsBreak ? 'break' : 'class')).trim()
    };
    this.data.bellSchedule.push(newItem);
    this.save('新增課堂作息時段: ' + newItem.label);
    return newItem;
  }

  updateBellScheduleItem(id, { label, start, end, isBreak, targetLabel, isBigBreak, type }) {
    if (!this.data.bellSchedule) return false;
    const item = this.data.bellSchedule.find(p => p.id === id);
    if (!item) return false;
    if (label !== undefined) item.label = String(label).trim();
    if (start !== undefined) item.start = String(start).trim();
    if (end !== undefined) {
      item.end = String(end).trim();
      item.targetTime = item.end;
    }
    if (isBreak !== undefined) item.isBreak = Boolean(isBreak);
    if (targetLabel !== undefined) item.targetLabel = String(targetLabel).trim();
    if (isBigBreak !== undefined) item.isBigBreak = Boolean(isBigBreak);
    if (type !== undefined) item.type = String(type).trim();
    this.save('修改課堂作息時段: ' + item.label);
    return true;
  }

  deleteBellScheduleItem(id) {
    if (!this.data.bellSchedule) return false;
    const found = this.data.bellSchedule.find(p => p.id === id);
    const name = found ? found.label : id;
    this.data.bellSchedule = this.data.bellSchedule.filter(p => p.id !== id);
    this.save('刪除課堂作息時段: ' + name);
    return true;
  }

  resetBellSchedule() {
    this.data.bellSchedule = JSON.parse(JSON.stringify(DEFAULT_BELL_SCHEDULE));
    this.save('恢復預設課堂作息時程表');
    return this.data.bellSchedule;
  }

  // --- 課堂活動倒數計時情境快捷 ---
  getTimerPresets() {
    if (!this.data.timerPresets || !Array.isArray(this.data.timerPresets) || this.data.timerPresets.length === 0) {
      this.data.timerPresets = JSON.parse(JSON.stringify(DEFAULT_TIMER_PRESETS));
    }
    return this.data.timerPresets;
  }

  addTimerPreset({ label, btnText, seconds }) {
    if (!label) return null;
    if (!this.data.timerPresets) this.data.timerPresets = [];
    const sec = parseInt(seconds, 10) || 300;
    const newPreset = {
      id: 'tm_' + Date.now(),
      label: String(label).trim(),
      btnText: String(btnText || label).trim(),
      seconds: sec
    };
    this.data.timerPresets.push(newPreset);
    this.save('新增活動計時快捷: ' + newPreset.btnText);
    return newPreset;
  }

  updateTimerPreset(id, { label, btnText, seconds }) {
    if (!this.data.timerPresets) return false;
    const preset = this.data.timerPresets.find(p => p.id === id);
    if (!preset) return false;
    if (label !== undefined) preset.label = String(label).trim();
    if (btnText !== undefined) preset.btnText = String(btnText).trim();
    if (seconds !== undefined) preset.seconds = parseInt(seconds, 10) || 300;
    this.save('修改活動計時快捷: ' + preset.btnText);
    return true;
  }

  deleteTimerPreset(id) {
    if (!this.data.timerPresets) return false;
    const found = this.data.timerPresets.find(p => p.id === id);
    const name = found ? found.btnText : id;
    this.data.timerPresets = this.data.timerPresets.filter(p => p.id !== id);
    this.save('刪除活動計時快捷: ' + name);
    return true;
  }

  resetTimerPresets() {
    this.data.timerPresets = JSON.parse(JSON.stringify(DEFAULT_TIMER_PRESETS));
    this.save('恢復預設活動計時快捷');
    return this.data.timerPresets;
  }

  // --- 下課鐘聲自訂音檔與 YouTube 音樂清單管理 (v67) ---
  getBreakBellConfig() {
    if (!this.data.breakBellConfig || typeof this.data.breakBellConfig !== 'object') {
      this.data.breakBellConfig = { mode: 'default', activeId: 'default', audioTracks: [], youtubeTracks: [] };
    }
    const cfg = this.data.breakBellConfig;
    if (!Array.isArray(cfg.audioTracks)) cfg.audioTracks = [];
    if (!Array.isArray(cfg.youtubeTracks)) cfg.youtubeTracks = [];
    if (!cfg.mode) cfg.mode = 'default';
    if (!cfg.activeId) cfg.activeId = 'default';
    return cfg;
  }

  setActiveBreakBell(mode, activeId) {
    const cfg = this.getBreakBellConfig();
    cfg.mode = mode || 'default';
    cfg.activeId = activeId || 'default';
    this.save('切換下課鐘聲來源: ' + cfg.mode);
    return cfg;
  }

  addBreakBellAudioMeta({ id, name, sizeText, mimeType }) {
    const cfg = this.getBreakBellConfig();
    const item = {
      id: id || ('audio_' + Date.now()),
      name: String(name || '自訂音檔').trim(),
      sizeText: sizeText || '',
      mimeType: mimeType || 'audio/mpeg',
      addedAt: new Date().toISOString()
    };
    cfg.audioTracks.push(item);
    cfg.mode = 'audio';
    cfg.activeId = item.id;
    this.save('新增下課鐘聲音檔: ' + item.name);
    return item;
  }

  deleteBreakBellAudioMeta(id) {
    const cfg = this.getBreakBellConfig();
    cfg.audioTracks = cfg.audioTracks.filter(t => t.id !== id);
    if (cfg.mode === 'audio' && cfg.activeId === id) {
      cfg.mode = 'default';
      cfg.activeId = 'default';
    }
    this.save('刪除下課鐘聲音檔');
    return true;
  }

  addBreakBellYoutubeTrack({ name, url, videoId, startSec = 0 }) {
    if (!videoId) return null;
    const cfg = this.getBreakBellConfig();
    const item = {
      id: 'yt_' + Date.now(),
      name: String(name || ('YouTube 音樂 (' + videoId + ')')).trim(),
      url: String(url || ('https://www.youtube.com/watch?v=' + videoId)).trim(),
      videoId: String(videoId).trim(),
      startSec: Math.max(0, parseInt(startSec, 10) || 0),
      addedAt: new Date().toISOString()
    };
    cfg.youtubeTracks.push(item);
    cfg.mode = 'youtube';
    cfg.activeId = item.id;
    this.save('新增 YouTube 下課音樂: ' + item.name);
    return item;
  }

  deleteBreakBellYoutubeTrack(id) {
    const cfg = this.getBreakBellConfig();
    cfg.youtubeTracks = cfg.youtubeTracks.filter(t => t.id !== id);
    if (cfg.mode === 'youtube' && cfg.activeId === id) {
      cfg.mode = 'default';
      cfg.activeId = 'default';
    }
    this.save('刪除 YouTube 下課音樂');
    return true;
  }

  // --- v126：手機風格多組固定鬧鐘（支援各鬧鐘專屬音樂 ＋ 平日／假日／每日／單次／自訂星期重複） ---
  normalizeClassAlarm(item) {
    if (!item || typeof item !== 'object') return null;
    const rawTime = String(item.time || '10:10').trim();
    const time = /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : '10:10';
    const validModes = ['once', 'weekdays', 'weekends', 'daily', 'custom'];
    const repeatMode = validModes.includes(item.repeatMode) ? item.repeatMode : 'once';
    let repeatDays = Array.isArray(item.repeatDays)
      ? Array.from(new Set(item.repeatDays.map(d => parseInt(d, 10)).filter(d => !isNaN(d) && d >= 0 && d <= 6))).sort((a, b) => a - b)
      : [];
    if (repeatMode === 'weekdays') repeatDays = [1, 2, 3, 4, 5];
    else if (repeatMode === 'weekends') repeatDays = [0, 6];
    else if (repeatMode === 'daily') repeatDays = [0, 1, 2, 3, 4, 5, 6];
    else if (repeatMode === 'once') repeatDays = [];

    const validSoundModes = ['global', 'builtin', 'audio', 'youtube'];
    const soundMode = validSoundModes.includes(item.soundMode) ? item.soundMode : 'builtin';
    const soundId = String(item.soundId || (soundMode === 'builtin' ? 'westminster' : 'default'));

    return {
      id: String(item.id || ('alm_' + Date.now() + '_' + Math.floor(Math.random() * 1000))),
      time,
      label: String(item.label || '課堂提醒鬧鐘').trim(),
      enabled: item.enabled !== false,
      repeatMode,
      repeatDays,
      soundMode,
      soundId,
      soundLabel: String(item.soundLabel || '').trim(),
      lastTriggeredDate: String(item.lastTriggeredDate || ''),
      lastTriggeredMinute: String(item.lastTriggeredMinute || '')
    };
  }

  getClassAlarms() {
    if (!this.data) return [];
    if (!Array.isArray(this.data.classAlarms)) {
      this.data.classAlarms = [];
    }
    this.data.classAlarms = this.data.classAlarms
      .map(a => this.normalizeClassAlarm(a))
      .filter(Boolean)
      .sort((a, b) => a.time.localeCompare(b.time));
    return this.data.classAlarms;
  }

  addClassAlarm(cfg) {
    const alarms = this.getClassAlarms();
    const norm = this.normalizeClassAlarm({
      ...cfg,
      id: 'alm_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      enabled: cfg && cfg.enabled !== undefined ? !!cfg.enabled : true,
      lastTriggeredDate: '',
      lastTriggeredMinute: ''
    });
    if (!norm) return null;
    alarms.push(norm);
    alarms.sort((a, b) => a.time.localeCompare(b.time));
    this.data.classAlarms = alarms;
    this.save('新增固定鬧鐘: ' + norm.time + ' ' + norm.label);
    return norm;
  }

  updateClassAlarm(id, patch) {
    const alarms = this.getClassAlarms();
    const idx = alarms.findIndex(a => String(a.id) === String(id));
    if (idx === -1) return null;
    const merged = this.normalizeClassAlarm({
      ...alarms[idx],
      ...patch,
      id: alarms[idx].id
    });
    // 若修改了時間或重複模式，清除今日已響鎖以允許新時間響起
    if (patch && (patch.time !== undefined || patch.repeatMode !== undefined || patch.repeatDays !== undefined || patch.enabled === true)) {
      merged.lastTriggeredDate = '';
      merged.lastTriggeredMinute = '';
    }
    alarms[idx] = merged;
    alarms.sort((a, b) => a.time.localeCompare(b.time));
    this.data.classAlarms = alarms;
    this.save('更新固定鬧鐘: ' + merged.time);
    return merged;
  }

  toggleClassAlarm(id, forceEnabled) {
    const alarms = this.getClassAlarms();
    const target = alarms.find(a => String(a.id) === String(id));
    if (!target) return null;
    const nextEnabled = (typeof forceEnabled === 'boolean') ? forceEnabled : !target.enabled;
    return this.updateClassAlarm(id, { enabled: nextEnabled });
  }

  deleteClassAlarm(id) {
    const alarms = this.getClassAlarms();
    const before = alarms.length;
    this.data.classAlarms = alarms.filter(a => String(a.id) !== String(id));
    if (this.data.classAlarms.length !== before) {
      this.save('刪除固定鬧鐘');
      return true;
    }
    return false;
  }

  markClassAlarmTriggered(id, dateStr, timeHM) {
    const alarms = this.getClassAlarms();
    const target = alarms.find(a => String(a.id) === String(id));
    if (!target) return null;
    target.lastTriggeredDate = String(dateStr || '');
    target.lastTriggeredMinute = String(timeHM || '');
    if (target.repeatMode === 'once') {
      target.enabled = false;
    }
    this.save('紀錄鬧鐘觸發: ' + target.time);
    return target;
  }

  shouldClassAlarmFireOnDate(alarm, dateObj) {
    if (!alarm || !alarm.enabled) return false;
    const d = dateObj instanceof Date ? dateObj : new Date();
    const dayOfWeek = d.getDay(); // 0=日, 1=一 ... 6=六
    const mode = alarm.repeatMode || 'once';
    if (mode === 'once' || mode === 'daily') return true;
    if (mode === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
    if (mode === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
    if (mode === 'custom') {
      return Array.isArray(alarm.repeatDays) && alarm.repeatDays.includes(dayOfWeek);
    }
    return true;
  }

  // --- 防家長提前代打卡保護機制 (v69) ---
  getCheckInGuardConfig() {
    if (!this.data.checkInGuard || typeof this.data.checkInGuard !== 'object') {
      this.data.checkInGuard = { requireClassroomDevice: true, enableTimeWindow: true, earliestTime: '07:00', latestTime: '' };
    }
    const g = this.data.checkInGuard;
    if (g.requireClassroomDevice === undefined) g.requireClassroomDevice = true;
    if (g.enableTimeWindow === undefined) g.enableTimeWindow = true;
    if (!g.earliestTime) g.earliestTime = '07:00';
    if (g.latestTime === undefined) g.latestTime = '';
    return g;
  }

  updateCheckInGuardConfig(patch = {}) {
    const g = this.getCheckInGuardConfig();
    if (patch.requireClassroomDevice !== undefined) g.requireClassroomDevice = Boolean(patch.requireClassroomDevice);
    if (patch.enableTimeWindow !== undefined) g.enableTimeWindow = Boolean(patch.enableTimeWindow);
    if (patch.earliestTime !== undefined) g.earliestTime = String(patch.earliestTime || '07:00').trim();
    if (patch.latestTime !== undefined) g.latestTime = String(patch.latestTime || '').trim();
    this.save('更新防代打卡保護設定');
    return g;
  }

  // --- 仙女大白板（宣布事項大螢幕，支援雲端即時同步＋v121 跨裝置自動彈出顯示不限時間） ---
  getFairyWhiteboardConfig() {
    if (!this.data.fairyWhiteboard || typeof this.data.fairyWhiteboard !== 'object') {
      this.data.fairyWhiteboard = {
        title: '宣布事項',
        content: '',
        theme: 'pink',
        fontSize: 44,
        textAlign: 'center',
        textColor: '#4a2c2a',
        pinToTop: false,
        autoPopup: false,
        popupPushId: '',
        popupPushedAt: 0,
        popupPlaySound: true,
        popupAutoSpeak: true,
        popupUnlimited: true,
        popupDurationSeconds: 0,
        updatedAt: 0
      };
    }
    const wb = this.data.fairyWhiteboard;
    if (!wb.title || wb.title === '🧚‍♀️ 仙女臨時宣布事項') wb.title = '宣布事項';
    if (wb.content === undefined || wb.content === null) wb.content = '';
    if (!wb.theme) wb.theme = 'pink';
    if (!wb.fontSize) wb.fontSize = 44;
    if (!wb.textAlign) wb.textAlign = 'center';
    if (!wb.textColor) wb.textColor = '#4a2c2a';
    if (wb.pinToTop === undefined) wb.pinToTop = false;
    if (wb.autoPopup === undefined) wb.autoPopup = false;
    if (wb.popupPushId === undefined || wb.popupPushId === null) wb.popupPushId = '';
    if (wb.popupPushedAt === undefined || wb.popupPushedAt === null) wb.popupPushedAt = 0;
    if (wb.popupPlaySound === undefined) wb.popupPlaySound = true;
    if (wb.popupAutoSpeak === undefined) wb.popupAutoSpeak = true;
    if (wb.popupDurationSeconds === undefined || wb.popupDurationSeconds === null) {
      wb.popupDurationSeconds = 0;
    }
    if (wb.popupUnlimited === undefined) {
      wb.popupUnlimited = Number(wb.popupDurationSeconds) === 0;
    }
    return wb;
  }

  updateFairyWhiteboardConfig(patch = {}, { saveReason = '' } = {}) {
    const wb = this.getFairyWhiteboardConfig();
    if (patch.title !== undefined) wb.title = String(patch.title);
    if (patch.content !== undefined) wb.content = String(patch.content);
    if (patch.theme !== undefined) wb.theme = String(patch.theme || 'pink');
    if (patch.fontSize !== undefined) wb.fontSize = Math.max(24, Math.min(84, parseInt(patch.fontSize, 10) || 44));
    if (patch.textAlign !== undefined) wb.textAlign = (patch.textAlign === 'left' ? 'left' : 'center');
    if (patch.textColor !== undefined) wb.textColor = String(patch.textColor || '#4a2c2a');
    if (patch.pinToTop !== undefined) wb.pinToTop = Boolean(patch.pinToTop);
    if (patch.autoPopup !== undefined) wb.autoPopup = Boolean(patch.autoPopup);
    if (patch.popupPushId !== undefined) wb.popupPushId = String(patch.popupPushId || '');
    if (patch.popupPushedAt !== undefined) wb.popupPushedAt = Number(patch.popupPushedAt) || 0;
    if (patch.popupPlaySound !== undefined) wb.popupPlaySound = Boolean(patch.popupPlaySound);
    if (patch.popupAutoSpeak !== undefined) wb.popupAutoSpeak = Boolean(patch.popupAutoSpeak);
    if (patch.popupUnlimited !== undefined || patch.popupDurationSeconds !== undefined) {
      const isUnlim = Boolean(patch.popupUnlimited) || patch.popupDurationSeconds === 0 || patch.popupDurationSeconds === '0';
      wb.popupUnlimited = isUnlim;
      wb.popupDurationSeconds = isUnlim ? 0 : Math.min(600, Math.max(15, parseInt(patch.popupDurationSeconds, 10) || 90));
    }
    wb.updatedAt = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    this.save(saveReason);
    return wb;
  }

  // ★ v121/v146：仙女大白板整合廣播推送（跨裝置滿版跳出大白板，保留音樂盒提示音、可愛溫柔語音朗讀與無時間限制／倒數選項） ★
  pushFairyWhiteboardPopup({ title, content, playSound, autoSpeak, durationSeconds, unlimited } = {}) {
    const wb = this.getFairyWhiteboardConfig();
    if (title !== undefined) wb.title = String(title).trim() || '宣布事項';
    if (content !== undefined) wb.content = String(content);
    const cleanContent = String(wb.content || '').trim();
    if (!cleanContent) return null;
    if (playSound !== undefined) wb.popupPlaySound = Boolean(playSound);
    if (autoSpeak !== undefined) wb.popupAutoSpeak = Boolean(autoSpeak);
    if (unlimited !== undefined || durationSeconds !== undefined) {
      const isUnlim = Boolean(unlimited) || durationSeconds === 0 || durationSeconds === '0';
      wb.popupUnlimited = isUnlim;
      wb.popupDurationSeconds = isUnlim ? 0 : Math.min(600, Math.max(15, parseInt(durationSeconds, 10) || 90));
    }
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    wb.autoPopup = true;
    wb.popupPushId = 'wbpop_' + nowTs + '_' + Math.random().toString(36).slice(2, 6);
    wb.popupPushedAt = nowTs;
    wb.updatedAt = nowTs;
    this.save('廣播仙女大白板宣布事項至各裝置');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      if (typeof window.KingdomApp.cloudSync.push === 'function') {
        window.KingdomApp.cloudSync.push({ silent: true, force: true });
      } else if (typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
    }
    return wb;
  }

  stopFairyWhiteboardPopup() {
    const wb = this.getFairyWhiteboardConfig();
    wb.autoPopup = false;
    wb.popupPushId = '';
    wb.updatedAt = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    this.save('收回仙女白板大屏自動彈出');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      if (typeof window.KingdomApp.cloudSync.push === 'function') {
        window.KingdomApp.cloudSync.push({ silent: true, force: true });
      } else if (typeof window.KingdomApp.cloudSync.schedulePush === 'function') {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
    }
    return wb;
  }

  // --- v101：出席自動跳過假日與「全班未打卡／免打卡原因註記」引擎 ---
  _getBuiltinTaiwanHolidayMap() {
    return {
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
  }

  _isNonSchoolAttendanceDate(dateStr, dataObj) {
    if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes('-')) return false;
    const dObj = dataObj || this.data || {};
    const makeupMap = { '2024-02-17': true, '2025-02-08': true };
    const customSchoolDays = Array.isArray(dObj.customSchoolDays) ? dObj.customSchoolDays : [];
    if (makeupMap[dateStr] || customSchoolDays.includes(dateStr)) return false;

    const parts = dateStr.split('-');
    const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    if (!isNaN(dt.getTime())) {
      const dow = dt.getDay();
      if (dow === 0 || dow === 6) return true;
    }
    const holidays = this._getBuiltinTaiwanHolidayMap();
    if (holidays[dateStr]) return true;
    if (Array.isArray(dObj.customHolidays) && dObj.customHolidays.includes(dateStr)) return true;
    const notes = dObj.attendanceDayNotes;
    if (notes && notes[dateStr] && notes[dateStr].skipInStats !== false) return true;
    return false;
  }

  getAttendanceDayNotes() {
    if (!this.data.attendanceDayNotes || typeof this.data.attendanceDayNotes !== 'object' || Array.isArray(this.data.attendanceDayNotes)) {
      this.data.attendanceDayNotes = {};
    }
    return this.data.attendanceDayNotes;
  }

  getAttendanceDayNote(dateStr) {
    if (!dateStr) return null;
    const notes = this.getAttendanceDayNotes();
    return notes[dateStr] || null;
  }

  setAttendanceDayNote(dateStr, payload = {}) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const notes = this.getAttendanceDayNotes();
    const syncedNow = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const entry = {
      type: String(payload.type || 'national_holiday'),
      label: String(payload.label || '🇹🇼 國定假日（免打卡）').trim(),
      reason: String(payload.reason || payload.label || '國定假日不需打卡').trim(),
      skipInStats: payload.skipInStats !== false,
      updatedAt: syncedNow
    };
    notes[dateStr] = entry;

    // 若該日僅有全空物件（無任何真實學生打卡紀錄），順手清理以免產生空殼列
    if (this.data.attendance && this.data.attendance[dateStr]) {
      const dayRec = this.data.attendance[dateStr];
      const hasReal = Object.keys(dayRec).some(k => dayRec[k] && dayRec[k].status && dayRec[k].status !== 'uncheck');
      if (!hasReal) {
        delete this.data.attendance[dateStr];
      }
    }

    this.save(`註記全班未打卡原因 (${dateStr}: ${entry.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return entry;
  }

  removeAttendanceDayNote(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return false;
    const notes = this.getAttendanceDayNotes();
    if (!notes[dateStr]) return false;
    delete notes[dateStr];
    this.save(`移除全班未打卡原因註記 (${dateStr})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return true;
  }

  getAttendanceSkipInfo(dateStr) {
    if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes('-')) {
      return { skipped: false, isWeekend: false, holidayName: '', note: null, reasonText: '' };
    }
    const makeupMap = { '2024-02-17': true, '2025-02-08': true };
    const customSchoolDays = Array.isArray(this.data.customSchoolDays) ? this.data.customSchoolDays : [];
    const isMakeup = Boolean(makeupMap[dateStr] || customSchoolDays.includes(dateStr));

    const parts = dateStr.split('-');
    const dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const isWk = !isMakeup && !isNaN(dt.getTime()) && (dt.getDay() === 0 || dt.getDay() === 6);

    const holidays = this._getBuiltinTaiwanHolidayMap();
    const holidayName = holidays[dateStr] || ((Array.isArray(this.data.customHolidays) && this.data.customHolidays.includes(dateStr)) ? '自訂放假日' : '');
    const note = this.getAttendanceDayNote(dateStr);

    if (note) {
      return {
        skipped: note.skipInStats !== false,
        isWeekend: isWk,
        holidayName: holidayName,
        note: note,
        reasonText: note.reason || note.label || '全班免打卡日'
      };
    }
    if (holidayName) {
      return {
        skipped: true,
        isWeekend: isWk,
        holidayName: holidayName,
        note: null,
        reasonText: `國定假日：${holidayName}（不需打卡）`
      };
    }
    if (isWk) {
      return {
        skipped: true,
        isWeekend: true,
        holidayName: '',
        note: null,
        reasonText: dt.getDay() === 0 ? '週日假日（免打卡）' : '週六假日（免打卡）'
      };
    }
    return { skipped: false, isWeekend: false, holidayName: '', note: null, reasonText: '' };
  }

  // v105：判定是否為國定假日／官方放假補假日（不應於歷日出席統計表登記未出席）
  isNationalHolidayDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string' || !dateStr.includes('-')) return false;
    const makeupMap = { '2024-02-17': true, '2025-02-08': true };
    const customSchoolDays = Array.isArray(this.data.customSchoolDays) ? this.data.customSchoolDays : [];
    if (makeupMap[dateStr] || customSchoolDays.includes(dateStr)) return false;

    const holidays = this._getBuiltinTaiwanHolidayMap();
    if (holidays[dateStr]) return true;
    if (Array.isArray(this.data.customHolidays) && this.data.customHolidays.includes(dateStr)) return true;
    const note = this.getAttendanceDayNote(dateStr);
    if (note && ['national_holiday', 'makeup_holiday', 'school_holiday'].includes(note.type)) return true;
    return false;
  }

  // --- v105：個別學生未出席／請假原因快捷鍵管理 ---
  getLeaveReasonPresets() {
    if (!Array.isArray(this.data.leaveReasonPresets)) {
      this.data.leaveReasonPresets = JSON.parse(JSON.stringify(DEFAULT_LEAVE_REASON_PRESETS));
    }
    return this.data.leaveReasonPresets;
  }

  addLeaveReasonPreset({ label, text, leaveType = 'sick' } = {}) {
    const cleanLabel = String(label || text || '').trim();
    const cleanText = String(text || label || '').trim();
    if (!cleanLabel) return null;
    const list = this.getLeaveReasonPresets();
    const item = {
      id: 'lv_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      leaveType: String(leaveType || 'sick'),
      label: cleanLabel,
      text: cleanText
    };
    list.push(item);
    this.save(`新增未出席請假原因快捷 (${cleanLabel})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateLeaveReasonPreset(presetId, { label, text, leaveType } = {}) {
    const list = this.getLeaveReasonPresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (label !== undefined && String(label).trim()) item.label = String(label).trim();
    if (text !== undefined) item.text = String(text).trim() || item.label;
    if (leaveType !== undefined && String(leaveType).trim()) item.leaveType = String(leaveType).trim();
    this.save(`編輯未出席請假原因快捷 (${item.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteLeaveReasonPreset(presetId) {
    const list = this.getLeaveReasonPresets();
    const before = list.length;
    this.data.leaveReasonPresets = list.filter(p => p && String(p.id) !== String(presetId));
    if (this.data.leaveReasonPresets.length !== before) {
      this.save('刪除未出席請假原因快捷');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetLeaveReasonPresets() {
    this.data.leaveReasonPresets = JSON.parse(JSON.stringify(DEFAULT_LEAVE_REASON_PRESETS));
    this.save('恢復預設未出席請假原因快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.leaveReasonPresets;
  }

  // --- v105：全班未出席／免打卡原因快捷鍵管理 ---
  getAttendanceDayNotePresets() {
    if (!Array.isArray(this.data.attendanceDayNotePresets)) {
      this.data.attendanceDayNotePresets = JSON.parse(JSON.stringify(DEFAULT_ATTENDANCE_DAY_NOTE_PRESETS));
    }
    return this.data.attendanceDayNotePresets;
  }

  addAttendanceDayNotePreset({ type = 'other', icon = '🏷️', label, reason } = {}) {
    const cleanLabel = String(label || reason || '').trim();
    const cleanReason = String(reason || label || '').trim();
    if (!cleanLabel) return null;
    const list = this.getAttendanceDayNotePresets();
    const item = {
      id: 'dn_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      type: String(type || 'other'),
      icon: String(icon || '🏷️'),
      label: cleanLabel.includes(icon) ? cleanLabel : `${icon} ${cleanLabel}`,
      reason: cleanReason
    };
    list.push(item);
    this.save(`新增全班未打卡原因快捷 (${cleanLabel})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateAttendanceDayNotePreset(presetId, { label, reason } = {}) {
    const list = this.getAttendanceDayNotePresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (label !== undefined && String(label).trim()) item.label = String(label).trim();
    if (reason !== undefined) item.reason = String(reason).trim();
    this.save(`編輯全班未打卡原因快捷 (${item.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteAttendanceDayNotePreset(presetId) {
    const list = this.getAttendanceDayNotePresets();
    const before = list.length;
    this.data.attendanceDayNotePresets = list.filter(p => p && String(p.id) !== String(presetId));
    if (this.data.attendanceDayNotePresets.length !== before) {
      this.save('刪除全班未打卡原因快捷');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetAttendanceDayNotePresets() {
    this.data.attendanceDayNotePresets = JSON.parse(JSON.stringify(DEFAULT_ATTENDANCE_DAY_NOTE_PRESETS));
    this.save('恢復預設全班未打卡原因快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.attendanceDayNotePresets;
  }

  // --- v119：仙女白板「宣布事項」快捷管理（支援新增、編輯、刪除、恢復預設，已刪項目不自動復原） ---
  getWhiteboardPresets() {
    if (!Array.isArray(this.data.whiteboardPresets)) {
      this.data.whiteboardPresets = this.data.whiteboardPresetsCustomized ? [] : JSON.parse(JSON.stringify(DEFAULT_WHITEBOARD_PRESETS));
    }
    return this.data.whiteboardPresets;
  }

  addWhiteboardPreset({ label, text, color = 'pink' } = {}) {
    const cleanLabel = String(label || '').trim();
    const cleanText = String(text || label || '').trim();
    if (!cleanLabel) return null;
    const list = this.getWhiteboardPresets();
    const item = {
      id: 'wb_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      label: cleanLabel,
      text: cleanText,
      color: color || 'pink'
    };
    list.push(item);
    this.data.whiteboardPresetsCustomized = true;
    this.save(`新增白板快捷 (${cleanLabel})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateWhiteboardPreset(presetId, { label, text, color } = {}) {
    const list = this.getWhiteboardPresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (label !== undefined && String(label).trim()) item.label = String(label).trim();
    if (text !== undefined) item.text = String(text).trim() || item.label;
    if (color !== undefined) item.color = color;
    this.data.whiteboardPresetsCustomized = true;
    this.save(`編輯白板快捷 (${item.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteWhiteboardPreset(presetId) {
    const list = this.getWhiteboardPresets();
    const before = list.length;
    this.data.whiteboardPresets = list.filter(p => p && String(p.id) !== String(presetId));
    this.data.whiteboardPresetsCustomized = true;
    if (this.data.whiteboardPresets.length !== before) {
      this.save('刪除白板快捷');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetWhiteboardPresets() {
    this.data.whiteboardPresets = JSON.parse(JSON.stringify(DEFAULT_WHITEBOARD_PRESETS));
    this.data.whiteboardPresetsCustomized = false;
    this.save('恢復預設白板快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.whiteboardPresets;
  }

  // --- v119：仙女廣播常用快捷語句管理（支援新增、編輯、刪除、恢復預設） ---
  getBroadcastPresets() {
    if (!Array.isArray(this.data.broadcastPresets)) {
      this.data.broadcastPresets = this.data.broadcastPresetsCustomized ? [] : JSON.parse(JSON.stringify(DEFAULT_BROADCAST_PRESETS));
    }
    return this.data.broadcastPresets;
  }

  addBroadcastPreset({ label, text } = {}) {
    const cleanLabel = String(label || '').trim();
    const cleanText = String(text || label || '').trim();
    if (!cleanLabel) return null;
    const list = this.getBroadcastPresets();
    const item = {
      id: 'bc_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      label: cleanLabel,
      text: cleanText
    };
    list.push(item);
    this.data.broadcastPresetsCustomized = true;
    this.save(`新增廣播快捷 (${cleanLabel})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateBroadcastPreset(presetId, { label, text } = {}) {
    const list = this.getBroadcastPresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (label !== undefined && String(label).trim()) item.label = String(label).trim();
    if (text !== undefined) item.text = String(text).trim() || item.label;
    this.data.broadcastPresetsCustomized = true;
    this.save(`編輯廣播快捷 (${item.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteBroadcastPreset(presetId) {
    const list = this.getBroadcastPresets();
    const before = list.length;
    this.data.broadcastPresets = list.filter(p => p && String(p.id) !== String(presetId));
    this.data.broadcastPresetsCustomized = true;
    if (this.data.broadcastPresets.length !== before) {
      this.save('刪除廣播快捷');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetBroadcastPresets() {
    this.data.broadcastPresets = JSON.parse(JSON.stringify(DEFAULT_BROADCAST_PRESETS));
    this.data.broadcastPresetsCustomized = false;
    this.save('恢復預設廣播快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.broadcastPresets;
  }

  // --- v119：下課快速倒數快捷管理（支援新增、編輯、刪除、恢復預設） ---
  getBreakQuickTimerPresets() {
    if (!Array.isArray(this.data.breakQuickTimerPresets)) {
      this.data.breakQuickTimerPresets = this.data.breakQuickTimerPresetsCustomized ? [] : JSON.parse(JSON.stringify(DEFAULT_BREAK_QUICK_TIMER_PRESETS));
    }
    return this.data.breakQuickTimerPresets;
  }

  addBreakQuickTimerPreset({ minutes, label, btnText, highlight = false } = {}) {
    const mins = Math.max(1, Math.min(180, parseInt(minutes, 10) || 10));
    const cleanLabel = String(label || `${mins}分鐘下課`).trim();
    const cleanBtn = String(btnText || `⏱️ ${mins}分`).trim();
    const list = this.getBreakQuickTimerPresets();
    const item = {
      id: 'bq_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      minutes: mins,
      label: cleanLabel,
      btnText: cleanBtn,
      highlight: Boolean(highlight)
    };
    list.push(item);
    this.data.breakQuickTimerPresetsCustomized = true;
    this.save(`新增下課快速倒數快捷 (${cleanBtn})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateBreakQuickTimerPreset(presetId, { minutes, label, btnText } = {}) {
    const list = this.getBreakQuickTimerPresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (minutes !== undefined) {
      const mins = Math.max(1, Math.min(180, parseInt(minutes, 10) || item.minutes || 10));
      item.minutes = mins;
    }
    if (label !== undefined && String(label).trim()) item.label = String(label).trim();
    if (btnText !== undefined && String(btnText).trim()) item.btnText = String(btnText).trim();
    this.data.breakQuickTimerPresetsCustomized = true;
    this.save(`編輯下課快速倒數快捷 (${item.btnText})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteBreakQuickTimerPreset(presetId) {
    const list = this.getBreakQuickTimerPresets();
    const before = list.length;
    this.data.breakQuickTimerPresets = list.filter(p => p && String(p.id) !== String(presetId));
    this.data.breakQuickTimerPresetsCustomized = true;
    if (this.data.breakQuickTimerPresets.length !== before) {
      this.save('刪除下課快速倒數快捷');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetBreakQuickTimerPresets() {
    this.data.breakQuickTimerPresets = JSON.parse(JSON.stringify(DEFAULT_BREAK_QUICK_TIMER_PRESETS));
    this.data.breakQuickTimerPresetsCustomized = false;
    this.save('恢復預設下課快速倒數快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.breakQuickTimerPresets;
  }

  // --- v119：手動輸入座號加減點快捷管理（支援新增、編輯、刪除、恢復預設） ---
  getQuickPointDeltaPresets() {
    if (!Array.isArray(this.data.quickPointDeltaPresets)) {
      this.data.quickPointDeltaPresets = this.data.quickPointDeltaPresetsCustomized ? [] : JSON.parse(JSON.stringify(DEFAULT_QUICK_POINT_DELTA_PRESETS));
    }
    return this.data.quickPointDeltaPresets;
  }

  addQuickPointDeltaPreset({ delta, label } = {}) {
    const num = parseInt(delta, 10);
    if (isNaN(num) || num === 0) return null;
    const cleanLabel = String(label || (num > 0 ? `+${num} 🍎` : `${num} ⚠️`)).trim();
    const list = this.getQuickPointDeltaPresets();
    const item = {
      id: 'qpd_pre_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      delta: num,
      label: cleanLabel
    };
    list.push(item);
    this.data.quickPointDeltaPresetsCustomized = true;
    this.save(`新增快捷加減點 (${cleanLabel})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  updateQuickPointDeltaPreset(presetId, { delta, label } = {}) {
    const list = this.getQuickPointDeltaPresets();
    const item = list.find(p => p && String(p.id) === String(presetId));
    if (!item) return null;
    if (delta !== undefined) {
      const num = parseInt(delta, 10);
      if (!isNaN(num) && num !== 0) item.delta = num;
    }
    if (label !== undefined && String(label).trim()) {
      item.label = String(label).trim();
    } else {
      item.label = item.delta > 0 ? `+${item.delta} 🍎` : `${item.delta} ⚠️`;
    }
    this.data.quickPointDeltaPresetsCustomized = true;
    this.save(`編輯快捷加減點 (${item.label})`);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return item;
  }

  deleteQuickPointDeltaPreset(presetId) {
    const list = this.getQuickPointDeltaPresets();
    const before = list.length;
    this.data.quickPointDeltaPresets = list.filter(p => p && String(p.id) !== String(presetId));
    this.data.quickPointDeltaPresetsCustomized = true;
    if (this.data.quickPointDeltaPresets.length !== before) {
      this.save('刪除快捷加減點');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
        window.KingdomApp.cloudSync.schedulePush({ force: true });
      }
      return true;
    }
    return false;
  }

  resetQuickPointDeltaPresets() {
    this.data.quickPointDeltaPresets = JSON.parse(JSON.stringify(DEFAULT_QUICK_POINT_DELTA_PRESETS));
    this.data.quickPointDeltaPresetsCustomized = false;
    this.save('恢復預設快捷加減點');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.quickPointDeltaPresets;
  }

  // ★ v111/v113/v141/v148：仙女廣播系統 (獨立廣播功能，支援滿版跳出、無時間限制／倒數、可愛溫柔語音，以及比照大白板之字體大小與字色調整) ★
  getLiveBroadcast() {
    if (!this.data.liveBroadcast || typeof this.data.liveBroadcast !== 'object') {
      this.data.liveBroadcast = {
        id: '',
        active: false,
        title: '仙女廣播：',
        message: '',
        sender: '🧚‍♀️ 導師',
        playSound: true,
        autoSpeak: true,
        unlimited: false,
        durationSeconds: 90,
        displayMode: 'fullscreen',
        fontSize: 56,
        textColor: '#0f172a',
        createdAt: 0,
        expiresAt: 0,
        updatedAt: 0,
        history: []
      };
    }
    const isUnlim = Boolean(this.data.liveBroadcast.unlimited) || this.data.liveBroadcast.durationSeconds === 0 || this.data.liveBroadcast.durationSeconds === '0';
    if (isUnlim) {
      this.data.liveBroadcast.unlimited = true;
      this.data.liveBroadcast.durationSeconds = 0;
      this.data.liveBroadcast.expiresAt = 0;
    } else if (!this.data.liveBroadcast.durationSeconds) {
      this.data.liveBroadcast.unlimited = false;
      this.data.liveBroadcast.durationSeconds = 90;
    }
    if (!this.data.liveBroadcast.title || this.data.liveBroadcast.title === '📢 導師即時廣播') {
      this.data.liveBroadcast.title = '仙女廣播：';
    }
    this.data.liveBroadcast.displayMode = (this.data.liveBroadcast.displayMode === 'floating') ? 'floating' : 'fullscreen';
    this.data.liveBroadcast.fontSize = Math.min(120, Math.max(24, parseInt(this.data.liveBroadcast.fontSize, 10) || 56));
    if (typeof this.data.liveBroadcast.textColor !== 'string' || !/^#[0-9a-fA-F]{3,8}$/.test(this.data.liveBroadcast.textColor.trim())) {
      this.data.liveBroadcast.textColor = '#0f172a';
    }
    return this.data.liveBroadcast;
  }

  sendLiveBroadcast({ title = '仙女廣播：', message = '', sender = '🧚‍♀️ 導師', playSound = true, autoSpeak = true, durationSeconds = 90, unlimited = false, displayMode = 'fullscreen', fontSize = 56, textColor = '#0f172a' } = {}) {
    const cleanMsg = String(message || '').trim();
    if (!cleanMsg) return null;
    const syncedNow = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const prev = this.getLiveBroadcast();
    const prevHistory = Array.isArray(prev.history) ? prev.history.slice(0, 5) : [];
    const bcId = `bc_${syncedNow}_${Math.random().toString(36).slice(2, 6)}`;
    const cleanTitle = String(title || '仙女廣播：').trim() || '仙女廣播：';
    const cleanSender = String(sender || '🧚‍♀️ 導師').trim() || '🧚‍♀️ 導師';
    const isUnlimited = Boolean(unlimited) || durationSeconds === 0 || durationSeconds === '0';
    const cleanDuration = isUnlimited ? 0 : Math.min(600, Math.max(15, parseInt(durationSeconds, 10) || 90));
    const expiresAt = isUnlimited ? 0 : (syncedNow + cleanDuration * 1000);
    const cleanDisplayMode = (displayMode === 'floating') ? 'floating' : 'fullscreen';
    const cleanFontSize = Math.min(120, Math.max(24, parseInt(fontSize, 10) || prev.fontSize || 56));
    const cleanTextColor = (typeof textColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(textColor.trim()))
      ? textColor.trim()
      : (prev.textColor || '#0f172a');

    const historyEntry = {
      id: bcId,
      title: cleanTitle,
      message: cleanMsg,
      durationSeconds: cleanDuration,
      unlimited: isUnlimited,
      displayMode: cleanDisplayMode,
      fontSize: cleanFontSize,
      textColor: cleanTextColor,
      createdAt: syncedNow
    };
    const nextHistory = [historyEntry, ...prevHistory.filter(h => h && h.message !== cleanMsg)].slice(0, 6);

    const nextBc = {
      id: bcId,
      active: true,
      title: cleanTitle,
      message: cleanMsg,
      sender: cleanSender,
      playSound: playSound !== false,
      autoSpeak: autoSpeak !== false,
      unlimited: isUnlimited,
      durationSeconds: cleanDuration,
      displayMode: cleanDisplayMode,
      fontSize: cleanFontSize,
      textColor: cleanTextColor,
      createdAt: syncedNow,
      expiresAt: expiresAt,
      updatedAt: syncedNow,
      history: nextHistory
    };
    this.data.liveBroadcast = nextBc;

    // 同步鏡像至 fairyWhiteboard.liveBroadcast，確保無需重新部署舊版 GAS 即可跨手機／教室大屏秒級同步！
    if (!this.data.fairyWhiteboard || typeof this.data.fairyWhiteboard !== 'object') {
      this.data.fairyWhiteboard = { title: '宣布事項', content: '', theme: 'pink', fontSize: 44, textAlign: 'center', textColor: '#4a2c2a', pinToTop: false, updatedAt: 0 };
    }
    this.data.fairyWhiteboard.liveBroadcast = {
      id: nextBc.id,
      active: nextBc.active,
      title: nextBc.title,
      message: nextBc.message,
      sender: nextBc.sender,
      playSound: nextBc.playSound,
      autoSpeak: nextBc.autoSpeak,
      unlimited: nextBc.unlimited,
      durationSeconds: nextBc.durationSeconds,
      displayMode: nextBc.displayMode,
      fontSize: nextBc.fontSize,
      textColor: nextBc.textColor,
      createdAt: nextBc.createdAt,
      expiresAt: nextBc.expiresAt,
      updatedAt: nextBc.updatedAt
    };

    this.save('發送仙女廣播');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
    return nextBc;
  }

  updateLiveBroadcastStyle({ fontSize, textColor, displayMode } = {}) {
    const cur = this.getLiveBroadcast();
    if (fontSize !== undefined) {
      cur.fontSize = Math.min(120, Math.max(24, parseInt(fontSize, 10) || cur.fontSize || 56));
    }
    if (typeof textColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(textColor.trim())) {
      cur.textColor = textColor.trim();
    }
    if (displayMode === 'fullscreen' || displayMode === 'floating') {
      cur.displayMode = displayMode;
    }
    if (this.data.fairyWhiteboard && this.data.fairyWhiteboard.liveBroadcast && typeof this.data.fairyWhiteboard.liveBroadcast === 'object') {
      this.data.fairyWhiteboard.liveBroadcast.fontSize = cur.fontSize;
      this.data.fairyWhiteboard.liveBroadcast.textColor = cur.textColor;
      this.data.fairyWhiteboard.liveBroadcast.displayMode = cur.displayMode;
    }
    this.save('更新仙女廣播樣式');
    return cur;
  }

  stopLiveBroadcast() {
    const syncedNow = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const cur = this.getLiveBroadcast();
    const isUnlim = Boolean(cur.unlimited) || cur.durationSeconds === 0;
    const nextBc = Object.assign({}, cur, {
      active: false,
      unlimited: isUnlim,
      durationSeconds: isUnlim ? 0 : (cur.durationSeconds || 90),
      updatedAt: syncedNow
    });
    this.data.liveBroadcast = nextBc;
    if (this.data.fairyWhiteboard && typeof this.data.fairyWhiteboard === 'object') {
      this.data.fairyWhiteboard.liveBroadcast = {
        id: nextBc.id,
        active: false,
        title: nextBc.title,
        message: nextBc.message,
        sender: nextBc.sender,
        playSound: nextBc.playSound,
        autoSpeak: nextBc.autoSpeak !== false,
        unlimited: isUnlim,
        durationSeconds: nextBc.durationSeconds,
        fontSize: nextBc.fontSize || 56,
        textColor: nextBc.textColor || '#0f172a',
        createdAt: nextBc.createdAt,
        expiresAt: nextBc.expiresAt || 0,
        updatedAt: syncedNow
      };
    }
    this.save('結束仙女廣播');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
    return nextBc;
  }

  // =========================================================================
  // ★ v154：潔牙登記表 (toothBrushing) 與 倒數日期 (dateCountdowns) 核心存取引擎 ★
  // =========================================================================
  _syncToothBrushingMirror() {
    if (!this.data) return;
    if (!this.data.fairyWhiteboard || typeof this.data.fairyWhiteboard !== 'object') {
      this.data.fairyWhiteboard = { title: '宣布事項', content: '', theme: 'pink', fontSize: 44, textAlign: 'center', textColor: '#4a2c2a', pinToTop: false, updatedAt: 0 };
    }
    const tb = (this.data.toothBrushing && typeof this.data.toothBrushing === 'object') ? this.data.toothBrushing : {};
    const recentKeys = Object.keys(tb).sort().slice(-7);
    const mirror = {};
    recentKeys.forEach(dk => { mirror[dk] = tb[dk]; });
    this.data.fairyWhiteboard._toothBrushingMirror = mirror;
  }

  _syncDateCountdownsMirror(nowTs) {
    if (!this.data) return;
    if (!this.data.fairyWhiteboard || typeof this.data.fairyWhiteboard !== 'object') {
      this.data.fairyWhiteboard = { title: '宣布事項', content: '', theme: 'pink', fontSize: 44, textAlign: 'center', textColor: '#4a2c2a', pinToTop: false, updatedAt: 0 };
    }
    this.data.fairyWhiteboard._dateCountdownsMirror = Array.isArray(this.data.dateCountdowns) ? this.data.dateCountdowns.slice() : [];
    this.data.fairyWhiteboard._dateCountdownsMirrorUpdatedAt = nowTs || Date.now();
  }

  getToothBrushingDay(dateStr) {
    const dKey = dateStr || getTodayDateString();
    if (!this.data.toothBrushing || typeof this.data.toothBrushing !== 'object') {
      this.data.toothBrushing = {};
    }
    return this.data.toothBrushing[dKey] || {};
  }

  getStudentToothBrushingRecord(studentId, dateStr) {
    const dKey = dateStr || getTodayDateString();
    const st = (this.data.students || []).find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
    const canonicalId = st ? st.id : studentId;
    const seatNo = st ? st.seatNo : null;
    const dayMap = this.getToothBrushingDay(dKey);
    const explicitRec = dayMap[canonicalId] || (seatNo !== null ? dayMap[seatNo] : null) || null;
    if (explicitRec && explicitRec.status) {
      if (explicitRec.status === 'uncheck') return null;
      return explicitRec;
    }
    // 若無明確潔牙紀錄但當日出缺席為「請假」，自動顯示為紫色請假！
    const attDay = (this.data.attendance && this.data.attendance[dKey]) || {};
    const attRec = attDay[canonicalId] || (seatNo !== null ? attDay[seatNo] : null) || null;
    if (attRec && attRec.status === 'leave') {
      return { status: 'leave', time: '', autoFromAttendance: true };
    }
    return null;
  }

  setStudentToothBrushingStatus(studentId, status, { dateStr = '', timeStr = '', saveQuietly = false } = {}) {
    const dKey = dateStr || getTodayDateString();
    const st = (this.data.students || []).find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
    const canonicalId = st ? st.id : studentId;
    const seatNo = st ? st.seatNo : null;
    if (!this.data.toothBrushing || typeof this.data.toothBrushing !== 'object') {
      this.data.toothBrushing = {};
    }
    if (!this.data.toothBrushing[dKey] || typeof this.data.toothBrushing[dKey] !== 'object') {
      this.data.toothBrushing[dKey] = {};
    }
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const now = new Date();
    const hhmm = timeStr || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const validStatus = ['brushed', 'forgot', 'leave', 'uncheck'].includes(status) ? status : 'uncheck';
    this.data.toothBrushing[dKey][canonicalId] = {
      status: validStatus,
      time: (validStatus === 'brushed' || validStatus === 'forgot') ? hhmm : '',
      updatedAt: nowTs
    };
    if (seatNo !== null && String(seatNo) !== String(canonicalId) && this.data.toothBrushing[dKey][seatNo] !== undefined) {
      delete this.data.toothBrushing[dKey][seatNo];
    }
    this._syncToothBrushingMirror();
    if (!saveQuietly) {
      if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
      this.data.fieldTimestamps.toothBrushing = nowTs;
      this.save('更新潔牙登記');
      if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
        window.KingdomApp.cloudSync.push({ silent: true, force: true });
      }
    }
    return this.data.toothBrushing[dKey][canonicalId];
  }

  markAllToothBrushed(dateStr) {
    const dKey = dateStr || getTodayDateString();
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    (this.data.students || []).forEach(st => {
      const cur = this.getStudentToothBrushingRecord(st.id, dKey);
      if (cur && cur.status === 'leave') return;
      this.setStudentToothBrushingStatus(st.id, 'brushed', { dateStr: dKey, timeStr: hhmm, saveQuietly: true });
    });
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
    this.data.fieldTimestamps.toothBrushing = nowTs;
    this.save('一鍵全班已潔牙');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
  }

  clearDayToothBrushing(dateStr) {
    const dKey = dateStr || getTodayDateString();
    (this.data.students || []).forEach(st => {
      this.setStudentToothBrushingStatus(st.id, 'uncheck', { dateStr: dKey, saveQuietly: true });
    });
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
    this.data.fieldTimestamps.toothBrushing = nowTs;
    this.save('重設當日潔牙登記');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
  }

  getDateCountdowns() {
    if (!Array.isArray(this.data.dateCountdowns)) this.data.dateCountdowns = [];
    return this.data.dateCountdowns;
  }

  calculateDateCountdownInfo(targetDateStr, fromDateStr) {
    const baseStr = fromDateStr || getTodayDateString();
    const parseLocal = (s) => {
      const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return null;
      return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0);
    };
    const dFrom = parseLocal(baseStr);
    const dTo = parseLocal(targetDateStr);
    if (!dFrom || !dTo) {
      return { valid: false, calendarDays: 0, schoolDays: 0, weekday: '', status: 'invalid' };
    }
    const diffMs = dTo.getTime() - dFrom.getTime();
    const calendarDays = Math.round(diffMs / 86400000);
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekDays[dTo.getDay()] || '';
    let schoolDays = 0;
    if (calendarDays > 0) {
      const cursor = new Date(dFrom.getTime());
      for (let i = 1; i <= calendarDays; i++) {
        cursor.setDate(cursor.getDate() + 1);
        const wd = cursor.getDay();
        if (wd !== 0 && wd !== 6) schoolDays++;
      }
    }
    const status = calendarDays > 0 ? 'upcoming' : (calendarDays === 0 ? 'today' : 'past');
    return { valid: true, calendarDays, schoolDays, weekday, status };
  }

  getPrimaryDateCountdown() {
    const list = this.getDateCountdowns();
    if (list.length === 0) return null;
    const pinned = list.find(item => item && item.pinned);
    if (pinned) return pinned;
    const today = getTodayDateString();
    const upcoming = list
      .filter(item => item && item.targetDate && item.targetDate >= today)
      .sort((a, b) => String(a.targetDate).localeCompare(String(b.targetDate)));
    if (upcoming.length > 0) return upcoming[0];
    return list.slice().sort((a, b) => String(b.targetDate || '').localeCompare(String(a.targetDate || '')))[0];
  }

  addDateCountdown({ title, targetDate, icon = '🎯', color = 'indigo', pinned = false, note = '' } = {}) {
    const cleanTitle = String(title || '').trim();
    const cleanDate = String(targetDate || '').trim();
    if (!cleanTitle || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) return null;
    const list = this.getDateCountdowns();
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const shouldPin = Boolean(pinned) || list.length === 0;
    if (shouldPin) {
      list.forEach(item => { if (item) item.pinned = false; });
    }
    const item = {
      id: `cd_${nowTs}_${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      targetDate: cleanDate,
      icon: String(icon || '🎯').trim() || '🎯',
      color: ['indigo', 'amber', 'rose', 'emerald', 'sky', 'purple'].includes(color) ? color : 'indigo',
      pinned: shouldPin,
      note: String(note || '').trim(),
      createdAt: nowTs,
      updatedAt: nowTs
    };
    list.push(item);
    this._syncDateCountdownsMirror(nowTs);
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
    this.data.fieldTimestamps.dateCountdowns = nowTs;
    this.save('新增倒數日期');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
    return item;
  }

  updateDateCountdown(id, patch = {}) {
    const list = this.getDateCountdowns();
    const idx = list.findIndex(item => item && String(item.id) === String(id));
    if (idx < 0) return null;
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    const cur = list[idx];
    if (patch.pinned === true) {
      list.forEach(item => { if (item) item.pinned = false; });
    }
    const next = Object.assign({}, cur, {
      title: patch.title !== undefined ? (String(patch.title).trim() || cur.title) : cur.title,
      targetDate: (patch.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(String(patch.targetDate).trim())) ? String(patch.targetDate).trim() : cur.targetDate,
      icon: patch.icon !== undefined ? (String(patch.icon).trim() || cur.icon || '🎯') : cur.icon,
      color: (patch.color && ['indigo', 'amber', 'rose', 'emerald', 'sky', 'purple'].includes(patch.color)) ? patch.color : (cur.color || 'indigo'),
      pinned: patch.pinned !== undefined ? Boolean(patch.pinned) : Boolean(cur.pinned),
      note: patch.note !== undefined ? String(patch.note).trim() : (cur.note || ''),
      updatedAt: nowTs
    });
    list[idx] = next;
    this._syncDateCountdownsMirror(nowTs);
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
    this.data.fieldTimestamps.dateCountdowns = nowTs;
    this.save('更新倒數日期');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
    return next;
  }

  pinDateCountdown(id) {
    return this.updateDateCountdown(id, { pinned: true });
  }

  deleteDateCountdown(id) {
    const list = this.getDateCountdowns();
    const before = list.length;
    this.data.dateCountdowns = list.filter(item => item && String(item.id) !== String(id));
    if (this.data.dateCountdowns.length === before) return false;
    if (this.data.dateCountdowns.length > 0 && !this.data.dateCountdowns.some(i => i && i.pinned)) {
      this.data.dateCountdowns[0].pinned = true;
    }
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    this._syncDateCountdownsMirror(nowTs);
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') this.data.fieldTimestamps = {};
    this.data.fieldTimestamps.dateCountdowns = nowTs;
    this.save('刪除倒數日期');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      window.KingdomApp.cloudSync.push({ silent: true, force: true });
    }
    return true;
  }

  // ★ v114：自動修正今日與未來日期（如 12/15）於舊版建立且尚未開始點收（全班 27 人皆為未繳交、0 人已交／遲交／訂正）之作業，全面改為預設「準時已繳交 (submitted)」 ★
  migrateUntouchedUpcomingHomeworkToSubmitted({ triggerPush = false } = {}) {
    if (!this.data || !Array.isArray(this.data.homework) || !Array.isArray(this.data.students)) return 0;
    const students = this.data.students;
    if (students.length === 0) return 0;
    const today = getTodayDateString();
    let migratedCount = 0;

    this.data.homework.forEach(hw => {
      if (!hw || hw._defaultSubmittedMigratedV114) return;
      const hwDate = hw.dueDate || hw.date || '';
      // 僅自動轉換「今日與未來日期」（如 12/15）尚未開始點收的舊預設作業，絕不誤改過去已結算的歷史作業
      if (!hwDate || hwDate < today) return;
      if (!hw.records || typeof hw.records !== 'object') hw.records = {};

      let hasNonPending = false;
      let pendingCount = 0;
      students.forEach(st => {
        const val = hw.records[st.id] !== undefined ? hw.records[st.id] : hw.records[st.seatNo];
        if (val === 'submitted' || val === 'excellent' || val === 'late' || val === 'revision') {
          hasNonPending = true;
        } else if (val === 'pending' || val === 'missing' || val === undefined) {
          pendingCount++;
        }
      });

      if (!hasNonPending && pendingCount === students.length) {
        students.forEach(st => {
          hw.records[st.id] = 'submitted';
        });
        hw._defaultSubmittedMigratedV114 = true;
        migratedCount++;
      }
    });

    if (migratedCount > 0) {
      if (triggerPush) {
        this.lastLocalHomeworkEditTime = Date.now();
        this.save(`自動將 ${migratedCount} 項未點收作業調整為預設準時已繳交`);
        if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
          window.KingdomApp.cloudSync.push({ silent: true, force: true });
        }
      } else {
        this.saveInternal({ updateTimestamp: false, triggerPush: false });
      }
    }
    return migratedCount;
  }

  // 本機專屬「教室打卡機」授權憑證（僅存本機 localStorage，絕不同步到雲端，家長裝置永遠拿不到）
  getClassroomDeviceAuth() {
    try {
      const raw = localStorage.getItem('xining_classroom_checkin_device_auth');
      if (!raw) return { authorized: false, mode: 'locked', date: '' };
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.mode) return { authorized: false, mode: 'locked', date: '' };
      if (parsed.mode === 'permanent') {
        return { authorized: true, mode: 'permanent', date: parsed.date || '' };
      }
      if (parsed.mode === 'today') {
        const todayStr = getTodayDateString();
        if (parsed.date === todayStr) {
          return { authorized: true, mode: 'today', date: todayStr };
        }
        return { authorized: false, mode: 'expired', date: parsed.date || '' };
      }
      return { authorized: false, mode: 'locked', date: '' };
    } catch (_) {
      return { authorized: false, mode: 'locked', date: '' };
    }
  }

  setClassroomDeviceAuth(mode) {
    try {
      if (mode === 'permanent' || mode === 'today') {
        const payload = {
          mode,
          date: getTodayDateString(),
          authorizedAt: Date.now()
        };
        localStorage.setItem('xining_classroom_checkin_device_auth', JSON.stringify(payload));
        return { authorized: true, mode, date: payload.date };
      } else {
        localStorage.removeItem('xining_classroom_checkin_device_auth');
        return { authorized: false, mode: 'locked', date: '' };
      }
    } catch (_) {
      return { authorized: false, mode: 'locked', date: '' };
    }
  }

  // --- 作業常用快捷範本管理 (新增、編輯、刪除、恢復預設) ---
  getHomeworkPresets() {
    let presets = this.data && Array.isArray(this.data.homeworkPresets) && this.data.homeworkPresets.length > 0
      ? this.data.homeworkPresets
      : null;
    if (!presets || (this.isDefaultHomeworkPresets(presets) && presets.length === 5)) {
      const vault = this._getVaultHomeworkPresets();
      if (vault && vault.length > 0) presets = vault;
    }
    if (!presets || presets.length === 0) {
      presets = this._recoverHomeworkPresetsFromSnapshots();
    }
    if (!presets || presets.length === 0) {
      presets = JSON.parse(JSON.stringify(DEFAULT_HOMEWORK_PRESETS));
    }
    if (this.data) {
      this.data.homeworkPresets = presets;
    }
    this._persistHomeworkPresetsVault();
    return presets;
  }

  addHomeworkPreset({ subject = "國語", name, fullName, defaultDesc = "", defaultDate = null }) {
    if (!name) return null;
    if (!this.data.homeworkPresets) this.data.homeworkPresets = this.getHomeworkPresets();
    const newPreset = {
      id: "hw_pre_" + Date.now(),
      subject: String(subject || "國語").trim(),
      name: String(name).trim(),
      fullName: String(fullName || name).trim(),
      defaultDesc: String(defaultDesc || "").trim(),
      defaultDate
    };
    this.data.homeworkPresets.push(newPreset);
    this._persistHomeworkPresetsVault();
    this.save('新增作業快捷範本: ' + newPreset.name);
    return newPreset;
  }

  updateHomeworkPreset(presetId, { subject, name, fullName, defaultDesc }) {
    if (!this.data.homeworkPresets) this.data.homeworkPresets = this.getHomeworkPresets();
    const preset = this.data.homeworkPresets.find(p => p.id === presetId);
    if (!preset) return false;
    if (subject !== undefined) preset.subject = String(subject).trim();
    if (name !== undefined) preset.name = String(name).trim();
    if (fullName !== undefined) preset.fullName = String(fullName || name).trim();
    if (defaultDesc !== undefined) preset.defaultDesc = String(defaultDesc).trim();
    this._persistHomeworkPresetsVault();
    this.save('修改作業快捷範本: ' + preset.name);
    return true;
  }

  deleteHomeworkPreset(presetId) {
    if (!this.data.homeworkPresets) this.data.homeworkPresets = this.getHomeworkPresets();
    const found = this.data.homeworkPresets.find(p => p.id === presetId);
    const name = found ? found.name : presetId;
    this.data.homeworkPresets = this.data.homeworkPresets.filter(p => p.id !== presetId);
    this._persistHomeworkPresetsVault();
    this.save('刪除作業快捷範本: ' + name);
    return true;
  }

  resetHomeworkPresets() {
    this.data.homeworkPresets = JSON.parse(JSON.stringify(DEFAULT_HOMEWORK_PRESETS));
    this._persistHomeworkPresetsVault();
    this.save('恢復預設作業快捷範本');
    return this.data.homeworkPresets;
  }

  // --- 早自修與重要提醒快捷管理 (新增、編輯、刪除、恢復預設 - v94 防自動復原墓碑版) ---
  getReminderPresets() {
    // v94：僅在尚未初始化（非陣列）時才給予預設 8 項；允許空陣列 []，絕不自動復活已刪除項目！
    if (!Array.isArray(this.data.reminderPresets)) {
      this.data.reminderPresets = JSON.parse(JSON.stringify(DEFAULT_REMINDER_PRESETS));
    }
    if (!Array.isArray(this.data.deletedReminderPresetIds)) {
      this.data.deletedReminderPresetIds = [];
    }
    return this.data.reminderPresets;
  }

  _syncReminderPresetsLocalCache() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('xining_reminder_presets', JSON.stringify(this.data.reminderPresets || []));
      }
    } catch (_) {}
  }

  addReminderPreset({ label, text }) {
    if (!label) return null;
    const presets = this.getReminderPresets().slice();
    const newPreset = {
      id: "rem_pre_" + Date.now(),
      label: String(label).trim(),
      text: String(text || label).trim()
    };
    presets.push(newPreset);
    this.data.reminderPresets = presets;
    this._syncReminderPresetsLocalCache();
    this.save('新增早自修與提醒快捷: ' + newPreset.label);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return newPreset;
  }

  updateReminderPreset(id, { label, text }) {
    const presets = this.getReminderPresets().map(p => ({ ...p }));
    const target = presets.find(p => p.id === id);
    if (!target) return false;
    if (label) target.label = String(label).trim();
    if (text !== undefined) target.text = String(text).trim();
    this.data.reminderPresets = presets;
    this._syncReminderPresetsLocalCache();
    this.save('更新早自修與提醒快捷: ' + target.label);
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return true;
  }

  deleteReminderPreset(id) {
    const presets = this.getReminderPresets();
    const removed = presets.find(p => p && p.id === id);
    if (!removed) return false;
    this.data.reminderPresets = presets.filter(p => p && p.id !== id);
    if (!Array.isArray(this.data.deletedReminderPresetIds)) {
      this.data.deletedReminderPresetIds = [];
    }
    if (!this.data.deletedReminderPresetIds.includes(id)) {
      this.data.deletedReminderPresetIds = [...this.data.deletedReminderPresetIds, id].slice(-200);
    }
    this._syncReminderPresetsLocalCache();
    this.save('刪除早自修與提醒快捷: ' + (removed.label || id));
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return true;
  }

  resetReminderPresets() {
    this.data.reminderPresets = JSON.parse(JSON.stringify(DEFAULT_REMINDER_PRESETS));
    this.data.deletedReminderPresetIds = [];
    this._syncReminderPresetsLocalCache();
    this.save('恢復預設早自修與提醒快捷');
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync) {
      window.KingdomApp.cloudSync.schedulePush({ force: true });
    }
    return this.data.reminderPresets;
  }

  // --- 常規事由快捷管理 (新增、編輯、刪除、恢復預設) ---
  addBehaviorReason({ type = "reflection", label, text, targetCount }) {
    if (!label) return null;
    if (!this.data.behaviorReasons) this.data.behaviorReasons = JSON.parse(JSON.stringify(DEFAULT_BEHAVIOR_REASONS));
    const resolvedType = type === "service" ? "service" : (type === "reminder" ? "reminder" : "reflection");
    const newReason = {
      id: "br_" + Date.now(),
      type: resolvedType,
      label: label.trim(),
      text: (text || label).trim()
    };
    if (resolvedType === 'reminder') {
      newReason.targetCount = parseInt(targetCount, 10) || 50;
    } else if (targetCount !== undefined && targetCount !== null) {
      newReason.targetCount = parseInt(targetCount, 10) || undefined;
    }
    this.data.behaviorReasons.push(newReason);
    this.save('新增常規事由快捷: ' + newReason.label);
    return newReason;
  }

  deleteBehaviorReason(reasonId) {
    if (!this.data.behaviorReasons) return false;
    const found = this.data.behaviorReasons.find(p => p.id === reasonId);
    const name = found ? found.label : reasonId;
    this.data.behaviorReasons = this.data.behaviorReasons.filter(p => p.id !== reasonId);
    this.save('刪除常規事由快捷: ' + name);
    return true;
  }

  updateBehaviorReason(reasonId, { type, label, text, targetCount }) {
    if (!this.data.behaviorReasons) return false;
    const found = this.data.behaviorReasons.find(p => p.id === reasonId);
    if (!found) return false;
    if (type) found.type = type === "service" ? "service" : (type === "reminder" ? "reminder" : "reflection");
    if (label) found.label = label.trim();
    if (text !== undefined) found.text = (text || label).trim();
    if (targetCount !== undefined) {
      found.targetCount = parseInt(targetCount, 10) || (found.type === 'reminder' ? 50 : undefined);
    }
    this.save('修改常規事由快捷: ' + found.label);
    return true;
  }

  resetBehaviorReasons() {
    this.data.behaviorReasons = JSON.parse(JSON.stringify(DEFAULT_BEHAVIOR_REASONS));
    this.save('恢復預設常規事由快捷');
    return this.data.behaviorReasons;
  }

  // --- 榮譽卡牌商城與兌換 (兌換只扣除可用點數 points，不扣除 lifetimePoints) ---
  addRewardCard({ title, cost, icon = "🎁", desc = "", category = "item" }) {
    if (!title || !cost) return;
    if (!this.data.rewardCards) this.data.rewardCards = [];
    const newCard = {
      id: "rc_" + Date.now(),
      title: title.trim(),
      cost: parseInt(cost, 10) || 10,
      icon: icon || "🎁",
      desc: desc ? desc.trim() : "",
      category: category || "item"
    };
    this.data.rewardCards.push(newCard);
    this.save('新增獎勵卡牌');
    this._triggerBehaviorCardsCloudPush();
    return newCard;
  }

  updateRewardCard(cardId, { title, cost, icon, desc, category }) {
    if (!this.data.rewardCards) return;
    const card = this.data.rewardCards.find(c => c.id === cardId);
    if (!card) return;
    if (title) card.title = title.trim();
    if (cost !== undefined) card.cost = parseInt(cost, 10) || card.cost;
    if (icon) card.icon = icon;
    if (desc !== undefined) card.desc = desc.trim();
    if (category) card.category = category;
    this.save('更新獎勵卡牌');
    this._triggerBehaviorCardsCloudPush();
  }

  deleteRewardCard(cardId) {
    if (!this.data.rewardCards) return;
    this.data.rewardCards = this.data.rewardCards.filter(c => c.id !== cardId);
    this.save('刪除獎勵卡牌');
    this._triggerBehaviorCardsCloudPush();
  }

  redeemCard(studentId, cardId) {
    const student = this.data.students.find(s => String(s.id) === String(studentId) || (studentId !== '' && Number(s.seatNo) === Number(studentId)));
    if (!student) return { success: false, message: "查無此小小兵" };
    const card = (this.data.rewardCards || []).find(c => c.id === cardId);
    if (!card) return { success: false, message: "查無此卡牌" };

    if (student.points < card.cost) {
      return { success: false, message: `蘋果不足！持有：${student.points} 顆，需要：${card.cost} 顆` };
    }

    // 扣除可用蘋果，保留 lifetimePoints！
    student.points -= card.cost;

    // 將已兌換卡牌存放在個人卡牌抽屜（不要求兌換當下立即使用）
    this.syncStudentCards(student);
    const instanceId = 'rc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    const redeemedCard = {
      id: instanceId,
      cardId: card.id,
      title: card.title,
      cost: card.cost,
      icon: card.icon || '🎁',
      desc: card.desc || '',
      category: card.category || 'special',
      redeemedAt: getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5)
    };
    student.redeemedCards.push(redeemedCard);

    if (!this.data.rewardRedemptions) this.data.rewardRedemptions = [];
    const record = {
      id: instanceId,
      studentId: student.id,
      seatNo: student.seatNo,
      studentName: student.name,
      cardId: card.id,
      cardTitle: card.title,
      cost: card.cost,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5),
      status: 'pending' // pending | used
    };
    this.data.rewardRedemptions.unshift(record);

    this.data.pointLogs.unshift({
      id: Date.now() + 1,
      studentId: student.id,
      points: -card.cost,
      reason: `兌換特權卡【${card.title}】（已存入卡牌抽屜）`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5),
      isRedeemCard: true,
      cardInstanceId: instanceId,
      cardId: card.id,
      cardTitle: card.title,
      cardCost: card.cost
    });

    this.save('兌換特權卡牌');
    this._triggerBehaviorCardsCloudPush();
    return {
      success: true,
      studentName: student.name,
      cardTitle: card.title,
      card: redeemedCard,
      message: `成功兌換【${card.title}】！已扣除 ${card.cost} 顆可用蘋果並存入卡牌抽屜，隨時可取用！`
    };
  }

  // --- 批次為多位小小兵兌換同一種特權卡牌 ---
  batchRedeemCard(studentIds, cardId, { skipInsufficient = true, overdraftAllowed = false } = {}) {
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return { success: false, message: "請至少選擇一位小小兵", successful: [], skipped: [] };
    }
    const card = (this.data.rewardCards || []).find(c => c.id === cardId);
    if (!card) return { success: false, message: "查無此獎勵卡牌", successful: [], skipped: [] };

    const successful = [];
    const skipped = [];
    const nowTimeStr = new Date().toTimeString().slice(0, 5);
    const todayStr = getTodayDateString();
    const cost = parseInt(card.cost, 10) || 0;

    if (!this.data.rewardRedemptions) this.data.rewardRedemptions = [];

    studentIds.forEach(id => {
      const student = this.data.students.find(s => String(s.id) === String(id) || (id !== '' && Number(s.seatNo) === Number(id)));
      if (!student) return;

      if ((student.points || 0) < cost) {
        if (!overdraftAllowed && skipInsufficient) {
          skipped.push({ student, points: student.points || 0, required: cost });
          return;
        }
      }

      // 扣除可用蘋果 (保留 lifetimePoints 萌寵成長經驗)
      student.points = Math.max(0, (student.points || 0) - cost);

      this.syncStudentCards(student);
      const instanceId = 'rc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
      const redeemedCard = {
        id: instanceId,
        cardId: card.id,
        title: card.title,
        cost: card.cost,
        icon: card.icon || '🎁',
        desc: card.desc || '',
        category: card.category || 'special',
        redeemedAt: todayStr + ' ' + nowTimeStr
      };
      student.redeemedCards.push(redeemedCard);

      const record = {
        id: instanceId,
        studentId: student.id,
        seatNo: student.seatNo,
        studentName: student.name,
        cardId: card.id,
        cardTitle: card.title,
        cost: card.cost,
        date: todayStr,
        time: nowTimeStr,
        status: 'pending'
      };
      this.data.rewardRedemptions.unshift(record);
      successful.push({ student, instanceId });
    });

    if (successful.length > 0) {
      this.data.pointLogs.unshift({
        id: Date.now() + 1,
        studentId: successful.length === 1 ? successful[0].student.id : 'batch_adjust',
        points: -(cost * successful.length),
        reason: `批次兌換特權卡【${card.title}】（已發放至 ${successful.length} 位小小兵抽屜）`,
        date: todayStr,
        time: nowTimeStr,
        isRedeemCard: true,
        cardId: card.id,
        cardTitle: card.title,
        cardCost: cost,
        batchRecords: successful.map(s => ({
          studentId: s.student.id,
          instanceId: s.instanceId,
          cardId: card.id
        }))
      });
      this.save('小小兵批次兌換特權卡牌');
      this._triggerBehaviorCardsCloudPush();
    }

    return {
      success: successful.length > 0,
      cardTitle: card.title,
      cost,
      successful,
      skipped,
      message: `成功為 ${successful.length} 位小小兵兌換【${card.title}】！${skipped.length > 0 ? `（${skipped.length} 位小小兵因蘋果不足略過）` : ''}`
    };
  }

  // --- 使用小小兵已兌換的卡牌 (自抽屜中移除並生效) ---
  useRedeemedCard(studentId, instanceId) {
    const student = this.data.students.find(s => s.id == studentId || s.seatNo == studentId);
    if (!student) return { success: false, message: "查無此小小兵" };
    this.syncStudentCards(student);
    if (!Array.isArray(student.redeemedCards) || student.redeemedCards.length === 0) {
      return { success: false, message: "該小小兵卡牌抽屜中無可用卡牌" };
    }
    const idx = student.redeemedCards.findIndex(c => c && (String(c.id) === String(instanceId) || String(c.cardId) === String(instanceId)));
    if (idx === -1) {
      return { success: false, message: "卡牌抽屜中查無此卡牌" };
    }
    const usedCard = student.redeemedCards.splice(idx, 1)[0];

    // 同步更新 rewardRedemptions 紀錄狀態為 used
    if (Array.isArray(this.data.rewardRedemptions)) {
      const rec = this.data.rewardRedemptions.find(r => 
        (usedCard && usedCard.id && String(r.id) === String(usedCard.id)) ||
        (r.studentId == student.id && r.cardId == usedCard.cardId && r.status !== 'used') ||
        (r.seatNo == student.seatNo && r.cardId == usedCard.cardId && r.status !== 'used')
      );
      if (rec) {
        rec.status = 'used';
        rec.usedAt = getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5);
      }
    }

    if (!Array.isArray(this.data.pointLogs)) this.data.pointLogs = [];
    this.data.pointLogs.unshift({
      id: Date.now(),
      studentId: student.id,
      points: 0,
      reason: `✨ 使用特權卡【${usedCard.title}】（已自卡牌抽屜移除）`,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    });

    this.syncStudentCards(student);
    this.save('使用特權卡牌');
    this._triggerBehaviorCardsCloudPush();
    return {
      success: true,
      studentName: student.name,
      cardTitle: usedCard.title,
      usedCard: usedCard,
      message: `【${student.name}】已成功使用【${usedCard.title}】！已自卡牌抽屜中移除。`
    };
  }

  toggleRedemptionStatus(redemptionId) {
    if (!this.data.rewardRedemptions) return;
    const rec = this.data.rewardRedemptions.find(r => r && String(r.id) === String(redemptionId));
    if (rec) {
      rec.status = rec.status === 'used' ? 'pending' : 'used';
      if (rec.status === 'used') {
        rec.usedAt = getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5);
      } else {
        delete rec.usedAt;
      }
      this.syncAllStudentsCards();
      this.save('切換特權卡核銷狀態');
      this._triggerBehaviorCardsCloudPush();
    }
  }

  // --- 撤銷卡牌兌換 (自卡牌抽屜徹底註銷移除、更新兌換清單狀態，並可安全沖正退回可用蘋果) ---
  revokeCardRedemption({ studentId, instanceId, cardId, cardTitle, refundPoints = true, logReason = '' }) {
    let student = null;
    if (studentId) {
      student = (this.data.students || []).find(s => s.id == studentId || s.seatNo == studentId);
    }

    // 1. 在 rewardRedemptions 中尋找對應紀錄並註銷
    let redRecord = null;
    if (Array.isArray(this.data.rewardRedemptions)) {
      if (instanceId) {
        redRecord = this.data.rewardRedemptions.find(r => r && String(r.id) === String(instanceId));
      }
      if (!redRecord && student && (cardId || cardTitle)) {
        redRecord = this.data.rewardRedemptions.find(r => 
          (r.studentId == student.id || r.seatNo == student.seatNo) && 
          r.status !== 'revoked' &&
          (cardId ? (String(r.cardId) === String(cardId) || String(r.id) === String(cardId)) : true) &&
          (cardTitle ? r.cardTitle === cardTitle : true)
        );
      }
    }

    if (redRecord) {
      redRecord.status = 'revoked';
      redRecord.revokedAt = getTodayDateString() + ' ' + new Date().toTimeString().slice(0, 5);
      if (!student && redRecord.studentId) {
        student = (this.data.students || []).find(s => s.id == redRecord.studentId || s.seatNo == redRecord.studentId);
      }
    }

    if (!student && !instanceId) {
      return { success: false, message: "找不到對應的小小兵或卡牌紀錄" };
    }

    // 2. 從小小兵的卡牌抽屜 (student.redeemedCards) 中安全移除
    let removedCard = null;
    if (student) {
      this.syncStudentCards(student);
      if (Array.isArray(student.redeemedCards) && student.redeemedCards.length > 0) {
        let idx = -1;
        if (instanceId) {
          idx = student.redeemedCards.findIndex(c => c && String(c.id) === String(instanceId));
        }
        if (idx === -1 && redRecord) {
          idx = student.redeemedCards.findIndex(c => c && String(c.id) === String(redRecord.id));
        }
        if (idx === -1 && cardId) {
          idx = student.redeemedCards.findIndex(c => c && (String(c.cardId) === String(cardId) || String(c.id) === String(cardId)));
        }
        if (idx === -1 && cardTitle) {
          idx = student.redeemedCards.findIndex(c => c && c.title === cardTitle);
        }
        if (idx !== -1) {
          removedCard = student.redeemedCards.splice(idx, 1)[0];
        }
      }
      this.syncStudentCards(student);
    }

    const title = (removedCard && removedCard.title) || (redRecord && redRecord.cardTitle) || cardTitle || '特權卡';
    const cost = (removedCard && removedCard.cost !== undefined) 
      ? parseInt(removedCard.cost, 10) 
      : ((redRecord && redRecord.cost !== undefined) ? parseInt(redRecord.cost, 10) : 0);

    // 3. 若需要退還可用蘋果 (refundPoints)
    if (refundPoints && student && cost > 0) {
      student.points = (student.points || 0) + cost;
      if (!Array.isArray(this.data.pointLogs)) this.data.pointLogs = [];
      this.data.pointLogs.unshift({
        id: Date.now(),
        studentId: student.id,
        points: cost,
        reason: logReason || `↩️ 導師已撤銷兌換特權卡【${title}】（已退還 ${cost} 顆蘋果並自抽屜註銷）`,
        date: getTodayDateString(),
        time: new Date().toTimeString().slice(0, 5),
        isUndoLog: true
      });
    }

    this.save('撤銷特權卡牌兌換');
    this._triggerBehaviorCardsCloudPush();
    return {
      success: true,
      studentName: student ? student.name : '',
      cardTitle: title,
      refundedPoints: refundPoints ? cost : 0,
      removedCard,
      message: `已成功撤銷【${student ? student.name : '小小兵'}】的特權卡【${title}】！${refundPoints && cost > 0 ? `已退還 ${cost} 顆可用蘋果，並自抽屜彻底移除。` : '已自抽屜安全註銷。'}`
    };
  }

  // --- 行為卡牌累計與特赦管理 (座位自省卡、愛班服務卡、常規提醒單) ---
  _getStudentBehaviorCardEntry(studentId) {
    if (!this.data.behaviorCards || studentId === undefined || studentId === null) return {};
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (this.data.behaviorCards[canonId]) return this.data.behaviorCards[canonId];
    if (this.data.behaviorCards[studentId]) return this.data.behaviorCards[studentId];
    const st = (this.data.students || []).find(s => s && (String(s.id) === String(studentId) || String(s.seatNo) === String(studentId)));
    if (st && this.data.behaviorCards[st.seatNo]) return this.data.behaviorCards[st.seatNo];
    return {};
  }

  getReflectionCount(studentId) {
    const b = this._getStudentBehaviorCardEntry(studentId);
    if (Array.isArray(b.reflectionReasons)) return b.reflectionReasons.filter(r => r && r.text).length;
    return b.reflectionCount !== undefined ? b.reflectionCount : (b.reflectionCard ? 1 : 0);
  }

  getServiceCount(studentId) {
    const b = this._getStudentBehaviorCardEntry(studentId);
    if (Array.isArray(b.serviceReasons)) return b.serviceReasons.filter(r => r && r.text).length;
    return b.serviceCount !== undefined ? b.serviceCount : (b.serviceCard ? 1 : 0);
  }

  getReminderSlipCount(studentId) {
    const b = this._getStudentBehaviorCardEntry(studentId);
    if (!Array.isArray(b.reminderSlips)) return 0;
    return b.reminderSlips.filter(s => s && s.status === 'pending').length;
  }

  getStudentReminderSlips(studentId) {
    const b = this._getStudentBehaviorCardEntry(studentId);
    return Array.isArray(b.reminderSlips) ? b.reminderSlips : [];
  }

  _resolveBehaviorCardStudentId(studentId) {
    if (studentId === undefined || studentId === null) return studentId;
    const st = (this.data.students || []).find(s => s && (String(s.id) === String(studentId) || String(s.seatNo) === String(studentId)));
    return st ? st.id : studentId;
  }

  _recordDeletedBehaviorCard(b, cardObj) {
    if (!b || !cardObj || !cardObj.id) return;
    if (!b.deletedCardIds || typeof b.deletedCardIds !== 'object') b.deletedCardIds = {};
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    b.deletedCardIds[String(cardObj.id)] = nowTs;
    const keys = Object.keys(b.deletedCardIds);
    if (keys.length > 120) {
      keys.sort((a, c) => (Number(b.deletedCardIds[c]) || 0) - (Number(b.deletedCardIds[a]) || 0));
      keys.slice(120).forEach(k => { delete b.deletedCardIds[k]; });
    }
  }

  // ★ v143/v150：確保每次新增／移除／特赦自省卡、愛班卡或提醒單時，立即蓋上該生獨立伺服器時間戳並即時推送雲端！★
  _touchBehaviorCardTimestamp(studentId) {
    const nowTs = (typeof this.getSyncedNow === 'function') ? this.getSyncedNow() : Date.now();
    if (!this.data.fieldTimestamps || typeof this.data.fieldTimestamps !== 'object') {
      this.data.fieldTimestamps = {};
    }
    this.data.fieldTimestamps.behaviorCards = nowTs;
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (canonId !== undefined && canonId !== null && this.data.behaviorCards && this.data.behaviorCards[canonId]) {
      this.data.behaviorCards[canonId].updatedAt = nowTs;
    }
    return nowTs;
  }

  _triggerBehaviorCardsCloudPush() {
    if (typeof window !== 'undefined' && window.KingdomApp && window.KingdomApp.cloudSync && typeof window.KingdomApp.cloudSync.push === 'function') {
      try {
        window.KingdomApp.cloudSync.push({ silent: true, force: false });
      } catch (_) {}
    }
  }

  addReminderSlip(studentId, { reason = "常規提醒", content = "寫字提醒", targetCount = 50, skipSave = false } = {}) {
    if (!this.data.behaviorCards) this.data.behaviorCards = {};
    if (!this.data.behaviorCards[studentId]) {
      this.data.behaviorCards[studentId] = {
        reflectionCount: 0,
        serviceCount: 0,
        reflectionReasons: [],
        serviceReasons: [],
        reminderSlips: [],
        reminderCount: 0,
        dismissedHwCards: {},
        dismissedLateDates: {}
      };
    }
    const b = this.data.behaviorCards[studentId];
    if (!Array.isArray(b.reminderSlips)) b.reminderSlips = [];
    const count = parseInt(targetCount, 10) || 50;
    const slip = {
      id: 'slip_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      reason: String(reason || '常規提醒').trim(),
      content: String(content || reason || '寫字提醒').trim(),
      targetCount: count,
      status: 'pending',
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    };
    b.reminderSlips.push(slip);
    b.reminderCount = b.reminderSlips.filter(s => s && s.status === 'pending').length;
    this._touchBehaviorCardTimestamp(studentId);
    if (!skipSave) {
      this.save('新增常規提醒單');
      this._triggerBehaviorCardsCloudPush();
    }
    return slip;
  }

  completeReminderSlip(studentId, slipId) {
    if (!this.data.behaviorCards || !this.data.behaviorCards[studentId]) return;
    const b = this.data.behaviorCards[studentId];
    if (!Array.isArray(b.reminderSlips)) return;
    const slip = b.reminderSlips.find(s => s && s.id === slipId);
    if (slip) {
      slip.status = 'completed';
      slip.completedDate = getTodayDateString();
      slip.completedTime = new Date().toTimeString().slice(0, 5);
    }
    b.reminderCount = b.reminderSlips.filter(s => s && s.status === 'pending').length;
    this._touchBehaviorCardTimestamp(studentId);
    this.save('完成結清提醒單');
    this._triggerBehaviorCardsCloudPush();
  }

  removeReminderSlip(studentId, slipId) {
    if (!this.data.behaviorCards || !this.data.behaviorCards[studentId]) return;
    const b = this.data.behaviorCards[studentId];
    if (!Array.isArray(b.reminderSlips)) return;
    const idx = b.reminderSlips.findIndex(s => s && s.id === slipId);
    if (idx !== -1) {
      b.reminderSlips.splice(idx, 1);
    }
    b.reminderCount = b.reminderSlips.filter(s => s && s.status === 'pending').length;
    this._touchBehaviorCardTimestamp(studentId);
    this.save('刪除常規提醒單');
    this._triggerBehaviorCardsCloudPush();
  }

  // --- 判斷特定學生在某日是否「有出席到校」（present 或 late 視為有出席；leave 請假、uncheck 未打卡或無紀錄皆視為未出席不列入計算） ---
  isStudentPresentOnDate(studentOrId, dateStr) {
    if (!studentOrId || !dateStr || !this.data.attendance) return false;
    const student = typeof studentOrId === 'object'
      ? studentOrId
      : (this.data.students || []).find(s => s.id === studentOrId || s.seatNo === studentOrId);
    if (!student) return false;
    const dayRec = this.data.attendance[dateStr];
    if (!dayRec || typeof dayRec !== 'object') return false;
    const rec = dayRec[student.id] !== undefined ? dayRec[student.id] :
                (dayRec[student.seatNo] !== undefined ? dayRec[student.seatNo] :
                (dayRec[String(student.id)] !== undefined ? dayRec[String(student.id)] : dayRec[String(student.seatNo)]));
    if (!rec || !rec.status) return false;
    return rec.status === 'present' || rec.status === 'late';
  }

  // --- 判斷特定學生在某日是否為請假狀態 (支援 student 物件或 ID/座號、多種出缺席鍵名與請假格式) ---
  isStudentOnLeaveOnDate(studentOrId, dateStr) {
    if (!studentOrId || !dateStr || !this.data.attendance) return false;
    const student = typeof studentOrId === 'object'
      ? studentOrId
      : (this.data.students || []).find(s => s.id === studentOrId || s.seatNo === studentOrId);
    if (!student) return false;
    const dayRec = this.data.attendance[dateStr];
    if (!dayRec || typeof dayRec !== 'object') return false;
    const rec = dayRec[student.id] !== undefined ? dayRec[student.id] :
                (dayRec[student.seatNo] !== undefined ? dayRec[student.seatNo] :
                (dayRec[String(student.id)] !== undefined ? dayRec[String(student.id)] : dayRec[String(student.seatNo)]));
    if (!rec) return false;
    return rec.status === 'leave' || rec.status === '請假' || Boolean(rec.leaveType);
  }

  // --- 座位自省卡同步 (v110：徹底停用「作業未交自動新增自省卡」與「補交自動刪除自省卡」) ---
  // 改由導師於登記作業繳交情況時手動彈窗確認是否新增自省卡；新增後不會因作業補交自動刪除，須由導師確認後手動移除。
  syncHomeworkReflectionCards(studentId) {
    const student = (this.data.students || []).find(s => s.id === studentId || s.seatNo === studentId);
    if (!student) return false;
    const sId = student.id;
    if (!this.data.behaviorCards || !this.data.behaviorCards[sId]) return false;
    const b = this.data.behaviorCards[sId];
    if (!Array.isArray(b.reflectionReasons)) b.reflectionReasons = [];
    // v110：只同步計數與文字摘要，嚴格不自動新增任何未交自省卡，也絕不因補交作業自動移除既有自省卡
    const nextCount = b.reflectionReasons.length;
    const nextCard = nextCount > 0;
    const nextReason = b.reflectionReasons.map(r => (r && r.text) ? r.text : '').filter(Boolean).join('、');
    const changed = (b.reflectionCount !== nextCount || b.reflectionCard !== nextCard || b.reflectionReason !== nextReason);
    b.reflectionCount = nextCount;
    b.reflectionCard = nextCard;
    b.reflectionReason = nextReason;
    return changed;
  }

  syncAllHomeworkReflectionCards({ saveQuietly = false } = {}) {
    let anyChanged = false;
    (this.data.students || []).forEach(st => {
      if (this.syncHomeworkReflectionCards(st.id)) {
        anyChanged = true;
      }
    });
    if (anyChanged) {
      if (saveQuietly) {
        this.saveInternal({ updateTimestamp: false, triggerPush: false });
      } else {
        this.saveInternal({ updateTimestamp: false, triggerPush: false });
      }
    }
  }

  addReflectionCard(studentId, reason = "", extraMeta = null) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards) this.data.behaviorCards = {};
    if (!this.data.behaviorCards[canonId]) {
      this.data.behaviorCards[canonId] = { reflectionCount: 0, serviceCount: 0, reflectionReasons: [], serviceReasons: [], dismissedHwCards: {}, dismissedLateDates: {}, deletedCardIds: {} };
    }
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.reflectionReasons)) b.reflectionReasons = [];
    if (!b.deletedCardIds || typeof b.deletedCardIds !== 'object') b.deletedCardIds = {};
    const entry = {
      id: 'ref_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      text: reason || "課堂座位自省",
      isAutoHw: false,
      teacherConfirmed: true,
      date: getTodayDateString(),
      time: new Date().toTimeString().slice(0, 5)
    };
    if (extraMeta && typeof extraMeta === 'object') {
      if (extraMeta.hwId !== undefined && extraMeta.hwId !== null) entry.hwId = String(extraMeta.hwId);
      if (extraMeta.hwDate) entry.hwDate = String(extraMeta.hwDate);
    }
    b.reflectionReasons.push(entry);
    b.reflectionCount = b.reflectionReasons.length;
    b.reflectionCard = true;
    b.reflectionReason = b.reflectionReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    if (!(extraMeta && extraMeta.skipSave)) {
      this.save('新增自省卡');
      this._triggerBehaviorCardsCloudPush();
    }
    return b.reflectionCount;
  }

  // 導師手動移除自省卡一張（由最新一筆移除）
  removeReflectionCardOne(studentId) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards || !this.data.behaviorCards[canonId]) return 0;
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.reflectionReasons)) b.reflectionReasons = [];
    if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') b.dismissedHwCards = {};
    if (b.reflectionReasons.length > 0) {
      const removed = b.reflectionReasons.pop();
      this._recordDeletedBehaviorCard(b, removed);
      if (removed && removed.isAutoHw && removed.hwId) {
        b.dismissedHwCards[String(removed.hwId)] = true;
      }
    }
    b.reflectionCount = b.reflectionReasons.length;
    b.reflectionCard = b.reflectionCount > 0;
    b.reflectionReason = b.reflectionReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    this.save('移除自省卡');
    this._triggerBehaviorCardsCloudPush();
    return b.reflectionCount;
  }

  // 導師手動指定索引移除特定自省卡
  removeReflectionReasonByIndex(studentId, index) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards || !this.data.behaviorCards[canonId]) return 0;
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.reflectionReasons)) b.reflectionReasons = [];
    if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') b.dismissedHwCards = {};
    if (index >= 0 && index < b.reflectionReasons.length) {
      const [removed] = b.reflectionReasons.splice(index, 1);
      this._recordDeletedBehaviorCard(b, removed);
      if (removed && removed.isAutoHw && removed.hwId) {
        b.dismissedHwCards[String(removed.hwId)] = true;
      }
    }
    b.reflectionCount = b.reflectionReasons.length;
    b.reflectionCard = b.reflectionCount > 0;
    b.reflectionReason = b.reflectionReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    this.save('核銷自省卡');
    this._triggerBehaviorCardsCloudPush();
    return b.reflectionCount;
  }

  addServiceCard(studentId, reason = "遲到", options = {}) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards) this.data.behaviorCards = {};
    if (!this.data.behaviorCards[canonId]) {
      this.data.behaviorCards[canonId] = { reflectionCount: 0, serviceCount: 0, reflectionReasons: [], serviceReasons: [], dismissedHwCards: {}, dismissedLateDates: {}, deletedCardIds: {} };
    }
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.serviceReasons)) b.serviceReasons = [];
    if (!b.deletedCardIds || typeof b.deletedCardIds !== 'object') b.deletedCardIds = {};
    const todayStr = (options && options.date) || getTodayDateString();
    const isAutoLate = Boolean(options && options.isAutoLate);
    b.serviceReasons.push({
      id: 'srv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      text: reason || "遲到",
      date: todayStr,
      time: new Date().toTimeString().slice(0, 5),
      isAutoLate
    });
    b.serviceCount = b.serviceReasons.length;
    b.serviceCard = true;
    b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    if (!(options && options.skipSave)) {
      this.save('新增愛班卡');
      this._triggerBehaviorCardsCloudPush();
    }
    return b.serviceCount;
  }

  // v136：統一格式化遲到自動派發之愛班卡事由（日期＋遲到，例如「12/17 遲到」）
  formatLateServiceReason(dateStr = null) {
    const d = String(dateStr || getTodayDateString()).trim();
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const shortDate = m ? `${m[2]}/${m[3]}` : d;
    return `${shortDate} 遲到`;
  }

  // v136：當導師手動將遲到改為請假時，自動取消該日因遲到派發之愛班卡（不影響其他手動派發之愛班卡）
  removeAutoLateServiceCardForDate(studentId, dateStr = null, { saveQuietly = false } = {}) {
    const targetDate = dateStr || getTodayDateString();
    const student = this.data.students.find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
    if (!student || !this.data.behaviorCards) return false;
    const sId = student.id;
    const b = this.data.behaviorCards[sId];
    if (!b || !Array.isArray(b.serviceReasons) || b.serviceReasons.length === 0) return false;

    const beforeLen = b.serviceReasons.length;
    b.serviceReasons = b.serviceReasons.filter(r => {
      if (!r) return false;
      const isLateCard = Boolean(r.isAutoLate || String(r.text || '').includes('遲到'));
      const sameDate = !r.date || r.date === targetDate;
      if (isLateCard && sameDate) {
        this._recordDeletedBehaviorCard(b, r);
        return false;
      }
      return true;
    });

    const removed = b.serviceReasons.length < beforeLen;
    if (!removed) return false;

    b.serviceCount = b.serviceReasons.length;
    b.serviceCard = b.serviceCount > 0;
    b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(sId);
    if (!saveQuietly) {
      this.save('請假自動取消遲到愛班卡');
      this._triggerBehaviorCardsCloudPush();
    }
    return true;
  }

  // v132/v136：確保今日遲到學生自動派發 1 張「日期 遲到」愛班卡（同日不重複，核銷後不重派；若為請假則自動取消）
  ensureLateAttendanceServiceCard(studentId, dateStr = null, { saveQuietly = false, forceIfManual = false } = {}) {
    const today = dateStr || getTodayDateString();
    const student = this.data.students.find(s => String(s.id) === String(studentId) || String(s.seatNo) === String(studentId));
    if (!student) return false;
    const sId = student.id;
    const seatNo = student.seatNo;
    const att = (this.data.attendance && this.data.attendance[today] && (this.data.attendance[today][sId] || this.data.attendance[today][seatNo])) || null;
    if (!att) return false;

    // 若當日為請假狀態，自動取消當日遲到愛班卡
    if (att.status === 'leave' || att.status === '請假' || Boolean(att.leaveType)) {
      return this.removeAutoLateServiceCardForDate(sId, today, { saveQuietly });
    }
    if (att.status !== 'late') return false;

    if (!this.data.behaviorCards) this.data.behaviorCards = {};
    if (!this.data.behaviorCards[sId]) {
      this.data.behaviorCards[sId] = { reflectionCount: 0, serviceCount: 0, reflectionReasons: [], serviceReasons: [], dismissedHwCards: {}, dismissedLateDates: {} };
    }
    const b = this.data.behaviorCards[sId];
    if (!Array.isArray(b.serviceReasons)) b.serviceReasons = [];
    if (!b.dismissedLateDates || typeof b.dismissedLateDates !== 'object') b.dismissedLateDates = {};

    if (forceIfManual && b.dismissedLateDates[today]) {
      delete b.dismissedLateDates[today];
    }

    // 若導師已核銷當日遲到愛班卡，則不重複自動派發
    if (b.dismissedLateDates[today]) return false;

    const lateReason = this.formatLateServiceReason(today);
    const existingTodayLate = b.serviceReasons.find(r => r && r.date === today && (r.isAutoLate || String(r.text || '').includes('遲到')));
    if (existingTodayLate) {
      // 若為舊版未含日期的「遲到」，順便補上日期格式（例如 12/17 遲到）
      if (String(existingTodayLate.text || '').trim() === '遲到') {
        existingTodayLate.text = lateReason;
        existingTodayLate.isAutoLate = true;
        b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
        if (!saveQuietly) this.save();
        return true;
      }
      return false;
    }

    this.addServiceCard(sId, lateReason, { date: today, isAutoLate: true, skipSave: saveQuietly });
    return true;
  }

  // v132/v136：同步全班今日遲到自動派發愛班卡＆請假自動取消遲到愛班卡（支援跨裝置同步後自動對齊）
  syncAllLateServiceCards({ dateStr = null, saveQuietly = true } = {}) {
    const today = dateStr || getTodayDateString();
    let changed = false;
    (this.data.students || []).forEach(st => {
      if (this.ensureLateAttendanceServiceCard(st.id, today, { saveQuietly: true })) {
        changed = true;
      }
    });
    if (changed && !saveQuietly) {
      this.save();
    } else if (changed && saveQuietly) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); } catch (_) {}
    }
    return changed;
  }

  // v132/v143：一次派發多張卡牌（支援自省卡 / 愛班卡 / 提醒單，一次可派 1~10 張給多位學生；批次原子儲存並立即同步雲端）
  issueBehaviorCardsBatch(studentIds, { type = 'reflection', reason = '', targetCount = 50, quantity = 1 } = {}) {
    const qty = Math.min(10, Math.max(1, parseInt(quantity, 10) || 1));
    const ids = Array.isArray(studentIds) ? studentIds : [studentIds];
    let totalIssued = 0;
    ids.forEach(rawId => {
      const student = this.data.students.find(s => String(s.id) === String(rawId) || String(s.seatNo) === String(rawId));
      if (!student) return;
      const sid = student.id;
      for (let i = 0; i < qty; i++) {
        if (type === 'reflection') {
          this.addReflectionCard(sid, reason || '常規違規', { skipSave: true });
        } else if (type === 'service') {
          this.addServiceCard(sid, reason || '愛班服務', { skipSave: true });
        } else if (type === 'reminder') {
          this.addReminderSlip(sid, { reason: reason || '常規提醒', content: reason || '常規提醒', targetCount, skipSave: true });
        }
        totalIssued++;
      }
    });
    if (totalIssued > 0) {
      this.save(`派發行為卡牌 (${type} × ${totalIssued})`);
      this._triggerBehaviorCardsCloudPush();
    }
    return { studentCount: ids.length, quantity: qty, totalIssued };
  }

  // 導師手動移除愛班卡一張（由最新一筆移除）
  removeServiceCardOne(studentId) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards || !this.data.behaviorCards[canonId]) return 0;
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.serviceReasons)) b.serviceReasons = [];
    if (!b.dismissedLateDates || typeof b.dismissedLateDates !== 'object') b.dismissedLateDates = {};
    if (b.serviceReasons.length > 0) {
      const removed = b.serviceReasons.pop();
      this._recordDeletedBehaviorCard(b, removed);
      if (removed && removed.date && (removed.isAutoLate || String(removed.text || '').includes('遲到'))) {
        b.dismissedLateDates[removed.date] = true;
      }
    }
    b.serviceCount = b.serviceReasons.length;
    b.serviceCard = b.serviceCount > 0;
    b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    this.save('移除愛班卡');
    this._triggerBehaviorCardsCloudPush();
    return b.serviceCount;
  }

  // 導師手動指定索引移除特定愛班卡
  removeServiceReasonByIndex(studentId, index) {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards || !this.data.behaviorCards[canonId]) return 0;
    const b = this.data.behaviorCards[canonId];
    if (!Array.isArray(b.serviceReasons)) b.serviceReasons = [];
    if (!b.dismissedLateDates || typeof b.dismissedLateDates !== 'object') b.dismissedLateDates = {};
    if (index >= 0 && index < b.serviceReasons.length) {
      const [removed] = b.serviceReasons.splice(index, 1);
      this._recordDeletedBehaviorCard(b, removed);
      if (removed && removed.date && (removed.isAutoLate || String(removed.text || '').includes('遲到'))) {
        b.dismissedLateDates[removed.date] = true;
      }
    }
    b.serviceCount = b.serviceReasons.length;
    b.serviceCard = b.serviceCount > 0;
    b.serviceReason = b.serviceReasons.map(r => r.text).join('、');
    this._touchBehaviorCardTimestamp(canonId);
    this.save('核銷愛班卡');
    this._triggerBehaviorCardsCloudPush();
    return b.serviceCount;
  }

  pardonStudent(studentId, type = "all") {
    const canonId = this._resolveBehaviorCardStudentId(studentId);
    if (!this.data.behaviorCards || !this.data.behaviorCards[canonId]) return;
    const b = this.data.behaviorCards[canonId];
    if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') b.dismissedHwCards = {};
    if (type === 'all' || type === 'reflection') {
      if (Array.isArray(b.reflectionReasons)) {
        b.reflectionReasons.forEach(r => {
          this._recordDeletedBehaviorCard(b, r);
          if (r && r.isAutoHw && r.hwId) {
            b.dismissedHwCards[String(r.hwId)] = true;
          }
        });
      }
      b.reflectionCount = 0;
      b.reflectionCard = false;
      b.reflectionReason = "";
      b.reflectionReasons = [];
    }
    if (type === 'all' || type === 'service') {
      if (!b.dismissedLateDates || typeof b.dismissedLateDates !== 'object') b.dismissedLateDates = {};
      if (Array.isArray(b.serviceReasons)) {
        b.serviceReasons.forEach(r => {
          this._recordDeletedBehaviorCard(b, r);
          if (r && r.date && (r.isAutoLate || String(r.text || '').includes('遲到'))) {
            b.dismissedLateDates[r.date] = true;
          }
        });
      }
      b.serviceCount = 0;
      b.serviceCard = false;
      b.serviceReason = "";
      b.serviceReasons = [];
    }
    if (type === 'all' || type === 'reminder') {
      if (Array.isArray(b.reminderSlips)) {
        b.reminderSlips.forEach(s => { if (s) s.status = 'completed'; });
      }
      b.reminderCount = 0;
    }
    this._touchBehaviorCardTimestamp(canonId);
    this.save('特赦行為卡牌');
    this._triggerBehaviorCardsCloudPush();
  }

  pardonAll(type = "all") {
    if (!this.data.behaviorCards) this.data.behaviorCards = {};
    this.data.students.forEach(st => {
      const b = this.data.behaviorCards[st.id] || (this.data.behaviorCards[st.id] = {});
      if (!b.dismissedHwCards || typeof b.dismissedHwCards !== 'object') b.dismissedHwCards = {};
      if (type === 'all' || type === 'reflection') {
        if (Array.isArray(b.reflectionReasons)) {
          b.reflectionReasons.forEach(r => {
            this._recordDeletedBehaviorCard(b, r);
            if (r && r.isAutoHw && r.hwId) {
              b.dismissedHwCards[String(r.hwId)] = true;
            }
          });
        }
        b.reflectionCount = 0;
        b.reflectionCard = false;
        b.reflectionReason = "";
        b.reflectionReasons = [];
      }
      if (type === 'all' || type === 'service') {
        if (!b.dismissedLateDates || typeof b.dismissedLateDates !== 'object') b.dismissedLateDates = {};
        if (Array.isArray(b.serviceReasons)) {
          b.serviceReasons.forEach(r => {
            this._recordDeletedBehaviorCard(b, r);
            if (r && r.date && (r.isAutoLate || String(r.text || '').includes('遲到'))) {
              b.dismissedLateDates[r.date] = true;
            }
          });
        }
        b.serviceCount = 0;
        b.serviceCard = false;
        b.serviceReason = "";
        b.serviceReasons = [];
      }
      if (type === 'all' || type === 'reminder') {
        if (Array.isArray(b.reminderSlips)) {
          b.reminderSlips.forEach(s => { if (s) s.status = 'completed'; });
        }
        b.reminderCount = 0;
      }
      this._touchBehaviorCardTimestamp(st.id);
    });
    this.save('全班特赦行為卡牌');
    this._triggerBehaviorCardsCloudPush();
  }

  // 相容舊函式
  setReflectionCard(studentId, active, reason = "") {
    if (active) {
      this.addReflectionCard(studentId, reason);
    } else {
      this.pardonStudent(studentId, 'reflection');
    }
  }

  setServiceCard(studentId, active, reason = "") {
    if (active) {
      this.addServiceCard(studentId, reason);
    } else {
      this.pardonStudent(studentId, 'service');
    }
  }

  setTrafficOverride(studentId, overrideLight) {
    if (!this.data.trafficOverrides) this.data.trafficOverrides = {};
    if (overrideLight === null || overrideLight === 'auto') {
      delete this.data.trafficOverrides[studentId];
    } else {
      this.data.trafficOverrides[studentId] = overrideLight;
    }
    this.save();
  }

  evaluateTrafficStatus(studentId) {
    const student = this.data.students.find(s => s.id === studentId || s.seatNo === studentId);
    if (!student) return null;
    const sId = student.id;
    const seatNo = student.seatNo;
    const today = getTodayDateString();
    const att = (this.data.attendance[today] && (this.data.attendance[today][sId] || this.data.attendance[today][seatNo])) || null;

    // 1. 若今日請假：定為請假，則嚴格豁免！絕不頒發愛班卡與自省卡
    if (att && (att.status === 'leave' || att.status === '請假' || Boolean(att.leaveType))) {
      return {
        student,
        light: 'leave',
        label: '🏖️ 請假在府',
        shortReason: '今日請假',
        badgeClass: 'badge-leave',
        cardClass: 'border-slate-300 bg-slate-100/90 text-slate-500',
        desc: '今日告假休養中，免查下課通行',
        hasReflection: false,
        reflectionCount: 0,
        reflectionReason: '',
        hasService: false,
        serviceCount: 0,
        serviceReason: '',
        missingList: [],
        revisionList: [],
        lateList: [],
        isLate: false
      };
    }

    // 2. 自省卡與愛班服務累計判定
    // 自省卡：作業未交自動新增（一項未交自動新增1張，標示哪項作業；當日請假嚴格豁免）＋ 導師手動控制
    const bCard = (this.data.behaviorCards && (this.data.behaviorCards[sId] || this.data.behaviorCards[seatNo])) || {};
    const reflectionCount = this.getReflectionCount(sId);
    const hasReflection = reflectionCount > 0;
    const reflectionReason = bCard.reflectionReason || (bCard.reflectionReasons ? bCard.reflectionReasons.map(r => r.text).join('、') : '');

    // 愛班卡：系統判定打卡遲到自動加入（事由直接為「遲到」）＋ 導師手動控制兩種，實體儲存於 behaviorCards
    const isLateCheckIn = !!(att && att.status === 'late');
    const serviceCount = this.getServiceCount(sId);
    const hasService = serviceCount > 0;
    const serviceReason = bCard.serviceReason || (hasService ? '遲到' : '');

    // 2.5 常規提醒單判定 (常規問題提醒書寫，如聽寫簽名未交*50次)
    const pendingSlips = (Array.isArray(bCard.reminderSlips) ? bCard.reminderSlips : []).filter(s => s && s.status === 'pending');
    const reminderCount = pendingSlips.length;
    const hasReminder = reminderCount > 0;
    const reminderReason = pendingSlips.map(s => `${s.content || s.reason}*${s.targetCount}次`).join('、');

    // 3. 檢查各項作業繳交情形 (v151：支援字串／物件狀態與雙鍵對齊；凡未繳交即使無自省卡也一律亮 🔴 紅燈！)
    const missingList = [];
    const revisionList = [];
    const lateList = [];

    const readHwStatusForStudent = (hw) => {
      if (!hw || !hw.records || typeof hw.records !== 'object') return 'submitted';
      const extract = (v) => {
        if (v === undefined || v === null) return null;
        if (typeof v === 'string') return v;
        if (typeof v === 'object' && typeof v.status === 'string') return v.status;
        return null;
      };
      const byId = extract(hw.records[sId]);
      const byIdStr = extract(hw.records[String(sId)]);
      const bySeat = (seatNo !== undefined && seatNo !== null && String(seatNo) !== String(sId)) ? extract(hw.records[seatNo]) : null;
      const bySeatStr = (seatNo !== undefined && seatNo !== null && String(seatNo) !== String(sId)) ? extract(hw.records[String(seatNo)]) : null;
      const candidates = [byId, byIdStr, bySeat, bySeatStr].filter(Boolean);
      if (candidates.length === 0) {
        const defaultRec = (hw.records && (hw.records[sId] !== undefined ? hw.records[sId] : hw.records[seatNo])) || 'submitted';
        return typeof defaultRec === 'string' ? defaultRec : 'submitted';
      }
      // 若同生 id 與 seatNo 雙鍵並存且任一鍵被明確標記為 pending/missing/revision，以待處理狀態為準防舊預設遮蔽
      if (candidates.includes('pending')) return 'pending';
      if (candidates.includes('missing')) return 'missing';
      if (candidates.includes('revision')) return 'revision';
      return candidates[0];
    };

    (this.data.homework || []).forEach(hw => {
      if (!hw) return;
      // 依使用者指示：下課紅綠燈的統計排除尚未點收之未來時間作業；
      // 但若導師已開始點收（有人已交）並明確將該生標記為「未交 (pending)」或「需訂正 (revision)」，即使日期為下個上課日仍須如實亮紅燈／黃燈！
      const isFuture = (hw.dueDate && hw.dueDate > today) || (!hw.dueDate && hw.date && hw.date > today);
      const rec = readHwStatusForStudent(hw);
      if (isFuture) {
        const hasExplicitGrading = Boolean(hw._defaultSubmittedMigratedV114 || Object.values(hw.records || {}).some(v => {
          const stVal = typeof v === 'string' ? v : (v && v.status);
          return stVal === 'submitted' || stVal === 'excellent' || stVal === 'late' || stVal === 'revision';
        }));
        if (!hasExplicitGrading) return;
        if (rec !== 'pending' && rec !== 'missing' && rec !== 'revision') return;
      }

      if (rec === 'pending' || rec === 'missing') {
        const hwDate = hw.dueDate || hw.date || today;
        const isOnLeave = this.isStudentOnLeaveOnDate(student, hwDate) ||
                          this.isStudentOnLeaveOnDate(student, hw.date) ||
                          this.isStudentOnLeaveOnDate(student, hw.dueDate);
        // ★ v116/v151：作業已全面預設為「準時已繳交」，凡導師明確標記為「未交」者（無論是否派自省卡），僅豁免「已請假」學生，
        // 不再因學生尚未打卡（例如晨間到校前或忘記打卡）而被下課紅綠燈隱藏！一律列為 🔴 紅燈！ ★
        if (!isOnLeave) {
          missingList.push(hw);
        }
      } else if (rec === 'revision') {
        revisionList.push(hw);
      } else if (rec === 'late') {
        lateList.push(hw);
      }
    });

    const getShortHwName = (hw) => {
      if (!hw) return '作業';
      if (hw.presetName) return hw.presetName;
      const t = hw.title || '';
      if (t.includes('國語習作') || t.includes('國習')) return '國習';
      if (t.includes('造詞')) return '造詞';
      if (t.includes('生字')) return '生字本';
      if (t.includes('圈詞')) return '圈詞';
      if (t.includes('數學習作') || t.includes('數習')) return '數習';
      if (t.includes('數練') || t.includes('隨堂練習')) return '數練';
      if (t.includes('數作')) return '數作';
      if (t.includes('自然') || t.includes('自習')) return '自習';
      if (t.includes('社會') || t.includes('社習')) return '社習';
      if (t.includes('聯絡簿')) return '聯絡簿';
      return t.length > 5 ? t.slice(0, 4) : t;
    };

    // 老師手動覆寫判斷
    const override = this.data.trafficOverrides && (this.data.trafficOverrides[sId] || this.data.trafficOverrides[seatNo]);
    if (override && override !== 'auto') {
      const isGreen = override === 'green';
      const isYellow = override === 'yellow';
      return {
        student,
        light: override,
        label: isGreen ? '🟢 准許下課' : isYellow ? '🟡 待訂正 (特准)' : '🔴 座位自省 (特准)',
        shortReason: isGreen ? '' : (isYellow ? '導師指定暫緩' : '導師指定自省'),
        badgeClass: isGreen ? 'badge-present' : isYellow ? 'badge-late' : 'badge-leave',
        cardClass: isGreen ? 'traffic-card-green' : isYellow ? 'traffic-card-yellow' : 'traffic-card-red',
        desc: isGreen ? '👑 導師手動特赦准予通行下課！' : (isYellow ? '⚠️ 導師指定暫緩放行' : '🛑 導師指定座位自省'),
        hasReflection,
        reflectionCount,
        reflectionReason,
        hasService,
        serviceCount,
        serviceReason,
        hasReminder,
        reminderCount,
        reminderReason,
        reminderSlips: bCard.reminderSlips || [],
        pendingReminderSlips: pendingSlips,
        missingList,
        revisionList,
        lateList,
        isLate: isLateCheckIn,
        isOverridden: true
      };
    }

    // 依 v132 規則嚴格判定：
    // A. 作業未繳交 -> 🔴 紅燈（無法下課，進駐 ① 任務加油站）
    if (missingList.length > 0) {
      const reasons = [];
      reasons.push(...missingList.map(h => `作業未交（${h.title || h.presetName || '日常作業'}）`));
      if (hasReminder) {
        reasons.push(...pendingSlips.map(s => `提醒單待寫（${s.content || s.reason}*${s.targetCount}次）`));
      }
      if (hasService) {
        reasons.push(`愛班卡×${serviceCount}`);
      }
      if (hasReflection) {
        reasons.push(`自省卡×${reflectionCount}`);
      }
      const shortReason = reasons.join('、');

      return {
        student,
        light: 'red',
        label: `🔴 紅燈 (${shortReason})`,
        shortReason,
        badgeClass: 'badge-leave',
        cardClass: 'traffic-card-red',
        desc: `🛑 無法下課原因：${shortReason}`,
        hasReflection,
        reflectionCount,
        reflectionReason,
        hasService,
        serviceCount,
        serviceReason,
        hasReminder,
        reminderCount,
        reminderReason,
        reminderSlips: bCard.reminderSlips || [],
        pendingReminderSlips: pendingSlips,
        missingList,
        revisionList,
        lateList,
        isLate: isLateCheckIn
      };
    }

    // B. v132：待訂正作業、或有提醒單、或有愛班卡、或有自省卡 -> 🟡 黃燈（無法下課，依序前往加油站➔提醒單➔愛班卡➔自省卡）
    if (revisionList.length > 0 || hasReminder || hasService || hasReflection) {
      const yellowReasons = [];
      if (revisionList.length > 0) {
        yellowReasons.push(...revisionList.map(h => `${getShortHwName(h)}訂正未繳交`));
      }
      if (hasReminder) {
        yellowReasons.push(...pendingSlips.map(s => `提醒單（${s.content || s.reason}*${s.targetCount}次）`));
      }
      if (hasService) {
        const srvDetail = (bCard.serviceReasons && bCard.serviceReasons.length > 0)
          ? bCard.serviceReasons.map(r => r.text).join('、')
          : (serviceReason || '愛班服務');
        yellowReasons.push(`愛班卡×${serviceCount}（${srvDetail}）`);
      }
      if (hasReflection) {
        const refDetail = (bCard.reflectionReasons && bCard.reflectionReasons.length > 0)
          ? bCard.reflectionReasons.map(r => r.text).join('、')
          : (reflectionReason || '靜心自省');
        yellowReasons.push(`自省卡×${reflectionCount}（${refDetail}）`);
      }
      const shortReason = yellowReasons.join('、');
      return {
        student,
        light: 'yellow',
        label: `🟡 黃燈 (${shortReason})`,
        shortReason,
        badgeClass: 'badge-late',
        cardClass: 'traffic-card-yellow',
        desc: `⚠️ 無法下課原因：${shortReason}，完成任務後即可回到草地玩耍！`,
        hasReflection,
        reflectionCount,
        reflectionReason,
        hasService,
        serviceCount,
        serviceReason,
        hasReminder,
        reminderCount,
        reminderReason,
        reminderSlips: bCard.reminderSlips || [],
        pendingReminderSlips: pendingSlips,
        missingList: [],
        revisionList,
        lateList,
        isLate: isLateCheckIn
      };
    }

    // C. 綠燈 (可以下課)
    return {
      student,
      light: 'green',
      label: '🟢 准許下課',
      shortReason: '',
      badgeClass: 'badge-present',
      cardClass: 'traffic-card-green',
      desc: '✨ 作業全齊・表現優良，准予暢行王國！',
      hasReflection: false,
      reflectionCount: 0,
      reflectionReason: '',
      hasService,
      serviceCount,
      serviceReason,
      hasReminder: false,
      reminderCount: 0,
      reminderReason: '',
      reminderSlips: bCard.reminderSlips || [],
      pendingReminderSlips: [],
      missingList: [],
      revisionList,
      lateList,
      isLate: isLateCheckIn
    };
  }

  // v125：取得與切換班級萌寵公園節日主題（支援雲端與 localStorage 持久化）
  getZooHolidayTheme() {
    const saved = this.data && this.data.zooHolidayTheme;
    if (saved && ZOO_HOLIDAY_THEMES[saved]) return saved;
    return 'sunny';
  }

  setZooHolidayTheme(themeKey) {
    const key = ZOO_HOLIDAY_THEMES[themeKey] ? themeKey : 'sunny';
    if (!this.data) return ZOO_HOLIDAY_THEMES.sunny;
    this.data.zooHolidayTheme = key;
    this.save();
    return ZOO_HOLIDAY_THEMES[key];
  }
}

const store = new KingdomStore();

// ============================================================================
// 4. 可愛守護動物狀態計算與 SVG 圖繪渲染器 (v119 進化制：每 200 點進化一階，上限 1000 點滿級 MAX)
// ============================================================================
function getAnimalStatus(animalType, lifetimePoints = 0) {
  let key = (animalType || 'lion').toLowerCase();
  if (key === 'dragon') key = 'lion';
  if (key === 'unicorn') key = 'rabbit';
  const def = ANIMAL_DEFINITIONS[key] || ANIMAL_DEFINITIONS.lion;
  const rawPts = Math.max(0, parseInt(lifetimePoints, 10) || 0);
  const pts = Math.min(PET_MAX_POINTS, rawPts);
  const maxStageIdx = def.stages.length - 1;

  let stageIndex = 0;
  for (let i = maxStageIdx; i >= 0; i--) {
    if (pts >= def.stages[i].min) {
      stageIndex = i;
      break;
    }
  }

  const currentStage = def.stages[stageIndex];
  const nextStage = def.stages[stageIndex + 1] || null;
  const prevPoints = currentStage.min;

  let progressPct = 100;
  if (nextStage) {
    const range = nextStage.min - prevPoints;
    const currentInRange = pts - prevPoints;
    progressPct = Math.min(100, Math.max(0, Math.round((currentInRange / range) * 100)));
  }
  const totalProgressPct = Math.min(100, Math.max(0, Math.round((pts / PET_MAX_POINTS) * 100)));
  const isMaxed = rawPts >= PET_MAX_POINTS;

  return {
    animalKey: key,
    animalName: def.name,
    animalIcon: def.icon,
    animalColor: def.color,
    stageIndex, // 0 to 5 (每 200 點進一階，1000 點滿級)
    stageCount: def.stages.length,
    evolutionStep: PET_EVOLUTION_STEP,
    maxPoints: PET_MAX_POINTS,
    stageTitle: currentStage.title,
    stageIcon: currentStage.icon,
    stageDesc: currentStage.desc,
    currentPoints: pts,
    rawPoints: rawPts,
    nextThreshold: nextStage ? nextStage.min : null,
    pointsToNext: nextStage ? Math.max(0, nextStage.min - pts) : 0,
    progressPct,
    progressPercent: progressPct,
    totalProgressPct,
    isMaxed,
    isGolden: stageIndex >= maxStageIdx
  };
}

// 相容舊函式
function getPetStatus(petType, points) {
  return getAnimalStatus(petType, points);
}

let _animalSvgGradCounter = 0;

function renderAnimalSVG(animalKey, stage = 0, options = {}) {
  let key = (animalKey || 'lion').toLowerCase();
  if (key === 'dragon') key = 'lion';
  if (key === 'unicorn') key = 'rabbit';

  const stageNum = Math.min(5, Math.max(0, parseInt(stage, 10) || 0));
  const opts = (options && typeof options === 'object') ? options : {};
  const holidayTheme = (opts.holidayTheme && ZOO_HOLIDAY_THEMES[opts.holidayTheme]) ? opts.holidayTheme : '';
  const transparentBg = !!opts.transparentBg;
  const isBaby = stageNum === 0;
  const isElite = stageNum === 4;
  const isGolden = stageNum >= 5;
  _animalSvgGradCounter = (_animalSvgGradCounter + 1) % 1000000;
  const gid = `${key}_s${stageNum}_${_animalSvgGradCounter}`;

  // 基礎毛色表（隨進化階段進階：寶寶偏粉嫩柔和 ➔ 中階鮮明亮麗 ➔ 四階星光藍紫炫光 ➔ 五階璀璨純金傳說）
  const colorMap = {
    lion:    { base: '#f59e0b', dark: '#92400e', light: '#fef3c7', baby: '#fcd34d', accent: '#ef4444', mane: '#b45309' },
    dog:     { base: '#f97316', dark: '#9a3412', light: '#ffedd5', baby: '#fdba74', accent: '#dc2626', mane: '#ea580c' },
    cat:     { base: '#a855f7', dark: '#6b21a8', light: '#f3e8ff', baby: '#d8b4fe', accent: '#ec4899', mane: '#7e22ce' },
    rabbit:  { base: '#ec4899', dark: '#9d174d', light: '#fce7f3', baby: '#f9a8d4', accent: '#3b82f6', mane: '#db2777' },
    bear:    { base: '#a16207', dark: '#5c3409', light: '#fef3c7', baby: '#d97706', accent: '#059669', mane: '#78350f' },
    penguin: { base: '#0284c7', dark: '#075985', light: '#e0f2fe', baby: '#7dd3fc', accent: '#f59e0b', mane: '#0369a1' },
    owl:     { base: '#0d9488', dark: '#115e59', light: '#ccfbf1', baby: '#5eead4', accent: '#eab308', mane: '#0f766e' },
    fox:     { base: '#ea580c', dark: '#9a3412', light: '#ffedd5', baby: '#fb923c', accent: '#6366f1', mane: '#c2410c' },
    hamster: { base: '#eab308', dark: '#a16207', light: '#fef9c3', baby: '#fde047', accent: '#f43f5e', mane: '#ca8a04' }
  };

  const basePal = colorMap[key] || colorMap.lion;
  let pal;
  if (isGolden) {
    pal = { base: '#f59e0b', dark: '#78350f', light: '#fef9c3', accent: '#dc2626', mane: '#d97706', glow: '#fde047' };
  } else if (isElite) {
    pal = { base: '#6366f1', dark: '#312e81', light: '#e0e7ff', accent: '#38bdf8', mane: '#4338ca', glow: '#7dd3fc' };
  } else if (isBaby) {
    pal = { base: basePal.baby, dark: basePal.dark, light: '#fffdf7', accent: '#f472b6', mane: basePal.base, glow: '#fce7f3' };
  } else {
    pal = { ...basePal, glow: basePal.light };
  }

  // ------------------------------------------------------------
  // 1. 階段專屬「背景氣場與光環」(Stage 0~5 一眼分明)
  // ------------------------------------------------------------
  let bgLayer = '';
  if (stageNum === 0) {
    // 階段 0：粉嫩寶寶暖窩背景
    bgLayer = `
      <circle cx="80" cy="84" r="64" fill="#fff1f2" stroke="#fbcfe8" stroke-width="2.5" stroke-dasharray="4,4" />
      <circle cx="34" cy="40" r="4" fill="#f9a8d4" opacity="0.7" />
      <circle cx="128" cy="44" r="3.5" fill="#fde047" opacity="0.8" />
    `;
  } else if (stageNum === 1) {
    // 階段 1：清新草地探險光暈
    bgLayer = `
      <circle cx="80" cy="80" r="66" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="2.5" />
      <ellipse cx="80" cy="138" rx="46" ry="10" fill="#a7f3d0" opacity="0.85" />
      <path d="M26 128 Q32 114 38 128" stroke="#10b981" stroke-width="3" fill="none" stroke-linecap="round" />
      <path d="M122 128 Q128 114 134 128" stroke="#10b981" stroke-width="3" fill="none" stroke-linecap="round" />
    `;
  } else if (stageNum === 2) {
    // 階段 2：疾風天藍氣流背景
    bgLayer = `
      <circle cx="80" cy="80" r="68" fill="#eff6ff" stroke="#60a5fa" stroke-width="3" />
      <path d="M16 62 Q42 52 54 60" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75" />
      <path d="M106 60 Q124 52 144 62" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75" />
      <path d="M22 112 Q44 106 58 114" stroke="#60a5fa" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.65" />
      <path d="M102 114 Q120 106 138 112" stroke="#60a5fa" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.65" />
    `;
  } else if (stageNum === 3) {
    // 階段 3：烈焰戰士燃燒光環＋火焰齒輪陣
    bgLayer = `
      <circle cx="80" cy="80" r="72" fill="#fff7ed" stroke="#f97316" stroke-width="3.5" />
      <circle cx="80" cy="80" r="64" fill="none" stroke="#ef4444" stroke-width="2" stroke-dasharray="8,5" opacity="0.75" />
      <path d="M22 96 Q14 74 30 62 Q24 80 34 88 Z" fill="#fb923c" opacity="0.85" />
      <path d="M138 96 Q146 74 130 62 Q136 80 126 88 Z" fill="#fb923c" opacity="0.85" />
      <path d="M36 44 L40 32 L45 42 Z" fill="#ef4444" opacity="0.85" />
      <path d="M124 44 L120 32 L115 42 Z" fill="#ef4444" opacity="0.85" />
    `;
  } else if (stageNum === 4) {
    // 階段 4：星穹藍紫聖靈光輪＋星辰軌道
    bgLayer = `
      <circle cx="80" cy="80" r="74" fill="url(#starBg_${gid})" stroke="#38bdf8" stroke-width="3" />
      <ellipse cx="80" cy="84" rx="70" ry="26" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="5,4" transform="rotate(-18 80 84)" opacity="0.85" />
      <ellipse cx="80" cy="84" rx="70" ry="26" fill="none" stroke="#c084fc" stroke-width="1.8" stroke-dasharray="4,5" transform="rotate(18 80 84)" opacity="0.75" />
      <path d="M24 34 L27 40 L33 43 L27 46 L24 52 L21 46 L15 43 L21 40 Z" fill="#fef08a" />
      <path d="M136 34 L139 40 L145 43 L139 46 L136 52 L133 46 L127 43 L133 40 Z" fill="#7dd3fc" />
    `;
  } else {
    // 階段 5 (MAX)：太陽輻射聖光＋雙重純金神聖魔法陣
    bgLayer = `
      <circle cx="80" cy="80" r="76" fill="url(#goldBg_${gid})" stroke="#f59e0b" stroke-width="3.5" />
      <g stroke="#fbbf24" stroke-width="2.5" opacity="0.7">
        <line x1="80" y1="4" x2="80" y2="18" /><line x1="80" y1="142" x2="80" y2="156" />
        <line x1="4" y1="80" x2="18" y2="80" /><line x1="142" y1="80" x2="156" y2="80" />
        <line x1="26" y1="26" x2="36" y2="36" /><line x1="124" y1="124" x2="134" y2="134" />
        <line x1="134" y1="26" x2="124" y2="36" /><line x1="36" y1="124" x2="26" y2="134" />
      </g>
      <circle cx="80" cy="80" r="70" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="6,3" />
      <circle cx="80" cy="80" r="63" fill="none" stroke="#fde047" stroke-width="1.8" />
    `;
  }

  // ------------------------------------------------------------
  // 2. 階段專屬「背部羽翼／披風／進化尾焰」(Stage 2 開始顯著長出！)
  // ------------------------------------------------------------
  let backLayer = '';
  if (stageNum === 2) {
    // 二階：飄逸英雄披風＋動物尾巴開始變大
    backLayer = `
      <path d="M48 96 L24 134 Q54 128 80 132 Q106 128 136 134 L112 96 Z" fill="${pal.accent}" stroke="${pal.dark}" stroke-width="2.2" opacity="0.9" />
    `;
  } else if (stageNum === 3) {
    // 三階：雙翼光能烈焰翅＋王者紅披風
    backLayer = `
      <path d="M46 92 L16 138 Q50 132 80 136 Q110 132 144 138 L114 92 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2.2" />
      <path d="M46 84 C16 66 8 44 26 38 C32 54 44 58 54 68 Z" fill="#fb923c" stroke="#c2410c" stroke-width="2" />
      <path d="M114 84 C144 66 152 44 134 38 C128 54 116 58 106 68 Z" fill="#fb923c" stroke="#c2410c" stroke-width="2" />
      <path d="M44 92 C20 84 14 70 28 66 C34 74 44 76 52 82 Z" fill="#fde047" stroke="#d97706" stroke-width="1.5" />
      <path d="M116 92 C140 84 146 70 132 66 C126 74 116 76 108 82 Z" fill="#fde047" stroke="#d97706" stroke-width="1.5" />
    `;
  } else if (stageNum === 4) {
    // 四階：大型星穹水晶羽翼＋星雲藍紫披風
    backLayer = `
      <path d="M44 92 L18 142 Q52 134 80 140 Q108 134 142 142 L116 92 Z" fill="#4f46e5" stroke="#312e81" stroke-width="2.2" />
      <path d="M48 82 C10 56 4 28 24 24 C34 42 46 50 58 64 Z" fill="url(#wingBlue_${gid})" stroke="#0284c7" stroke-width="2.2" />
      <path d="M112 82 C150 56 156 28 136 24 C126 42 114 50 102 64 Z" fill="url(#wingBlue_${gid})" stroke="#0284c7" stroke-width="2.2" />
      <path d="M46 92 C14 82 6 62 24 58 C34 68 44 72 54 80 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
      <path d="M114 92 C146 82 154 62 136 58 C126 68 116 72 106 80 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="1.8" />
    `;
  } else if (stageNum >= 5) {
    // 五階 (MAX)：超華麗純金六翼神聖鳳凰翅＋帝王金紅披風
    backLayer = `
      <path d="M42 90 L14 146 Q50 136 80 144 Q110 136 146 146 L118 90 Z" fill="#b91c1c" stroke="#f59e0b" stroke-width="2.8" />
      <path d="M48 76 C8 46 2 18 22 14 C34 34 48 44 60 60 Z" fill="url(#wingGold_${gid})" stroke="#b45309" stroke-width="2.2" />
      <path d="M112 76 C152 46 158 18 138 14 C126 34 112 44 100 60 Z" fill="url(#wingGold_${gid})" stroke="#b45309" stroke-width="2.2" />
      <path d="M46 88 C10 74 4 50 24 46 C34 58 46 66 56 76 Z" fill="#fef08a" stroke="#d97706" stroke-width="2" />
      <path d="M114 88 C150 74 156 50 136 46 C126 58 114 66 104 76 Z" fill="#fef08a" stroke="#d97706" stroke-width="2" />
      <path d="M48 100 C18 98 12 80 28 76 C38 84 46 88 54 94 Z" fill="#fde047" stroke="#b45309" stroke-width="1.8" />
      <path d="M112 100 C142 98 148 80 132 76 C122 84 114 88 106 94 Z" fill="#fde047" stroke="#b45309" stroke-width="1.8" />
    `;
  }

  // 動物專屬「進化尾巴／鬃毛／特徵加強」
  let speciesEvoBack = '';
  if (key === 'fox' && stageNum >= 2) {
    // 靈狐尾巴逐階增殖：2階雙尾 ➔ 3階三尾 ➔ 4階五尾 ➔ 5階黃金九尾感！
    const tailColor = isGolden ? '#fbbf24' : (isElite ? '#818cf8' : '#ea580c');
    speciesEvoBack += `<path d="M108 112 Q144 96 138 72 Q122 84 108 100 Z" fill="${tailColor}" stroke="${pal.dark}" stroke-width="2" /><circle cx="136" cy="76" r="6" fill="#ffffff" />`;
    if (stageNum >= 3) {
      speciesEvoBack += `<path d="M52 112 Q16 96 22 72 Q38 84 52 100 Z" fill="${tailColor}" stroke="${pal.dark}" stroke-width="2" /><circle cx="24" cy="76" r="6" fill="#ffffff" />`;
    }
    if (stageNum >= 4) {
      speciesEvoBack += `<path d="M112 120 Q150 116 146 92 Q128 102 110 112 Z" fill="${pal.light}" stroke="${pal.dark}" stroke-width="1.8" />`;
      speciesEvoBack += `<path d="M48 120 Q10 116 14 92 Q32 102 50 112 Z" fill="${pal.light}" stroke="${pal.dark}" stroke-width="1.8" />`;
    }
  }

  // ------------------------------------------------------------
  // 3. 動物身體結構（Stage 0 破殼蛋寶寶 vs Stage 1~5 成長體魄＋戰甲）
  // ------------------------------------------------------------
  let bodyLayer = '';
  if (stageNum === 0) {
    // Stage 0：坐在裂紋白蛋殼裡，露出兩隻可愛小手手！
    bodyLayer = `
      <ellipse cx="80" cy="116" rx="34" ry="26" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5" />
      <path d="M46 112 L56 102 L66 114 L80 100 L94 114 L104 102 L114 112 L112 124 Q80 144 48 124 Z" fill="#fffbeb" stroke="#d97706" stroke-width="2.2" />
      <circle cx="58" cy="106" r="7" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2" />
      <circle cx="102" cy="106" r="7" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2" />
    `;
  } else {
    // Stage 1~5：站立成長小身體＋隨階段升級的服飾／戰甲
    const bodyRx = stageNum === 1 ? 24 : (stageNum === 2 ? 27 : (stageNum === 3 ? 30 : 32));
    const bodyRy = stageNum === 1 ? 22 : (stageNum === 2 ? 25 : 27);
    const bodyCy = 122;
    let outfit = '';
    if (stageNum === 1) {
      // 1 階：翠綠探險家領巾＋小葉子徽章
      outfit = `
        <path d="M58 106 Q80 120 102 106 L94 122 Q80 128 66 122 Z" fill="#10b981" stroke="#047857" stroke-width="2" />
        <circle cx="80" cy="118" r="5.5" fill="#fef08a" stroke="#d97706" stroke-width="1.5" />
      `;
    } else if (stageNum === 2) {
      // 2 階：疾風英雄紅領帶＋閃電胸徽
      outfit = `
        <path d="M54 104 Q80 118 106 104 L98 118 Q80 126 62 118 Z" fill="${pal.accent}" stroke="${pal.dark}" stroke-width="2" />
        <polygon points="81,111 75,121 80,121 78,129 86,118 81,118" fill="#fef08a" stroke="#b45309" stroke-width="1" />
      `;
    } else if (stageNum === 3) {
      // 3 階：烈焰銀紅戰士胸甲與肩甲
      outfit = `
        <path d="M50 104 Q80 116 110 104 L106 132 Q80 140 54 132 Z" fill="#e2e8f0" stroke="#475569" stroke-width="2.2" />
        <path d="M56 108 L104 108 L98 128 L80 134 L62 128 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.8" />
        <circle cx="50" cy="108" r="8" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
        <circle cx="110" cy="108" r="8" fill="#cbd5e1" stroke="#475569" stroke-width="2" />
        <polygon points="80,112 86,120 80,128 74,120" fill="#fde047" stroke="#b45309" stroke-width="1.5" />
      `;
    } else if (stageNum === 4) {
      // 4 階：星穹水晶聖甲＋星鑽胸章
      outfit = `
        <path d="M48 102 Q80 116 112 102 L108 134 Q80 142 52 134 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.2" />
        <path d="M56 108 L104 108 L98 130 L80 136 L62 130 Z" fill="#4f46e5" stroke="#312e81" stroke-width="1.8" />
        <circle cx="49" cy="107" r="9" fill="#bae6fd" stroke="#0284c7" stroke-width="2" />
        <circle cx="111" cy="107" r="9" fill="#bae6fd" stroke="#0284c7" stroke-width="2" />
        <path d="M80 112 L83 118 L89 120 L83 122 L80 128 L77 122 L71 120 L77 118 Z" fill="#fef08a" />
      `;
    } else {
      // 5 階 (MAX)：純金王者神聖鎧甲＋紅寶石星輝徽章
      outfit = `
        <path d="M46 100 Q80 116 114 100 L110 136 Q80 145 50 136 Z" fill="#fef08a" stroke="#b45309" stroke-width="2.5" />
        <path d="M55 107 L105 107 L99 131 L80 138 L61 131 Z" fill="#f59e0b" stroke="#92400e" stroke-width="2" />
        <circle cx="48" cy="106" r="10" fill="#fde047" stroke="#b45309" stroke-width="2.2" />
        <circle cx="112" cy="106" r="10" fill="#fde047" stroke="#b45309" stroke-width="2.2" />
        <polygon points="80,111 88,121 80,131 72,121" fill="#ef4444" stroke="#ffffff" stroke-width="1.5" />
      `;
    }
    bodyLayer = `
      <ellipse cx="80" cy="${bodyCy}" rx="${bodyRx}" ry="${bodyRy}" fill="url(#animGrad_${gid})" stroke="${pal.dark}" stroke-width="2.8" />
      <ellipse cx="80" cy="${bodyCy + 2}" rx="${Math.round(bodyRx * 0.6)}" ry="${Math.round(bodyRy * 0.65)}" fill="${pal.light}" opacity="0.85" />
      ${outfit}
      <ellipse cx="62" cy="142" rx="10" ry="6" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
      <ellipse cx="98" cy="142" rx="10" ry="6" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
    `;
  }

  // ------------------------------------------------------------
  // 4. 動物專屬耳朵／鬃毛／臉部（隨階段明顯長大與威風化！）
  // ------------------------------------------------------------
  let ears = '';
  let faceDetails = '';

  switch (key) {
    case 'lion': {
      // 獅子鬃毛隨進化明顯變濃密霸氣！Stage 0 無鬃毛小幼獅 ➔ Stage 1 萌芽小鬃毛 ➔ Stage 2~5 鋸齒烈焰大鬃毛！
      let maneSvg = '';
      if (stageNum === 1) {
        maneSvg = `<circle cx="80" cy="74" r="41" fill="${pal.mane}" stroke="${pal.dark}" stroke-width="2.2" stroke-dasharray="10,4" />`;
      } else if (stageNum >= 2) {
        const maneR = stageNum === 2 ? 46 : (stageNum === 3 ? 50 : 54);
        const spikes = stageNum >= 4 ? 16 : 12;
        let pts = [];
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i * Math.PI) / spikes;
          const r = i % 2 === 0 ? maneR : maneR - (stageNum >= 3 ? 9 : 6);
          pts.push(`${(80 + Math.cos(ang) * r).toFixed(1)},${(74 + Math.sin(ang) * r).toFixed(1)}`);
        }
        maneSvg = `<polygon points="${pts.join(' ')}" fill="${pal.mane}" stroke="${pal.dark}" stroke-width="2.5" stroke-linejoin="round" />`;
      }
      ears = `
        ${maneSvg}
        <circle cx="52" cy="46" r="12" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
        <circle cx="52" cy="46" r="6" fill="${pal.light}" />
        <circle cx="108" cy="46" r="12" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
        <circle cx="108" cy="46" r="6" fill="${pal.light}" />
      `;
      faceDetails = `
        <ellipse cx="80" cy="86" rx="16" ry="11" fill="${pal.light}" />
        <polygon points="75,80 85,80 80,86" fill="${pal.dark}" />
        <path d="M75 87 Q80 92 85 87" stroke="${pal.dark}" stroke-width="2" fill="none" stroke-linecap="round" />
      `;
      break;
    }
    case 'dog': {
      // 柴犬耳朵：Stage 0 軟垂萌耳 ➔ Stage 1+ 挺立帥耳
      ears = stageNum === 0 ? `
        <ellipse cx="46" cy="64" rx="11" ry="16" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" transform="rotate(24 46 64)" />
        <ellipse cx="114" cy="64" rx="11" ry="16" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" transform="rotate(-24 114 64)" />
      ` : `
        <polygon points="44,62 52,24 72,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="50,56 55,33 66,47" fill="${pal.light}" />
        <polygon points="116,62 108,24 88,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="110,56 105,33 94,47" fill="${pal.light}" />
      `;
      faceDetails = `
        <ellipse cx="64" cy="58" rx="4.5" ry="3" fill="${pal.light}" />
        <ellipse cx="96" cy="58" rx="4.5" ry="3" fill="${pal.light}" />
        <ellipse cx="80" cy="86" rx="19" ry="13" fill="${pal.light}" />
        <ellipse cx="80" cy="81" rx="6" ry="4" fill="${pal.dark}" />
        <path d="M74 86 Q80 91 86 86" stroke="${pal.dark}" stroke-width="2" fill="none" stroke-linecap="round" />
      `;
      break;
    }
    case 'cat': {
      ears = `
        <polygon points="45,62 52,25 72,50" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="50,56 54,34 66,47" fill="#f472b6" />
        <polygon points="115,62 108,25 88,50" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="110,56 106,34 94,47" fill="#f472b6" />
      `;
      faceDetails = `
        <ellipse cx="80" cy="85" rx="14" ry="9" fill="${pal.light}" />
        <polygon points="76,80 84,80 80,85" fill="#ec4899" />
        <path d="M75 86 Q80 90 85 86" stroke="${pal.dark}" stroke-width="1.8" fill="none" />
        <line x1="42" y1="81" x2="60" y2="83" stroke="${pal.dark}" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="42" y1="88" x2="60" y2="87" stroke="${pal.dark}" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="118" y1="81" x2="100" y2="83" stroke="${pal.dark}" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="118" y1="88" x2="100" y2="87" stroke="${pal.dark}" stroke-width="1.8" stroke-linecap="round"/>
      `;
      break;
    }
    case 'rabbit': {
      // 兔子耳朵：Stage 0 軟垂萌垂耳 ➔ Stage 1+ 長耳高高豎起！
      ears = stageNum === 0 ? `
        <ellipse cx="44" cy="68" rx="10" ry="22" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" transform="rotate(28 44 68)" />
        <ellipse cx="116" cy="68" rx="10" ry="22" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" transform="rotate(-28 116 68)" />
      ` : `
        <ellipse cx="60" cy="34" rx="10" ry="${stageNum >= 3 ? 30 : 25}" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" transform="rotate(-12 60 34)" />
        <ellipse cx="60" cy="34" rx="5" ry="${stageNum >= 3 ? 22 : 18}" fill="#f472b6" transform="rotate(-12 60 34)" />
        <ellipse cx="100" cy="34" rx="10" ry="${stageNum >= 3 ? 30 : 25}" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" transform="rotate(12 100 34)" />
        <ellipse cx="100" cy="34" rx="5" ry="${stageNum >= 3 ? 22 : 18}" fill="#f472b6" transform="rotate(12 100 34)" />
      `;
      faceDetails = `
        <ellipse cx="80" cy="86" rx="15" ry="11" fill="${pal.light}" />
        <polygon points="77,80 83,80 80,85" fill="#f43f5e" />
        <path d="M75 86 Q80 90 85 86" stroke="${pal.dark}" stroke-width="2" fill="none" />
      `;
      break;
    }
    case 'bear': {
      ears = `
        <circle cx="52" cy="46" r="14" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <circle cx="52" cy="46" r="7" fill="${pal.light}" />
        <circle cx="108" cy="46" r="14" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <circle cx="108" cy="46" r="7" fill="${pal.light}" />
      `;
      faceDetails = `
        <ellipse cx="80" cy="87" rx="20" ry="14" fill="${pal.light}" />
        <ellipse cx="80" cy="81" rx="7" ry="4.5" fill="${pal.dark}" />
        <path d="M75 86 Q80 91 85 86" stroke="${pal.dark}" stroke-width="2" fill="none" />
      `;
      break;
    }
    case 'penguin': {
      ears = `
        <ellipse cx="42" cy="88" rx="9" ry="22" fill="${pal.dark}" transform="rotate(24 42 88)" />
        <ellipse cx="118" cy="88" rx="9" ry="22" fill="${pal.dark}" transform="rotate(-24 118 88)" />
      `;
      faceDetails = `
        <ellipse cx="80" cy="79" rx="26" ry="26" fill="#ffffff" />
        <polygon points="74,80 86,80 80,91" fill="#f59e0b" stroke="#d97706" stroke-width="1.5" />
      `;
      break;
    }
    case 'owl': {
      const earH = stageNum >= 3 ? 20 : 28;
      ears = `
        <polygon points="48,54 54,${earH} 70,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
        <polygon points="112,54 106,${earH} 90,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
      `;
      faceDetails = `
        <circle cx="65" cy="70" r="14" fill="#ffffff" stroke="${pal.dark}" stroke-width="2" />
        <circle cx="95" cy="70" r="14" fill="#ffffff" stroke="${pal.dark}" stroke-width="2" />
        <polygon points="77,78 83,78 80,88" fill="#f59e0b" stroke="#d97706" stroke-width="1.5" />
      `;
      break;
    }
    case 'fox': {
      ears = `
        <polygon points="42,60 49,20 72,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="48,52 52,29 66,45" fill="#ffffff" />
        <polygon points="118,60 111,20 88,48" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.5" />
        <polygon points="112,52 108,29 94,45" fill="#ffffff" />
      `;
      faceDetails = `
        <polygon points="52,78 80,96 80,78" fill="#ffffff" />
        <polygon points="108,78 80,96 80,78" fill="#ffffff" />
        <ellipse cx="80" cy="81" rx="6" ry="4" fill="${pal.dark}" />
        <path d="M75 86 Q80 90 85 86" stroke="${pal.dark}" stroke-width="2" fill="none" />
      `;
      break;
    }
    case 'hamster': {
      ears = `
        <circle cx="52" cy="46" r="12" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
        <circle cx="52" cy="46" r="5.5" fill="#f472b6" />
        <circle cx="108" cy="46" r="12" fill="${pal.base}" stroke="${pal.dark}" stroke-width="2.2" />
        <circle cx="108" cy="46" r="5.5" fill="#f472b6" />
      `;
      faceDetails = `
        <ellipse cx="58" cy="83" rx="13" ry="11" fill="${pal.light}" />
        <ellipse cx="102" cy="83" rx="13" ry="11" fill="${pal.light}" />
        <ellipse cx="80" cy="80" rx="5" ry="3.5" fill="#f43f5e" />
        <path d="M76 85 Q80 89 84 85" stroke="${pal.dark}" stroke-width="2" fill="none" />
      `;
      break;
    }
  }

  // ------------------------------------------------------------
  // 5. 眼神與眉宇隨進化蛻變（寶寶水汪大眼 ➔ 戰士英氣眉 ➔ 聖靈星眸）
  // ------------------------------------------------------------
  let eyesLayer = '';
  if (stageNum === 0) {
    // 0 階：超大水汪汪雙高光寶寶眼＋奶嘴紅暈
    eyesLayer = `
      <circle cx="67" cy="70" r="5.8" fill="#1e293b" />
      <circle cx="69" cy="68" r="2.1" fill="#ffffff" />
      <circle cx="65.5" cy="72" r="1.1" fill="#ffffff" />
      <circle cx="93" cy="70" r="5.8" fill="#1e293b" />
      <circle cx="95" cy="68" r="2.1" fill="#ffffff" />
      <circle cx="91.5" cy="72" r="1.1" fill="#ffffff" />
      <circle cx="58" cy="79" r="5.5" fill="#fb7185" opacity="0.45" />
      <circle cx="102" cy="79" r="5.5" fill="#fb7185" opacity="0.45" />
    `;
  } else if (stageNum <= 2) {
    // 1~2 階：元氣明亮大眼
    eyesLayer = `
      <circle cx="67" cy="70" r="4.8" fill="#1e293b" />
      <circle cx="68.8" cy="68.2" r="1.8" fill="#ffffff" />
      <circle cx="93" cy="70" r="4.8" fill="#1e293b" />
      <circle cx="94.8" cy="68.2" r="1.8" fill="#ffffff" />
      <circle cx="58" cy="79" r="4.8" fill="#f43f5e" opacity="0.35" />
      <circle cx="102" cy="79" r="4.8" fill="#f43f5e" opacity="0.35" />
    `;
  } else if (stageNum === 3) {
    // 3 階：帥氣戰士英氣眉眼
    eyesLayer = `
      <line x1="60" y1="62" x2="73" y2="65" stroke="${pal.dark}" stroke-width="2.6" stroke-linecap="round" />
      <line x1="100" y1="62" x2="87" y2="65" stroke="${pal.dark}" stroke-width="2.6" stroke-linecap="round" />
      <circle cx="67" cy="70" r="4.8" fill="#1e293b" />
      <circle cx="68.8" cy="68.4" r="1.8" fill="#fef08a" />
      <circle cx="93" cy="70" r="4.8" fill="#1e293b" />
      <circle cx="94.8" cy="68.4" r="1.8" fill="#fef08a" />
    `;
  } else {
    // 4~5 階：星辰發光神聖星眸！
    const pupilColor = isGolden ? '#78350f' : '#1e1b4b';
    const starColor = isGolden ? '#fef08a' : '#7dd3fc';
    eyesLayer = `
      <line x1="59" y1="61" x2="73" y2="64" stroke="${pal.dark}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="101" y1="61" x2="87" y2="64" stroke="${pal.dark}" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="67" cy="70" r="5.2" fill="${pupilColor}" />
      <path d="M67 66 L68.3 68.7 L71 70 L68.3 71.3 L67 74 L65.7 71.3 L63 70 L65.7 68.7 Z" fill="${starColor}" />
      <circle cx="93" cy="70" r="5.2" fill="${pupilColor}" />
      <path d="M93 66 L94.3 68.7 L97 70 L94.3 71.3 L93 74 L91.7 71.3 L89 70 L91.7 68.7 Z" fill="${starColor}" />
    `;
  }

  // ------------------------------------------------------------
  // 6. 頭頂專屬進化配件（Stage 0 呆毛 ➔ Stage 1 嫩芽 ➔ Stage 2 護目鏡 ➔ Stage 3 銀白戰冠 ➔ Stage 4 星鑽聖冠 ➔ Stage 5 純金帝王冠＋星輝）
  // ------------------------------------------------------------
  let headAccessory = '';
  if (stageNum === 0) {
    // 0 階：可愛卷卷小呆毛＋右下角小奶瓶標記
    headAccessory = `
      <path d="M80 39 Q74 26 84 26 Q88 26 84 35" stroke="${pal.dark}" stroke-width="2.5" fill="none" stroke-linecap="round" />
      <circle cx="80" cy="96" r="5" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.8" />
      <circle cx="80" cy="96" r="2" fill="#f472b6" />
    `;
  } else if (stageNum === 1) {
    // 1 階：頭頂活力發芽雙葉苗
    headAccessory = `
      <path d="M80 38 L80 24" stroke="#059669" stroke-width="2.5" stroke-linecap="round" />
      <ellipse cx="73" cy="24" rx="7" ry="4" fill="#34d399" stroke="#047857" stroke-width="1.5" transform="rotate(-25 73 24)" />
      <ellipse cx="87" cy="24" rx="7" ry="4" fill="#34d399" stroke="#047857" stroke-width="1.5" transform="rotate(25 87 24)" />
    `;
  } else if (stageNum === 2) {
    // 2 階：帥氣疾風冒險護目鏡戴在額頭！
    headAccessory = `
      <path d="M46 54 Q80 46 114 54" stroke="#1e3a8a" stroke-width="4.5" fill="none" stroke-linecap="round" />
      <rect x="55" y="42" width="21" height="14" rx="5" fill="#38bdf8" stroke="#1e3a8a" stroke-width="2.2" />
      <rect x="84" y="42" width="21" height="14" rx="5" fill="#38bdf8" stroke="#1e3a8a" stroke-width="2.2" />
      <line x1="76" y1="49" x2="84" y2="49" stroke="#1e3a8a" stroke-width="2.5" />
      <line x1="59" y1="46" x2="66" y2="52" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8" />
      <line x1="88" y1="46" x2="95" y2="52" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8" />
    `;
  } else if (stageNum === 3) {
    // 3 階：烈焰紅寶石銀白戰冠
    headAccessory = `
      <polygon points="58,42 64,22 74,34 80,16 86,34 96,22 102,42" fill="#f1f5f9" stroke="#475569" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="80,22 84,30 80,36 76,30" fill="#ef4444" stroke="#991b1b" stroke-width="1.2" />
      <circle cx="64" cy="24" r="2.5" fill="#fbbf24" />
      <circle cx="96" cy="24" r="2.5" fill="#fbbf24" />
    `;
  } else if (stageNum === 4) {
    // 4 階：星穹藍鑽光環聖冠
    headAccessory = `
      <ellipse cx="80" cy="14" rx="22" ry="5" fill="none" stroke="#7dd3fc" stroke-width="2.8" />
      <polygon points="56,42 62,20 73,33 80,14 87,33 98,20 104,42" fill="#bae6fd" stroke="#0284c7" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="80,19 85,29 80,37 75,29" fill="#3b82f6" stroke="#ffffff" stroke-width="1.3" />
      <circle cx="62" cy="21" r="3" fill="#fef08a" />
      <circle cx="98" cy="21" r="3" fill="#fef08a" />
    `;
  } else {
    // 5 階 (MAX)：三尖鑲鑽黃金大帝王冠＋神聖天使光環＋閃耀星芒
    headAccessory = `
      <ellipse cx="80" cy="11" rx="28" ry="6" fill="none" stroke="#fef08a" stroke-width="3.2" />
      <polygon points="52,42 58,17 70,32 80,11 90,32 102,17 108,42" fill="#fde047" stroke="#92400e" stroke-width="2.4" stroke-linejoin="round" />
      <rect x="52" y="37" width="56" height="6" rx="2" fill="#f59e0b" stroke="#92400e" stroke-width="1.8" />
      <polygon points="80,17 86,27 80,35 74,27" fill="#ef4444" stroke="#ffffff" stroke-width="1.4" />
      <circle cx="58" cy="17" r="3.5" fill="#38bdf8" stroke="#ffffff" stroke-width="1" />
      <circle cx="102" cy="17" r="3.5" fill="#10b981" stroke="#ffffff" stroke-width="1" />
      <path d="M22 30 L25 36 L31 39 L25 42 L22 48 L19 42 L13 39 L19 36 Z" fill="#fef08a" stroke="#d97706" stroke-width="0.8" />
      <path d="M138 30 L141 36 L147 39 L141 42 L138 48 L135 42 L129 39 L135 36 Z" fill="#fef08a" stroke="#d97706" stroke-width="0.8" />
    `;
  }

  // ------------------------------------------------------------
  // 7. v128：動畫級精雕台灣各大節日動物頭頂配件圖層（立體漸層、高光折痕與細膩細節）
  // ------------------------------------------------------------
  let holidayAccessory = '';
  if (holidayTheme === 'christmas') {
    // 🎄 聖誕節：立體絲絨聖誕帽＋蓬鬆毛球白帽簷＋冬青葉紅果實＋立體金鈴鐺
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="christmas">
        <defs>
          <linearGradient id="xmasHat_${gid}" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stop-color="#f87171" />
            <stop offset="45%" stop-color="#dc2626" />
            <stop offset="100%" stop-color="#991b1b" />
          </linearGradient>
        </defs>
        <path d="M44 44 C50 18 74 2 100 13 C109 17 115 24 117 30 C105 29 98 34 97 44 Z" fill="url(#xmasHat_${gid})" stroke="#7f1d1d" stroke-width="2.1" stroke-linejoin="round" />
        <path d="M55 37 C63 18 78 10 95 16" fill="none" stroke="#fecaca" stroke-width="3.2" stroke-linecap="round" opacity="0.65" />
        <!-- 蓬鬆白絨毛帽簷 -->
        <g fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5">
          <circle cx="48" cy="43" r="6.8" />
          <circle cx="59" cy="41.5" r="7.4" />
          <circle cx="71" cy="41" r="7.6" />
          <circle cx="83" cy="41.5" r="7.4" />
          <circle cx="94" cy="43" r="6.8" />
        </g>
        <!-- 冬青綠葉與紅果實 -->
        <path d="M48 39 Q40 31 49 32 Q53 26 57 34 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.2" />
        <path d="M54 39 Q62 32 61 40 Q56 44 52 40 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.2" />
        <circle cx="53" cy="39" r="2.6" fill="#ef4444" stroke="#991b1b" stroke-width="0.9" />
        <circle cx="57" cy="37.5" r="2.2" fill="#f87171" stroke="#991b1b" stroke-width="0.9" />
        <!-- 垂墜毛球與金鈴鐺 -->
        <circle cx="117" cy="31" r="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.7" />
        <circle cx="114.5" cy="28.5" r="2.5" fill="#f1f5f9" />
        <circle cx="109" cy="39" r="4.2" fill="#fbbf24" stroke="#b45309" stroke-width="1.2" />
        <path d="M107 40 Q109 42 111 40" stroke="#92400e" stroke-width="1" fill="none" />
      </g>
    `;
  } else if (holidayTheme === 'newyear') {
    // 🧧 農曆新年：精繡紅金織錦拜年帽＋立體金邊滾條＋發光玉佩「福」字＋雙金珠紅流蘇
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="newyear">
        <defs>
          <linearGradient id="nyHat_${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f87171" />
            <stop offset="48%" stop-color="#dc2626" />
            <stop offset="100%" stop-color="#991b1b" />
          </linearGradient>
        </defs>
        <path d="M45 45 C45 16 115 16 115 45 Z" fill="url(#nyHat_${gid})" stroke="#7f1d1d" stroke-width="2.2" />
        <path d="M62 21 Q66 32 63 43 M98 21 Q94 32 97 43" stroke="#fbbf24" stroke-width="1.5" opacity="0.8" fill="none" />
        <path d="M43 43 Q80 37 117 43 L115 51 Q80 45 45 51 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.8" />
        <path d="M48 46 Q80 41.5 112 46" stroke="#fef08a" stroke-width="1.5" fill="none" stroke-dasharray="4,3" />
        <!-- 頂部金座紅寶頂珠 -->
        <ellipse cx="80" cy="19" rx="9" ry="3.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.2" />
        <circle cx="80" cy="15" r="5.5" fill="#ef4444" stroke="#fde047" stroke-width="2" />
        <circle cx="78.5" cy="13.5" r="1.6" fill="#fecaca" />
        <!-- 中央金鑲「福」字玉徽 -->
        <circle cx="80" cy="33" r="9.5" fill="#fef08a" stroke="#b45309" stroke-width="2" />
        <circle cx="80" cy="33" r="7.5" fill="none" stroke="#f59e0b" stroke-width="1" />
        <text x="80" y="37" text-anchor="middle" font-size="10.5" font-weight="900" fill="#b91c1c">福</text>
        <!-- 左右精緻金珠紅流蘇 -->
        <line x1="46" y1="48" x2="41" y2="63" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round" />
        <circle cx="44" cy="52" r="2.6" fill="#fbbf24" stroke="#b45309" stroke-width="0.9" />
        <path d="M38 64 L41 58 L44 64 Z" fill="#ef4444" />
        <line x1="114" y1="48" x2="119" y2="63" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round" />
        <circle cx="116" cy="52" r="2.6" fill="#fbbf24" stroke="#b45309" stroke-width="0.9" />
        <path d="M116 64 L119 58 L122 64 Z" fill="#ef4444" />
      </g>
    `;
  } else if (holidayTheme === 'lantern') {
    // 🏮 元宵節：半透明暖燭光繪花燈籠＋金雕燈蓋＋雙色粉白小湯圓＋飄動金穗
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="lantern">
        <defs>
          <radialGradient id="lanGlow_${gid}" cx="45%" cy="42%" r="55%">
            <stop offset="0%" stop-color="#fef9c3" />
            <stop offset="45%" stop-color="#fb923c" />
            <stop offset="100%" stop-color="#dc2626" />
          </radialGradient>
        </defs>
        <path d="M47 46 Q80 35 113 46" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
        <!-- 溫暖外光暈 -->
        <circle cx="80" cy="26" r="22" fill="#fef08a" opacity="0.28" />
        <!-- 燈籠主體與竹骨紋 -->
        <ellipse cx="80" cy="26" rx="16" ry="12.5" fill="url(#lanGlow_${gid})" stroke="#991b1b" stroke-width="2" />
        <ellipse cx="80" cy="26" rx="9" ry="12.5" fill="none" stroke="#fde047" stroke-width="1.3" opacity="0.85" />
        <line x1="80" y1="13.5" x2="80" y2="38.5" stroke="#fde047" stroke-width="1.2" opacity="0.7" />
        <rect x="72" y="11" width="16" height="4.8" rx="2.2" fill="#f59e0b" stroke="#92400e" stroke-width="1.3" />
        <rect x="72" y="36.5" width="16" height="4.8" rx="2.2" fill="#f59e0b" stroke="#92400e" stroke-width="1.3" />
        <path d="M77 11 Q80 6 83 11" fill="none" stroke="#fde047" stroke-width="1.8" />
        <!-- 兩側 Q 彈雙色元宵小湯圓 -->
        <circle cx="56" cy="40" r="5.2" fill="#ffffff" stroke="#f472b6" stroke-width="1.5" />
        <circle cx="54.5" cy="38.5" r="1.5" fill="#fbcfe8" />
        <circle cx="104" cy="40" r="5.2" fill="#fbcfe8" stroke="#ec4899" stroke-width="1.5" />
        <circle cx="102.5" cy="38.5" r="1.5" fill="#ffffff" />
      </g>
    `;
  } else if (holidayTheme === 'valentine') {
    // 💝 情人節：絲絨立體折痕粉紅雙層蝴蝶結＋水鑽愛心寶石＋珍珠飾邊
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="valentine">
        <defs>
          <linearGradient id="valBow_${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fbcfe8" />
            <stop offset="50%" stop-color="#f472b6" />
            <stop offset="100%" stop-color="#db2777" />
          </linearGradient>
        </defs>
        <path d="M46 47 Q80 32 114 47" fill="none" stroke="#ec4899" stroke-width="4.2" stroke-linecap="round" />
        <!-- 雙層立體蝴蝶結翅膀與折痕 -->
        <path d="M80 34 C65 16 46 21 51 37 C55 46 71 42 80 36 Z" fill="url(#valBow_${gid})" stroke="#9d174d" stroke-width="2" />
        <path d="M80 34 C95 16 114 21 109 37 C105 46 89 42 80 36 Z" fill="url(#valBow_${gid})" stroke="#9d174d" stroke-width="2" />
        <path d="M74 34 Q63 29 58 34 M86 34 Q97 29 102 34" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.7" fill="none" />
        <!-- 中央寶石大紅愛心 -->
        <path d="M80 27 C80 20 70 18 69 25 C68 31 80 39 80 39 C80 39 92 31 91 25 C90 18 80 20 80 27 Z" fill="#e11d48" stroke="#ffffff" stroke-width="1.8" />
        <circle cx="75.5" cy="25" r="2.2" fill="#fda4af" opacity="0.85" />
        <!-- 兩側小珍珠與迷你愛心光點 -->
        <circle cx="56" cy="42" r="2.8" fill="#ffffff" stroke="#f472b6" stroke-width="1.1" />
        <circle cx="104" cy="42" r="2.8" fill="#ffffff" stroke="#f472b6" stroke-width="1.1" />
        <path d="M62 16 L63.5 19 L66.5 20 L63.5 21 L62 24 L60.5 21 L57.5 20 L60.5 19 Z" fill="#fef08a" />
        <path d="M98 16 L99.5 19 L102.5 20 L99.5 21 L98 24 L96.5 21 L93.5 20 L96.5 19 Z" fill="#fef08a" />
      </g>
    `;
  } else if (holidayTheme === 'dragonboat') {
    // 🐉 端午節：竹葉紋理立體三角肉粽帽＋紅金絲線十字綁帶＋小香包流蘇
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="dragonboat">
        <defs>
          <linearGradient id="zongzi_${gid}" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="#4ade80" />
            <stop offset="55%" stop-color="#16a34a" />
            <stop offset="100%" stop-color="#14532d" />
          </linearGradient>
        </defs>
        <path d="M46 46 Q80 4 114 46 Q80 53 46 46 Z" fill="url(#zongzi_${gid})" stroke="#14532d" stroke-width="2.3" stroke-linejoin="round" />
        <!-- 精緻竹葉葉脈紋路與高光 -->
        <path d="M58 46 Q80 15 102 46" fill="none" stroke="#86efac" stroke-width="2.2" opacity="0.85" />
        <path d="M69 47 Q80 26 91 47" fill="none" stroke="#bbf7d0" stroke-width="1.5" opacity="0.65" />
        <!-- 十字紅金棉繩與蝴蝶結 -->
        <path d="M56 32 Q80 38 104 32" fill="none" stroke="#dc2626" stroke-width="3.6" stroke-linecap="round" />
        <path d="M57 32 Q80 37.5 103 32" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="3,3" />
        <ellipse cx="74" cy="36" rx="5.2" ry="3.2" fill="#ef4444" stroke="#991b1b" stroke-width="1.2" transform="rotate(-18 74 36)" />
        <ellipse cx="86" cy="36" rx="5.2" ry="3.2" fill="#ef4444" stroke="#991b1b" stroke-width="1.2" transform="rotate(18 86 36)" />
        <circle cx="80" cy="36" r="3.4" fill="#fbbf24" stroke="#92400e" stroke-width="1.2" />
        <path d="M77 38 L71 48 M83 38 L89 48" stroke="#dc2626" stroke-width="2.2" stroke-linecap="round" />
        <!-- 頂部嫩綠竹葉尖 -->
        <ellipse cx="80" cy="13" rx="6.5" ry="3" fill="#86efac" stroke="#166534" stroke-width="1.2" />
      </g>
    `;
  } else if (holidayTheme === 'midautumn') {
    // 🌕 中秋節：立體高光鮮綠柚子帽＋花瓣鋸齒帽緣＋立體翠葉與金黃小彎月
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="midautumn">
        <defs>
          <radialGradient id="pomelo_${gid}" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#d9f99d" />
            <stop offset="55%" stop-color="#84cc16" />
            <stop offset="100%" stop-color="#3f6212" />
          </radialGradient>
        </defs>
        <path d="M45 45 C45 18 115 18 115 45 L109 51 L99 44 L90 51 L80 44 L70 51 L61 44 L51 51 Z" fill="url(#pomelo_${gid})" stroke="#365314" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M57 34 Q78 24 100 33" fill="none" stroke="#ecfccb" stroke-width="3.2" stroke-linecap="round" opacity="0.82" />
        <!-- 柚子蒂頭與雙葉 -->
        <path d="M80 22 L80 12" stroke="#4d7c0f" stroke-width="3.2" stroke-linecap="round" />
        <ellipse cx="90" cy="16" rx="9" ry="4.5" fill="#4ade80" stroke="#166534" stroke-width="1.5" transform="rotate(-18 90 16)" />
        <ellipse cx="71" cy="17" rx="7" ry="3.5" fill="#86efac" stroke="#166534" stroke-width="1.4" transform="rotate(20 71 17)" />
        <!-- 金色小月亮徽章 -->
        <path d="M95 30 A5.5 5.5 0 1 0 101 38 A4.2 4.2 0 1 1 95 30 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="0.9" />
      </g>
    `;
  } else if (holidayTheme === 'nationalday') {
    // 🇹🇼 國慶日：絲綢光澤紅藍白雙十派對尖帽＋立體金邊滾珠＋發光大金星
    holidayAccessory = `
      <g class="pet-holiday-accessory" data-holiday-accessory="nationalday">
        <defs>
          <linearGradient id="ndHat_${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f87171" />
            <stop offset="50%" stop-color="#dc2626" />
            <stop offset="100%" stop-color="#991b1b" />
          </linearGradient>
        </defs>
        <polygon points="52,44 80,6 108,44" fill="url(#ndHat_${gid})" stroke="#7f1d1d" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M61 32 L99 32 L104 40 L56 40 Z" fill="#1d4ed8" />
        <path d="M66 25 L94 25 L97 30 L63 30 Z" fill="#ffffff" />
        <rect x="49" y="39.5" width="62" height="7.5" rx="3.75" fill="#fbbf24" stroke="#92400e" stroke-width="1.6" />
        <circle cx="56" cy="43.2" r="1.8" fill="#fef08a" />
        <circle cx="68" cy="43.2" r="1.8" fill="#fef08a" />
        <circle cx="80" cy="43.2" r="1.8" fill="#fef08a" />
        <circle cx="92" cy="43.2" r="1.8" fill="#fef08a" />
        <circle cx="104" cy="43.2" r="1.8" fill="#fef08a" />
        <!-- 頂端璀璨大金星 -->
        <circle cx="80" cy="10" r="11" fill="#fef08a" opacity="0.32" />
        <path d="M80 1 L83 7.5 L89.5 8 L84.5 12.2 L86.2 18.5 L80 14.8 L73.8 18.5 L75.5 12.2 L70.5 8 L77 7.5 Z" fill="#fde047" stroke="#b45309" stroke-width="1.3" />
      </g>
    `;
  }

  // 公園草地漫步模式：去掉圓形厚重背景，只保留高階星光/金輝氣場，讓動物自然站在綠地上
  let finalBgLayer = bgLayer;
  if (transparentBg) {
    if (stageNum === 4) {
      finalBgLayer = `<circle cx="80" cy="84" r="62" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6,6" opacity="0.65" />`;
    } else if (stageNum >= 5) {
      finalBgLayer = `<circle cx="80" cy="84" r="66" fill="#fef08a" opacity="0.22" /><circle cx="80" cy="84" r="64" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="7,5" opacity="0.85" />`;
    } else {
      finalBgLayer = '';
    }
  }

  // 整體體型縮放（寶寶小巧可愛 ➔ 王者霸氣填滿畫面）
  const headTransform = stageNum === 0
    ? 'transform="translate(12, 16) scale(0.85)"'
    : (stageNum === 1 ? 'transform="translate(5, 6) scale(0.94)"' : '');

  return `
    <svg viewBox="0 0 160 160" data-animal="${key}" data-stage="${stageNum}" data-holiday="${holidayTheme || 'sunny'}" class="w-full h-full filter drop-shadow-md">
      <defs>
        <radialGradient id="animGrad_${gid}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="${pal.light}" />
          <stop offset="65%" stop-color="${pal.base}" />
          <stop offset="100%" stop-color="${pal.dark}" />
        </radialGradient>
        <radialGradient id="starBg_${gid}" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="#e0f2fe" />
          <stop offset="60%" stop-color="#c7d2fe" />
          <stop offset="100%" stop-color="#a5b4fc" />
        </radialGradient>
        <radialGradient id="goldBg_${gid}" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stop-color="#fffbeb" />
          <stop offset="55%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#fcd34d" />
        </radialGradient>
        <linearGradient id="wingBlue_${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#e0f2fe" />
          <stop offset="55%" stop-color="#38bdf8" />
          <stop offset="100%" stop-color="#6366f1" />
        </linearGradient>
        <linearGradient id="wingGold_${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fffbeb" />
          <stop offset="50%" stop-color="#fde047" />
          <stop offset="100%" stop-color="#f59e0b" />
        </linearGradient>
      </defs>
      ${finalBgLayer}
      ${backLayer}
      ${speciesEvoBack}
      ${bodyLayer}
      <g ${headTransform}>
        ${ears}
        <circle cx="80" cy="74" r="36" fill="url(#animGrad_${gid})" stroke="${pal.dark}" stroke-width="2.8" />
        ${faceDetails}
        ${eyesLayer}
        ${headAccessory}
        ${holidayAccessory}
      </g>
    </svg>
  `;
}

function renderPetSVG(petType, stageIndex, options = {}) {
  return renderAnimalSVG(petType, stageIndex, options);
}

// 提取原 sound & cloudSync 區塊
class KingdomSound {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    
    const notes = [440, 554.37, 659.25, 880];
    const times = [0, 0.12, 0.24, 0.38];
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      
      const startTime = this.ctx.currentTime + times[i];
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.36);
    });
  }

  playBroadcastChime() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      // ★ v142：可愛溫柔仙女音樂盒叮咚鈴聲（柔滑起音＋夢幻八度泛音，不刺耳）★
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      const times = [0, 0.13, 0.26, 0.40, 0.54];
      notes.forEach((freq, i) => {
        const startTime = this.ctx.currentTime + times[i];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(0.16, startTime + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.62);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.65);

        // 柔和星光八度泛音（音樂盒微光感）
        const shimmerOsc = this.ctx.createOscillator();
        const shimmerGain = this.ctx.createGain();
        shimmerOsc.type = 'triangle';
        shimmerOsc.frequency.value = freq * 2;
        shimmerGain.gain.setValueAtTime(0.0005, startTime);
        shimmerGain.gain.linearRampToValueAtTime(0.032, startTime + 0.02);
        shimmerGain.gain.exponentialRampToValueAtTime(0.0004, startTime + 0.36);
        shimmerOsc.connect(shimmerGain);
        shimmerGain.connect(this.ctx.destination);
        shimmerOsc.start(startTime);
        shimmerOsc.stop(startTime + 0.38);
      });
    } catch (e) {}
  }

  playCoin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1318.51, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  // 動物園餵食可愛咀嚼聲 (Cute Munch & Happy Eating)
  playFeedMunch() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const times = [0, 0.09, 0.19];
    const freqs = [380, 520, 880];
    times.forEach((t, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freqs[i], this.ctx.currentTime + t);
      if (i === 2) {
        osc.frequency.exponentialRampToValueAtTime(1150, this.ctx.currentTime + t + 0.15);
      }
      const st = this.ctx.currentTime + t;
      gain.gain.setValueAtTime(0.22, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(st);
      osc.stop(st + 0.13);
    });
  }

  playBreakBell() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    
    // 下課鐘聲旋律 (西敏寺鐘聲片段)
    const notes = [659.25, 523.25, 587.33, 392.00, 392.00, 587.33, 659.25, 523.25];
    const times = [0, 0.35, 0.7, 1.05, 1.5, 1.85, 2.2, 2.55];
    
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const startTime = this.ctx.currentTime + times[i];
      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.32);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.33);
    });
  }

  // v126：依指定內建旋律 ID 演奏不同風格的鬧鐘音樂（讓不同鬧鐘擁有專屬鈴聲）
  playAlarmMelody(melodyId = 'westminster') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const id = String(melodyId || 'westminster');
    if (id === 'westminster' || id === 'default') {
      this.playBreakBell();
      return;
    }

    const now = this.ctx.currentTime;
    const playTone = (freq, startOffset, dur, wave = 'sine', vol = 0.22) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.03);
    };

    if (id === 'musicbox') {
      // 🎵 夢幻八音盒（清脆高音圓舞曲風）
      const seq = [
        [1046.5, 0.0, 0.35], [1318.5, 0.24, 0.35], [1567.98, 0.48, 0.45],
        [1318.5, 0.82, 0.32], [1760.0, 1.06, 0.48], [1567.98, 1.44, 0.6],
        [1318.5, 1.92, 0.32], [1174.66, 2.16, 0.32], [1046.5, 2.40, 0.65]
      ];
      seq.forEach(([f, t, d]) => playTone(f, t, d, 'sine', 0.2));
    } else if (id === 'cheerful') {
      // 🎺 活力晨間號角（元氣大三和弦）
      const seq = [
        [523.25, 0.0, 0.18], [659.25, 0.18, 0.18], [783.99, 0.36, 0.24],
        [1046.5, 0.62, 0.42], [783.99, 1.10, 0.20], [1046.5, 1.32, 0.58]
      ];
      seq.forEach(([f, t, d]) => playTone(f, t, d, 'triangle', 0.26));
    } else if (id === 'chime') {
      // ✨ 空靈水晶風鈴
      const seq = [
        [880.0, 0.0, 0.9], [1108.73, 0.18, 0.9], [1318.51, 0.36, 1.0],
        [1760.0, 0.58, 1.3], [1318.51, 1.25, 0.9], [1760.0, 1.55, 1.3]
      ];
      seq.forEach(([f, t, d]) => playTone(f, t, d, 'sine', 0.19));
    } else if (id === 'piano') {
      // 🎹 歡樂小星星鋼琴
      const seq = [
        [523.25, 0.0, 0.26], [523.25, 0.30, 0.26], [783.99, 0.60, 0.26], [783.99, 0.90, 0.26],
        [880.00, 1.20, 0.26], [880.00, 1.50, 0.26], [783.99, 1.80, 0.55],
        [698.46, 2.38, 0.24], [659.25, 2.65, 0.24], [587.33, 2.92, 0.24], [523.25, 3.18, 0.45]
      ];
      seq.forEach(([f, t, d]) => playTone(f, t, d, 'triangle', 0.23));
    } else if (id === 'digital') {
      // ⏰ 精神電子四連音
      [0.0, 0.16, 0.32, 0.48, 0.95, 1.11, 1.27, 1.43].forEach((t, idx) => {
        playTone(idx % 2 === 0 ? 1174.66 : 1480.0, t, 0.11, 'square', 0.11);
      });
    } else {
      this.playBreakBell();
    }
  }

  // 安靜提醒水晶鈴聲 (柔和清脆空靈)
  playSilenceChime() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const freqs = [1046.5, 1318.5, 1567.98, 2093.0];
    const startTime = this.ctx.currentTime;
    freqs.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + i * 0.08);

      gain.gain.setValueAtTime(0.2, startTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + i * 0.08 + 2.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime + i * 0.08);
      osc.stop(startTime + i * 0.08 + 2.1);
    });
  }

  // 倒數計時最後5秒滴答聲
  playTimerTick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(330, this.ctx.currentTime + 0.04);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  // 倒數結束歡慶鬧鈴聲
  playTimerAlarm() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.14, 0.28, 0.42, 0.65, 0.85];
    const duration = 0.32;
    delays.forEach((delay, idx) => {
      const startTime = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(melody[idx], startTime);
      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    });
  }

  // v128：動物升級進化專屬動漫榮耀音效（蓄力上升 ➔ 璀璨黃金和弦大爆發）
  playEvolutionFanfare() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const playTone = (freq, offset, dur, wave = 'triangle', vol = 0.22) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(vol, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + offset + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.03);
    };
    // 蓄力快速上升光階
    [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99, 880.0].forEach((f, idx) => {
      playTone(f, idx * 0.1, 0.16, 'sine', 0.16 + idx * 0.012);
    });
    // 1.05s 耀眼變身大爆發和弦 (C5 + E5 + G5 + C6)
    [523.25, 659.25, 783.99, 1046.5].forEach(f => {
      playTone(f, 1.05, 0.95, 'triangle', 0.2);
    });
    // 華麗尾音星光琶音
    [1046.5, 1318.5, 1567.98, 2093.0].forEach((f, idx) => {
      playTone(f, 1.25 + idx * 0.09, 0.55, 'sine', 0.15);
    });
  }

  // 幸運輪盤/抽籤旋轉音效
  playWheelSpin() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(950 + Math.random() * 250, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }
}

// ===================================================================
// 5. 跨裝置雲端同步引擎 (Cloud & LAN Synchronizer)
// ===================================================================
function isLocalHostOrLAN(hostname) {
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.protocol === 'file:') return true;
    if (window.location.port !== '') return true;
  }
  if (!hostname) return true;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') return true;
  // RFC 1918 私有 IP 與教育網/區網網段 (如台灣中小學 TANet 10.x.x.x 等)
  if (/^10\./.test(hostname)) return true;
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)) return true;
  if (/^192\.168\./.test(hostname)) return true;
  if (/\.local$/.test(hostname)) return true;
  return false;
}

class KingdomCloudSync {
  constructor(store) {
    this.store = store;
    this.configKey = "xining_cloud_sync_config";
    this.config = this.loadConfig();
    this.syncStatus = 'idle'; // 'idle', 'syncing', 'success', 'error'
    this.lastSyncTime = null;
    this.lastError = null;
    this.listeners = [];
    this.pushTimeout = null;
    this.pollInterval = null;
    this.hasCompletedInitialPull = false;
    this._isPushing = false;
    this._isPulling = false;
    this._lastPushCompleteTime = 0;
    this._lastSuccessfulPullTime = 0;
    this._lastSyncedCloudRev = Number((store && store.data && store.data.cloudRevision) || 0);
    this._lastSyncedRemoteTime = Number((store && store.data && store.data.lastModified) || 0);
    // 預設本機目前 Wi-Fi IP (提供斷網或伺服器啟動中瞬間之 QR 碼安全降級)
    this.primaryLanIp = (typeof window !== 'undefined' && window.location && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1' && !window.location.hostname.includes('file'))
      ? window.location.hostname
      : '192.168.50.71';
    this.lanFailCount = 0;
    this.lanTemporarilyDisabled = false;

    if (typeof window !== 'undefined') {
      this.checkUrlParams();

      // 1. 視窗焦點與分頁切換 (聚焦溫和拉取最新，絕不使用 force:true 以免在 confirm/prompt 關閉瞬間蓋掉剛做好的本機編輯！)
      window.addEventListener('focus', () => {
        if (this.config.autoPull && this.config.enabled) {
          this.pull({ silent: true, force: false }).then(() => {
            if (typeof renderHomeworkSummaryBoard === 'function') renderHomeworkSummaryBoard();
          });
        }
      });

      // 2. 手機/平板休眠防護與喚醒對齊 (visibilitychange)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          // 螢幕關閉或切換 APP 瞬間，僅在有待推送的本機變動時才衝刺推送，絕不把舊快取推去蓋掉他端！
          this.flushPush();
        } else if (document.visibilityState === 'visible') {
          // 喚醒瞬間拉取遠端最新變動並更新作業與看板（安全尊重進行中的推送）
          if (this.config.autoPull && this.config.enabled) {
            this.pull({ silent: true, force: false }).then(() => {
              if (typeof renderHomeworkSummaryBoard === 'function') renderHomeworkSummaryBoard();
            });
          }
        }
      });

      // 3. 瀏覽器離頁與切換防護 (pagehide & beforeunload)
      window.addEventListener('pagehide', () => this.flushPush());
      window.addEventListener('beforeunload', () => this.flushPush());

      // 4. 網路斷線重連 (online)
      window.addEventListener('online', () => {
        this.lanTemporarilyDisabled = false;
        this.lanFailCount = 0;
        if (this.config.enabled) {
          if (this.store && this.store.hasUnsyncedLocalEdits) {
            this.flushPush();
          } else {
            this.pull({ silent: true, force: false });
          }
        }
      });

      // 5. 連接本機伺服器 SSE 即時推播 (0.05 秒極速聯動)
      this.connectSse();

      // 6. 同一裝置跨分頁即時聯動 (v76：同步對齊 data、cloudRevision、基準快照與未上傳狀態，徹底杜絕同電腦雙分頁互蓋！)
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            const curRev = Number(this.store.data && this.store.data.cloudRevision) || 0;
            const incRev = Number(parsed && parsed.cloudRevision) || 0;
            const curMod = Number(this.store.data && this.store.data.lastModified) || 0;
            const incMod = Number(parsed && parsed.lastModified) || 0;
            if (parsed && (incRev > curRev || incMod >= curMod)) {
              this.store.data = this.store.normalizeData(parsed);
              if (incRev > 0) this._lastSyncedCloudRev = Math.max(this._lastSyncedCloudRev || 0, incRev);
              if (incMod > 0) this._lastSyncedRemoteTime = Math.max(this._lastSyncedRemoteTime || 0, incMod);
              if (typeof this.store._updateLastSavedSnapshot === 'function') {
                this.store._updateLastSavedSnapshot(this.store.data);
              }
              if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
                window.KingdomUI.refreshCurrentView();
              }
            }
          } catch (_) {}
        } else if (e.key === 'xining_last_synced_snapshot' && e.newValue) {
          try {
            this.store._lastSyncedSnapshot = JSON.parse(e.newValue);
          } catch (_) {}
        } else if (e.key === 'xining_has_unsynced_local_edits') {
          this.store.hasUnsyncedLocalEdits = (e.newValue === '1');
        }
      });

      // 7. 本機伺服器聯動：載入主機區網 IP 與雙向同步 Google Apps Script 網址
      const isLocalHost = isLocalHostOrLAN(window.location.hostname);
      if (isLocalHost) {
        // 取得主機區網 IP (供手機掃碼專用網址自動轉換 localhost 為區網真實 IP)
        try {
          fetch(this.getLocalApiUrl('/api/network-info'))
            .then(r => r.json())
            .then(info => {
              const detectedIp = info && (info.primaryIp || info.primaryLanIp);
              if (detectedIp && detectedIp.includes('.')) {
                this.primaryLanIp = detectedIp;
                this.notify();
              }
            })
            .catch(() => {});
        } catch (_) {}

        // 與伺服器 cloud_config.json 雙向同步
        try {
          fetch(this.getLocalApiUrl('/api/sync/config'))
            .then(r => r.json())
            .then(data => {
              if (data && data.googleScriptUrl) {
                if (!this.config.googleScriptUrl || this.config.googleScriptUrl !== data.googleScriptUrl) {
                  this.config.googleScriptUrl = data.googleScriptUrl;
                  this.saveConfig(this.config, false);
                  console.log('[CloudSync] 自動自本機伺服器載入 Google 雲端連接網址:', data.googleScriptUrl);
                  // 取得雲端網址後立即進行一次標準雲端拉取，對齊最新 28 位小小兵存檔
                  this.pull({ silent: true });
                }
              } else if (this.config.googleScriptUrl) {
                // 本機瀏覽器有但伺服器端沒有，回傳給伺服器保存供全域與後端轉推使用
                fetch(this.getLocalApiUrl('/api/sync/config'), {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    googleScriptUrl: this.config.googleScriptUrl,
                    googleAccount: this.config.googleAccount || 'xining502@gmail.com'
                  })
                }).catch(() => {});
              }
            })
            .catch(() => {});
        } catch (_) {}
      }

      // 開機優先拉取 (Pull-First)：若由 QR Code 掃碼進入 (justScannedQr)，立即強制拉取並優先採納遠端最新資料！
      setTimeout(() => {
        this.pull({ silent: true, force: Boolean(this.justScannedQr) });
      }, 250);
      this.startPolling();
    }
  }

  loadConfig() {
    const DEFAULT_GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyO7rlwLX8Xy6bR-L8LbHsoidqjKN5Ek0bA2gHLaiQq90-kgBDNFzXXqAiZQOjh7OPwbg/exec";
    const defaultCfg = {
      enabled: true,
      googleAccount: "xining502@gmail.com",
      syncKey: "xining502@gmail.com",
      googleScriptUrl: DEFAULT_GOOGLE_SCRIPT_URL,
      publicBaseUrl: "",
      shareMode: "lan", // 預設使用同Wi-Fi區網模式（真實IP直連，相機一掃秒開）
      autoPull: true,
      intervalSec: 25
    };
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(this.configKey);
        if (saved) {
          const parsed = JSON.parse(saved);
          let pub = parsed.publicBaseUrl || "";
          if (typeof pub === 'string' && pub.includes('teacher-wang')) {
            pub = ""; // 自動清理舊版無效之示範假網址
          }
          const effectiveGas = (parsed.googleScriptUrl && String(parsed.googleScriptUrl).trim())
            ? String(parsed.googleScriptUrl).trim()
            : DEFAULT_GOOGLE_SCRIPT_URL;
          return {
            ...defaultCfg,
            ...parsed,
            googleAccount: parsed.googleAccount || parsed.syncKey || defaultCfg.googleAccount,
            googleScriptUrl: effectiveGas,
            publicBaseUrl: pub,
            shareMode: parsed.shareMode || (pub ? 'cloud' : 'lan')
          };
        }
      }
    } catch (e) {
      console.warn("讀取雲端同步設定失敗", e);
    }
    return defaultCfg;
  }

  saveConfig(newConfig, syncToServer = true) {
    this.config = { ...this.config, ...newConfig };
    if (this.config.googleAccount) {
      this.config.syncKey = this.config.googleAccount;
    }
    if (this.config.publicBaseUrl && this.config.publicBaseUrl.includes('teacher-wang')) {
      this.config.publicBaseUrl = "";
    }
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.configKey, JSON.stringify(this.config));
      }
    } catch (e) {
      console.error(e);
    }
    // 若在本地環境，同時寫入伺服器端 cloud_config.json
    const isLocal = isLocalHostOrLAN(typeof window !== 'undefined' ? window.location.hostname : '');
    if (isLocal && syncToServer) {
      try {
        fetch(this.getLocalApiUrl('/api/sync/config'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            googleScriptUrl: this.config.googleScriptUrl || '',
            googleAccount: this.config.googleAccount || 'xining502@gmail.com',
            publicBaseUrl: (this.config.publicBaseUrl && !this.config.publicBaseUrl.includes('teacher-wang')) ? this.config.publicBaseUrl : ''
          })
        }).catch(() => {});
      } catch (_) {}
    }
    this.notify();
    this.startPolling();
  }

  checkUrlParams() {
    if (typeof window === 'undefined' || !window.location || !window.location.search) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const googleParam = params.get('google') || params.get('account') || params.get('email') || params.get('sync') || params.get('key');
      const gasParam = params.get('gas') || params.get('script') || params.get('url');
      const prevAcc = this.config.googleAccount || '';
      const prevGas = this.config.googleScriptUrl || '';
      let hasParam = false;
      let actuallyChanged = false;

      if (googleParam) {
        const cleanAcc = googleParam.trim();
        hasParam = true;
        if (cleanAcc !== prevAcc) actuallyChanged = true;
        this.config.googleAccount = cleanAcc;
        this.config.syncKey = cleanAcc;
        this.config.enabled = true;
      }
      if (gasParam) {
        const cleanGas = gasParam.trim();
        hasParam = true;
        if (cleanGas !== prevGas) actuallyChanged = true;
        this.config.googleScriptUrl = cleanGas;
      }
      if (hasParam) {
        const localIsReal = Boolean(this.store && this.store.data && this.store.data.students && this.store.data.students[0] && this.store.data.students[0].name === "洪永恩");
        // 核心修復 (v63)：只有「首次掃碼綁定新帳號」或「本機尚未有真實名冊」時才設 justScannedQr=true，並立即清除網址重複參數，
        // 徹底防止 iPhone Safari 背景休眠重整書籤時重複觸發 force:true 洗掉手機剛做的最新操作！
        if (actuallyChanged || !localIsReal) {
          this.justScannedQr = true;
        }
        this.saveConfig(this.config);
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            ['google', 'account', 'email', 'sync', 'key', 'gas', 'script', 'url'].forEach(k => params.delete(k));
            const cleanSearch = params.toString();
            const cleanUrl = window.location.pathname + (cleanSearch ? ('?' + cleanSearch) : '') + (window.location.hash || '');
            window.history.replaceState({}, document.title || '', cleanUrl);
          }
        } catch (_) {}
        console.log(`[CloudSync] 網址自動綁定 Google 帳號同步: ${this.config.googleAccount}`);
      }
    } catch (e) {
      console.warn("解析網址同步參數失敗", e);
    }
  }

  getLocalApiUrl(endpoint = '/api/sync') {
    const account = encodeURIComponent(this.config.googleAccount || 'xining502@gmail.com');
    const query = endpoint.includes('?') ? `&account=${account}` : `?account=${account}`;
    if (typeof window !== 'undefined' && window.location && (window.location.protocol === 'file:' || !window.location.host)) {
      return `http://localhost:3000${endpoint}${query}`;
    }
    return `${endpoint}${query}`;
  }

  startPolling() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    if (!this.config.enabled || !this.config.autoPull) return;
    // v70 智慧省配額自適應巡查：活躍操作期 10 秒、靜置 2 分鐘降 30 秒、靜置 10 分鐘降 60 秒 + 異常退避冷卻，省下 80%+ 每日配額永不撞牆！
    this._lastUserActivityTime = this._lastUserActivityTime || Date.now();
    this._lastAutoPollAttemptTime = this._lastAutoPollAttemptTime || 0;
    this._consecutivePullFails = this._consecutivePullFails || 0;
    this._backoffUntil = this._backoffUntil || 0;

    if (typeof window !== 'undefined' && !this._activityListenersBound) {
      this._activityListenersBound = true;
      const markActive = () => { this._lastUserActivityTime = Date.now(); };
      window.addEventListener('pointerdown', markActive, { passive: true });
      window.addEventListener('keydown', markActive, { passive: true });
      window.addEventListener('touchstart', markActive, { passive: true });
    }

    const tickMs = 5000;
    this.pollInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (this._isPulling || this._isPushing) return;
      const now = Date.now();
      // 若手機/電腦先前因短暫斷網有未上傳成功的編輯，超過 6 秒自動補推一次，絕不永久卡死！
      if (this.store && this.store.hasUnsyncedLocalEdits && (now - (this.store.lastLocalEditTime || 0) > 6000)) {
        if (now >= (this._backoffUntil || 0)) {
          this.push({ silent: true, force: true });
        }
        return;
      }
      // 連續失敗或逾時退避冷卻期間暫停背景輪詢，避免重複撞擊配額
      if (now < (this._backoffUntil || 0)) return;

      const idleMs = now - (this._lastUserActivityTime || now);
      const dynamicIntervalMs = idleMs < 120000 ? 10000 : (idleMs < 600000 ? 15000 : 25000);
      if (now - (this._lastAutoPollAttemptTime || 0) < dynamicIntervalMs) return;

      this._lastAutoPollAttemptTime = now;
      this.pull({ silent: true });
    }, tickMs);
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify() {
    const status = this.getStatus();
    this.listeners.forEach(cb => {
      try { cb(status); } catch (e) { console.error(e); }
    });
  }

  getStatus() {
    const isLocalHost = isLocalHostOrLAN(typeof window !== 'undefined' ? window.location.hostname : '');

    return {
      status: this.syncStatus,
      lastSyncTime: this.lastSyncTime,
      lastError: this.lastError,
      enabled: this.config.enabled,
      googleAccount: this.config.googleAccount || 'xining502@gmail.com',
      syncKey: this.config.googleAccount || 'xining502@gmail.com',
      googleScriptUrl: this.config.googleScriptUrl || '',
      storageEngine: this.lastStorageEngine || '',
      cloudRevision: this._lastSyncedCloudRev || Number((this.store && this.store.data && this.store.data.cloudRevision) || 0),
      isLocalHost: isLocalHost,
      lanIp: this.primaryLanIp || (isLocalHost && typeof window !== 'undefined' && window.location.hostname !== 'localhost' ? window.location.hostname : '')
    };
  }

  // 雲端同步瘦身打包器：剔除僅供本機復原使用的 pointActionHistory 等冗餘欄位，讓手機 4G/5G 上傳小於 25KB、0.3 秒秒傳！
  buildSyncPayload() {
    const src = (this.store && this.store.data) ? this.store.data : {};
    const slim = Object.assign({}, src);
    if (slim.pointActionHistory) delete slim.pointActionHistory;
    return slim;
  }

  // 即時雲端儲存庫健康診斷（檢查是否已升級 15GB Google 雲端硬碟引擎、目前容量、版號與回應延遲）
  async diagnoseCloudSync() {
    const started = Date.now();
    const account = this.config.googleAccount || 'xining502@gmail.com';
    const gasUrl = this.config.googleScriptUrl || '';
    const localBytes = JSON.stringify(this.buildSyncPayload()).length;
    if (!gasUrl) {
      return { success: false, error: '尚未設定 Google 雲端連接器網址', localBytes };
    }
    const sep = gasUrl.includes('?') ? '&' : '?';
    const diagUrl = `${gasUrl}${sep}account=${encodeURIComponent(account)}&action=diag&_t=${Date.now()}`;
    try {
      const ctrl = new AbortController();
      // v70：Google Apps Script 冷啟動加 Drive 喚醒約需 6~14 秒，放寬逾時至 20 秒避免誤判為「達每日配額上限」
      const tmr = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(diagUrl, { method: 'GET', signal: ctrl.signal });
      clearTimeout(tmr);
      const latencyMs = Date.now() - started;
      if (!res.ok) {
        const quotaMsg = (res.status === 429)
          ? 'Google 雲端短時間請求過於頻繁 (HTTP 429)，系統已自動降頻保護，請稍候 1 分鐘再試'
          : `HTTP ${res.status}`;
        return { success: false, error: quotaMsg, latencyMs, localBytes };
      }
      const rawText = await res.text();
      let json = null;
      try {
        json = JSON.parse(rawText);
      } catch (_) {
        const lower = String(rawText || '').toLowerCase();
        const isRealQuota = lower.includes('too many times') || lower.includes('quota') || lower.includes('limit exceeded');
        return {
          success: false,
          error: isRealQuota
            ? 'Google 免費帳號今日腳本執行次數暫時達到上限（系統已升級 v70 智慧省配額 80% 降頻模式，明日配額重置後即可永久順暢！）'
            : 'Google 雲端回傳非 JSON 頁面（請確認網路暢通或 Apps Script 存取權為「所有人」）',
          latencyMs,
          localBytes
        };
      }
      if (json && json.version && String(json.version).includes('v9')) {
        this.lastStorageEngine = json.activeEngine || (json.driveAvailable ? 'drive+cache' : 'properties');
        this._consecutivePullFails = 0;
        this._backoffUntil = 0;
        return {
          success: true,
          upgradedToV9: true,
          latencyMs,
          localBytes,
          ...json
        };
      }
      // 舊版 Google Apps Script 不認識 action=diag，會直接回傳整包班級資料（代表仍在舊版 PropertiesService，強烈建議升級 v9.0 15GB Drive！）
      return {
        success: true,
        upgradedToV9: false,
        latencyMs,
        localBytes,
        activeEngine: 'legacy_properties',
        cloudRevision: Number(json && json.cloudRevision) || 0,
        studentCount: (json && Array.isArray(json.students)) ? json.students.length : 0,
        lastModified: Number(json && json.lastModified) || 0
      };
    } catch (err) {
      return {
        success: false,
        error: err.name === 'AbortError'
          ? 'Google 雲端喚醒回應逾時 (20秒)，通常是冷啟動或手機網路較慢，請稍候再點一次「🩺 儲存庫診斷」即可！'
          : err.message,
        latencyMs: Date.now() - started,
        localBytes
      };
    }
  }

  connectSse() {
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;
    const isLocal = isLocalHostOrLAN(window.location.hostname);
    if (!isLocal) return;

    try {
      const sseUrl = this.getLocalApiUrl('/api/sync/events');
      const es = new EventSource(sseUrl);
      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data && data.type === 'sync_update') {
            // 只要收到同 Wi-Fi 本機伺服器推播廣播，立即優先從本機伺服器秒級拉取刷新！
            this.pull({ silent: true, preferLocal: true });
          }
        } catch (_) {}
      };
      es.onerror = () => {
        // EventSource 內建自動斷線重連機制
      };
    } catch (_) {}
  }

  flushPush() {
    if (this.pushTimeout) {
      clearTimeout(this.pushTimeout);
      this.pushTimeout = null;
      if (this.store && this.store.hasUnsyncedLocalEdits) {
        // v76：切分頁／離頁衝刺推送絕不傳 force:true / forceOverwrite:true，避免空差異觸發全量覆蓋他端！
        this.push({ silent: true, force: false });
      }
    } else if (this.store && this.store.hasUnsyncedLocalEdits && !this._isPushing) {
      this.push({ silent: true, force: false });
    }
  }

  schedulePush({ force = false } = {}) {
    if (!this.config.enabled) return;
    if (this.pushTimeout) clearTimeout(this.pushTimeout);
    // 防抖大幅縮短至 150ms，實現幾乎零延遲的極速推送！
    this.pushTimeout = setTimeout(() => {
      this.pushTimeout = null;
      this.push({ silent: true, force });
    }, 150);
  }

  async push({ silent = false, force = false, forceOverwrite = false } = {}) {
    if (!this.config.enabled) return { success: false, message: '雲端同步未啟用' };

    // ★ v150 核心修復：單線序列化推送佇列（Single-Flight Push Queue）★
    // 徹底杜絕「標記作業未交 ➔ 隨即發派自省卡」或批次派卡時，多筆並發 POST 同時衝向 GAS 互相覆蓋，
    // 並確保進行中之推送完成後自動接續推送最新本機異動（絕不漏推任何一張自省卡／愛班卡／獎勵卡）！
    if (this.pushTimeout) {
      clearTimeout(this.pushTimeout);
      this.pushTimeout = null;
    }
    if (this._isPushing) {
      const prevQ = this._queuedPushOptions || { silent: true, force: false, forceOverwrite: false };
      this._queuedPushOptions = {
        silent: Boolean(prevQ.silent && silent),
        force: Boolean(prevQ.force || force),
        forceOverwrite: Boolean(prevQ.forceOverwrite || forceOverwrite)
      };
      return { success: true, queued: true };
    }

    // 終極防覆蓋鎖 (v62/v76)：先做三方差異比對 (3-Way Diff)，若本機與上次雲端快照完全沒有任何實質變動，
    // 除非導師明確點擊「強制覆蓋雲端 (forceOverwrite:true)」，一律略過推送並清除假髒標記，絕不把舊快取推去蓋掉另一台裝置！
    const localDiff = (this.store && typeof this.store.computeLocalDiff === 'function')
      ? this.store.computeLocalDiff()
      : { hasBaseline: false, hasAnyChange: Boolean(this.store && this.store.hasUnsyncedLocalEdits), changedFields: [], studentSeatNos: [], attendanceCells: [], homeworkCells: [], homeworkChangedIds: [], contactDates: [], behaviorCardIds: [] };

    if (this.store && !this.store.hasUnsyncedLocalEdits && !force && !forceOverwrite) {
      return { success: true, skipped: true, reason: 'no_unsynced_local_edits' };
    }
    if (localDiff.hasBaseline && !localDiff.hasAnyChange && !forceOverwrite) {
      if (this.store && typeof this.store.clearLocalEditsDirty === 'function') {
        this.store.clearLocalEditsDirty();
      }
      return { success: true, skipped: true, reason: 'no_actual_diff' };
    }

    this._isPushing = true;
    let editSeqAtSend = (this.store && this.store.localEditSeq) || 0;
    try {
      // 關鍵防舊覆蓋新保護 (v76)：若裝置剛開機/喚醒且尚未完成首次雲端對齊，除非明確 forceOverwrite，推送前必先拉取融合雲端最新！
      if (!this.hasCompletedInitialPull && !forceOverwrite) {
        await this.pull({ silent: true, bypassGrace: true });
      }

      this.syncStatus = 'syncing';
      this.notify();

      const account = this.config.googleAccount || 'xining502@gmail.com';

      // 🔥 核心突破 (v63/v76)：推送前最新基準預檢 (Pre-Push Fresh-Base Barrier)
      let effectiveDiff = (this.store && typeof this.store.computeLocalDiff === 'function')
        ? this.store.computeLocalDiff()
        : localDiff;
      if (this.config.googleScriptUrl && !forceOverwrite && ((Date.now() - (this._lastSuccessfulPullTime || 0) > 1200) || !(this._lastSyncedCloudRev > 0))) {
        try {
          const preStart = Date.now();
          const preSep = this.config.googleScriptUrl.includes('?') ? '&' : '?';
          const preSince = this._lastSyncedCloudRev > 0 ? `&sinceRev=${this._lastSyncedCloudRev}` : '';
          const preUrl = `${this.config.googleScriptUrl}${preSep}account=${encodeURIComponent(account)}&action=pull${preSince}&_t=${Date.now()}`;
          const preCtrl = new AbortController();
          const preTmr = setTimeout(() => preCtrl.abort(), 6500);
          const preRes = await fetch(preUrl, { method: 'GET', signal: preCtrl.signal });
          clearTimeout(preTmr);
          const preRtt = Date.now() - preStart;
          if (preRes.ok) {
            const preJson = await preRes.json();
            if (preJson && (preJson.serverTime || preJson.timestamp) && this.store && typeof this.store.calibrateServerClock === 'function') {
              this.store.calibrateServerClock(preJson.serverTime || preJson.timestamp, preRtt);
            }
            if (preJson && preJson.unchanged === true) {
              this._lastSuccessfulPullTime = Date.now();
              this.hasCompletedInitialPull = true;
            } else if (preJson && preJson.students && Array.isArray(preJson.students)) {
              const normPre = this.store.normalizeData(preJson);
              const preRev = Number(normPre && normPre.cloudRevision) || 0;
              const preTime = Number(normPre && normPre.lastModified) || 0;
              if (normPre && (preRev > (this._lastSyncedCloudRev || 0) || preTime > (this._lastSyncedRemoteTime || 0) || !(this._lastSyncedCloudRev > 0))) {
                // 3-Way 非破壞性融合：保留本機修改 ＋ 吸收他端最新修改
                this.store.data = this.store.mergeRemoteData(normPre, { forceRemoteWin: false, remoteIsAuthoritative: false });
                if (preRev > 0) {
                  this._lastSyncedCloudRev = preRev;
                  this.store.data.cloudRevision = preRev;
                }
                if (preTime > 0) this._lastSyncedRemoteTime = preTime;
                if (typeof this.store.captureSyncedSnapshot === 'function') {
                  this.store.captureSyncedSnapshot(normPre);
                }
                this.store.saveInternal({ updateTimestamp: false, triggerPush: false });
                if (typeof this.store.computeLocalDiff === 'function') {
                  effectiveDiff = this.store.computeLocalDiff();
                }
              }
              this._lastSuccessfulPullTime = Date.now();
              this.hasCompletedInitialPull = true;
            }
          }
        } catch (_) {
          // 預檢逾時不阻斷正常推送，仍由雲端 GAS 3-Way + 時間戳裁判保護
        }
      }

      // 重新精準擷取「即將送出瞬間」之 editSeqAtSend 與 effectiveDiff，防範預檢期間老師又新增了自省卡
      editSeqAtSend = (this.store && this.store.localEditSeq) || 0;
      if (this.store && typeof this.store.computeLocalDiff === 'function') {
        effectiveDiff = this.store.computeLocalDiff();
      }

      // 預檢融合後若發現本機變更已被雲端更新版涵蓋（effectiveDiff 變空），且非明確強制覆蓋，直接安全結束不浪費配額、不覆蓋他端！
      if (!forceOverwrite && effectiveDiff.hasBaseline && !effectiveDiff.hasAnyChange) {
        if (this.store && typeof this.store.clearLocalEditsDirty === 'function') {
          this.store.clearLocalEditsDirty(editSeqAtSend);
        }
        this.syncStatus = 'success';
        this.lastSyncTime = new Date();
        this.lastError = null;
        this.notify();
        return { success: true, skipped: true, reason: 'merged_already_up_to_date' };
      }

      const isForceFull = Boolean(forceOverwrite && (!effectiveDiff.changedFields || effectiveDiff.changedFields.length === 0));
      if (this.store && this.store.data) {
        this.store.data.syncMeta = {
          deviceId: this.store.deviceId || 'unknown',
          tabId: this.store.tabSessionId || '',
          editedAt: this.store.data.lastModified || (typeof this.store.getSyncedNow === 'function' ? this.store.getSyncedNow() : Date.now()),
          baseCloudRev: this._lastSyncedCloudRev || Number(this.store.data.cloudRevision) || 0,
          forceFullOverwrite: isForceFull,
          changedFields: isForceFull ? ['students', 'attendance', 'homework', 'contactBook', 'contactBookHistory', 'pointLogs', 'behaviorCards', 'rewardCards', 'rewardRedemptions', 'seatingChart', 'announcements'] : (effectiveDiff.changedFields || []),
          studentSeatNos: effectiveDiff.studentSeatNos || [],
          attendanceCells: effectiveDiff.attendanceCells || [],
          homeworkCells: effectiveDiff.homeworkCells || [],
          homeworkChangedIds: effectiveDiff.homeworkChangedIds || [],
          contactDates: effectiveDiff.contactDates || [],
          behaviorCardIds: effectiveDiff.behaviorCardIds || []
        };
      }

      let pushedToLocal = false;
      let pushedToCloud = false;
      let usedNoCorsFallback = false;
      let hadConcurrentMerge = false;
      let pushError = null;
      const slimData = this.buildSyncPayload();
      // ★ v150 核彈級防漏推修復：嚴格備份「本次實際送出」的快照副本！
      // 絕不可於推送回傳後拿當下 this.store.data 當基準快照，否則推送途中新增的自省卡／愛班卡會被誤認已同步而永久漏推！
      const pushedDataSnapshot = JSON.parse(JSON.stringify(slimData));
      const payload = JSON.stringify(slimData);
      const isLocal = isLocalHostOrLAN(typeof window !== 'undefined' ? window.location.hostname : '');
      const cloudPushRequired = Boolean(this.config.googleScriptUrl);
      // 1. 若運行於本機伺服器、區網或 file:// 模式，推送到 local /api/sync
      if (isLocal && !this.lanTemporarilyDisabled) {
        try {
          const localController = new AbortController();
          const localTimeout = setTimeout(() => localController.abort(), 3500);
          const localUrl = this.getLocalApiUrl(force ? '/api/sync?force=1' : '/api/sync');
          const localRes = await fetch(localUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            signal: localController.signal
          });
          clearTimeout(localTimeout);

          if (localRes.ok) {
            pushedToLocal = true;
            this.lanFailCount = 0;
            this.lanTemporarilyDisabled = false;
            try {
              const resJson = await localRes.json();
              if (resJson && resJson.data) {
                this.store.data = this.store.normalizeData(resJson.data);
                this.store.saveInternal({ updateTimestamp: false, triggerPush: false });
              }
            } catch (_) {}
          } else if (localRes.status === 409) {
            const conflictJson = await localRes.json();
            console.warn('[CloudSync] 伺服器有更新版本，主動觸發 Pull 拉取最新資料！', conflictJson);
            this.syncStatus = 'error';
            this.lastError = conflictJson.message || '伺服器已有更新版本';
            this.notify();
            await this.pull({ silent: false });
            return { success: false, conflict: true, message: this.lastError };
          } else {
            pushError = `伺服器回應狀態 ${localRes.status}`;
          }
        } catch (err) {
          console.warn('[CloudSync] 本地區網推送失敗:', err.message);
        }
      }

      // 2. 若有設定 Google Apps Script Web App 網址，推送到 Google 雲端庫 (電信外網雙向核心)
      if (this.config.googleScriptUrl) {
        const postPayload = JSON.stringify({
          account: account,
          data: slimData
        });
        let gasSent = false;

        try {
          const pushReqStart = Date.now();
          const gasController = new AbortController();
          const gasTimeout = setTimeout(() => gasController.abort(), 18000);
          const gasRes = await fetch(this.config.googleScriptUrl, {
            method: 'POST',
            mode: 'cors',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: postPayload,
            signal: gasController.signal
          });
          clearTimeout(gasTimeout);
          const pushReqRtt = Date.now() - pushReqStart;
          if (gasRes.ok) {
            const rawGasText = await gasRes.text();
            let gasJson = null;
            try {
              gasJson = JSON.parse(rawGasText);
            } catch (_) {
              const lowerTxt = String(rawGasText || '').toLowerCase();
              if (lowerTxt.includes('<html') || lowerTxt.includes('<!doctype') || lowerTxt.includes('error') || lowerTxt.includes('exception')) {
                pushError = 'Google 雲端回傳異常頁面（請確認雲端腳本已部署為「所有人可存取」且網址結尾為 /exec）';
                console.error('[CloudSync] Google 雲端回傳非 JSON 錯誤頁:', rawGasText.slice(0, 200));
              } else {
                gasSent = true;
                pushedToCloud = true;
              }
            }
            if (gasJson) {
              if ((gasJson.serverTime || gasJson.timestamp) && this.store && typeof this.store.calibrateServerClock === 'function') {
                this.store.calibrateServerClock(gasJson.serverTime || gasJson.timestamp, pushReqRtt);
              }
              if (gasJson.success === false) {
                pushError = gasJson.error || 'Google 雲端儲存失敗（可能儲存空間已滿，請升級 v9.3 15GB 雲端硬碟腳本）';
                console.error('[CloudSync] Google 雲端回報寫入失敗:', pushError);
              } else if (gasJson.staleRejected === true) {
                // 舊版 GAS 退回過期推送時，絕不可誤當成已上傳成功並清掉本機編輯！改保留本機變更並觸發安全融合後重推！
                hadConcurrentMerge = true;
                pushError = '雲端已有他端更新，正在自動融合保留雙方操作...';
                console.warn('[CloudSync] 偵測到並發更新 (staleRejected)，保留本機修改並融合遠端後重試！');
              } else {
                gasSent = true;
                pushedToCloud = true;
                this._consecutivePullFails = 0;
                this._backoffUntil = 0;
                if (gasJson.hadConcurrentMerge) hadConcurrentMerge = true;
                if (gasJson.storageEngine) this.lastStorageEngine = gasJson.storageEngine;
                if (gasJson.cloudRevision) {
                  this._lastSyncedCloudRev = Number(gasJson.cloudRevision) || this._lastSyncedCloudRev;
                  this.store.data.cloudRevision = this._lastSyncedCloudRev;
                }
                if (gasJson.lastModified) {
                  this._lastSyncedRemoteTime = Number(gasJson.lastModified) || this._lastSyncedRemoteTime;
                }
              }
            }
          } else {
            pushError = `Google 雲端回應異常 (HTTP ${gasRes.status})`;
          }
        } catch (corsErr) {
          console.warn('[CloudSync] CORS 模式推送受限，自動切換 no-cors 相容通道:', corsErr.message);
          try {
            const fallbackCtrl = new AbortController();
            const fallbackTmr = setTimeout(() => fallbackCtrl.abort(), 16000);
            await fetch(this.config.googleScriptUrl, {
              method: 'POST',
              mode: 'no-cors',
              redirect: 'follow',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: postPayload,
              signal: fallbackCtrl.signal
            });
            clearTimeout(fallbackTmr);
            gasSent = true;
            pushedToCloud = true;
            usedNoCorsFallback = true;
          } catch (err) {
            pushError = err.message;
            console.warn('[CloudSync] Google 雲端備援推送失敗:', err.message);
          }
        }

        // 離頁備援：僅在標準通道皆失敗、資料小於 60KB 且 sendBeacon 真實回傳 true 時才視為成功
        if (!gasSent && !hadConcurrentMerge) {
          try {
            if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
              const blob = new Blob([postPayload], { type: 'text/plain;charset=utf-8' });
              if (blob.size < 60000) {
                const sent = navigator.sendBeacon(this.config.googleScriptUrl, blob);
                if (sent) {
                  pushedToCloud = true;
                  usedNoCorsFallback = true;
                  pushError = null;
                }
              }
            }
          } catch (_) {}
        }
      }

      const pushedToAny = Boolean(pushedToCloud || pushedToLocal);
      // 關鍵修復 (v62)：若已設定 Google 雲端連接器，必須「Google 雲端真實確認寫入 (pushedToCloud)」才可清除本機未上傳標記！
      // 徹底杜絕電腦只存到 localhost:3000 就清掉髒標記，5 秒後被 Google 雲端裡的手機舊資料覆蓋掉電腦最新動作！
      const cloudConfirmed = cloudPushRequired ? pushedToCloud : pushedToAny;

      if (cloudConfirmed) {
        this._lastPushCompleteTime = Date.now();
        this._lastPushWasNoCors = usedNoCorsFallback;
        const hadNewEditsDuringPush = Boolean(this.store && (this.store.localEditSeq || 0) !== editSeqAtSend);
        if (this.store && typeof this.store.clearLocalEditsDirty === 'function') {
          this.store.clearLocalEditsDirty(editSeqAtSend);
        }
        // ★ v150：僅記錄「本次實際已送達雲端」之 pushedDataSnapshot，絕不把推送途中新改的卡牌吞進基準快照！★
        if (this.store && typeof this.store.captureSyncedSnapshot === 'function' && !hadConcurrentMerge && !usedNoCorsFallback) {
          pushedDataSnapshot.cloudRevision = this._lastSyncedCloudRev || pushedDataSnapshot.cloudRevision || 0;
          this.store.captureSyncedSnapshot(pushedDataSnapshot);
        }
        if (this.store && !usedNoCorsFallback) {
          this.store.saveInternal({ updateTimestamp: false, triggerPush: false });
        }
        this.syncStatus = 'success';
        this.lastSyncTime = new Date();
        this.lastError = null;
        this.notify();
        if (hadNewEditsDuringPush) {
          const prevQ = this._queuedPushOptions || { silent: true, force: false, forceOverwrite: false };
          this._queuedPushOptions = { silent: prevQ.silent, force: true, forceOverwrite: prevQ.forceOverwrite };
        }
        if (hadConcurrentMerge) {
          // 雲端已成功合併雙方並發修改，400ms 後拉回完整融合結果對齊他端未衝突修改（bypassGrace 確保不被保護窗跳過）！
          setTimeout(() => { this.pull({ silent: true, force: false, bypassGrace: true }); }, 400);
        } else if (usedNoCorsFallback) {
          // v76：no-cors 通道無法直接讀回最新 cloudRevision，2.5 秒後自動驗證拉取對齊真實雲端版號！
          setTimeout(() => { this.pull({ silent: true, force: false, bypassGrace: true }); }, 2500);
        }
        return { success: true, pushedToCloud, pushedToLocal, hadConcurrentMerge, timestamp: this.lastSyncTime };
      } else {
        this.syncStatus = 'error';
        this.lastError = pushError || (isLocal ? '無法連線至 Google 雲端（已保留本機編輯防止被舊資料覆蓋）' : '尚未設定 Google 雲端連接器，資料僅存於本裝置瀏覽器');
        this.notify();
        if (hadConcurrentMerge) {
          // 舊版 GAS 回報 staleRejected：加上 bypassGrace:true 真正拉回最新雲端版號並保留本機變更欄位，再立即安全重推（絕不傳 forceOverwrite）！
          setTimeout(async () => {
            try {
              await this.pull({ silent: true, force: false, bypassGrace: true });
              await this.push({ silent: true, force: false });
            } catch (_) {}
          }, 500);
        }
        return { success: false, pushedToCloud: false, pushedToLocal, error: this.lastError };
      }
    } finally {
      this._isPushing = false;
      const queuedOpts = this._queuedPushOptions;
      this._queuedPushOptions = null;
      if (queuedOpts) {
        setTimeout(() => {
          try { this.push(queuedOpts); } catch (_) {}
        }, 30);
      }
    }
  }

  async pull({ silent = false, force = false, preferLocal = false, bypassGrace = false } = {}) {
    if (!this.config.enabled) return { success: false, message: '雲端同步未啟用' };
    if (this._isPulling && !force && !bypassGrace) return { success: true, skipped: true };
    // 防推送中倒灌保護 (v63)：no-cors 備援通道延長至 7.5 秒等待 Google Drive 寫入完成；衝突融合時支援 bypassGrace 不被跳過！
    const graceMs = this._lastPushWasNoCors ? 7500 : 3500;
    const recentlyEdited = Boolean(this.store && this.store.lastLocalEditTime && (Date.now() - this.store.lastLocalEditTime < 3500));
    if (!force && !bypassGrace && (this._isPushing || recentlyEdited || (Date.now() - this._lastPushCompleteTime < graceMs))) {
      return { success: true, skipped: true, reason: 'push_grace_window' };
    }
    this._isPulling = true;
    this.syncStatus = 'syncing';
    this.notify();
    try {
      return await this._executePull({ silent, force, preferLocal });
    } finally {
      this._isPulling = false;
    }
  }

  async _executePull({ silent = false, force = false, preferLocal = false } = {}) {

    const account = this.config.googleAccount || 'xining502@gmail.com';
    let remoteData = null;
    let pullError = null;
    let gasReturnedEmpty = false;
    const isLocal = isLocalHostOrLAN(typeof window !== 'undefined' ? window.location.hostname : '');
    const localHasRealRoster = Boolean(this.store && this.store.data && this.store.data.students && this.store.data.students[0] && this.store.data.students[0].name === "洪永恩");

    // 0. 若由同 Wi-Fi 本機伺服器 SSE 推播觸發且未設定 Google 雲端連接器時，從本機伺服器秒級拉取（若已啟用 Google 雲端則嚴格以 Google 雲端為唯一權威，絕不被電腦本機舊 data_sync.json 蓋掉手機！）
    if (preferLocal && isLocal && !this.config.googleScriptUrl && !this.lanTemporarilyDisabled) {
      try {
        const localController = new AbortController();
        const localTimeout = setTimeout(() => localController.abort(), 2000);
        const localRes = await fetch(this.getLocalApiUrl(), {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache' },
          signal: localController.signal
        });
        clearTimeout(localTimeout);
        if (localRes.ok) {
          const json = await localRes.json();
          if (json && json.students && Array.isArray(json.students)) {
            remoteData = json;
            this.lanFailCount = 0;
            this.lanTemporarilyDisabled = false;
          }
        }
      } catch (_) {}
    }

    // 1. 優先嘗試 Google Apps Script Web App (跨裝置、跨電信外網 4G/5G 最佳且唯一雙向中繼站)
    if (!remoteData && this.config.googleScriptUrl) {
      try {
        const cacheBust = `_t=${Date.now()}&_r=${Math.random().toString(36).substring(2, 7)}`;
        const sep = this.config.googleScriptUrl.includes('?') ? '&' : '?';
        // 若非強制拉取且已有已對齊版號，附上極輕量 sinceRev 探針（v9.0 無變動只回 35B，省下 98% 配額與流量！）
        const sinceRevParam = (!force && this._lastSyncedCloudRev > 0) ? `&sinceRev=${this._lastSyncedCloudRev}` : '';
        const gasUrl = `${this.config.googleScriptUrl}${sep}account=${encodeURIComponent(account)}&action=pull${sinceRevParam}&${cacheBust}`;

        const pullReqStart = Date.now();
        const gasController = new AbortController();
        // v70：放寬拉取逾時至 16 秒，容納 Google Apps Script 冷啟動不誤斷線
        const gasTimeout = setTimeout(() => gasController.abort(), 16000);

        // Safari 友善設計：不傳送 Cache-Control / Pragma 自訂標頭，避免觸發 Google Apps Script 不支援的 OPTIONS 預檢
        const res = await fetch(gasUrl, {
          method: 'GET',
          signal: gasController.signal
        });
        clearTimeout(gasTimeout);
        const pullReqRtt = Date.now() - pullReqStart;

        if (res.ok) {
          const json = await res.json();
          if (json && (json.serverTime || json.timestamp) && this.store && typeof this.store.calibrateServerClock === 'function') {
            this.store.calibrateServerClock(json.serverTime || json.timestamp, pullReqRtt);
          }
          this._consecutivePullFails = 0;
          this._backoffUntil = 0;
          if (json && json.unchanged === true) {
            if (json.storageEngine) this.lastStorageEngine = json.storageEngine;
            this._lastSuccessfulPullTime = Date.now();
            this.hasCompletedInitialPull = true;
            this.syncStatus = 'success';
            this.lastSyncTime = new Date();
            this.lastError = null;
            this.notify();
            return { success: true, timestamp: this.lastSyncTime, updated: false, unchanged: true };
          }
          if (json && json.students && Array.isArray(json.students)) {
            remoteData = json;
          } else if (json && typeof json === 'object' && Object.keys(json).length === 0) {
            // Google 雲端硬碟剛建立、目前是完全空白 {}（非斷線錯誤！）
            gasReturnedEmpty = true;
          }
        } else if (res.status === 429 || res.status >= 500) {
          this._consecutivePullFails = (this._consecutivePullFails || 0) + 1;
          const coolMs = Math.min(120000, 30000 * this._consecutivePullFails);
          this._backoffUntil = Date.now() + coolMs;
        }
      } catch (err) {
        this._consecutivePullFails = (this._consecutivePullFails || 0) + 1;
        const coolMs = Math.min(120000, 20000 * this._consecutivePullFails);
        this._backoffUntil = Date.now() + coolMs;
        pullError = err.name === 'AbortError' ? 'Google 雲端冷啟動逾時 (16s)，已自動退避重試' : err.message;
        console.warn('[CloudSync] Google 雲端標準拉取失敗:', err.message);

        // 若 iPhone/iPad Safari 跨網站追蹤限制導致 Fetch 受阻，自動切換至 Safari JSONP 終極相容通道
        if (!remoteData && typeof window !== 'undefined' && typeof document !== 'undefined') {
          try {
            const jsonpData = await this.pullViaJsonp(this.config.googleScriptUrl, account);
            if (jsonpData && jsonpData.students && Array.isArray(jsonpData.students)) {
              remoteData = jsonpData;
              pullError = null;
              console.log('[CloudSync] ✅ 透過 Safari JSONP 通道成功載入最新雲端存檔！');
            } else if (jsonpData && typeof jsonpData === 'object' && Object.keys(jsonpData).length === 0) {
              gasReturnedEmpty = true;
              pullError = null;
            }
          } catch (_) {}
        }
      }
    }

    // 核心防覆蓋鐵律 (v63)：若 Google 雲端硬碟是全新空白 {}，且本機已有真實五年二班資料，主動初始化寫入 Google 雲端硬碟一次，
    // 絕對不可降級去讀 GitHub 上凍結的 11/30 舊檔 data_sync.json 把手機最新資料洗掉！
    if (gasReturnedEmpty && localHasRealRoster) {
      this.hasCompletedInitialPull = true;
      this.syncStatus = 'success';
      this.lastSyncTime = new Date();
      this.lastError = null;
      this.notify();
      if (!this._seededEmptyCloudOnce) {
        this._seededEmptyCloudOnce = true;
        console.log('[CloudSync] 偵測到 Google 雲端硬碟為全新空白庫，主動初始化寫入本機真實班級資料...');
        setTimeout(() => { this.push({ silent: true, force: true, forceOverwrite: true }); }, 200);
      }
      return { success: true, timestamp: this.lastSyncTime, updated: false, seededEmptyCloud: true };
    }

    // 2. 若尚未設定 Google 雲端連接器（純同 Wi-Fi 內網模式）或本機尚無真實名冊時，才從本地 /api/sync 讀取
    // 嚴禁在已啟用 Google 雲端時，因單次逾時降級去讀電腦本機舊 data_sync.json 把手機洗白！
    if (!remoteData && isLocal && (!this.config.googleScriptUrl || !localHasRealRoster) && !this.lanTemporarilyDisabled) {
      try {
        const localController = new AbortController();
        const localTimeout = setTimeout(() => localController.abort(), 2500);

        const localRes = await fetch(this.getLocalApiUrl(), {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
          },
          signal: localController.signal
        });
        clearTimeout(localTimeout);

        if (localRes.ok) {
          const json = await localRes.json();
          if (json && json.students && Array.isArray(json.students)) {
            remoteData = json;
            this.lanFailCount = 0;
            this.lanTemporarilyDisabled = false;
          }
        }
      } catch (err) {
        this.lanFailCount = (this.lanFailCount || 0) + 1;
        // 連續 2 次區網連線失敗/超時，且目前不是本機 localhost，判定手機已離開 Wi-Fi 進入電信外網
        if (this.lanFailCount >= 2 && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
          console.warn('[CloudSync] 偵測到手機處於 4G/5G 電信外網環境，暫停區網嘗試，切換為雲端中繼模式');
          this.lanTemporarilyDisabled = true;
          setTimeout(() => { this.lanTemporarilyDisabled = false; }, 30000);
        }
        console.warn('[CloudSync] 本地區網拉取失敗 (若處於電信外網屬正常現象):', err.message);
      }
    }

    // 3. 靜態環境 (GitHub Pages / 靜態託管)：僅限「尚未設定 Google 雲端連接器」或「本機尚無真實名冊的全新裝置」才允許讀靜態 data_sync.json！
    // 徹底根治 (v63)：絕不讓 GitHub 上凍結的 11/30 舊電腦檔 data_sync.json 在 Google 雲端逾時或空白時倒灌覆蓋手機最新操作！
    if (!remoteData && (!this.config.googleScriptUrl || !localHasRealRoster) && typeof window !== 'undefined' && window.location) {
      try {
        const cacheBuster = `t=${Date.now()}`;
        const staticUrls = [
          `./data_sync_${encodeURIComponent(account)}.json?${cacheBuster}`,
          `./data_sync.json?${cacheBuster}`
        ];
        for (const url of staticUrls) {
          try {
            const sRes = await fetch(url, { cache: 'no-cache' });
            if (sRes.ok) {
              const sJson = await sRes.json();
              if (sJson && sJson.students && Array.isArray(sJson.students)) {
                remoteData = sJson;
                console.log(`[CloudSync] 成功自靜態檔案 (${url}) 載入初始班級存檔！`);
                break;
              }
            }
          } catch (_) {}
        }
      } catch (err) {
        console.warn('[CloudSync] 靜態檔案拉取失敗:', err);
      }
    }

    // 4. 若以上遠端皆無回應，僅當本機尚無真實名冊 (!localHasRealRoster) 且手動強制同步時才採用內嵌主存檔（絕不覆蓋手機／電腦已編輯資料！）
    if (!remoteData && force && !localHasRealRoster) {
      console.log('[CloudSync] 遠端無回應且本機無名冊，採用內嵌主存檔作為初始來源');
      remoteData = JSON.parse(JSON.stringify(MASTER_ROSTER_BACKUP_20261119));
    }

    if (remoteData) {
      let isUpdated = false;
      const normalizedRemote = this.store.normalizeData(remoteData);
      if (normalizedRemote) {
        // --- 密碼防護鎖：遠端若是預設密碼且本地已有自訂密碼，嚴格保留本地密碼 ---
        const localPass = (this.store.data && this.store.data.queenPassword) || 
          (typeof localStorage !== 'undefined' && localStorage.getItem('xining_custom_queen_password'));
        if (localPass && localPass !== 'queen') {
          if (!normalizedRemote.queenPassword || normalizedRemote.queenPassword === 'queen') {
            normalizedRemote.queenPassword = localPass;
          }
        } else if (normalizedRemote.queenPassword && normalizedRemote.queenPassword !== 'queen') {
          if (typeof localStorage !== 'undefined') {
            try { localStorage.setItem('xining_custom_queen_password', normalizedRemote.queenPassword); } catch (_) {}
          }
        }

        const remoteTime = normalizedRemote.lastModified || 0;
        const localTime = this.store.data.lastModified || 0;

        const localIsReal = this.store.data.students && this.store.data.students[0] && this.store.data.students[0].name === "洪永恩";
        const remoteIsReal = normalizedRemote.students && normalizedRemote.students[0] && normalizedRemote.students[0].name === "洪永恩";

        if (localIsReal && !remoteIsReal && !force) {
          console.warn('[CloudSync] 遠端資料非真實名冊，嚴防覆蓋，並反向推送正確名冊至遠端！');
          this.push({ silent: true, force: true });
          this.syncStatus = 'success';
          this.notify();
          return { success: true, timestamp: new Date(), updated: false };
        }

        // 核心防舊倒灌鎖：若本機小小兵人數多於遠端且時間戳更新，遠端為缺漏小小兵之舊存檔，嚴防覆蓋，反向推送更新遠端！
        const localCount = (this.store.data.students || []).length;
        const remoteCount = (normalizedRemote.students || []).length;
        if (localCount > remoteCount && localTime >= remoteTime && !force) {
          console.warn(`[CloudSync] 本機名冊擁有更多小小兵 (${localCount} 人 > 遠端 ${remoteCount} 人)，嚴防被缺少小小兵的舊遠端倒灌，反向推送保全最新資料！`);
          this.push({ silent: true, force: true });
          this.syncStatus = 'success';
          this.notify();
          return { success: true, timestamp: new Date(), updated: false };
        }

        const remoteRev = Number(normalizedRemote.cloudRevision) || 0;
        const localRev = Number(this._lastSyncedCloudRev || (this.store.data && this.store.data.cloudRevision) || 0);
        // v76 防舊快取倒灌鎖：若遠端回傳的雲端版號竟然比本機已確認的版號更舊（例如快取延遲），絕不可拿舊資料倒蓋本機！
        if (!force && !this.justScannedQr && remoteRev > 0 && localRev > 0 && remoteRev < localRev) {
          console.warn(`[CloudSync] 偵測到遠端回傳較舊版號 (remoteRev=${remoteRev} < localRev=${localRev})，已自動攔截防止舊資料倒灌！`);
          this.hasCompletedInitialPull = true;
          this.syncStatus = 'success';
          this.lastSyncTime = new Date();
          this.notify();
          return { success: true, timestamp: this.lastSyncTime, updated: false, skippedStaleRemote: true };
        }

        const remoteChanged = (remoteRev > 0 && remoteRev !== this._lastSyncedCloudRev) ||
                              (remoteTime > 0 && remoteTime !== this._lastSyncedRemoteTime);
        const fromOtherDevice = Boolean(
          normalizedRemote.syncMeta &&
          normalizedRemote.syncMeta.deviceId &&
          this.store &&
          normalizedRemote.syncMeta.deviceId !== this.store.deviceId
        );
        const noLocalUnsyncedEdits = Boolean(this.store && !this.store.hasUnsyncedLocalEdits);

        // 智慧比對：若遠端時間戳較新、遠端有實質變更、遠端版號已推進（來自手機或其他裝置）、或掃碼強制同步，立即進行雙向融合
        const hasUpdates = this.hasRemoteUpdates(this.store.data, normalizedRemote);

        if (force || this.justScannedQr || remoteTime > localTime || hasUpdates || (!localIsReal && remoteIsReal) || (noLocalUnsyncedEdits && (remoteChanged || fromOtherDevice))) {
          const shouldForceRemote = Boolean(force || this.justScannedQr);
          const remoteIsAuthoritative = Boolean(shouldForceRemote || noLocalUnsyncedEdits);
          this.justScannedQr = false;
          this.store.recordLocalSnapshot(`雲端拉取前備份 (遠端: ${remoteTime ? new Date(remoteTime).toLocaleTimeString() : '無時間戳'})`);
          // 核心修復 (v59/v76)：本機無未上傳編輯時，雲端即為唯一權威；並搭配靜默卡牌同步絕不反手設髒！
          this.store.data = this.store.mergeRemoteData(normalizedRemote, {
            forceRemoteWin: shouldForceRemote,
            remoteIsAuthoritative: remoteIsAuthoritative
          });
          this.store.saveInternal({ updateTimestamp: false, triggerPush: false });
          if (typeof window !== 'undefined') {
            if (this.store && typeof this.store.migrateUntouchedUpcomingHomeworkToSubmitted === 'function') {
              this.store.migrateUntouchedUpcomingHomeworkToSubmitted({ triggerPush: true });
            }
            if (this.store && typeof this.store.syncAllStudentsCards === 'function') {
              // v76 核彈級根治：拉取後必須傳 { saveQuietly: true }，絕不可呼叫 this.save() 設髒與反推蓋掉他端！
              this.store.syncAllStudentsCards({ saveQuietly: true });
            }
            if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
              window.KingdomUI.refreshCurrentView();
            }
            // ⚡ 效能優化：僅對當前使用者眼前可見的視圖進行渲染，隱藏分頁於點選時即時渲染，節省 85% 運算
            const isElVisible = (id) => {
              const el = document.getElementById(id);
              return el && !el.classList.contains('hidden') && el.style.display !== 'none';
            };
            if (isElVisible('morningBoardView') && typeof renderMorningBoard === 'function') renderMorningBoard();
            if (isElVisible('trafficView') && typeof renderTrafficView === 'function') renderTrafficView();
            if (isElVisible('trafficDetailModal') && typeof activeTrafficStudentId !== 'undefined' && activeTrafficStudentId && typeof openTrafficDetailModal === 'function') {
              openTrafficDetailModal(activeTrafficStudentId);
            }
            if (isElVisible('seatingView') && typeof renderSeatingChart === 'function') renderSeatingChart();
            if (isElVisible('teacherView')) {
              if (typeof renderCurrentTeacherTab === 'function') renderCurrentTeacherTab();
              if (typeof renderHomeworkSummaryBoard === 'function') renderHomeworkSummaryBoard();
              if (typeof renderPointsView === 'function') renderPointsView();
              if (typeof renderRewardCards === 'function') renderRewardCards();
              if (typeof renderRosterView === 'function') renderRosterView();
            }
            if (isElVisible('contactProjectionModal') && typeof renderContactProjectionView === 'function') renderContactProjectionView();
            if (isElVisible('pointsProjectionModal') && typeof renderPointsProjection === 'function') renderPointsProjection();
            if (typeof renderFairyWhiteboard === 'function') renderFairyWhiteboard();
            if (typeof checkAndDisplayFairyWhiteboardPopup === 'function') checkAndDisplayFairyWhiteboardPopup({ fromSync: true });
            if (typeof checkAndDisplayLiveBroadcast === 'function') checkAndDisplayLiveBroadcast({ fromSync: true });
            if (typeof renderFloatingToothBrushingWidget === 'function') renderFloatingToothBrushingWidget();
            if (typeof renderDateCountdownUI === 'function') renderDateCountdownUI();
            if ((isElVisible('parentView') || isElVisible('parentDashboard')) && typeof renderParentPortal === 'function') renderParentPortal();
          }
          // 徹底移除背景自動同步時彈出的右下角 Toast，保持大螢幕與操作介面極致純淨，不再干擾導師
          isUpdated = true;
          // ★ v150：拉取融合後若本機仍有尚未上傳之編輯（如作業未交自省卡／愛班卡／獎勵卡），自動排程補推確保跨裝置同步！★
          if (this.store.hasUnsyncedLocalEdits) {
            this.schedulePush();
          }
        }
        // 核心校準 (v59/v62)：徹底移除「localTime > remoteTime 就背景亂推覆蓋雲端」的危險行為，並即時更新三方比對基準快照與雲端版號！
        if (remoteRev > 0) this._lastSyncedCloudRev = remoteRev;
        if (remoteTime > 0) this._lastSyncedRemoteTime = remoteTime;
        this._lastSuccessfulPullTime = Date.now();
        if (this.store && !this.store.hasUnsyncedLocalEdits && typeof this.store.captureSyncedSnapshot === 'function') {
          this.store.captureSyncedSnapshot(this.store.data);
        }
      }

      this.hasCompletedInitialPull = true;
      this.syncStatus = 'success';
      this.lastSyncTime = new Date();
      this.lastError = null;
      this.notify();
      return { success: true, timestamp: this.lastSyncTime, updated: isUpdated };
    } else {
      this.hasCompletedInitialPull = true;
      if (this.config.googleScriptUrl || isLocal) {
        this.syncStatus = 'error';
        this.lastError = pullError || '尚無同步存檔';
      } else {
        this.syncStatus = 'idle';
      }
      this.notify();
      return { success: false, error: this.lastError };
    }
  }

  // Safari / iOS 專用 JSONP 跨網域拉取通道 (完全免疫 CORS 與 302 重定向跨域阻擋)
  pullViaJsonp(gasUrl, account) {
    return new Promise((resolve) => {
      if (typeof document === 'undefined') return resolve(null);
      const callbackName = `__gas_cb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const script = document.createElement('script');
      const timer = setTimeout(() => {
        cleanup();
        resolve(null);
      }, 16000);

      function cleanup() {
        clearTimeout(timer);
        if (script.parentNode) script.parentNode.removeChild(script);
        try { delete window[callbackName]; } catch (_) {}
      }

      window[callbackName] = (data) => {
        cleanup();
        resolve(data);
      };

      script.onerror = () => {
        cleanup();
        resolve(null);
      };

      const cacheBust = `_t=${Date.now()}`;
      const sep = gasUrl.includes('?') ? '&' : '?';
      script.src = `${gasUrl}${sep}account=${encodeURIComponent(account)}&action=pull&callback=${callbackName}&${cacheBust}`;
      document.head.appendChild(script);
    });
  }

  // 檢查遠端存檔是否含有本地尚未擁有的最新資訊 (版本號遞增、新增小小兵、點數變動、打卡更新、作業新交/訂正、聯絡簿更新等)
  hasRemoteUpdates(local, remote) {
    if (!remote || !remote.students || !Array.isArray(remote.students)) return false;
    if (!local || !local.students || !Array.isArray(local.students)) return true;

    // 0. 單調遞增雲端版本號 (cloudRevision) 與跨裝置指紋比對：只要雲端版號推進或來自他端最新推送，100% 判定有更新！
    const rRev = Number(remote.cloudRevision) || 0;
    const lRev = Number(local.cloudRevision) || 0;
    if (rRev > lRev) return true;
    if (rRev > 0 && this._lastSyncedCloudRev > 0 && rRev !== this._lastSyncedCloudRev) return true;
    if (remote.syncMeta && remote.syncMeta.deviceId && this.store && remote.syncMeta.deviceId !== this.store.deviceId) {
      const rEdited = Number(remote.syncMeta.editedAt) || Number(remote.lastModified) || 0;
      if (rEdited > 0 && rEdited !== this._lastSyncedRemoteTime) return true;
    }

    const rTime = Number(remote.lastModified) || 0;
    const lTime = Number(local.lastModified) || 0;

    // 1. 若遠端時間戳明確較新，一律視為有更新
    if (rTime > lTime) return true;

    // 關鍵防舊覆蓋保護：若本地小小兵人數多於遠端，且本地時間戳不小於遠端，代表遠端為缺少小小兵的舊檔，絕不可視為更新！
    if (local.students.length > remote.students.length && lTime >= rTime) {
      return false;
    }

    // 2. 名冊人數比對：若遠端小小兵人數更多（例如手機剛冊封新小小兵），100% 判定有更新！
    if (remote.students.length > local.students.length) return true;

    // 檢查遠端是否有本地缺少的小小兵
    const hasNewStudent = remote.students.some(rSt => !local.students.some(lSt => lSt.seatNo === rSt.seatNo || lSt.id === rSt.id));
    if (hasNewStudent) return true;

    // 3. 加扣點歷程與點數比對 (遠端是否有更新的記功紀錄或不同的點數)
    const rLogs = remote.pointLogs || [];
    const lLogs = local.pointLogs || [];
    const rLatestLogId = (rLogs[0] && rLogs[0].id) || 0;
    const lLatestLogId = (lLogs[0] && lLogs[0].id) || 0;
    if (rLatestLogId > lLatestLogId) return true;

    // 4. 比對個別小小兵點數與生涯累積總額是否不同（支援手機加扣點、重設、歸零秒級同步到電腦與平板）
    for (let i = 0; i < remote.students.length; i++) {
      const rSt = remote.students[i];
      const lSt = local.students.find(s => s.seatNo === rSt.seatNo || s.id === rSt.id);
      if (lSt) {
        if (Number(rSt.points) !== Number(lSt.points) || Number(rSt.lifetimePoints) !== Number(lSt.lifetimePoints)) {
          return true;
        }
        if (rSt.name !== lSt.name || rSt.title !== lSt.title || rSt.birthday !== lSt.birthday) {
          return true;
        }
      }
    }

    // 4.5. 特權獎勵卡品項與兌換/核銷/撤銷比對 (支援多裝置新增修改卡牌、使用卡牌、撤銷換卡即時秒級連動)
    if (Array.isArray(remote.rewardCards) && Array.isArray(local.rewardCards)) {
      if (JSON.stringify(remote.rewardCards) !== JSON.stringify(local.rewardCards)) return true;
    }
    const rRed = remote.rewardRedemptions || [];
    const lRed = local.rewardRedemptions || [];
    if (rRed.length !== lRed.length) return true;
    const lRedMap = new Map();
    lRed.forEach(r => { if (r && r.id) lRedMap.set(String(r.id), r); });
    for (let i = 0; i < rRed.length; i++) {
      const rItem = rRed[i];
      if (!rItem || !rItem.id) continue;
      const lItem = lRedMap.get(String(rItem.id));
      if (!lItem || rItem.status !== lItem.status) return true;
    }

    // 比對小小兵個人卡牌抽屜數量是否有變動
    for (let i = 0; i < remote.students.length; i++) {
      const rSt = remote.students[i];
      const lSt = local.students.find(s => s.seatNo === rSt.seatNo || s.id === rSt.id);
      if (lSt) {
        const rCards = Array.isArray(rSt.redeemedCards) ? rSt.redeemedCards.length : -1;
        const lCards = Array.isArray(lSt.redeemedCards) ? lSt.redeemedCards.length : -1;
        if (rCards !== -1 && lCards !== -1 && rCards !== lCards) return true;
      }
    }

    // 5. 簽到表雙向比對 (支援 id / seatNo 雙鍵與取消打卡比對，任何狀態不同、時間戳不同或新增第 28 號打卡即時觸發更新)
    const rAtt = remote.attendance || {};
    const lAtt = local.attendance || {};
    const allAttCheckDates = new Set([...Object.keys(rAtt), ...Object.keys(lAtt)]);
    for (const d of allAttCheckDates) {
      const rDay = rAtt[d] || {};
      const lDay = lAtt[d] || {};
      if (Object.keys(rDay).length !== Object.keys(lDay).length) return true;
      const allSeats = new Set([...Object.keys(rDay), ...Object.keys(lDay)]);
      for (const seat of allSeats) {
        const rRec = rDay[seat];
        const lRec = lDay[seat];
        const rStat = (rRec && rRec.status) || 'pending';
        const lStat = (lRec && lRec.status) || 'pending';
        if (rStat !== lStat) return true;
        if (rRec && lRec && rRec.checkInTime !== lRec.checkInTime) return true;
      }
    }

    // 6. 作業與刪除墓碑比對 (支援跨裝置新增、批閱與即時刪除同步)
    const lDelSet = new Set((local.deletedHomeworkIds || ['1', '2', '3']).map(String));
    const rDelSet = new Set((remote.deletedHomeworkIds || ['1', '2', '3']).map(String));

    // 若遠端含有本地尚未記錄的已刪除作業 ID，視為有更新
    for (const did of rDelSet) {
      if (!lDelSet.has(did)) return true;
    }

    const isCheckFakeOrDeleted = (hw) => {
      if (!hw) return true;
      const idStr = String(hw.id || '');
      if (lDelSet.has(idStr) || rDelSet.has(idStr)) return true;
      if (idStr === '1' || idStr === '2' || idStr === '3') return true;
      if (hw.date === '2026-11-16' || hw.dueDate === '2026-11-16') return true;
      const t = String(hw.title || '').replace(/\s+/g, '');
      const p = String(hw.presetName || '').replace(/\s+/g, '');
      if (t.includes('國語習作第八課') || t.includes('生字造詞隨堂筆記') || t.includes('數學習作P.62') || t.includes('數學習作P62')) return true;
      if ((t === '國語習作完成' || t === '國習完成') && (idStr === '1' || !hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
      if ((t === '國習' || p === '國習') && (!hw.dueDate || hw.date <= '2026-11-24' || hw.dueDate <= '2026-11-24')) return true;
      return false;
    };

    const rHw = (remote.homework || []).filter(h => !isCheckFakeOrDeleted(h));
    const lHw = (local.homework || []).filter(h => !isCheckFakeOrDeleted(h));
    if (rHw.length !== lHw.length) return true;
    const lHwMap = new Map();
    lHw.forEach(h => { if (h && h.id) lHwMap.set(String(h.id), h); });
    for (let i = 0; i < rHw.length; i++) {
      const rh = rHw[i];
      if (!rh || !rh.id) continue;
      const lh = lHwMap.get(String(rh.id));
      if (!lh) return true;
      if (rh.title !== lh.title || rh.dueDate !== lh.dueDate || rh.date !== lh.date || rh.subject !== lh.subject || rh.note !== lh.note) return true;
      const rRecs = rh.records || {};
      const lRecs = lh.records || {};
      for (const s in rRecs) {
        const rVal = typeof rRecs[s] === 'string' ? rRecs[s] : ((rRecs[s] && rRecs[s].status) || 'pending');
        const lVal = typeof lRecs[s] === 'string' ? lRecs[s] : ((lRecs[s] && lRecs[s].status) || 'pending');
        if (rVal !== lVal) return true;
      }
      for (const s in lRecs) {
        const rVal = typeof rRecs[s] === 'string' ? rRecs[s] : ((rRecs[s] && rRecs[s].status) || 'pending');
        const lVal = typeof lRecs[s] === 'string' ? lRecs[s] : ((lRecs[s] && lRecs[s].status) || 'pending');
        if (rVal !== lVal) return true;
      }
    }

    // 7. 聯絡簿深度比對
    if (remote.contactBook || local.contactBook) {
      const rHwItems = (remote.contactBook && remote.contactBook.homeworkItems) || [];
      const lHwItems = (local.contactBook && local.contactBook.homeworkItems) || [];
      if (JSON.stringify(rHwItems) !== JSON.stringify(lHwItems)) return true;

      const rReminders = (remote.contactBook && remote.contactBook.reminders) || [];
      const lReminders = (local.contactBook && local.contactBook.reminders) || [];
      if (JSON.stringify(rReminders) !== JSON.stringify(lReminders)) return true;

      const rMotto = (remote.contactBook && remote.contactBook.queenMotto) || '';
      const lMotto = (local.contactBook && local.contactBook.queenMotto) || '';
      if (rMotto !== lMotto) return true;
    }

    // 7.5 歷日聯絡簿歷史紀錄比對 (確保電腦端修改任一日期的聯絡簿都能即時觸發手機更新)
    if (remote.contactBookHistory || local.contactBookHistory) {
      const rHist = remote.contactBookHistory || {};
      const lHist = local.contactBookHistory || {};
      const rKeys = Object.keys(rHist);
      if (rKeys.length !== Object.keys(lHist).length) return true;
      for (let i = 0; i < rKeys.length; i++) {
        const dk = rKeys[i];
        if (JSON.stringify(rHist[dk]) !== JSON.stringify(lHist[dk])) return true;
      }
    }

    // 8. 常用作業快捷範本比對
    if (remote.homeworkPresets && local.homeworkPresets) {
      if (JSON.stringify(remote.homeworkPresets) !== JSON.stringify(local.homeworkPresets)) return true;
    }

    // 9. 皇室公告比對
    if (remote.announcements && local.announcements) {
      if (JSON.stringify(remote.announcements) !== JSON.stringify(local.announcements)) return true;
    }

    // 10. 行為卡牌與常規提醒單比對 (自省卡、愛班卡、常規提醒單與紅綠燈覆寫跨裝置即時秒同步)
    if (remote.behaviorCards || local.behaviorCards) {
      if (JSON.stringify(remote.behaviorCards || {}) !== JSON.stringify(local.behaviorCards || {})) return true;
    }
    if (remote.trafficOverrides || local.trafficOverrides) {
      if (JSON.stringify(remote.trafficOverrides || {}) !== JSON.stringify(local.trafficOverrides || {})) return true;
    }

    // 11. 座位表採「教師手動更動為主」原則：背景自動巡查不再因遠端座位差異觸發自動覆蓋，防止座位表被自動重排！
    return false;
  }

  // 取得伺服器歷史快照清單
  async fetchServerSnapshots() {
    try {
      const url = this.getLocalApiUrl('/api/sync/snapshots');
      const res = await fetch(url, { cache: 'no-cache' });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('[CloudSync] 取得伺服器快照失敗:', e);
    }
    return { success: false, snapshots: [] };
  }

  // 還原伺服器歷史快照或電腦原始完整存檔
  async restoreServerSnapshot(snapshotName = '') {
    try {
      const url = this.getLocalApiUrl('/api/sync/restore');
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ snapshotName })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.data) {
          this.store.recordLocalSnapshot('還原伺服器存檔前備份');
          this.store.data = this.store.normalizeData(result.data);
          this.store.saveInternal({ updateTimestamp: true, triggerPush: false });
          if (typeof window !== 'undefined') {
            if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
              window.KingdomUI.refreshCurrentView();
            }
            if (typeof renderPointsView === 'function') renderPointsView();
            if (typeof renderRosterView === 'function') renderRosterView();
            if (typeof renderMorningBoard === 'function') renderMorningBoard();
          }
          return { success: true, message: result.message, studentCount: result.studentCount };
        }
      }
    } catch (e) {
      return { success: false, error: e.message };
    }
    return { success: false, message: '還原失敗' };
  }

  exportBackupJSON() {
    if (typeof window === 'undefined') return;
    const dataStr = JSON.stringify(this.store.data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xining_502_kingdom_backup_${getTodayDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async importBackupJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed.students || !Array.isArray(parsed.students)) {
            throw new Error('匯入的檔案不是合法的西寧小小兵王國存檔');
          }
          parsed.lastModified = Date.now();
          this.store.data = parsed;
          this.store.save();
          if (typeof window !== 'undefined') {
            if (window.KingdomUI && typeof window.KingdomUI.refreshCurrentView === 'function') {
              window.KingdomUI.refreshCurrentView();
            }
            if (typeof renderPointsView === 'function') renderPointsView();
            if (typeof renderRosterView === 'function') renderRosterView();
            if (typeof renderMorningBoard === 'function') renderMorningBoard();
          }
          await this.push({ silent: true });
          resolve({ success: true, count: parsed.students.length });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(new Error('讀取檔案失敗'));
      reader.readAsText(file);
    });
  }

  getShareableSyncUrl(options = {}) {
    if (typeof window === 'undefined' || !window.location) return '';
    const protocol = window.location.protocol || '';
    const hostname = window.location.hostname || '';
    let origin = window.location.origin || '';
    let pathname = window.location.pathname || '/';
    const isLocal = isLocalHostOrLAN(hostname) || protocol === 'file:';
    const isPublicHosted = !isLocal && (protocol === 'https:' || protocol === 'http:') && origin && origin !== 'null';

    const customPub = (this.config.publicBaseUrl && !this.config.publicBaseUrl.includes('teacher-wang'))
      ? this.config.publicBaseUrl.replace(/\/+$/, '')
      : '';
    const effectivePublicBase = customPub || (isPublicHosted ? `${origin}${pathname}`.replace(/\/index\.html$/i, '/').replace(/\/+$/, '') : '');
    const hasValidPublicUrl = Boolean(effectivePublicBase);
    const requestedMode = options.mode || this.config.shareMode;
    // 若已在公網 (如 GitHub Pages) 執行，無論哪種模式皆優先輸出全球可開之公網網址；若在本機則依設定切換
    const mode = isPublicHosted
      ? 'cloud'
      : ((requestedMode === 'cloud' && hasValidPublicUrl) ? 'cloud' : (requestedMode === 'lan' ? 'lan' : (hasValidPublicUrl ? 'cloud' : 'lan')));

    const account = encodeURIComponent(this.config.googleAccount || 'xining502@gmail.com');
    const activeLanIp = (this.primaryLanIp && this.primaryLanIp.includes('.'))
      ? this.primaryLanIp
      : (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1' && !hostname.includes('file') ? hostname : '192.168.50.71');

    let baseUrl = '';

    // 跨網路 / 4G/5G 電信行動網路模式 (透過 GitHub Pages 公網頁面直連，支援 4G/5G 與 Wi-Fi)
    if (mode === 'cloud' && hasValidPublicUrl) {
      baseUrl = `${effectivePublicBase}/`;
    } else {
      // 教室同 Wi-Fi 內網模式 (手機連同一個 Wi-Fi 相機一掃秒開)
      if (protocol === 'file:') {
        baseUrl = `http://${activeLanIp}:3000/`;
      } else {
        if (origin.includes('localhost') || origin.includes('127.0.0.1') || !origin || origin === 'null') {
          const port = (window.location.port) ? `:${window.location.port}` : ':3000';
          origin = `http://${activeLanIp}${port}`;
        }
        baseUrl = `${origin}${pathname}`;
      }
    }

    const sep = baseUrl.includes('?') ? '&' : '?';
    let url = `${baseUrl}${sep}google=${account}`;
    if (this.config.googleScriptUrl) {
      url += `&gas=${encodeURIComponent(this.config.googleScriptUrl)}`;
    }
    return url;
  }
}

const sound = new KingdomSound();
const cloudSync = new KingdomCloudSync(store);

function triggerConfetti() {
  if (typeof confetti === 'function') {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#facc15', '#f59e0b', '#fbbf24', '#e11d48', '#10b981']
    });
  }
}

// =========================================================================
// 下課鐘聲自訂音檔 (IndexedDB 永久儲存) ＆ YouTube 網址解析引擎 (v67)
// =========================================================================
class BreakBellMediaManager {
  constructor() {
    this.dbName = 'XiningKingdomBellAudioDB';
    this.storeName = 'tracks';
    this.dbPromise = null;
  }

  openDB() {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('瀏覽器不支援 IndexedDB 音檔儲存'));
        return;
      }
      const req = indexedDB.open(this.dbName, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = (e) => reject(e.target.error || new Error('開啟音檔資料庫失敗'));
    });
    return this.dbPromise;
  }

  async saveAudioBlob(id, file) {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      tx.objectStore(this.storeName).put({
        id,
        blob: file,
        name: file.name || 'audio',
        type: file.type || 'audio/mpeg',
        savedAt: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error || new Error('儲存音檔失敗'));
    });
  }

  async getAudioBlob(id) {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const req = tx.objectStore(this.storeName).get(id);
      req.onsuccess = () => resolve(req.result ? req.result.blob : null);
      req.onerror = (e) => reject(e.target.error || new Error('讀取音檔失敗'));
    });
  }

  async deleteAudioBlob(id) {
    try {
      const db = await this.openDB();
      return await new Promise((resolve) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        tx.objectStore(this.storeName).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (_) {
      return false;
    }
  }

  parseYoutubeUrl(rawUrl) {
    if (!rawUrl) return null;
    const str = String(rawUrl).trim();
    if (!str) return null;
    let videoId = '';
    let startSec = 0;

    // 支援直接貼上 11 碼影片 ID 或任何 YouTube / Shorts / Music / youtu.be 連結
    if (/^[A-Za-z0-9_-]{11}$/.test(str)) {
      videoId = str;
    } else {
      try {
        const normalized = /^https?:\/\//i.test(str) ? str : ('https://' + str);
        const u = new URL(normalized);
        const host = u.hostname.replace(/^www\./i, '').toLowerCase();
        if (host === 'youtu.be') {
          videoId = (u.pathname.split('/').filter(Boolean)[0] || '').trim();
        } else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
          if (u.searchParams.get('v')) {
            videoId = u.searchParams.get('v').trim();
          } else {
            const parts = u.pathname.split('/').filter(Boolean);
            const idx = parts.findIndex(p => ['embed', 'shorts', 'live', 'v'].includes(p));
            if (idx >= 0 && parts[idx + 1]) videoId = parts[idx + 1].trim();
          }
        }
        const tParam = u.searchParams.get('t') || u.searchParams.get('start') || '';
        if (tParam) {
          if (/^\d+$/.test(tParam)) {
            startSec = parseInt(tParam, 10);
          } else {
            const hMatch = tParam.match(/(\d+)h/i);
            const mMatch = tParam.match(/(\d+)m/i);
            const sMatch = tParam.match(/(\d+)s/i);
            startSec = (hMatch ? parseInt(hMatch[1], 10) * 3600 : 0)
              + (mMatch ? parseInt(mMatch[1], 10) * 60 : 0)
              + (sMatch ? parseInt(sMatch[1], 10) : 0);
          }
        }
      } catch (_) {
        const m = str.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
        if (m) videoId = m[1];
      }
    }

    if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
    return {
      videoId,
      startSec,
      canonicalUrl: `https://www.youtube.com/watch?v=${videoId}${startSec > 0 ? '&t=' + startSec + 's' : ''}`
    };
  }
}

const bellMedia = new BreakBellMediaManager();

if (typeof window !== 'undefined') {
  window.store = store;
  window.sound = sound;
  window.cloudSync = cloudSync;
  window.bellMedia = bellMedia;
  window.KingdomApp = {
    store,
    sound,
    cloudSync,
    bellMedia,
    getAnimalStatus,
    renderAnimalSVG,
    getPetStatus,
    renderPetSVG,
    triggerConfetti,
    getTodayDateString,
    ANIMAL_DEFINITIONS,
    ZOO_HOLIDAY_THEMES,
    PET_EVOLUTION_STEP,
    PET_MAX_POINTS,
    PET_DEFINITIONS,
    DEFAULT_STUDENTS_27,
    DEFAULT_CONTACT_BOOK,
    DEFAULT_HOMEWORK_PRESETS,
    DEFAULT_BEHAVIOR_REASONS,
    DEFAULT_ALARM_PRESETS,
    ALARM_BUILTIN_RINGTONES,
    DEFAULT_REMINDER_PRESETS,
    DEFAULT_LEAVE_REASON_PRESETS,
    DEFAULT_ATTENDANCE_DAY_NOTE_PRESETS,
    DEFAULT_WHITEBOARD_PRESETS,
    DEFAULT_BROADCAST_PRESETS,
    DEFAULT_BREAK_QUICK_TIMER_PRESETS,
    DEFAULT_QUICK_POINT_DELTA_PRESETS,
    DEFAULT_SEATING_CHART,
    isDefaultSeatingChart
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    KingdomStore,
    KingdomSound,
    KingdomCloudSync,
    store,
    sound,
    cloudSync,
    ANIMAL_DEFINITIONS,
    ZOO_HOLIDAY_THEMES,
    PET_EVOLUTION_STEP,
    PET_MAX_POINTS,
    getAnimalStatus,
    renderAnimalSVG,
    DEFAULT_STUDENTS_27,
    DEFAULT_SEATING_CHART,
    isDefaultSeatingChart,
    DEFAULT_CONTACT_BOOK,
    DEFAULT_HOMEWORK_PRESETS,
    DEFAULT_BEHAVIOR_REASONS,
    DEFAULT_ALARM_PRESETS,
    ALARM_BUILTIN_RINGTONES,
    DEFAULT_REMINDER_PRESETS
  };
}
