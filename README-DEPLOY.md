# Canoe app — deploy lên Vercel (có mật khẩu)

1. Đẩy toàn bộ thư mục này lên một repo GitHub **private** (index.html nằm ở gốc repo).
2. Vercel -> Add New Project -> chọn repo. Framework Preset: **Other**. Build Command: để trống. Output Directory: để trống.
3. Trước khi bấm Deploy, thêm 2 biến ở Environment Variables (Production):
   - `CANOE_PASSWORD`       = mật khẩu người xem sẽ gõ
   - `CANOE_COOKIE_SECRET`  = một chuỗi ngẫu nhiên dài (ít nhất 32 ký tự). Tạo bằng: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. Deploy. Mở trang: phải thấy form mật khẩu (HTTP 401). Nhập đúng thì vào được site.

Đổi mật khẩu: sửa `CANOE_PASSWORD` ở Vercel rồi Redeploy. Đổi `CANOE_COOKIE_SECRET` sẽ đăng xuất tất cả mọi người.
Mật khẩu KHÔNG nằm trong code. Không commit file `.env`.
