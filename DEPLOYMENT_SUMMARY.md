# 📋 Tóm tắt bàn giao - CNT Label System

**Ngày:** 2026-04-06  
**Thời gian:** 07:32 UTC (14:32 GMT+7)  
**Trạng thái:** ✅ Sẵn sàng thử nghiệm nội bộ

---

## 🌐 Thông tin truy cập

| Thông tin | Giá trị |
|-----------|---------|
| **URL** | http://localhost:7500 |
| **Username** | admin |
| **Password** | <admin-password> |
| **PM2 Process** | cnt-label-system (id: 63) |
| **Database** | PostgreSQL 15 (Docker: cnt-postgres) |
| **DB Host** | 172.18.0.15:5432 |

---

## 📊 Dữ liệu tối thiểu

### Đã giữ lại (Dữ liệu nền)
- ✅ **Users:** 1 (admin)
- ✅ **Customers:** 1 (Đối tác VIP - VIP001)
- ✅ **Materials:** 3 (Decal Kraft, Decal nhựa trong, Decal nhựa trắng)
- ✅ **Paper Sizes:** 4 (32x35, 32x45, 32x48, 21x30)

### Đã xóa (Dữ liệu test)
- 🗑️ **Label Templates:** 0
- 🗑️ **Template Configs:** 0
- 🗑️ **Orders:** 0
- 🗑️ **Order Items:** 0
- 🗑️ **Production Logs:** 0

---

## ✅ Tính năng hoàn thành

### Core Features
1. ✅ Authentication & Authorization (JWT)
2. ✅ Quản lý Khách hàng (CRUD)
3. ✅ Quản lý Chất liệu (CRUD)
4. ✅ Quản lý Mẫu tem (CRUD)
5. ✅ Quản lý Khổ giấy (CRUD)
6. ✅ Quản lý Cấu hình mẫu tem (CRUD)
7. ✅ Quản lý Đơn hàng (CRUD)
8. ✅ Quản lý Dòng hàng (CRUD)
9. ✅ Cập nhật Tiến độ sản xuất

### Advanced Features (Phase 4)
1. ✅ Mã đơn hàng tự động (DH-YYYYMMDD-XXX)
2. ✅ Ngày giao hàng bắt buộc
3. ✅ Tạo đơn với items inline
4. ✅ Xóa đơn với lý do (soft delete)
5. ✅ Cascading dropdown
6. ✅ Auto-calculate số tờ
7. ✅ Business validation (409 Conflict)

---

## 🧪 Quy trình test nhanh

### 1. Đăng nhập
```
http://localhost:7500
admin / <admin-password>
```

### 2. Tạo mẫu tem
Menu "Mẫu tem" → "+ Tạo mẫu tem"
- Nhập tên, kích thước
- Chọn chất liệu
- Lưu

### 3. Tạo cấu hình
Trong mẫu tem → "Cấu hình" → "+ Thêm cấu hình"
- Chọn khổ giấy
- Nhập số tem/tờ
- Lưu

### 4. Tạo đơn hàng
Menu "Đơn hàng" → "+ Tạo đơn hàng"
- Mã tự động: DH-20260406-001
- Chọn khách hàng
- Chọn ngày giao (bắt buộc)
- Thêm dòng hàng (ít nhất 1)
- Lưu

### 5. Cập nhật tiến độ
Chi tiết đơn → "Cập nhật" trên dòng hàng
- Chọn: In / Bế / Giao
- Nhập số lượng
- Lưu

---

## ⚠️ Lưu ý quan trọng

### Business Rules
1. ❌ Không xóa khách hàng có đơn hàng (409 Conflict)
2. ❌ Không xóa chất liệu đang dùng trong mẫu tem
3. ❌ Chỉ xóa đơn hàng status = "draft"
4. ✅ Xóa đơn hàng phải nhập lý do
5. ✅ Ngày giao hàng bắt buộc
6. ✅ Ít nhất 1 dòng hàng khi tạo đơn

### Validation
- Tên khách hàng: bắt buộc
- Mã khách hàng: unique (nếu có)
- Số lượng bế ≤ số lượng in
- Số lượng giao ≤ số lượng bế

---

## 🚀 Khởi động

### Kiểm tra trạng thái
```bash
pm2 list | grep cnt-label-system
```

### Restart
```bash
pm2 restart cnt-label-system
```

### Xem logs
```bash
pm2 logs cnt-label-system --lines 50
```

---

## 📚 Tài liệu

| File | Mô tả |
|------|-------|
| `HANDOVER_TESTING.md` | Hướng dẫn test chi tiết |
| `README.md` | Tài liệu kỹ thuật đầy đủ |
| `PHASE4_SUMMARY.md` | Tóm tắt Phase 4 |
| `CUSTOMERS_CRUD_FIX.md` | Chi tiết fix Customers |

---

## 📞 Liên hệ

**Developer:** Anh Tuấn  
**Company:** CNT Technology Solution  
**Ngày bàn giao:** 2026-04-06

---

**Chúc test tốt! 🎉**
