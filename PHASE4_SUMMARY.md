# Phase 4 - Nghiệp vụ mới hoàn thành ✅

## Tổng quan
Đã hoàn thành toàn bộ yêu cầu cải tiến nghiệp vụ tạo đơn hàng và quản lý chất liệu.

## Các tính năng đã triển khai

### 1. ✅ Module Chất liệu
- CRUD đầy đủ (Create, Read, Update, Delete)
- Bảng `materials` mới với UNIQUE constraint
- Migration tự động từ `material_type` (VARCHAR) sang foreign key
- Validation: không xóa được chất liệu đang dùng
- UI: Menu riêng, modal form, confirm delete

### 2. ✅ Đổi tên UI
- "Khách hàng" → "VSBC" toàn bộ giao diện
- Navigation, form labels, table headers
- Database/API giữ nguyên tên `customers`

### 3. ✅ Tạo đơn hàng thông minh
- Form mới: nhập đơn + items cùng lúc
- Bắt buộc ít nhất 1 dòng hàng
- Nút "Thêm dòng hàng" để thêm nhiều items
- Cascading dropdown: Mẫu tem → Cấu hình
- Tự động tính số tờ từ số lượng tem

### 4. ✅ Mã đơn tự động
- Format: `DH-YYYYMMDD-XXX`
- Ví dụ: `DH-20260406-001`, `DH-20260406-002`
- Auto-increment theo ngày
- Không cho nhập tay

### 5. ✅ Ngày giao hàng
- Trường `delivery_date` bắt buộc
- Hiển thị trong danh sách và chi tiết đơn
- Date picker trong form

### 6. ✅ Xóa đơn hàng
- Chỉ xóa được đơn `draft`
- Bắt buộc nhập lý do (textarea)
- Soft delete: `deleted_at`, `delete_reason`
- Đơn đã xóa không hiển thị trong danh sách
- Modal confirm với textarea

## Testing đã thực hiện

✅ Tạo đơn hàng → Mã tự động: `DH-20260406-001`  
✅ Tạo đơn thứ 2 → Mã tự động: `DH-20260406-002`  
✅ Xóa đơn với lý do → Soft delete thành công  
✅ Danh sách không hiển thị đơn đã xóa  
✅ Database verify: `deleted_at` và `delete_reason` đã lưu  

## Files thay đổi

**Backend (8 files):**
- `migrations/003_add_delivery_date_and_auto_order_code.sql`
- `src/repositories/materials.repository.js` (new)
- `src/controllers/materials.controller.js` (new)
- `src/routes/materials.routes.js` (new)
- `src/repositories/orders.repository.js` (updated)
- `src/controllers/orders.controller.js` (updated)
- `src/server.js` (updated)

**Frontend (1 file):**
- `public/js/app.js` (major updates)

**Documentation (2 files):**
- `README.md` (updated)
- `PHASE4_SUMMARY.md` (new)

## API Endpoints mới

```
GET    /api/materials
POST   /api/materials
PATCH  /api/materials/:id
DELETE /api/materials/:id
```

## API Endpoints cập nhật

```
POST   /api/orders
  - Không cần order_code (tự động sinh)
  - Bắt buộc delivery_date
  - Bắt buộc items array (ít nhất 1)

DELETE /api/orders/:id
  - Body: { "reason": "..." }
  - Chỉ xóa được draft
  - Soft delete
```

## Database Changes

```sql
-- Bảng mới
CREATE TABLE materials (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cột mới trong orders
ALTER TABLE orders ADD COLUMN delivery_date DATE;
ALTER TABLE orders ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE orders ADD COLUMN delete_reason TEXT;

-- Foreign key mới
ALTER TABLE label_templates ADD COLUMN material_id INT REFERENCES materials(id);
```

## Thời gian

**Ngày:** 2026-04-06  
**Thời gian:** ~3 giờ  
**Status:** ✅ Hoàn thành 100%

## Next Steps (nếu cần)

- [ ] Thêm filter theo ngày giao trong danh sách đơn hàng
- [ ] Export đơn hàng ra Excel/PDF
- [ ] Email thông báo khi đơn hàng sắp đến hạn giao
- [ ] Dashboard thống kê theo ngày giao
- [ ] Lịch sử xóa đơn hàng (audit log)
