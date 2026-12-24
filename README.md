# Noel 2026

Cây thông Noel dựng từ hàng nghìn ký tự trong đêm tuyết, với 5 hộp quà: 2 lời chúc, iPhone 18 Pro, ném tuyết và nặn người tuyết.

- Sửa lời chúc: `js/content.js`
- Đổi nhạc nền, âm lượng: mục `MUSIC` trong `js/content.js` (file nhạc nằm trong `music/`)
- Chạy thử trên máy: `python3 -m http.server` rồi mở http://localhost:8000
- Mở thẳng hộp số 3: thêm `?open=3`. Dừng cảnh dựng cây ở giây thứ 4: thêm `?t=4`

Mỗi lần sửa file trong `js/` hoặc `style.css`, tăng số `?v=5` ở `index.html` và các dòng `import` để máy người xem không dùng bản cũ.

HTML, CSS và JavaScript thuần, không cần build. Mỗi lần push lên `main`, GitHub Pages tự cập nhật.
