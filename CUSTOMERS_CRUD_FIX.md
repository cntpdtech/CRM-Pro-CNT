# Fix: Customers CRUD hoàn chỉnh ✅

## Vấn đề ban đầu

**Lỗi:** Frontend gọi POST/PATCH/DELETE `/api/customers` nhưng backend chỉ có GET endpoints
**Triệu chứng:** Server trả HTML thay vì JSON → `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`

## Nguyên nhân

Backend thiếu 3 endpoints:
- POST /api/customers (create)
- PATCH /api/customers/:id (update)
- DELETE /api/customers/:id (delete)

## Giải pháp đã triển khai

### 1. Backend - Repository Layer

**File:** `src/repositories/customers.repository.js`

Thêm 3 methods:

```javascript
async function create(data) {
  const result = await db.query(
    `INSERT INTO customers (name, code, note)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [data.name, data.code, data.note]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE customers
     SET name = $1, code = $2, note = $3
     WHERE id = $4
     RETURNING *`,
    [data.name, data.code, data.note, id]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if customer has orders
  const checkResult = await db.query(
    'SELECT id FROM orders WHERE customer_id = $1 LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    throw new Error('Cannot delete customer with existing orders');
  }

  await db.query('DELETE FROM customers WHERE id = $1', [id]);
}
```

### 2. Backend - Controller Layer

**File:** `src/controllers/customers.controller.js`

Thêm 3 handlers với validation đầy đủ:

```javascript
async function create(req, res) {
  try {
    const { name, code, note } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Customer name is required' });
    }

    const customer = await customersRepo.create({ name, code, note });
    res.status(201).json(customer);
  } catch (err) {
    console.error('Create customer error:', err);
    if (err.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'Customer code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { name, code, note } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Customer name is required' });
    }

    const customer = await customersRepo.update(id, { name, code, note });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (err) {
    console.error('Update customer error:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Customer code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;
    await customersRepo.remove(id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete customer error:', err);
    res.status(400).json({ error: err.message });
  }
}
```

### 3. Backend - Routes Layer

**File:** `src/routes/customers.routes.js`

Thêm 3 routes với admin guard:

```javascript
router.post('/', verifyToken, requireAdmin, controller.create);
router.patch('/:id', verifyToken, requireAdmin, controller.update);
router.delete('/:id', verifyToken, requireAdmin, controller.remove);
```

### 4. Frontend - Terminology Fix

**File:** `public/js/app.js`

Đổi tất cả "VSBC" về "Khách hàng":

- Navigation menu: "VSBC" → "Khách hàng"
- Page title: "VSBC (Khách hàng)" → "Khách hàng"
- Button: "+ Thêm VSBC" → "+ Thêm khách hàng"
- Empty state: "Chưa có VSBC nào" → "Chưa có khách hàng nào"
- Table header: "Tên VSBC" → "Tên khách hàng"
- Form title: "Thêm VSBC mới" → "Thêm khách hàng mới"
- Form labels: "Tên VSBC" → "Tên khách hàng", "Mã VSBC" → "Mã khách hàng"
- Confirm dialog: "Xác nhận xóa VSBC này?" → "Xác nhận xóa khách hàng này?"
- Order form: "VSBC *" → "Khách hàng *", "-- Chọn VSBC --" → "-- Chọn khách hàng --"
- Order detail: "VSBC:" → "Khách hàng:"
- Order list header: "VSBC" → "Khách hàng"

**Lý do:** VSBC là tên một khách hàng cụ thể, không phải tên module

## Validation Rules

### Create/Update:
- ✅ `name` bắt buộc
- ✅ `code` tùy chọn nhưng phải unique nếu có
- ✅ Trả JSON error rõ ràng

### Delete:
- ✅ Không thể xóa khách hàng có đơn hàng
- ✅ Hard delete (không phải soft delete)
- ✅ Error message: "Cannot delete customer with existing orders"

## Testing đã thực hiện

### ✅ Test 1: Tạo khách hàng mới
```bash
POST /api/customers
Body: {"name": "Công ty TNHH ABC", "code": "ABC001", "note": "Khách hàng VIP"}
Result: 201 Created
```

### ✅ Test 2: Sửa khách hàng
```bash
PATCH /api/customers/2
Body: {"name": "Công ty TNHH ABC (Đã sửa)", "code": "ABC001", "note": "Đã cập nhật"}
Result: 200 OK
```

### ✅ Test 3: Xóa khách hàng không có đơn hàng
```bash
DELETE /api/customers/2
Result: {"ok": true}
```

### ✅ Test 4: Xóa khách hàng có đơn hàng (validation)
```bash
DELETE /api/customers/1
Result: {"error": "Cannot delete customer with existing orders"}
```

### ✅ Test 5: Tạo khách hàng không có tên (validation)
```bash
POST /api/customers
Body: {"code": "TEST001"}
Result: {"error": "Customer name is required"}
```

## Files Changed

**Backend (3 files):**
- `src/repositories/customers.repository.js` - Thêm create, update, remove
- `src/controllers/customers.controller.js` - Thêm create, update, remove với validation
- `src/routes/customers.routes.js` - Thêm POST, PATCH, DELETE routes

**Frontend (1 file):**
- `public/js/app.js` - Đổi tất cả "VSBC" → "Khách hàng" (13 chỗ)

## API Endpoints hoàn chỉnh

```
GET    /api/customers           - Lấy danh sách khách hàng
GET    /api/customers/:id       - Chi tiết khách hàng
POST   /api/customers           - Tạo khách hàng mới (Admin only)
PATCH  /api/customers/:id       - Cập nhật khách hàng (Admin only)
DELETE /api/customers/:id       - Xóa khách hàng (Admin only)
```

## Status

**Ngày:** 2026-04-06  
**Thời gian:** ~30 phút  
**Status:** ✅ Hoàn thành và đã test thành công

## Kết quả

- ✅ Backend CRUD đầy đủ
- ✅ Validation đầy đủ
- ✅ Error handling rõ ràng
- ✅ Terminology đúng ("Khách hàng" thay vì "VSBC")
- ✅ Tất cả API test thành công
- ✅ Frontend có thể tạo/sửa/xóa khách hàng từ UI
