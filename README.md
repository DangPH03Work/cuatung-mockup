# Mockup Web – Trang Thông Tin Điện Tử Du Lịch Xã Cửa Tùng, Tỉnh Quảng Trị

Bản mockup đa trang tĩnh (HTML5 / CSS3 / JavaScript thuần), sẵn sàng deploy trực tiếp lên **Vercel**.

## Thông tin định danh & phạm vi
- **Cơ quan chủ quản:** Ủy ban nhân dân xã Cửa Tùng, tỉnh Quảng Trị (Thôn Thạch Hoà, xã Cửa Tùng, tỉnh Quảng Trị; ĐT `(0233) 3823 229`).
- **Đơn vị quản lý, vận hành:** Trung tâm Dịch vụ tổng hợp xã Cửa Tùng.
- **Địa giới hành chính (từ 01/7/2025):** Xã Cửa Tùng, tỉnh Quảng Trị (sáp nhập thị trấn Cửa Tùng, xã Vĩnh Giang, xã Hiền Thành và xã Kim Thạch cũ); gọi đúng tên **Đặc khu Cồn Cỏ**.
- **Hệ thống chuyên mục:** Đầy đủ 10 chuyên mục cấp 1 theo bản thuyết minh dự án.
- **Tông màu riêng:** Xanh Lam Biển (`#145DA0` / `#0C2D48`) kết hợp Vàng Đồng Champagne (`#D5AF58` / `#E6C77E`) trên nền trắng tinh khiết (`#FFFFFF` / `#F4F8FC`), chiều sâu biển đêm (`#091E36 → #103A63`), font Cormorant Garamond & Be Vietnam Pro.

## Cấu trúc thư mục
- `index.html` – 1. Trang chủ
- `diem-den.html` – 2. Giới thiệu & Điểm đến
- `chi-tiet-diem-den.html` – Trang chi tiết Điểm đến (`?slug=...`)
- `ban-do-vr360.html` – 3. Bản đồ du lịch & Tham quan VR 360°
- `hanh-trinh.html` – 4. Hành trình & Cẩm nang du lịch
- `dich-vu.html` – 5. Dịch vụ du lịch & Đặc sản địa phương
- `ky-uc-van-hoa.html` – 6. Ký ức & Văn hóa địa phương
- `tin-tuc-su-kien.html` – 7. Tin tức – Sự kiện – Thông báo
- `thu-vien.html` – 8. Thư viện đa phương tiện
- `van-ban.html` – 9. Văn bản – Quản lý du lịch
- `lien-he-gop-y.html` – 10. Liên hệ – Góp ý – Liên kết & Sơ đồ trang

## Xem thử cục bộ (Local)
```bash
python3 -m http.server 8080 --directory cuatung-mockup
# hoặc
npx serve cuatung-mockup
```

## Deploy lên Vercel
1. Vào **Vercel Dashboard** (`https://vercel.com/new`) và Import repository **`DangPH03Work/cuatung-mockup`**.
2. Giữ nguyên **Root Directory** là `.` (mặc định), **Build Command** để trống và **Output Directory** là `.` (không cần bước build).
3. `vercel.json` đã cấu hình sẵn `cleanUrls: true` và `trailingSlash: false`.
