/**
 * Cầu nối ghi link kết quả từ web Vận hành vào tab "Task phát sinh" (cột "Link kết quả").
 *
 * Cách cài (Hào làm 1 lần, khoảng 3 phút):
 * 1. Mở file Google Sheets "Vận hành công việc" → Tiện ích → Apps Script.
 * 2. Tạo file mới, dán toàn bộ nội dung file này, bấm Lưu.
 * 3. Bấm Triển khai → Tùy chọn triển khai mới → Loại: Ứng dụng web.
 *    Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai → Triển khai → Cho phép quyền.
 * 4. Copy đường link kết thúc bằng /exec, gửi cho Claude để dán vào config.js (dòng writeUrl).
 *
 * Web chỉ gửi: mã task (PS-xx), số dòng và link. Cầu nối chỉ được thêm link vào ô "Link kết quả",
 * không sửa hay xóa gì khác. Link phải bắt đầu bằng http.
 */
function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action !== "link" || !/^https?:\/\//.test(String(d.url || ""))) return out({ ok: false, err: "sai dữ liệu" });
    var sh = SpreadsheetApp.getActive().getSheetByName("Task phát sinh");
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var cId = head.indexOf("Mã") + 1, cLink = head.indexOf("Link kết quả") + 1;
    if (!cId || !cLink) return out({ ok: false, err: "thiếu cột" });
    var row = Number(d.row);
    // kiểm tra đúng task: mã ở dòng đó phải khớp, không khớp thì tìm theo mã
    if (!(row > 1 && sh.getRange(row, cId).getValue() === d.id)) {
      var ids = sh.getRange(2, cId, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; });
      var i = ids.indexOf(d.id); if (i < 0) return out({ ok: false, err: "không thấy task" }); row = i + 2;
    }
    var cell = sh.getRange(row, cLink), cur = String(cell.getValue() || "").trim();
    if (cur.indexOf(d.url) < 0) cell.setValue(cur ? cur + "\n" + d.url : d.url);
    return out({ ok: true, row: row });
  } catch (err) { return out({ ok: false, err: String(err) }); }
}
