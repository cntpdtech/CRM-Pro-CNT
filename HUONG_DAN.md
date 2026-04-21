# 📦 Hệ thống Quản lý Tem Nhãn — CNT Label System

## Thông tin hệ thống

| Thông tin | Giá trị |
|-----------|---------|
| URL nội bộ | `http://192.168.1.201:7500` |
| PM2 Service | `cnt-label-system` (id: 63) |
| Đường dẫn | `/home/quantum/cnt-label-system` |
| Database | PostgreSQL (Supabase :54321, container `cnt-postgres`) |
| Auth | JWT Bearer Token |

---

## 🚀 Khởi động & Quản lý dịch vụ

```bash
# Khởi động
pm2 start cnt-label-system

# Dừng
pm2 stop cnt-label-system

# Restart
pm2 restart cnt-label-system

# Xem log
pm2 logs cnt-label-system

# Xem trạng thái
pm2 status
```

---

## 📁 Kiến trúc thư mục

```
cnt-label-system/
├── src/
│   ├── app.js                    # Entry point Express server
│   ├── routes/                   # Định tuyến API
│   ├── controllers/              # Xử lý logic API
│   └── repositories/             # Truy vấn database
├── public/
│   ├── labels.html               # ⭐ Trang quản lý tem nhãn
│   ├── laser-cnc.html            # 🔥 Module tính giá Laser/CNC
│   ├── pricing.html              # 💰 Module tính giá in ấn
│   ├── login.html                # Trang đăng nhập
│   └── js/
│       ├── labels-app.js         # Frontend UI logic (v5)
│       ├── labels-api.js         # API wrapper (v5)
│       ├── laser-cnc-app.js      # Module Laser/CNC logic
│       └── laser-cnc-api.js      # Laser/CNC API wrapper
└── HUONG_DAN.md                  # Tài liệu này
```

---

## 🗄️ Database Schema

### Bảng chính

| Bảng | Mô tả |
|------|-------|
| `orders` | Đơn hàng |
| `order_items` | Dòng hàng trong đơn |
| `label_templates` | Mẫu tem |
| `paper_sizes` | Khổ giấy |
| `label_template_paper_configs` | Cấu hình tem/tờ giấy |
| `customers` | Khách hàng |
| `users` | Tài khoản đăng nhập |

### Trạng thái đơn hàng

| Status | Hiển thị |
|--------|---------|
| `draft` | Nháp |
| `pending` | Chờ xử lý |
| `printing` | Đang in |
| `cutting` | Đang cắt |
| `completed` | Hoàn thành |
| `delivered` | Đã giao |

---

## 📖 Hướng dẫn sử dụng

### 1. Đăng nhập
- Truy cập `http://192.168.1.201:7500`
- Nhập tài khoản & mật khẩu
- Token JWT được lưu trong `localStorage`

### 2. Quản lý Đơn hàng

#### Tạo đơn hàng
1. Nhấn **+ Tạo đơn hàng**
2. Chọn khách hàng (hoặc tạo mới bằng nút Quick Add)
3. Nhập ngày đặt (bắt buộc), ngày giao (tùy chọn)
4. Thêm ít nhất 1 dòng hàng:
   - Chọn **Mẫu tem** → hệ thống tự load danh sách khổ giấy tương thích
   - Chọn **Khổ giấy** → nhập số lượng tem
   - Hệ thống tự tính **số tờ cần in**
5. Nhấn **Tạo đơn hàng**

#### Lọc & Tìm kiếm
- **Ô tìm kiếm**: Tìm theo mã đơn, tên khách hàng, ghi chú
- **Bộ lọc trạng thái**: Lọc theo trạng thái đơn hàng
- **Bộ lọc khách hàng**: Lọc theo từng khách hàng
- **Lọc theo ngày**: Chọn khoảng thời gian (Từ ngày → Đến ngày)
- **Sắp xếp**: Click vào tiêu đề cột để sắp xếp tăng/giảm

#### In / Xuất PDF
1. Nhấn nút **🖨️** trên dòng đơn hàng, hoặc
2. Vào **Chi tiết** → nhấn **In / Xuất PDF**
3. Cửa sổ in mở ra với định dạng A4 chuyên nghiệp
4. Chọn **Lưu thành PDF** trong hộp thoại in của trình duyệt

### 3. Quản lý Mẫu tem

#### Tạo mẫu tem
- Nhập tên mẫu tem (bắt buộc)
- Điền các thông tin: sản phẩm, mã KiotViet, kích thước, chất liệu

#### Cấu hình khổ giấy cho mẫu tem
1. Nhấn **⚙️ Cấu hình** trên dòng mẫu tem
2. Xem danh sách cấu hình hiện có
3. Nhấn **+ Thêm cấu hình** để thêm khổ giấy mới
4. Nhập số tem trên 1 tờ

> ⚠️ Phải có ít nhất 1 cấu hình thì mới tạo được đơn hàng với mẫu tem đó.

### 4. Quản lý Khổ giấy
- Nhập tên, kích thước (mm)
- Tích **Khổ giấy phổ biến** nếu là loại dùng thường xuyên

### 5. Quản lý Khách hàng
- Lưu thông tin: tên, mã KH, điện thoại, email, địa chỉ

---

## 🎯 Tính năng đặc biệt

### Toast Notifications
- ✅ Xanh: Thao tác thành công
- ❌ Đỏ: Lỗi xảy ra
- ⚠️ Vàng: Cảnh báo / Validation
- ℹ️ Xanh dương: Thông tin

### Validation thông minh
- Ngày giao hàng không được trước ngày đặt hàng
- Số lượng tem phải > 0
- Bắt buộc có ít nhất 1 dòng hàng khi tạo đơn

### Phân trang
- Mặc định 10 bản ghi / trang
- Có thể chuyển sang 20 hoặc 50 bản ghi / trang
- Hiển thị tổng số bản ghi & trang hiện tại

### Xóa có lý do
- Đơn hàng chỉ xóa được khi ở trạng thái **Nháp**
- Bắt buộc nhập lý do xóa (soft delete — ghi vào `deleted_at` & `delete_reason`)

## 🔥 Module Tính giá Laser/CNC

### Tính năng chính
1. **Quản lý vật liệu** (Fomex, Mica, Alu, Gỗ, Nhựa Đài Loan...)
   - Giá nhập theo tấm, giá bán ra theo m²
   - Kích thước tấm tiêu chuẩn (1.22 x 2.44m)
   - Generated columns tự động tính toán giá

2. **Công thức tính giá**
   - Kích thước lớn (≥0.5m²): Tính theo m²
   - Kích thước nhỏ (<0.5m²): Tính giá cố định
   - Lợi nhuận: % trên tổng chi phí (thường 200%)

3. **Tùy chọn sản xuất**
   - Số mặt: 1 mặt / 2 mặt (nhân đôi chi phí vật liệu)
   - Cán màng: Có / Không (thêm phí)
   - Loại cắt: Laser / CNC / Không cắt
   - Xử lý bề mặt: Có / Không

4. **Menu nhanh cho nhân viên**
   - Cắt laser 1 mặt
   - Cắt laser 2 mặt
   - Cắt 1 mặt + Cán màng
   - Cắt 2 mặt + Cán màng
   - Cắt CNC
   - Cắt + Xử lý bề mặt

5. **Export báo giá**
   - Xuất PDF (in trực tiếp)
   - Xuất Excel (CSV format)

### Công thức tính giá tự động
```sql
-- Generated columns trong database
sheet_price = purchase_price × 1.05
price_per_m2 = sheet_price / sheet_area_m2
cost_per_m2 = price_per_m2 + cutting_price_per_m2
selling_price_per_m2 = cost_per_m2 × (1 + profit_margin_pct/100)
```

### Truy cập module
- URL: `http://192.168.1.201:7500/laser-cnc.html`
- Navigation: Từ trang chính → Tab **🔥 Laser/CNC**

---

## 🔧 API Endpoints

### Orders
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/orders` | Danh sách đơn hàng |
| POST | `/api/orders` | Tạo đơn hàng (kèm items) |
| GET | `/api/orders/:id` | Chi tiết đơn hàng |
| PATCH | `/api/orders/:id` | Cập nhật đơn hàng |
| DELETE | `/api/orders/:id` | Xóa đơn hàng (cần `reason`) |

### Order Items
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/order-items/order/:orderId` | Items của đơn hàng |
| POST | `/api/order-items` | Thêm item |
| PUT | `/api/order-items/:id` | Cập nhật item |
| DELETE | `/api/order-items/:id` | Xóa item |

### Label Templates
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/label-templates` | Danh sách mẫu tem |
| POST | `/api/label-templates` | Tạo mẫu tem |
| PATCH | `/api/label-templates/:id` | Cập nhật |
| DELETE | `/api/label-templates/:id` | Xóa |

### Template Configs
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/template-configs/template/:templateId` | Configs của mẫu tem |
| POST | `/api/template-configs` | Tạo config |
| PATCH | `/api/template-configs/:id` | Cập nhật |
| DELETE | `/api/template-configs/:id` | Xóa |

### Paper Sizes
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/paper-sizes` | Danh sách khổ giấy |
| POST | `/api/paper-sizes` | Thêm khổ giấy |
| PATCH | `/api/paper-sizes/:id` | Cập nhật |
| DELETE | `/api/paper-sizes/:id` | Xóa |

### Customers
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/customers` | Danh sách khách hàng |
| POST | `/api/customers` | Tạo khách hàng |
| PATCH | `/api/customers/:id` | Cập nhật |
| DELETE | `/api/customers/:id` | Xóa |

### Laser/CNC Materials
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/laser-materials` | Danh sách vật liệu laser/CNC |
| GET | `/api/laser-materials/:id` | Chi tiết vật liệu |
| POST | `/api/laser-materials` | Tạo vật liệu (admin only) |
| PATCH | `/api/laser-materials/:id` | Cập nhật vật liệu (admin only) |
| DELETE | `/api/laser-materials/:id` | Xóa vật liệu (admin only) |
| POST | `/api/laser-materials/calculate` | Tính giá cơ bản theo diện tích |
| POST | `/api/laser-materials/calculate-detailed` | Tính giá chi tiết với tùy chọn |
| POST | `/api/laser-materials/quick-calc` | Tính giá nhanh từ menu |
| GET | `/api/laser-materials/options` | Danh sách tùy chọn sản xuất |
| GET | `/api/laser-materials/options/:type` | Tùy chọn theo loại |
| GET | `/api/laser-materials/history` | Lịch sử tính giá |

---

## 🛠️ Troubleshooting

### Lỗi "Không thể tải dữ liệu"
```bash
# Kiểm tra service
pm2 status cnt-label-system
pm2 logs cnt-label-system --lines 50

# Kiểm tra database
docker ps | grep cnt-postgres
```

### Lỗi "Không có cấu hình" khi tạo đơn
- Cần thêm cấu hình cho mẫu tem trước khi tạo đơn
- Vào **Mẫu tem** → **⚙️ Cấu hình** → **+ Thêm cấu hình**

### Sau khi sửa code frontend
```bash
# Tăng version trong labels.html để clear cache
# Ví dụ: ?v=5 → ?v=6
pm2 restart cnt-label-system
```

---

## 📝 Lịch sử phiên bản

| Version | Ngày | Nội dung |
|---------|------|---------|
| v1 | 2026-04 | CRUD cơ bản: Đơn hàng, Mẫu tem, Khổ giấy, Khách hàng |
| v2 | 2026-04 | Sửa lỗi delivery_date, items, API endpoint configs |
| v3 | 2026-04 | Hoàn thiện tất cả CRUD, thêm checkbox is_common |
| v5 | 2026-04-18 | Toast notifications, Filter/Search, Sort, Pagination, Loading states, Print/PDF, Confirm dialogs, Validation nâng cao, Empty states, Documentation |
| **v6** | **2026-04-18** | **🔥 Module Tính giá Laser/CNC**: Quản lý vật liệu, Công thức tính giá, Tùy chọn sản xuất, Menu nhanh, Export PDF/Excel, Lịch sử tính giá, Performance optimization |

---

*Tài liệu cập nhật: 2026-04-18 | CNT Technology Solution*
