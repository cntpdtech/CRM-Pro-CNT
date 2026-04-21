# Bàn giao giai đoạn thử nghiệm - CNT Label System

**Ngày bàn giao:** 2026-04-06  
**Trạng thái:** Sẵn sàng cho thử nghiệm nội bộ

---

## 🌐 Thông tin truy cập

**URL:** http://localhost:7500  
**Tài khoản Admin:**
- Username: `admin`
- Password: `<admin-password>`

**PM2 Process:** `cnt-label-system` (id: 63)

---

## 📊 Dữ liệu tối thiểu đã giữ lại

### 1. Users (1 record)
- Admin user: `admin` / `<admin-password>` (role: admin)

### 2. Customers (1 record)
- Đối tác VIP (VIP001) - Khách hàng mẫu

### 3. Materials (3 records)
- Decal Kraft
- Decal nhựa trong
- Decal nhựa trắng

### 4. Paper Sizes (4 records)
- 32x35 (320mm x 350mm)
- 32x45 (320mm x 450mm)
- 32x48 (320mm x 480mm)
- 21x30 (210mm x 297mm)

### 5. Dữ liệu đã xóa
- ✅ Label Templates: 0 (đã xóa hết)
- ✅ Template Configs: 0 (đã xóa hết)
- ✅ Orders: 0 (đã xóa hết)
- ✅ Order Items: 0 (đã xóa hết)
- ✅ Production Logs: 0 (đã xóa hết)

**Lý do giữ lại:**
- **Users:** Cần admin để đăng nhập
- **Customers:** Cần ít nhất 1 khách hàng để test tạo đơn hàng
- **Materials:** Danh mục chuẩn, cần để chọn khi tạo mẫu tem
- **Paper Sizes:** Danh mục chuẩn, cần để tạo cấu hình mẫu tem

---

## ✅ Tính năng đã hoàn thành

### Phase 1-3 (Trước đây)
- ✅ Authentication (JWT)
- ✅ Quản lý khách hàng (CRUD)
- ✅ Quản lý mẫu tem (CRUD)
- ✅ Quản lý khổ giấy (CRUD)
- ✅ Quản lý cấu hình mẫu tem (CRUD)
- ✅ Quản lý đơn hàng cơ bản
- ✅ Quản lý dòng hàng
- ✅ Cập nhật tiến độ sản xuất (in, bế, giao)

### Phase 4 (Mới hoàn thành)
- ✅ Module Chất liệu (CRUD đầy đủ)
- ✅ Mã đơn hàng tự động (DH-YYYYMMDD-XXX)
- ✅ Ngày giao hàng bắt buộc
- ✅ Tạo đơn hàng với items ngay từ đầu
- ✅ Xóa đơn hàng với lý do (soft delete)
- ✅ Cascading dropdown (Mẫu tem → Cấu hình)
- ✅ Tự động tính số tờ từ số lượng tem

### Customers CRUD Fix
- ✅ POST /api/customers - Tạo khách hàng
- ✅ PATCH /api/customers/:id - Sửa khách hàng
- ✅ DELETE /api/customers/:id - Xóa khách hàng
- ✅ Validation: name bắt buộc, code unique
- ✅ Business rule: không xóa khách hàng có đơn (409 Conflict)

---

## 🔄 Quy trình test đề xuất

### 1. Đăng nhập
```
URL: http://localhost:7500
Username: admin
Password: <admin-password>
```

### 2. Tạo dữ liệu cơ bản

**Bước 1: Tạo mẫu tem**
- Vào menu "Mẫu tem"
- Click "+ Tạo mẫu tem"
- Nhập: Tên mẫu, Tên sản phẩm, Kích thước (width x height)
- Chọn chất liệu từ dropdown (Decal Kraft / Decal nhựa trong / Decal nhựa trắng)
- Upload hình ảnh (tùy chọn)
- Lưu

**Bước 2: Tạo cấu hình mẫu tem**
- Trong danh sách mẫu tem, click "Cấu hình"
- Click "+ Thêm cấu hình"
- Chọn khổ giấy (32x35, 32x45, 32x48, 21x30)
- Nhập số tem/tờ, số hàng, số cột
- Lưu

**Bước 3: Tạo đơn hàng**
- Vào menu "Đơn hàng"
- Click "+ Tạo đơn hàng"
- Mã đơn tự động sinh (DH-20260406-001)
- Chọn khách hàng: Đối tác VIP
- Chọn ngày đặt và ngày giao (bắt buộc)
- Thêm dòng hàng:
  - Chọn mẫu tem
  - Chọn cấu hình (dropdown tự động load)
  - Nhập số lượng tem
  - Số tờ tự động tính
- Click "Tạo đơn hàng"

**Bước 4: Cập nhật tiến độ sản xuất**
- Vào chi tiết đơn hàng
- Click "Cập nhật" trên dòng hàng
- Chọn loại: In / Bế / Giao
- Nhập số lượng (hoặc số tờ)
- Lưu
- Kiểm tra progress bar và trạng thái tự động chuyển

### 3. Test các tính năng mới (Phase 4)

**Test 1: Mã đơn tự động**
- Tạo đơn hàng thứ 1 → Mã: DH-20260406-001
- Tạo đơn hàng thứ 2 → Mã: DH-20260406-002
- Kiểm tra mã tăng tự động

**Test 2: Ngày giao bắt buộc**
- Thử tạo đơn không có ngày giao → Phải báo lỗi
- Tạo đơn có ngày giao → Thành công
- Kiểm tra ngày giao hiển thị trong danh sách và chi tiết

**Test 3: Tạo đơn với items**
- Thử tạo đơn không có dòng hàng → Phải báo lỗi
- Tạo đơn với 1 dòng hàng → Thành công
- Tạo đơn với nhiều dòng hàng → Thành công
- Kiểm tra tất cả items được lưu đúng

**Test 4: Xóa đơn hàng**
- Tạo đơn mới (status: draft)
- Click "Xóa đơn hàng"
- Nhập lý do xóa → Thành công
- Thử bỏ trống lý do → Phải báo lỗi
- Kiểm tra đơn đã xóa không còn trong danh sách

**Test 5: Module Chất liệu**
- Vào menu "Chất liệu"
- Thêm chất liệu mới
- Sửa chất liệu
- Thử xóa chất liệu đang dùng trong mẫu tem → Phải báo lỗi
- Xóa chất liệu không dùng → Thành công

**Test 6: Khách hàng CRUD**
- Vào menu "Khách hàng"
- Thêm khách hàng mới
- Sửa khách hàng
- Thử xóa khách hàng có đơn hàng → Phải báo lỗi 409
- Xóa khách hàng không có đơn → Thành công

---

## ⚠️ Lưu ý khi test

### 1. Quy trình tạo đơn hàng
- Phải tạo mẫu tem trước
- Phải tạo cấu hình cho mẫu tem trước
- Mới có thể tạo đơn hàng

### 2. Xóa dữ liệu
- Không thể xóa chất liệu đang dùng trong mẫu tem
- Không thể xóa khách hàng có đơn hàng
- Chỉ xóa được đơn hàng có status = "draft"
- Xóa đơn hàng phải nhập lý do

### 3. Validation
- Tên khách hàng bắt buộc
- Mã khách hàng phải unique (nếu có)
- Ngày giao hàng bắt buộc
- Ít nhất 1 dòng hàng khi tạo đơn
- Số lượng cập nhật không vượt quá số đặt hàng

### 4. Mã đơn hàng
- Tự động sinh, không cho nhập tay
- Format: DH-YYYYMMDD-XXX
- Tăng tự động theo ngày

### 5. Tiến độ sản xuất
- Số lượng bế không vượt quá số in
- Số lượng giao không vượt quá số bế
- Trạng thái tự động chuyển theo tiến độ

---

## 🚀 Khởi động hệ thống

### Kiểm tra trạng thái
```bash
pm2 list | grep cnt-label-system
```

### Restart nếu cần
```bash
pm2 restart cnt-label-system
```

### Xem logs
```bash
pm2 logs cnt-label-system --lines 50
```

### Kiểm tra database
```bash
PGPASSWORD=<your-db-password> psql -h 172.18.0.15 -U postgres -d cnt_label_system
```

---

## 📝 Những gì chưa làm

### Tính năng chưa triển khai
- [ ] Export đơn hàng ra Excel/PDF
- [ ] Email thông báo đơn hàng sắp đến hạn
- [ ] Dashboard thống kê
- [ ] Lịch sử xóa đơn hàng (audit log)
- [ ] Filter/search nâng cao
- [ ] Phân quyền chi tiết (hiện chỉ có admin/user)
- [ ] Upload nhiều hình ảnh cho mẫu tem
- [ ] In tem trực tiếp từ hệ thống
- [ ] Quản lý kho nguyên liệu

### Cải tiến kỹ thuật
- [ ] Logging (Winston/Pino)
- [ ] Rate limiting
- [ ] CORS config production
- [ ] HTTPS/SSL
- [ ] Backup database tự động
- [ ] Unit tests
- [ ] E2E tests
- [ ] API documentation (Swagger)

---

## 📞 Liên hệ

**Developer:** Anh Tuấn  
**Company:** CNT Technology Solution  
**Ngày bàn giao:** 2026-04-06

---

## 📚 Tài liệu tham khảo

- `README.md` - Tài liệu đầy đủ về hệ thống
- `PHASE4_SUMMARY.md` - Tóm tắt Phase 4
- `CUSTOMERS_CRUD_FIX.md` - Chi tiết fix Customers CRUD
- `migrations/` - Database migrations
- `.env.example` - Cấu hình môi trường mẫu

---

**Chúc test tốt! 🎉**
