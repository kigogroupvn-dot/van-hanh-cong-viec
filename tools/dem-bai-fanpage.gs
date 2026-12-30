/**
 * TỰ ĐẾM BÀI FANPAGE (bản chạy thử)
 * Đọc bài đã đăng của các fanpage Hào quản lý, ghi vào tab "Bài tự đếm" của file Vận hành công việc.
 * Chỉ ĐỌC Facebook: không đăng, không sửa, không xóa bài.
 *
 * QUAN TRỌNG: tạo dự án RIÊNG ở script.google.com, KHÔNG dán vào Apps Script của file Vận hành,
 * vì ai có quyền sửa file đó cũng mở được script và xem được mã truy cập.
 *
 * Chạy theo thứ tự: 1) caiDat  2) docBai  3) batTuDong
 * Thuộc tính tập lệnh cần điền trước: META_APP_ID, META_APP_SECRET, META_TOKEN
 */
var SHEET_ID = "1t7-l0FEL72P08Kw7hyfFQacGgWMli0FEpa2mQq2JtCQ";
var TAB = "Bài tự đếm";
var API = "https://graph.facebook.com/v27.0/";
var LOC_TEN = /ninemila|kigo/i; // chỉ đọc page có tên khớp
var SO_NGAY = 14;               // đọc lại bao nhiêu ngày gần nhất
var COT = ["Giờ đăng", "Page", "Người đăng", "Link bài", "Nội dung", "Mã bài"];

/** Bước 1: đổi mã tạm thành mã dùng lâu dài, cất mã của từng page, xóa mã tạm. */
function caiDat() {
  var P = PropertiesService.getScriptProperties();
  var id = tim_(P, "META_APP_ID"), secret = tim_(P, "META_APP_SECRET"), token = tim_(P, "META_TOKEN");
  var dai = goi_("oauth/access_token", { grant_type: "fb_exchange_token", client_id: id, client_secret: secret, fb_exchange_token: token });
  var pages = [], kq = goi_("me/accounts", { fields: "id,name,access_token", limit: 100, access_token: dai.access_token });
  (kq.data || []).forEach(function (p) {
    if (!LOC_TEN.test(p.name)) return;
    P.setProperty("PAGE_" + p.id, p.access_token);
    pages.push({ id: p.id, name: p.name });
  });
  if (!pages.length) throw new Error("Không thấy page nào có tên Ninemila hoặc Kigo. Kiểm tra lại lúc cấp quyền đã tick chọn page chưa.");
  P.setProperty("DS_PAGE", JSON.stringify(pages));
  P.deleteProperty("META_TOKEN");
  Logger.log("XONG. Đọc được " + pages.length + " page:\n" + pages.map(function (p) { return "- " + p.name + " (" + p.id + ")"; }).join("\n"));
}

/** Bước 2: đọc bài mới và thêm vào tab. Bài đã có thì bỏ qua. */
function docBai() {
  var khoa = LockService.getScriptLock(); if (!khoa.tryLock(5000)) return;
  try {
    var P = PropertiesService.getScriptProperties(), pages = JSON.parse(tim_(P, "DS_PAGE"));
    var sh = tab_(), n = sh.getLastRow(), daCo = {};
    if (n > 1) sh.getRange(2, 6, n - 1, 1).getValues().forEach(function (r) { daCo[String(r[0])] = 1; });
    var tu = new Date(Date.now() - SO_NGAY * 864e5), moi = [], loi = [], tom = [];
    pages.forEach(function (p) {
      try {
        var bai = baiCuaPage_(p.id, tim_(P, "PAGE_" + p.id), tu), them = 0;
        bai.forEach(function (b) {
          if (daCo[b.id]) return; daCo[b.id] = 1; them++;
          moi.push([ngay_(b.created_time), p.name, b.admin_creator ? b.admin_creator.name : "", b.permalink_url || "", chu_(b.message), b.id]);
        });
        tom.push(p.name + ": " + bai.length + " bài / " + SO_NGAY + " ngày, " + them + " bài mới");
      } catch (e) { loi.push(p.name + ": " + e.message); }
    });
    moi.sort(function (a, b) { return a[0] - b[0]; });
    if (moi.length) sh.getRange(sh.getLastRow() + 1, 1, moi.length, COT.length).setValues(moi);
    sh.getRange("H1:H2").setValues([["Lần chạy gần nhất: " + Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm")], [loi.length ? "LỖI: " + loi.join(" | ") : "Ổn"]]);
    Logger.log(tom.concat(loi.map(function (x) { return "LỖI " + x; })).join("\n"));
  } finally { khoa.releaseLock(); }
}

/** Bước 3: bật tự chạy mỗi giờ. */
function batTuDong() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "docBai") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("docBai").timeBased().everyHours(1).create();
  Logger.log("Đã bật: tự đọc bài mỗi giờ.");
}

/* ---------- phần dùng chung ---------- */
function baiCuaPage_(id, token, tu) {
  var F = "id,created_time,permalink_url,message", ra = [], q = { fields: F + ",admin_creator", limit: 50, access_token: token }, coTen = true;
  for (var lan = 0; lan < 6; lan++) {
    var kq;
    try { kq = goi_(id + "/published_posts", q); }
    catch (e) { // thiếu quyền xem tên admin thì vẫn đếm bài, chỉ để trống cột Người đăng
      if (coTen && ma_(e) !== 190) { coTen = false; q.fields = F; continue; }
      throw e;
    }
    var d = kq.data || [], cu = false;
    d.forEach(function (b) { if (ngay_(b.created_time) >= tu) ra.push(b); else cu = true; });
    var sau = kq.paging && kq.paging.next && kq.paging.cursors && kq.paging.cursors.after;
    if (cu || !sau) break;
    q.after = sau;
  }
  return ra;
}
function goi_(duong, q) {
  var url = API + duong + "?" + Object.keys(q).map(function (k) { return k + "=" + encodeURIComponent(q[k]); }).join("&");
  var j = JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText());
  if (j.error) { var e = new Error((j.error.code === 190 ? "Mã truy cập hết hiệu lực, cần cấp quyền lại. " : "") + "[" + j.error.code + "] " + j.error.message); e.ma = j.error.code; throw e; }
  return j;
}
function ma_(e) { return e.ma || 0; }
function ngay_(s) { return new Date(String(s).replace(/([+-]\d\d)(\d\d)$/, "$1:$2")); }
function chu_(s) { s = String(s || "").replace(/\s+/g, " ").trim().slice(0, 90); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function tim_(P, k) { var v = P.getProperty(k); if (!v) throw new Error("Thiếu thuộc tính " + k + (k === "DS_PAGE" ? ". Chạy caiDat trước." : "")); return v.trim(); }
function tab_() {
  var ss = SpreadsheetApp.openById(SHEET_ID), sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB, ss.getNumSheets());
    sh.getRange(1, 1, 1, COT.length).setValues([COT]).setFontWeight("bold").setBackground("#AC2436").setFontColor("#FFFFFF");
    sh.setFrozenRows(1); sh.getRange("A2:A").setNumberFormat("dd/mm/yyyy hh:mm");
    [130, 200, 140, 320, 380, 220].forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
  }
  return sh;
}
