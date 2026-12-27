# NMSuperMarket — Giao diện Khách hàng (`FE_User_NMSuperMarket`)

Frontend dành cho khách hàng của hệ thống siêu thị thực phẩm tươi sạch **NMSuperMarket**, xây dựng bằng **React 19 + Vite + TailwindCSS v4 + Zustand**, thiết kế tối giản theo phong cách **Tactile Spring Micro-Interactions** (hiệu ứng lò xo, morphing trạng thái mượt mà, hạn chế tối đa emoji rối mắt).

---

## Tính năng & Ảnh chụp giao diện

### 1. Trang chủ, Dynamic Island & Danh mục sản phẩm
- **Header kính mờ (`backdrop-blur`)** với nút tìm kiếm nhanh phím cơ **`Ctrl + K`**, tài khoản và nút giỏ hàng có hiệu ứng nảy (*cart bump*) khi thêm sản phẩm.
- **Dynamic Island Live Status Bar**: hiển thị cam kết giao lạnh 2 giờ và đồng hồ đếm ngược Flash Sale, bấm để mở rộng/thu gọn mượt mà.
- **Khu vực Hero** hiện đại cùng **8 danh mục sản phẩm** trực quan (Rau củ hữu cơ, Thịt tươi sống, Hải sản tươi, Trái cây nhập khẩu, Sữa & Trứng, Đồ uống, Gia vị & Đồ khô, Bánh & Ăn vặt).

![Trang chủ NMSuperMarket](docs/screenshots/01-user-home.png)

### 2. Flash Sale & Morphing Add-to-Cart Stepper
- Hiển thị các sản phẩm đang giảm giá kèm nhãn `%` và đồng hồ đếm ngược theo giây.
- Nút **`+ Thêm`** trên mỗi thẻ sản phẩm tự **morphing (biến hình)** thành thanh **`−  số lượng  +`** có hiệu ứng lò xo khi bấm, cập nhật đồng bộ với badge giỏ hàng trên Header.
- Bên dưới trang chủ có **Voucher Xé Cuống (`NM50`)** tương tác bấm để xé & lưu mã khuyến mãi.

![Flash Sale và Morphing Stepper](docs/screenshots/02-user-flashsale-voucher.png)

### 3. Trang Tất cả sản phẩm & Bộ lọc đa tiêu chí
- Hiển thị **16+ mặt hàng** đầy đủ ảnh, xuất xứ, đơn vị tính và giá bán/giá khuyến mãi.
- Hỗ trợ lọc theo **Đang giảm giá**, **Danh mục**, **Mức giá**, sắp xếp (Mới nhất / Giá tăng / Giá giảm / Tên A→Z) và chuyển đổi **Grid / List**.
- Tự động fallback dữ liệu mẫu từ `src/data/catalogFallback.js` khi Backend API chưa kết nối database.

![Trang tất cả sản phẩm](docs/screenshots/03-user-products.png)

### 4. Tìm kiếm nhanh `Ctrl + K` (Command Search Modal)
- Nhấn tổ hợp phím **`Ctrl + K`** (hoặc **`⌘ + K`** trên macOS) hoặc bấm thanh tìm kiếm ở Header để mở hộp thoại tìm kiếm tức thì.
- Hiển thị gợi ý sản phẩm nổi bật và lọc theo tên ngay khi gõ.

![Modal tìm kiếm nhanh Ctrl+K](docs/screenshots/04-user-search-modal.png)

### 5. Trợ lý mua sắm AI (Plasma Orb Widget)
- Nút mở chat dạng **quả cầu năng lượng AI** góc dưới phải với hiệu ứng sóng thở (*orb ping*).
- Kết nối endpoint `POST /api/chatbot`, lưu lịch sử trò chuyện theo từng tài khoản trong `localStorage`, hỗ trợ gợi ý sản phẩm trực tiếp trong khung chat và nút thử lại khi mất kết nối.

![Trợ lý mua sắm AI](docs/screenshots/05-user-ai-assistant.png)

### 6. Đăng nhập khách hàng
- Form đăng nhập hỗ trợ Email / Số điện thoại / Username với bố cục 2 cột trực quan.

![Trang đăng nhập khách hàng](docs/screenshots/05-user-login.png)

---

## Luồng hoạt động (User Flow)

```mermaid
flowchart TD
    A[Trang chủ /] --> B[Duyệt Danh mục & Flash Sale]
    A --> C[Nhấn Ctrl+K tìm kiếm nhanh]
    A --> D[Mở Trợ lý AI tư vấn món ăn]
    B --> E[Lọc sản phẩm tại /products hoặc /categories/:slug]
    C --> F[Xem chi tiết /products/:id]
    D --> F
    E --> G[Bấm + Thêm -> Morphing Stepper - / +]
    F --> G
    G --> H[Giỏ hàng cập nhật đồng bộ Header]
    H --> I{Đã đăng nhập?}
    I -- Chưa --> J[Đăng nhập /login hoặc Đăng ký /register]
    J --> K[Thanh toán tại /checkout]
    I -- Rồi --> K
    K --> L[Theo dõi đơn hàng /orders & Hồ sơ /profile]
```

### Chi tiết các luồng chính
1. **Duyệt & tìm sản phẩm**: `productStore.js` gọi `GET /api/products` và `GET /api/categories`. Nếu API lỗi hoặc DB chưa migrate, store tự dùng `FALLBACK_PRODUCTS` & `FALLBACK_CATEGORIES` để UI luôn hiển thị đầy đủ.
2. **Giỏ hàng (`cartStore.js`)**: Khi đã đăng nhập, đồng bộ trực tiếp với API `/api/customer/cart`; khi ở chế độ khách hoặc backend offline, vẫn hỗ trợ thêm/sửa/xóa sản phẩm ở trạng thái local để trải nghiệm mượt mà.
3. **Trợ lý AI (`ChatbotWidget.jsx`)**: Gửi tin nhắn kèm lịch sử 14 câu gần nhất lên `POST /api/chatbot`, nhận phản hồi và hiển thị tối đa 5 thẻ `ProductCard` gợi ý ngay trong hội thoại.
4. **Thanh toán & Đơn hàng**: Khách hàng kiểm tra giỏ hàng tại `/checkout`, hoàn tất thanh toán và nhận kết quả tại `/payment/return`.

---

## Hệ thống hiệu ứng Tactile Animation
- **Spring Curve**: `--ux-spring: cubic-bezier(0.34, 1.45, 0.64, 1)` và `--ux-ease: cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **Card Hover Lift (`.ux-card`)**: Thẻ nổi nhẹ kèm đổ bóng theo chiều sâu.
- **Press Feedback (`.ux-press`)**: Thu nhỏ nhẹ khi nhấn tạo cảm giác xúc giác.
- **Cart Bump (`.ux-bump`)**: Badge giỏ hàng nảy lò xo khi có sản phẩm mới.
- **Morphing Stepper**: Nút `+ Thêm` giãn mượt thành `− số lượng +`.
- **Mechanical Keycap (`.ux-kbd`)**: Phím `Ctrl K` lún xuống khi kích hoạt.
- **AI Plasma Orb (`.ux-orb-blob`, `.ux-orb-ring`)**: Chuyển động plasma & vòng sóng lan tỏa nhẹ nhàng.
- Tự động tôn trọng `prefers-reduced-motion: reduce`.

---

## Cài đặt & Chạy dự án

```bash
npm install
copy .env.example .env
npm run dev
# Truy cập: http://localhost:5173
```

Kiểm tra bản build production:
```bash
npm run build
```

> Xem thêm hướng dẫn cài đặt chi tiết tại [README_SETUP.md](README_SETUP.md).
> Thư mục `design-demos/07-tactile-micro-interactions.html` lưu bộ Lab 26 hiệu ứng Tactile Micro-Interactions để tham khảo & mở rộng.
