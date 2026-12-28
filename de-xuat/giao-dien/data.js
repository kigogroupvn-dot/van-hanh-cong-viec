/* Dữ liệu mẫu cho 3 bản thử giao diện. Tên việc, hạn, booking lấy từ file Vận hành ngày 28/12/2026.
   Số bài đã đăng trong tuần là SỐ MINH HỌA (tuần mới bắt đầu nên số thật đang là 0). */
window.D = {
  week: "28/12 – 03/01", today: "Thứ Hai, 28/12/2026", dayIdx: 0,
  booking: { done: 23, target: 25, month: "Tháng 12/2026", tiers: [["Freecast", 15, 15], ["Mini cast", 6, 7], ["Mid cast", 2, 3]] },
  people: [
    { k: "linh", n: "Linh", role: "Fanpage · đại lý · dựng kho video · kênh aff · kho bài sỉ · activation", bk: [10, 10],
      daily: [["Fanpage Ninemila", 4, 6], ["Fanpage Ninemila video", 2, 3], ["Kênh aff Tiktok cá nhân", 2, 5], ["Fanpage Kigo Group", 1, 1], ["Đại lý Ninemila", 5, 12], ["Kho video Tiktok", 2, 5]],
      ps: [["Bộ idea text KV Tết Ninemila", "29/12", 1], ["Activation đại lý: 2 standee, 2 tờ rơi A5, idea trưng bày", "31/12", 3], ["KV Tết Ninemila: tối thiểu 3 ảnh đơn", "08/01", 11], ["Kho bài sỉ Ninemila: 30 bài", "09/01", 12, [4, 30]]] },
    { k: "phuong", n: "Phương", role: "Page Kigo ads · dựng kho video · Tiktok Ninemila · kênh aff · đại lý · kho bài sỉ", bk: [3, 5],
      daily: [["Page Kigo ads", 3, 5], ["Kho video Tiktok", 1, 3], ["Tiktok Ninemila", 2, 6], ["Kênh aff Tiktok cá nhân", 1, 5], ["Đại lý Ninemila", 2, 6]],
      ps: [["Kho bài sỉ Ninemila: 15 bài", "09/01", 12, [2, 15]]] },
    { k: "ngan", n: "Ngân", role: "Thiết kế: ảnh fanpage · ảnh đại lý · activation · KV Tết", bk: null,
      daily: [["Ảnh fanpage Kigo", 1, 1], ["Ảnh fanpage Ninemila", 1, 3], ["Ảnh đại lý Ninemila", 6, 18]],
      ps: [["Activation đại lý: 2 standee, 2 tờ rơi A5, idea trưng bày", "31/12", 3], ["KV Tết Ninemila: tối thiểu 3 ảnh đơn", "08/01", 11]] },
    { k: "trang", n: "Trang", role: "Booking KOC", bk: [10, 10], daily: [], ps: [] }
  ],
  hao: [["Bộ dựng video KOC Việt + plan Fanpage đến 01/2027", "13/12", -15], ["Hộp quà Ninemila", "20/12", -8], ["Chạy test GMV Max shop Ninemilavn", "31/12", 3]],
  log: [["Linh", "Đại lý Ninemila", "10:42"], ["Phương", "Page Kigo ads", "10:15"], ["Ngân", "Ảnh đại lý Ninemila", "09:58"], ["Linh", "Fanpage Ninemila", "09:30"], ["Phương", "Tiktok Ninemila", "09:02"]]
};
D.people.forEach(p => { p.d = p.daily.reduce((a, x) => a + x[1], 0); p.t = p.daily.reduce((a, x) => a + x[2], 0) });
D.allDone = D.people.reduce((a, p) => a + p.d, 0); D.allT = D.people.reduce((a, p) => a + p.t, 0);
D.deadlines = [...D.people.flatMap(p => p.ps.map(x => ({ t: x[0], due: x[1], n: x[2], who: p.n }))), ...D.hao.map(x => ({ t: x[0], due: x[1], n: x[2], who: "Hào" }))]
  .reduce((a, x) => { const f = a.find(y => y.t === x.t); if (f) f.who += ", " + x.who; else a.push(x); return a }, []).sort((a, b) => a.n - b.n);
