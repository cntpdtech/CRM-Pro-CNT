# CNT Label System

Hệ thống quản lý đơn tem nhãn cho CNT Technology Solution.

## 📁 Cấu trúc thư mục

```
cnt-label-system/
├── src/
│   ├── server.js                    # Entry point
│   ├── config/
│   │   ├── db.js                    # PostgreSQL connection pool
│   │   └── env.js                   # Environment config
│   ├── middleware/
│   │   └── auth.js                  # JWT verify + role guard
│   ├── routes/                      # API routes
│   │   ├── auth.routes.js
│   │   ├── customers.routes.js
│   │   ├── label-templates.routes.js
│   │   ├── paper-sizes.routes.js
│   │   ├── template-configs.routes.js
│   │   ├── orders.routes.js
│   │   └── order-items.routes.js
│   ├── controllers/                 # Request handlers
│   ├── repositories/                # Database queries
│   └── services/                    # (reserved for Phase 3+)
├── migrations/
│   ├── 001_init.sql                 # Schema SQL
│   ├── seed.js                      # Seed script (npm run seed)
│   └── run.js                       # Migration runner (deprecated)
├── public/
│   ├── index.html                   # SPA shell
│   └── js/
│       └── app.js                   # Frontend (500+ lines)
├── .env                             # Environment variables
├── .env.example                     # Template (no secrets)
├── update-db-host.sh                # Auto-update DB IP script
├── package.json
├── ecosystem.config.js              # PM2 config
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Notes |
|---|---|---|---|
| **Runtime** | Node.js | v20.20.1 | |
| **Backend** | Express | 5.2.1 | REST API |
| **Database** | PostgreSQL | 15 | Docker container `cnt-postgres` |
| **Auth** | JWT + bcryptjs | 9.0.3 / 3.0.3 | Token 24h expiry |
| **Frontend** | Vanilla JS + Tailwind CSS | - | CDN Tailwind, no build step |
| **Process Manager** | PM2 | - | App name: `cnt-label-system` (id: 63) |
| **Network** | Docker network | supabase_default | Container IP: 172.18.0.15 |

---

## 🚀 Cách chạy lại sau reboot

### 1. Khởi động PostgreSQL container

```bash
docker start cnt-postgres
```

Hoặc nếu container bị mất:

```bash
docker run -d --name cnt-postgres \
  --network supabase_default \
  -e POSTGRES_PASSWORD=<your-strong-postgres-password> \
  -e POSTGRES_DB=cnt_label_system \
  postgres:15

# Chờ 3s để DB khởi động
sleep 3

# Restore schema
docker exec -i cnt-postgres psql -U postgres -d cnt_label_system < /home/quantum/cnt-label-system/migrations/001_init.sql

# Seed data
cd /home/quantum/cnt-label-system
npm run seed
```

### 2. Cập nhật IP container trong .env (nếu IP thay đổi)

```bash
cd /home/quantum/cnt-label-system
./update-db-host.sh
```

### 3. Khởi động app với PM2

```bash
pm2 restart cnt-label-system
```

### 4. Kiểm tra

```bash
pm2 status cnt-label-system
curl http://localhost:7500/api/health
```

---

## 👤 Tài khoản test

| Username | Password | Role | Mô tả |
|---|---|---|---|
| `admin` | `<admin-password>` | admin | Toàn quyền |

**Khách hàng mặc định:**
- Tên: Đối tác VIP
- Code: VIP001

**Khổ giấy mặc định:**
- 32x35 (320mm × 350mm)
- 32x45 (320mm × 450mm)
- 32x48 (320mm × 480mm)

---

## ⚙️ File env/config quan trọng

### `.env`

```bash
PORT=7500
NODE_ENV=development

# PostgreSQL (dedicated container - IP auto-updated by update-db-host.sh)
DB_HOST=172.18.0.15          # ⚠️ IP có thể thay đổi sau reboot
DB_PORT=5432
DB_NAME=cnt_label_system
DB_USER=postgres
DB_PASSWORD=<your-db-password>

# JWT
JWT_SECRET=<your-jwt-secret>

# Upload
UPLOAD_DIR=./uploads
```

**⚠️ Lưu ý:** `DB_HOST` là IP động của Docker container. Sau reboot chạy `./update-db-host.sh`.

### `ecosystem.config.js`

```javascript
module.exports = {
  apps: [{
    name: 'cnt-label-system',
    script: './src/server.js',
    instances: 1,
    exec_mode: 'fork',
    watch: false,
    env: {
      NODE_ENV: 'production',
      PORT: 7500
    }
  }]
};
```

---

## 📍 Truy cập

- **URL:** http://localhost:7500
- **API Base:** http://localhost:7500/api
- **Health check:** http://localhost:7500/api/health

---

## 🎯 Roadmap

- ✅ **Phase 0:** Foundation (DB, auth, login)
- ✅ **Phase 1:** Catalog (mẫu tem, khổ giấy, cấu hình)
- ✅ **Phase 2:** Orders (đơn hàng + dòng hàng)
- ✅ **Phase 2.1:** Complete UI Forms (tạo/sửa/xóa đơn hàng và dòng hàng)
- ✅ **Phase 3:** Production Update (in/bế/giao với validation)
- ⏳ **Phase 4:** Files (upload Corel/PDF)
- ⏳ **Phase 5:** Dashboard + Reports

---

## ✅ Phase 2 - Orders (Hoàn thành)

### Backend API

| Endpoint | Method | Mô tả |
|---|---|---|
| `/api/customers` | GET | Danh sách khách hàng |
| `/api/orders` | GET | Danh sách đơn hàng (filter: status, customer_id) |
| `/api/orders/:id` | GET | Chi tiết đơn + dòng hàng |
| `/api/orders` | POST | Tạo đơn hàng (kèm items) |
| `/api/orders/:id` | PATCH | Cập nhật đơn hàng |
| `/api/orders/:id` | DELETE | Xóa đơn (chỉ draft) |
| `/api/order-items/order/:orderId` | GET | Dòng hàng theo đơn |
| `/api/order-items` | POST | Thêm dòng hàng |
| `/api/order-items/:id` | PATCH | Sửa dòng hàng |
| `/api/order-items/:id` | DELETE | Xóa dòng (chỉ nếu chưa có log) |

### Business Rules

1. **Validate config:** Không cho thêm dòng hàng nếu `label_template_paper_config_id` không tồn tại
2. **Số lượng hợp lệ:** `ordered_qty > 0`
3. **Xóa đơn:** Chỉ xóa được đơn có `status = 'draft'`
4. **Xóa dòng hàng:** Chỉ xóa được nếu chưa có `production_logs`
5. **Tính số tờ:** `sheets_needed = CEIL(ordered_qty / labels_per_sheet)`

### Frontend

- ✅ Trang danh sách đơn hàng
- ✅ Trang chi tiết đơn hàng
- ✅ Hiển thị dòng hàng với đầy đủ thông tin:
  - Mẫu tem (tên, kích thước, chất liệu)
  - Khổ giấy + số tem/tờ
  - Số lượng đặt
  - Số tờ cần in (tự động tính)
  - Số đã in/bế/giao (Phase 3)
- ✅ Form tạo đơn hàng
- ✅ Form thêm/sửa/xóa dòng hàng

---

## ✅ Phase 3 - Production Update (Hoàn thành)

### Backend API

| Endpoint | Method | Mô tả |
|---|---|---|
| `/api/production-logs` | POST | Cập nhật tiến độ sản xuất (print/cut/deliver) |
| `/api/production-logs/item/:itemId` | GET | Lịch sử production logs theo item |
| `/api/production-logs/order/:orderId` | GET | Lịch sử production logs theo order |

### Business Rules

1. **Validation chuỗi sản xuất:**
   - `printed_qty <= ordered_qty` (không in quá số lượng đặt)
   - `cut_qty <= printed_qty` (không bế quá số lượng đã in)
   - `delivered_qty <= cut_qty` (không giao quá số lượng đã bế)

2. **Cập nhật increment:**
   - Mỗi lần cập nhật cộng thêm vào số hiện tại
   - Ví dụ: đã in 1000, cập nhật thêm 500 → tổng 1500

3. **Production logs:**
   - Lưu lịch sử mỗi lần cập nhật
   - Ghi nhận: công đoạn, số lượng, giá trị trước/sau, người thực hiện, thời gian

4. **Auto-update status:**
   - `pending` → chưa bắt đầu
   - `printing` → đã bắt đầu in (printed_qty > 0)
   - `cutting` → đã bắt đầu bế (cut_qty > 0)
   - `delivering` → đã bắt đầu giao (delivered_qty > 0)
   - `completed` → hoàn thành (delivered_qty === ordered_qty)

### Frontend

**1. Hiển thị tiến độ trực quan:**
- Progress bars cho từng công đoạn (In/Bế/Giao)
- Hiển thị phần trăm hoàn thành
- Hiển thị số lượng còn lại
- Badge trạng thái với màu sắc:
  - Chờ xử lý (xám)
  - Đang in (tím)
  - Đang bế (vàng)
  - Đang giao (xanh)
  - Hoàn thành (xanh lá)

**2. Form cập nhật nhanh:**
- Modal form ngay tại trang chi tiết đơn
- Chọn công đoạn (print/cut/deliver)
- Nhập số lượng cần cộng thêm
- Hiển thị tiến độ hiện tại và số còn lại
- Validation real-time

**3. User Experience:**
- Cập nhật không cần reload trang
- Thông báo lỗi rõ ràng khi vi phạm business rules
- Hiển thị thông tin đầy đủ trước khi cập nhật

---

## 🧪 Cách test Phase 3 - Production Update

### 1. Test API Cập nhật In (Print)

```bash
TOKEN=$(curl -s -X POST http://localhost:7500/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"<admin-password>"}' | jq -r '.token')

# Cập nhật in 5000 tem
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "print",
    "quantity": 5000,
    "note": "In lần 1"
  }' | jq .
```

**Kết quả mong đợi:**
- `printed_qty` tăng thêm 5000
- Status chuyển sang `printing`
- Tạo production log với before_value và after_value

### 2. Test API Cập nhật Bế (Cut)

```bash
# Cập nhật bế 3000 tem (phải <= printed_qty)
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "cut",
    "quantity": 3000,
    "note": "Bế lần 1"
  }' | jq .
```

**Kết quả mong đợi:**
- `cut_qty` tăng thêm 3000
- Status chuyển sang `cutting`
- Validation: cut_qty (3000) <= printed_qty (5000) ✅

### 3. Test API Cập nhật Giao (Deliver)

```bash
# Cập nhật giao 2000 tem (phải <= cut_qty)
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "deliver",
    "quantity": 2000,
    "note": "Giao lần 1"
  }' | jq .
```

**Kết quả mong đợi:**
- `delivered_qty` tăng thêm 2000
- Status chuyển sang `delivering`
- Validation: delivered_qty (2000) <= cut_qty (3000) ✅

### 4. Test Business Rules Validation

**Test 1: Không cho in quá số lượng đặt**

```bash
# Giả sử ordered_qty = 10000, đã in 5000
# Thử in thêm 6000 (tổng 11000 > 10000)
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "print",
    "quantity": 6000
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "Cannot print more than ordered quantity"

**Test 2: Không cho bế quá số lượng đã in**

```bash
# Giả sử printed_qty = 5000, đã bế 3000
# Thử bế thêm 3000 (tổng 6000 > 5000)
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "cut",
    "quantity": 3000
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "Cannot cut more than printed quantity"

**Test 3: Không cho giao quá số lượng đã bế**

```bash
# Giả sử cut_qty = 3000, đã giao 2000
# Thử giao thêm 2000 (tổng 4000 > 3000)
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "deliver",
    "quantity": 2000
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "Cannot deliver more than cut quantity"

**Test 4: Không cho số lượng âm hoặc 0**

```bash
curl -X POST http://localhost:7500/api/production-logs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_item_id": 1,
    "action_type": "print",
    "quantity": 0
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "Quantity must be greater than 0"

### 5. Test Frontend UI

**Bước 1: Xem tiến độ hiện tại**
1. Đăng nhập: admin / <admin-password>
2. Vào menu "Đơn hàng"
3. Click "Chi tiết" vào đơn hàng có dòng hàng
4. Kiểm tra hiển thị:
   - Progress bars cho In/Bế/Giao
   - Phần trăm hoàn thành
   - Số lượng còn lại
   - Badge trạng thái với màu sắc

**Bước 2: Cập nhật tiến độ In (theo số lượng tem)**
1. Click nút "Cập nhật" trên dòng hàng
2. Modal hiển thị:
   - Thông tin dòng hàng
   - Tiến độ hiện tại (đã in/bế/giao)
   - Số còn lại
3. Chọn công đoạn: "In"
4. Chọn cách nhập: "Nhập theo số lượng tem" (mặc định)
5. Nhập số lượng: 5000
6. Nhập ghi chú: "In lần 1"
7. Click "Cập nhật"
8. **Kết quả mong đợi:**
   - Modal đóng
   - Progress bar "In" cập nhật
   - Badge status chuyển sang "Đang in" (tím)
   - Số đã in tăng lên 5000

**Bước 2.1: Cập nhật tiến độ In (theo số tờ)**
1. Click nút "Cập nhật" trên dòng hàng
2. Chọn công đoạn: "In"
3. Chọn cách nhập: "Nhập theo số tờ"
4. Nhập số tờ: 100 (nếu 24 tem/tờ → 2400 tem)
5. **Kiểm tra:** Hiển thị "Tương đương: 2,400 tem"
6. Click "Cập nhật"
7. **Kết quả mong đợi:**
   - Số đã in tăng thêm 2400 tem
   - Progress bar cập nhật đúng

**Bước 3: Cập nhật tiến độ Bế**
1. Click "Cập nhật" lại
2. Chọn công đoạn: "Bế"
3. Nhập số lượng: 3000 (phải <= 7400 đã in)
4. Click "Cập nhật"
5. **Kết quả mong đợi:**
   - Progress bar "Bế" cập nhật
   - Badge status chuyển sang "Đang bế" (vàng)
   - Số đã bế tăng lên 3000

**Bước 4: Cập nhật tiến độ Giao**
1. Click "Cập nhật" lại
2. Chọn công đoạn: "Giao hàng"
3. Nhập số lượng: 2000 (phải <= 3000 đã bế)
4. Click "Cập nhật"
5. **Kết quả mong đợi:**
   - Progress bar "Giao" cập nhật
   - Badge status chuyển sang "Đang giao" (xanh)
   - Số đã giao tăng lên 2000

**Bước 5: Test validation frontend**
1. Click "Cập nhật"
2. Chọn công đoạn: "Bế"
3. Nhập số lượng: 10000 (> số đã in)
4. Click "Cập nhật"
5. **Kết quả mong đợi:**
   - Hiển thị lỗi: "Cannot cut more than printed quantity. Printed: 7400, Already cut: 3000, Trying to add: 10000"
   - Modal không đóng
   - Dữ liệu không thay đổi

**Bước 6: Test hoàn thành đơn**
1. Cập nhật cho đến khi delivered_qty === ordered_qty
2. **Kết quả mong đợi:**
   - Badge status chuyển sang "Hoàn thành" (xanh lá)
   - Tất cả progress bars đầy 100%

### 6. Test End-to-End Production Flow

**Scenario:** Quy trình sản xuất hoàn chỉnh từ đầu đến cuối

1. **Tạo đơn hàng:**
   - Mã đơn: "DH-2026-PROD-001"
   - Khách hàng: "Đối tác VIP"
   - Thêm dòng hàng: 10,000 tem

2. **In lần 1:**
   - Cập nhật: In 5,000 tem
   - ✅ Status: Đang in
   - ✅ Còn lại: 5,000 tem chưa in

3. **In lần 2:**
   - Cập nhật: In 5,000 tem
   - ✅ Tổng đã in: 10,000 tem
   - ✅ Còn lại: 0 tem chưa in

4. **Bế lần 1:**
   - Cập nhật: Bế 6,000 tem
   - ✅ Status: Đang bế
   - ✅ Còn lại: 4,000 tem chưa bế

5. **Bế lần 2:**
   - Cập nhật: Bế 4,000 tem
   - ✅ Tổng đã bế: 10,000 tem

6. **Giao lần 1:**
   - Cập nhật: Giao 7,000 tem
   - ✅ Status: Đang giao
   - ✅ Còn lại: 3,000 tem chưa giao

7. **Giao lần 2:**
   - Cập nhật: Giao 3,000 tem
   - ✅ Tổng đã giao: 10,000 tem
   - ✅ Status: Hoàn thành

### 7. Test Lịch sử Production Logs

```bash
# Xem lịch sử theo item
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:7500/api/production-logs/item/1 | jq .

# Xem lịch sử theo order
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:7500/api/production-logs/order/1 | jq .
```

**Kết quả mong đợi:**
- Danh sách logs theo thứ tự thời gian (mới nhất trước)
- Mỗi log có: action_type, quantity, before_value, after_value, performed_by, performed_at

---

## ✅ Checklist Phase 3

- [x] API cập nhật production (print/cut/deliver)
- [x] Validation chuỗi sản xuất (print <= ordered, cut <= printed, deliver <= cut)
- [x] Production logs lưu lịch sử
- [x] Auto-update status theo tiến độ
- [x] Frontend hiển thị tiến độ trực quan
- [x] Progress bars cho từng công đoạn
- [x] Badge trạng thái với màu sắc
- [x] Form cập nhật nhanh
- [x] Validation frontend
- [x] Error handling rõ ràng
- [x] **Fix lỗi:** orderItemsRepo.findById → getById
- [x] **Thêm tính năng:** Nhập theo số tờ hoặc số tem
- [x] **Tự động quy đổi:** Số tờ × labels_per_sheet = Số tem

---

## 🧪 Cách test Catalog Frontend

### 1. Test Form Mẫu tem

**Bước 1: Thêm mẫu tem mới**
1. Đăng nhập: admin / <admin-password>
2. Vào menu "Mẫu tem"
3. Click "Thêm mẫu tem"
4. Nhập thông tin:
   - Tên mẫu: "Tem nước mắm Phú Quốc"
   - Tên sản phẩm: "Nước mắm truyền thống"
   - Mã KiotViet: "NM-PQ-001"
   - Kích thước nhãn: "60x40mm"
   - Chiều rộng: 60
   - Chiều cao: 40
   - Chất liệu: "Decal bóng"
   - Ghi chú: "Tem cao cấp"
5. Click "Tạo mẫu"
6. **Kết quả mong đợi:**
   - Modal đóng
   - Mẫu tem mới xuất hiện trong danh sách

**Bước 2: Sửa mẫu tem**
1. Click "Sửa" trên mẫu tem vừa tạo
2. Đổi tên sản phẩm: "Nước mắm Phú Quốc cao cấp"
3. Click "Cập nhật"
4. **Kết quả mong đợi:**
   - Thông tin cập nhật trong danh sách

**Bước 3: Quản lý cấu hình**
1. Click "Cấu hình" trên mẫu tem
2. Modal hiển thị danh sách cấu hình (nếu có)
3. Click "Thêm cấu hình"
4. Chọn khổ giấy: "32x45"
5. Nhập số tem/tờ: 20
6. Check "Đánh dấu là phiên bản đang dùng"
7. Click "Tạo cấu hình"
8. **Kết quả mong đợi:**
   - Cấu hình mới xuất hiện trong danh sách
   - Hiển thị đầy đủ: khổ giấy, kích thước, số tem/tờ, active

### 2. Test Form Khổ giấy

**Bước 1: Thêm khổ giấy mới**
1. Vào menu "Khổ giấy"
2. Click "Thêm khổ giấy"
3. Nhập thông tin:
   - Tên: "35x50"
   - Chiều rộng: 350
   - Chiều cao: 500
   - Check "Đánh dấu là khổ giấy phổ biến"
   - Ghi chú: "Khổ giấy mới"
4. Click "Tạo khổ giấy"
5. **Kết quả mong đợi:**
   - Khổ giấy mới xuất hiện trong danh sách
   - Cột "Phổ biến" hiển thị ✓

**Bước 2: Sửa khổ giấy**
1. Click "Sửa" trên khổ giấy vừa tạo
2. Đổi ghi chú: "Khổ giấy phổ biến cho tem lớn"
3. Click "Cập nhật"
4. **Kết quả mong đợi:**
   - Thông tin cập nhật trong danh sách

### 3. Test Validation

**Test 1: Không cho tạo mẫu tem thiếu tên**
1. Click "Thêm mẫu tem"
2. Bỏ trống "Tên mẫu"
3. Click "Tạo mẫu"
4. **Kết quả mong đợi:** Trình duyệt hiển thị validation "Please fill out this field"

**Test 2: Không cho tạo khổ giấy thiếu kích thước**
1. Click "Thêm khổ giấy"
2. Nhập tên nhưng bỏ trống chiều rộng
3. Click "Tạo khổ giấy"
4. **Kết quả mong đợi:** Validation error

**Test 3: Không cho tạo cấu hình trùng**
1. Vào cấu hình của mẫu tem đã có config với khổ 32x45
2. Thử thêm config mới với cùng khổ 32x45
3. Click "Tạo cấu hình"
4. **Kết quả mong đợi:** Lỗi từ backend (UNIQUE constraint)

---

## ✅ Phase 2.1 - Complete UI Forms (Hoàn thành)

### Chức năng đã hoàn thiện

**1. Form Tạo Đơn Hàng (`showCreateOrderForm`)**
- Modal form với dropdown khách hàng
- Trường mã đơn hàng, ngày đặt, ghi chú
- Validation đầy đủ
- Tự động chuyển sang trang chi tiết sau khi tạo

**2. Form Thêm Dòng Hàng (`showAddItemForm`)**
- Cascading dropdowns: Mẫu tem → Cấu hình → Khổ giấy
- Hiển thị thông tin khổ giấy và số tem/tờ khi chọn config
- Tính toán số tờ real-time khi nhập số lượng
- Validation: config phải được chọn, số lượng > 0
- Tự động refresh bảng dòng hàng sau khi thêm

**3. Form Sửa Dòng Hàng (`showEditItemForm`)**
- Hiển thị thông tin mẫu tem/khổ giấy (read-only)
- Cho phép sửa số lượng và ghi chú
- Tính toán số tờ real-time khi thay đổi số lượng
- Validation số lượng > 0
- Tự động refresh bảng sau khi cập nhật

**4. Xóa Dòng Hàng (`deleteItem`)**
- Confirmation dialog trước khi xóa
- Xử lý lỗi nếu dòng hàng có production logs
- Tự động refresh bảng sau khi xóa

### Kỹ thuật đã áp dụng

- **Real-time calculation:** Số tờ tự động cập nhật khi thay đổi số lượng
- **Cascading dropdowns:** Template → Config → Paper Size với logic phụ thuộc
- **Error handling:** Hiển thị lỗi rõ ràng cho user
- **Validation:** Client-side validation trước khi gọi API
- **UX improvements:** Modal forms, loading states, auto-refresh

### Testing

Xem phần "🧪 Cách test Phase 2.1 - UI Forms" ở trên để test đầy đủ các chức năng.

---

## 🧪 Cách test Phase 2

### 1. Test API tạo đơn hàng

```bash
TOKEN=$(curl -s -X POST http://localhost:7500/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"<admin-password>"}' | jq -r '.token')

curl -X POST http://localhost:7500/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_code": "DH-2026-002",
    "customer_id": 1,
    "order_date": "2026-04-06",
    "note": "Đơn test Phase 2",
    "items": [
      {
        "label_template_paper_config_id": 1,
        "ordered_qty": 10000,
        "note": "Tem muối tôm, khổ 32x45"
      }
    ]
  }' | jq .
```

**Kết quả mong đợi:**
- Tạo đơn hàng thành công
- Tự động tạo dòng hàng
- Tính `sheets_needed = CEIL(10000 / 24) = 417` tờ

### 2. Test API lấy chi tiết đơn

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:7500/api/orders/1 | jq .
```

**Kết quả mong đợi:**
- Trả về đơn hàng với đầy đủ thông tin khách hàng
- Kèm mảng `items` với thông tin JOIN từ:
  - `label_templates` (tên mẫu, kích thước, chất liệu)
  - `paper_sizes` (tên khổ giấy, kích thước)
  - `label_template_paper_configs` (số tem/tờ)
  - Tính toán `sheets_needed`

### 3. Test Frontend

1. Truy cập http://localhost:7500
2. Đăng nhập: admin / <admin-password>
3. Click menu "Đơn hàng"
4. Xem danh sách đơn hàng
5. Click "Chi tiết" để xem dòng hàng
6. Kiểm tra hiển thị:
   - Thông tin đơn hàng
   - Bảng dòng hàng với đầy đủ cột
   - Số tờ tự động tính

### 4. Test Business Rules

**Test 1: Không cho thêm dòng với config không tồn tại**

```bash
curl -X POST http://localhost:7500/api/order-items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": 1,
    "label_template_paper_config_id": 999,
    "ordered_qty": 1000
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "Invalid label_template_paper_config_id"

**Test 2: Không cho số lượng âm hoặc 0**

```bash
curl -X POST http://localhost:7500/api/order-items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": 1,
    "label_template_paper_config_id": 1,
    "ordered_qty": 0
  }'
```

**Kết quả mong đợi:** `400 Bad Request` - "ordered_qty must be greater than 0"

**Test 3: Chỉ xóa được đơn draft**

```bash
# Tạo đơn draft
ORDER_ID=$(curl -s -X POST http://localhost:7500/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"order_code":"DH-TEST","customer_id":1}' | jq -r '.id')

# Xóa được
curl -X DELETE http://localhost:7500/api/orders/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN"

# Kết quả: {"ok": true}

# Thử xóa đơn không phải draft (nếu có)
curl -X DELETE http://localhost:7500/api/orders/1 \
  -H "Authorization: Bearer $TOKEN"

# Kết quả: 400 - "Can only delete draft orders"
```

---

## 🧪 Cách test Phase 2.1 - UI Forms

### 1. Test Form Tạo Đơn Hàng

**Bước 1:** Đăng nhập và vào trang Đơn hàng
1. Truy cập http://localhost:7500
2. Đăng nhập: admin / <admin-password>
3. Click menu "Đơn hàng"
4. Click nút "Tạo đơn hàng" (góc trên bên phải)

**Bước 2:** Kiểm tra form hiển thị
- Modal xuất hiện với tiêu đề "Tạo đơn hàng mới"
- Dropdown "Khách hàng" load danh sách khách hàng
- Trường "Mã đơn hàng" (text input)
- Trường "Ngày đặt" (date picker, mặc định hôm nay)
- Trường "Ghi chú" (textarea)
- Nút "Tạo đơn" và "Hủy"

**Bước 3:** Test validation
- Bỏ trống "Khách hàng" → Click "Tạo đơn" → Hiển thị lỗi "Vui lòng chọn khách hàng"
- Bỏ trống "Mã đơn hàng" → Click "Tạo đơn" → Hiển thị lỗi "Vui lòng nhập mã đơn hàng"

**Bước 4:** Test tạo đơn thành công
- Chọn khách hàng: "Đối tác VIP"
- Nhập mã: "DH-2026-TEST-001"
- Chọn ngày: hôm nay
- Nhập ghi chú: "Đơn test UI"
- Click "Tạo đơn"
- **Kết quả mong đợi:**
  - Modal đóng lại
  - Chuyển sang trang chi tiết đơn vừa tạo
  - Hiển thị thông tin đơn hàng đúng
  - Bảng dòng hàng rỗng (chưa có item)

---

### 2. Test Form Thêm Dòng Hàng

**Bước 1:** Vào chi tiết đơn hàng
- Từ danh sách đơn hàng, click "Chi tiết" vào đơn vừa tạo
- Hoặc từ đơn vừa tạo ở test trên

**Bước 2:** Mở form thêm dòng hàng
- Click nút "Thêm dòng hàng" (trong phần Dòng hàng)
- Modal xuất hiện với tiêu đề "Thêm dòng hàng"

**Bước 3:** Kiểm tra cascading dropdowns
- Dropdown "Mẫu tem" load danh sách mẫu tem
- Chọn mẫu tem → Dropdown "Cấu hình" load các config của mẫu đó
- Chọn cấu hình → Hiển thị thông tin:
  - Khổ giấy: [tên khổ giấy]
  - Số tem/tờ: [số lượng]
  - Kích thước: [width × height mm]

**Bước 4:** Test tính toán số tờ real-time
- Nhập số lượng: 10000
- **Kết quả mong đợi:**
  - Hiển thị "Số tờ cần in: 417 tờ" (nếu labels_per_sheet = 24)
  - Số tờ tự động cập nhật khi thay đổi số lượng
- Thử nhập: 5000 → Hiển thị "209 tờ"
- Thử nhập: 1 → Hiển thị "1 tờ"

**Bước 5:** Test validation
- Bỏ trống "Mẫu tem" → Click "Thêm" → Lỗi "Vui lòng chọn mẫu tem"
- Bỏ trống "Cấu hình" → Click "Thêm" → Lỗi "Vui lòng chọn cấu hình"
- Nhập số lượng = 0 → Click "Thêm" → Lỗi "Số lượng phải lớn hơn 0"
- Nhập số lượng âm → Click "Thêm" → Lỗi "Số lượng phải lớn hơn 0"

**Bước 6:** Test thêm thành công
- Chọn mẫu tem: "Tem muối tôm"
- Chọn cấu hình: "32x45 - 24 tem/tờ"
- Nhập số lượng: 10000
- Nhập ghi chú: "Giao gấp"
- Click "Thêm"
- **Kết quả mong đợi:**
  - Modal đóng lại
  - Bảng dòng hàng hiển thị dòng vừa thêm
  - Cột "Số tờ" hiển thị: 417
  - Thông tin mẫu tem, khổ giấy, số tem/tờ hiển thị đúng

**Bước 7:** Test thêm nhiều dòng
- Click "Thêm dòng hàng" lần 2
- Chọn mẫu tem khác hoặc cấu hình khác
- Nhập số lượng: 5000
- Click "Thêm"
- **Kết quả mong đợi:**
  - Bảng hiển thị 2 dòng hàng
  - Mỗi dòng có số tờ tính riêng

---

### 3. Test Form Sửa Dòng Hàng

**Bước 1:** Từ chi tiết đơn hàng có dòng hàng
- Click nút "Sửa" (icon bút chì) trên dòng hàng cần sửa

**Bước 2:** Kiểm tra form hiển thị
- Modal xuất hiện với tiêu đề "Sửa dòng hàng"
- Hiển thị thông tin mẫu tem (read-only):
  - Tên mẫu tem
  - Khổ giấy
  - Số tem/tờ
- Trường "Số lượng đặt" có giá trị hiện tại
- Trường "Ghi chú" có giá trị hiện tại
- Hiển thị "Số tờ cần in" tính từ số lượng hiện tại

**Bước 3:** Test tính toán số tờ real-time
- Thay đổi số lượng từ 10000 → 15000
- **Kết quả mong đợi:**
  - Số tờ tự động cập nhật: 417 → 625 (nếu 24 tem/tờ)
- Thay đổi số lượng → 1000
- Số tờ cập nhật: 42

**Bước 4:** Test validation
- Xóa số lượng (để trống) → Click "Cập nhật" → Lỗi "Số lượng phải lớn hơn 0"
- Nhập số lượng = 0 → Click "Cập nhật" → Lỗi "Số lượng phải lớn hơn 0"

**Bước 5:** Test cập nhật thành công
- Nhập số lượng mới: 12000
- Sửa ghi chú: "Đã xác nhận với khách"
- Click "Cập nhật"
- **Kết quả mong đợi:**
  - Modal đóng lại
  - Bảng dòng hàng cập nhật:
    - Số lượng đặt: 12,000
    - Số tờ: 500 (nếu 24 tem/tờ)
    - Ghi chú: "Đã xác nhận với khách"

---

### 4. Test Xóa Dòng Hàng

**Bước 1:** Từ chi tiết đơn hàng có dòng hàng
- Click nút "Xóa" (icon thùng rác) trên dòng hàng cần xóa

**Bước 2:** Kiểm tra confirmation dialog
- Hiển thị hộp thoại xác nhận: "Bạn có chắc muốn xóa dòng hàng này?"
- Có nút "OK" và "Cancel"

**Bước 3:** Test hủy xóa
- Click "Cancel"
- **Kết quả mong đợi:**
  - Dialog đóng lại
  - Dòng hàng vẫn còn trong bảng

**Bước 4:** Test xóa thành công
- Click "Xóa" lại
- Click "OK" trong dialog
- **Kết quả mong đợi:**
  - Dòng hàng biến mất khỏi bảng
  - Nếu xóa hết dòng → Hiển thị "Chưa có dòng hàng nào"

**Bước 5:** Test xóa dòng có production logs (nếu có)
- Tạo dòng hàng mới
- Thêm production logs cho dòng đó (qua API hoặc Phase 3)
- Thử xóa dòng hàng
- **Kết quả mong đợi:**
  - Hiển thị lỗi: "Không thể xóa dòng hàng đã có lịch sử sản xuất"
  - Dòng hàng vẫn còn trong bảng

---

### 5. Test End-to-End Flow

**Scenario:** Tạo đơn hàng hoàn chỉnh từ đầu đến cuối

1. **Tạo đơn hàng:**
   - Click "Tạo đơn hàng"
   - Chọn khách hàng: "Đối tác VIP"
   - Mã đơn: "DH-2026-E2E-001"
   - Ngày: hôm nay
   - Ghi chú: "Đơn test end-to-end"
   - Click "Tạo đơn"
   - ✅ Chuyển sang trang chi tiết đơn

2. **Thêm dòng hàng 1:**
   - Click "Thêm dòng hàng"
   - Chọn mẫu: "Tem muối tôm"
   - Chọn config: "32x45 - 24 tem/tờ"
   - Số lượng: 10000
   - Ghi chú: "Màu đỏ"
   - Click "Thêm"
   - ✅ Hiển thị dòng 1: 10,000 tem, 417 tờ

3. **Thêm dòng hàng 2:**
   - Click "Thêm dòng hàng"
   - Chọn mẫu: "Tem nước mắm"
   - Chọn config: "32x48 - 30 tem/tờ"
   - Số lượng: 15000
   - Ghi chú: "Màu xanh"
   - Click "Thêm"
   - ✅ Hiển thị dòng 2: 15,000 tem, 500 tờ

4. **Sửa dòng hàng 1:**
   - Click "Sửa" trên dòng 1
   - Đổi số lượng: 12000
   - Đổi ghi chú: "Màu đỏ - đã xác nhận"
   - Click "Cập nhật"
   - ✅ Dòng 1 cập nhật: 12,000 tem, 500 tờ

5. **Xóa dòng hàng 2:**
   - Click "Xóa" trên dòng 2
   - Click "OK"
   - ✅ Chỉ còn dòng 1 trong bảng

6. **Kiểm tra tổng quan:**
   - Đơn hàng có 1 dòng hàng
   - Thông tin đơn hàng hiển thị đúng
   - Số tờ tính đúng
   - Có thể quay lại danh sách đơn hàng

---

### 6. Test Error Handling

**Test 1: Mất kết nối API**
- Tắt server (pm2 stop cnt-label-system)
- Thử tạo đơn hàng
- **Kết quả mong đợi:** Hiển thị lỗi "Không thể kết nối đến server"

**Test 2: Token hết hạn**
- Đợi token hết hạn (24h) hoặc xóa token trong localStorage
- Thử thao tác bất kỳ
- **Kết quả mong đợi:** Chuyển về trang login

**Test 3: Dữ liệu không hợp lệ**
- Thử tạo đơn với mã đơn trùng
- **Kết quả mong đợi:** Hiển thị lỗi từ server

---

### ✅ Checklist Phase 2.1

- [x] Form tạo đơn hàng hoạt động
- [x] Form thêm dòng hàng hoạt động
- [x] Form sửa dòng hàng hoạt động
- [x] Xóa dòng hàng hoạt động
- [x] Cascading dropdowns (mẫu tem → config → khổ giấy)
- [x] Tính toán số tờ real-time
- [x] Validation đầy đủ
- [x] Error handling
- [x] Business rules được tuân thủ
- [x] UI/UX mượt mà, không có bug hiển thị

---

## 🔧 Nợ kỹ thuật đã fix (Phase 1)

- ✅ Script `update-db-host.sh` để tự động cập nhật DB IP
- ✅ File `.env.example` (ẩn secrets)
- ✅ Script `npm run seed` chuẩn hóa
- ✅ Cấu trúc repository/controller/routes rõ ràng

## 🔧 Nợ kỹ thuật đã fix (Phase 2.1)

- ✅ Frontend có form tạo/sửa đơn hàng
- ✅ Frontend có form thêm/sửa/xóa dòng hàng
- ✅ Validation frontend đầy đủ
- ✅ Error handling tốt với thông báo rõ ràng

## 🔧 Nợ kỹ thuật đã fix (Phase 3)

### Lỗi 1: `orderItemsRepo.findById is not a function`
**Nguyên nhân:** Repository export method `getById` nhưng controller gọi `findById`  
**Cách fix:** Đổi `orderItemsRepo.findById()` → `orderItemsRepo.getById()` trong production-logs.controller.js

### Lỗi 2: `pool.connect is not a function`
**Nguyên nhân:** 
- `src/config/db.js` export object `{ query, pool }` 
- Controller import `const pool = require('../config/db')` → nhận object, không phải Pool instance
- Gọi `pool.connect()` → lỗi vì object không có method connect()

**Cách fix:**
1. Đổi import: `const db = require('../config/db')`
2. Đổi gọi: `db.pool.connect()` thay vì `pool.connect()`

**Kết quả:** API production update hoạt động hoàn hảo với transaction đầy đủ

### Các tính năng đã thêm:
- ✅ Thêm chế độ nhập theo số tờ/số tem với radio button
- ✅ Tự động quy đổi số tờ → số tem dựa trên `labels_per_sheet`
- ✅ Validation cả frontend và backend
- ✅ Error message cụ thể, không còn generic

## 🔧 Nợ kỹ thuật đã fix (Catalog Frontend)

- ✅ Form thêm/sửa mẫu tem hoàn chỉnh
- ✅ Form thêm/sửa khổ giấy hoàn chỉnh
- ✅ Form thêm/sửa/xóa cấu hình mẫu hoàn chỉnh
- ✅ Modal quản lý cấu hình cho từng mẫu tem
- ✅ Validation đầy đủ cho tất cả form
- ✅ Cập nhật Dashboard text (xóa "Frontend: Đang làm...")

## 🔧 Nợ kỹ thuật còn lại

### Tổng quát

- Chưa có logging (Winston/Pino)
- Chưa có rate limiting
- Chưa có CORS config production
- Chưa có HTTPS/SSL
- Chưa có backup database tự động

---

**Ngày hoàn thành Phase 2:** 2026-04-06  
**Thời gian:** ~1.5h (bao gồm backend + frontend cơ bản)

**Ngày hoàn thành Phase 2.1:** 2026-04-06  
**Thời gian:** ~2h (hoàn thiện tất cả UI forms với validation và real-time calculation)

**Ngày hoàn thành Phase 3:** 2026-04-06  
**Thời gian:** ~2.5h (production update API + frontend với progress bars và validation đầy đủ)

**Ngày fix và hoàn thiện:** 2026-04-06  
**Thời gian:** ~3h (fix lỗi production update, thêm nhập theo số tờ, hoàn thiện Catalog frontend)

**Tổng thời gian Phase 0-3:** ~9h (từ foundation đến production update hoàn chỉnh)

---

## 🚀 Phase 4: Nghiệp vụ mới - Tạo đơn hàng thông minh (2026-04-06)

### Tổng quan thay đổi

Phase 4 cải tiến toàn bộ nghiệp vụ tạo đơn hàng và quản lý chất liệu theo hướng thực tế hơn, tự động hóa nhiều bước thủ công.

### 1. Quản lý Chất liệu (Materials Module)

**Mục đích:** Tách chất liệu thành module riêng với CRUD đầy đủ

**Thay đổi Database:**
- Tạo bảng `materials` mới với UNIQUE constraint trên `name`
- Thêm `material_id` (foreign key) vào `label_templates`
- Migration tự động chuyển dữ liệu từ `material_type` (VARCHAR) sang bảng mới
- Xóa cột `material_type` cũ

**API Endpoints:**
```
GET    /api/materials           - Lấy danh sách chất liệu
GET    /api/materials/:id       - Chi tiết chất liệu
POST   /api/materials           - Tạo mới (Admin only)
PATCH  /api/materials/:id       - Cập nhật (Admin only)
DELETE /api/materials/:id       - Xóa (Admin only)
```

**Validation:**
- Tên chất liệu bắt buộc và duy nhất
- Không thể xóa chất liệu đang được sử dụng trong mẫu tem

**Frontend:**
- Menu "Chất liệu" trong navigation
- Danh sách với nút Thêm/Sửa/Xóa
- Modal form tạo/sửa chất liệu
- Confirm dialog khi xóa
- Form mẫu tem dùng dropdown chọn chất liệu thay vì input text

### 2. Đổi tên "Khách hàng" → "VSBC"

**Thay đổi UI:**
- Navigation: "Khách hàng" → "VSBC"
- Tất cả label trong form và table
- Breadcrumb và tiêu đề trang

**Không thay đổi:**
- Tên bảng database vẫn là `customers`
- API endpoint vẫn là `/api/customers`
- Chỉ thay đổi hiển thị cho người dùng

### 3. Tạo đơn hàng với Items ngay từ đầu

**Nghiệp vụ cũ (Phase 2-3):**
1. Tạo đơn hàng rỗng
2. Sau đó mới thêm dòng hàng

**Nghiệp vụ mới (Phase 4):**
1. Form tạo đơn bắt buộc nhập ít nhất 1 dòng hàng
2. Tất cả thông tin (đơn + items) được gửi cùng lúc
3. Backend tạo đơn và items trong 1 transaction

**Form tạo đơn hàng mới:**

```
┌─────────────────────────────────────────────┐
│ Tạo đơn hàng mới                            │
├─────────────────────────────────────────────┤
│ Mã đơn:     DH-20260406-001 (tự động)       │
│ VSBC:       [Dropdown chọn khách hàng]      │
│ Ngày đặt:   [Date picker]                   │
│ Ngày giao:  [Date picker] *BẮT BUỘC         │
│ Ghi chú:    [Textarea]                      │
│                                             │
│ ┌─ Dòng hàng ─────────────────────────┐    │
│ │ Dòng 1:                              │    │
│ │ Mẫu tem:    [Dropdown]               │    │
│ │ Cấu hình:   [Dropdown - cascading]   │    │
│ │ Số lượng:   [Input] tem              │    │
│ │ Số tờ:      [Display - auto calc]    │    │
│ │ Ghi chú:    [Input]                  │    │
│ │                                      │    │
│ │ Dòng 2:                         [X]  │    │
│ │ ...                                  │    │
│ │                                      │    │
│ │ [+ Thêm dòng hàng]                   │    │
│ └──────────────────────────────────────┘    │
│                                             │
│ [Hủy]  [Tạo đơn hàng]                       │
└─────────────────────────────────────────────┘
```

**Tính năng:**
- Mã đơn tự động sinh, không cho nhập tay
- Ngày giao bắt buộc
- Ít nhất 1 dòng hàng
- Dropdown mẫu tem → tự động load dropdown cấu hình
- Nhập số lượng → tự động tính số tờ
- Nút "Thêm dòng hàng" để thêm nhiều items
- Nút [X] để xóa dòng (trừ dòng đầu tiên)
- Validation: không cho submit nếu thiếu thông tin bắt buộc

**API Request:**
```json
POST /api/orders
{
  "customer_id": 1,
  "order_date": "2026-04-06",
  "delivery_date": "2026-04-10",
  "note": "Ghi chú đơn hàng",
  "items": [
    {
      "label_template_paper_config_id": 1,
      "ordered_qty": 1000,
      "note": "Ghi chú dòng 1"
    },
    {
      "label_template_paper_config_id": 2,
      "ordered_qty": 500,
      "note": "Ghi chú dòng 2"
    }
  ]
}
```

**Backend Validation:**
- `customer_id` bắt buộc
- `delivery_date` bắt buộc
- `items` phải có ít nhất 1 phần tử
- Mỗi item phải có `label_template_paper_config_id` và `ordered_qty`

### 4. Mã đơn hàng tự động (Auto-generated Order Code)

**Format:** `DH-YYYYMMDD-XXX`

**Ví dụ:**
- `DH-20260406-001` - Đơn đầu tiên ngày 06/04/2026
- `DH-20260406-002` - Đơn thứ 2 cùng ngày
- `DH-20260407-001` - Đơn đầu tiên ngày 07/04/2026

**Logic:**
1. Lấy ngày hiện tại: `YYYYMMDD`
2. Query đơn hàng cuối cùng trong ngày: `SELECT order_code WHERE order_code LIKE 'DH-20260406-%' ORDER BY order_code DESC LIMIT 1`
3. Parse số thứ tự XXX từ mã cuối cùng
4. Tăng lên 1 và pad thành 3 chữ số: `001`, `002`, ..., `999`
5. Ghép thành mã mới: `DH-${dateStr}-${seq}`

**Repository function:**
```javascript
async function generateOrderCode() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  
  const result = await db.query(
    `SELECT order_code FROM orders
     WHERE order_code LIKE $1
     ORDER BY order_code DESC LIMIT 1`,
    [`DH-${dateStr}-%`]
  );
  
  let sequence = 1;
  if (result.rows.length > 0) {
    const lastCode = result.rows[0].order_code;
    const lastSeq = parseInt(lastCode.split('-')[2]);
    sequence = lastSeq + 1;
  }
  
  return `DH-${dateStr}-${String(sequence).padStart(3, '0')}`;
}
```

**Thay đổi Controller:**
- Xóa validation `order_code` từ request body
- Gọi `generateOrderCode()` trước khi tạo đơn
- Truyền mã tự động vào `ordersRepo.create()`

**Thay đổi Database:**
- `order_code` column cho phép NULL tạm thời (để migration không lỗi)
- Thực tế luôn có giá trị vì backend tự sinh

### 5. Ngày giao hàng (Delivery Date)

**Thay đổi Database:**
```sql
ALTER TABLE orders ADD COLUMN delivery_date DATE;
```

**Thay đổi Repository:**
- `getAll()`: SELECT thêm `delivery_date`
- `getById()`: SELECT thêm `delivery_date`
- `create()`: INSERT thêm `delivery_date`
- `update()`: UPDATE thêm `delivery_date`

**Thay đổi Controller:**
- Validation: `delivery_date` bắt buộc khi tạo đơn
- Truyền `delivery_date` vào repository

**Thay đổi Frontend:**
- Danh sách đơn hàng: thêm cột "Ngày giao"
- Chi tiết đơn hàng: hiển thị "Ngày giao"
- Form tạo/sửa: input date cho `delivery_date` (required)

### 6. Xóa đơn hàng với lý do bắt buộc

**Nghiệp vụ:**
- Chỉ xóa được đơn có trạng thái `draft`
- Phải nhập lý do xóa (textarea, bắt buộc)
- Sử dụng soft delete (không xóa thật khỏi database)

**Thay đổi Database:**
```sql
ALTER TABLE orders 
  ADD COLUMN deleted_at TIMESTAMPTZ,
  ADD COLUMN delete_reason TEXT;
```

**Soft Delete:**
- `deleted_at = NOW()` - Thời điểm xóa
- `delete_reason` - Lý do xóa (do user nhập)
- Đơn đã xóa không hiển thị trong danh sách (WHERE deleted_at IS NULL)

**API:**
```
DELETE /api/orders/:id
Body: { "reason": "Lý do xóa" }
```

**Repository:**
```javascript
async function remove(id, reason) {
  if (!reason || reason.trim().length === 0) {
    throw new Error('Delete reason is required');
  }
  
  const order = await getById(id);
  if (!order) {
    throw new Error('Order not found');
  }
  
  if (order.status !== 'draft') {
    throw new Error('Can only delete draft orders');
  }
  
  await db.query(
    'UPDATE orders SET deleted_at = NOW(), delete_reason = $1 WHERE id = $2',
    [reason.trim(), id]
  );
  
  return true;
}
```

**Frontend:**
- Nút "Xóa đơn hàng" chỉ hiện khi `status === 'draft'`
- Click nút → hiện modal nhập lý do
- Textarea bắt buộc, không cho submit nếu rỗng
- Sau khi xóa thành công → redirect về danh sách đơn hàng

**Modal xóa đơn hàng:**
```
┌─────────────────────────────────────┐
│ Xóa đơn hàng                        │
├─────────────────────────────────────┤
│ Bạn có chắc chắn muốn xóa đơn hàng  │
│ này?                                │
│                                     │
│ Lý do xóa *                         │
│ ┌─────────────────────────────────┐ │
│ │ [Textarea 3 rows]               │ │
│ └─────────────────────────────────┘ │
│ Lý do xóa là bắt buộc               │
│                                     │
│ [Hủy]  [Xóa đơn hàng]               │
└─────────────────────────────────────┘
```

### 7. Danh sách đơn hàng cập nhật

**Cột mới:**
- Ngày giao (hiển thị `delivery_date`)
- VSBC (thay vì "Khách hàng")

**Table layout:**
```
┌──────────────────┬──────────┬────────────┬────────────┬──────────┬────────┬─────────┐
│ Mã đơn           │ VSBC     │ Ngày đặt   │ Ngày giao  │ Trạng thái│ Số dòng│ Thao tác│
├──────────────────┼──────────┼────────────┼────────────┼──────────┼────────┼─────────┤
│ DH-20260406-002  │ Đối tác  │ 06/04/2026 │ 12/04/2026 │ draft    │ 1      │ Chi tiết│
│ DH-20260406-001  │ VIP001   │ 06/04/2026 │ 10/04/2026 │ draft    │ 1      │ Chi tiết│
└──────────────────┴──────────┴────────────┴────────────┴──────────┴────────┴─────────┘
```

### 8. Chi tiết đơn hàng cập nhật

**Header section:**
```
┌─────────────────────────────────────────────────────────┐
│ DH-20260406-002                    [Xóa đơn hàng]       │
├─────────────────────────────────────────────────────────┤
│ VSBC:         Đối tác VIP                               │
│ Ngày đặt:     06/04/2026                                │
│ Ngày giao:    12/04/2026                                │
│ Trạng thái:   draft                                     │
│ Ghi chú:      Test order with auto-generated code       │
└─────────────────────────────────────────────────────────┘
```

**Nút "Xóa đơn hàng":**
- Chỉ hiện khi `status === 'draft'`
- Màu đỏ (bg-red-600)
- Click → hiện modal nhập lý do

### Testing đã thực hiện

**1. Test tạo đơn hàng với mã tự động:**
```bash
curl -X POST http://localhost:7500/api/orders \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "customer_id": 1,
    "order_date": "2026-04-06",
    "delivery_date": "2026-04-10",
    "items": [{"label_template_paper_config_id": 1, "ordered_qty": 1000}]
  }'

# Kết quả: order_code = "DH-20260406-001"
```

**2. Test auto-increment:**
```bash
# Tạo đơn thứ 2 cùng ngày
curl -X POST http://localhost:7500/api/orders ...

# Kết quả: order_code = "DH-20260406-002"
```

**3. Test xóa đơn hàng:**
```bash
curl -X DELETE http://localhost:7500/api/orders/3 \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"reason": "Đơn hàng nhập nhầm"}'

# Kết quả: {"ok": true}
```

**4. Verify soft delete:**
```sql
SELECT id, order_code, deleted_at, delete_reason 
FROM orders WHERE id = 3;

-- Kết quả:
-- id | order_code      | deleted_at            | delete_reason
-- 3  | DH-20260406-001 | 2026-04-06 05:21:38   | Đơn hàng nhập nhầm
```

**5. Verify danh sách không có đơn đã xóa:**
```bash
curl -X GET http://localhost:7500/api/orders \
  -H "Authorization: Bearer $TOKEN"

# Kết quả: Không có order id=3
```

### Migration Files

**003_add_delivery_date_and_auto_order_code.sql:**
```sql
-- Add delivery_date column
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_date DATE;

-- Allow NULL for order_code (for migration compatibility)
ALTER TABLE orders ALTER COLUMN order_code DROP NOT NULL;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Add soft delete columns
ALTER TABLE orders 
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS delete_reason TEXT;

-- Add comment
COMMENT ON COLUMN orders.delivery_date IS 'Expected delivery date';
```

### Files Changed

**Backend:**
- `migrations/003_add_delivery_date_and_auto_order_code.sql` - Migration mới
- `src/repositories/orders.repository.js` - Thêm `generateOrderCode()`, cập nhật CRUD với delivery_date và soft delete
- `src/controllers/orders.controller.js` - Validation mới, gọi `generateOrderCode()`, xử lý xóa với reason
- `src/repositories/materials.repository.js` - Repository mới cho materials
- `src/controllers/materials.controller.js` - Controller mới cho materials
- `src/routes/materials.routes.js` - Routes mới cho materials
- `src/server.js` - Mount materials routes

**Frontend:**
- `public/js/app.js` - Cập nhật toàn bộ:
  - Navigation: thêm "Chất liệu", đổi "Khách hàng" → "VSBC"
  - `renderMaterials()` - UI quản lý chất liệu
  - `showMaterialForm()` - Modal tạo/sửa chất liệu
  - `deleteMaterial()` - Xóa chất liệu với confirm
  - `renderCustomers()` - Đổi label thành "VSBC"
  - `showTemplateFormModal()` - Dropdown chọn chất liệu
  - `showCreateOrderForm()` - Form mới với items inline, mã tự động, ngày giao
  - `renderOrders()` - Thêm cột "Ngày giao" và "VSBC"
  - `renderOrderDetail()` - Hiển thị ngày giao, nút xóa đơn
  - `deleteOrder()` - Modal nhập lý do xóa

### Thời gian hoàn thành

**Ngày:** 2026-04-06  
**Thời gian:** ~3h (bao gồm backend + frontend + testing + documentation)

### Checklist hoàn thành

- ✅ Tạo module Chất liệu với CRUD đầy đủ
- ✅ Migration chuyển material_type sang bảng materials
- ✅ Dropdown chọn chất liệu trong form mẫu tem
- ✅ Đổi "Khách hàng" → "VSBC" toàn bộ UI
- ✅ Form tạo đơn hàng với items inline
- ✅ Mã đơn hàng tự động (DH-YYYYMMDD-XXX)
- ✅ Ngày giao hàng bắt buộc
- ✅ Validation: ít nhất 1 item khi tạo đơn
- ✅ Xóa đơn hàng với lý do bắt buộc (soft delete)
- ✅ Chỉ xóa được đơn draft
- ✅ Danh sách đơn hàng hiển thị ngày giao
- ✅ Chi tiết đơn hàng hiển thị ngày giao và nút xóa
- ✅ Testing API đầy đủ
- ✅ Cập nhật README với tài liệu nghiệp vụ mới


---

## 🔧 Fix: Customers CRUD hoàn chỉnh (2026-04-06)

### Vấn đề

Frontend gọi POST/PATCH/DELETE `/api/customers` nhưng backend chỉ có GET endpoints → Server trả HTML thay vì JSON → `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`

### Giải pháp

**Backend đã thêm:**
- `POST /api/customers` - Tạo khách hàng mới (Admin only)
- `PATCH /api/customers/:id` - Cập nhật khách hàng (Admin only)
- `DELETE /api/customers/:id` - Xóa khách hàng (Admin only)

**Validation Rules:**
- `name` bắt buộc
- `code` tùy chọn nhưng phải unique nếu có
- Không thể xóa khách hàng có đơn hàng
- Error message rõ ràng: "Cannot delete customer with existing orders"

**Frontend đã sửa terminology:**
- Đổi tất cả "VSBC" → "Khách hàng" (13 chỗ)
- Lý do: VSBC là tên một khách hàng cụ thể, không phải tên module

**Testing:**
```bash
# Tạo khách hàng
POST /api/customers
Body: {"name": "Công ty ABC", "code": "ABC001", "note": "VIP"}
→ 201 Created

# Sửa khách hàng
PATCH /api/customers/2
Body: {"name": "Công ty ABC (Đã sửa)", "code": "ABC001"}
→ 200 OK

# Xóa khách hàng không có đơn
DELETE /api/customers/2
→ {"ok": true}

# Xóa khách hàng có đơn (validation)
DELETE /api/customers/1
→ {"error": "Cannot delete customer with existing orders"}

# Tạo không có tên (validation)
POST /api/customers
Body: {"code": "TEST"}
→ {"error": "Customer name is required"}
```

**Files changed:**
- `src/repositories/customers.repository.js` - Thêm create, update, remove
- `src/controllers/customers.controller.js` - Thêm handlers với validation
- `src/routes/customers.routes.js` - Thêm POST, PATCH, DELETE routes
- `public/js/app.js` - Đổi "VSBC" → "Khách hàng"

**Status:** ✅ Hoàn thành và test thành công


---

## 🎯 TRẠNG THÁI DỰ ÁN (Cập nhật: 2026-04-06)

### Giai đoạn hiện tại: SẴN SÀNG THỬ NGHIỆM NỘI BỘ

**Phát triển tính năng:** ✅ Hoàn thành  
**Dọn dẹp dữ liệu test:** ✅ Hoàn thành  
**Tài liệu bàn giao:** ✅ Hoàn thành

### Tính năng đã hoàn thành

#### Phase 1-3 (Cơ bản)
- ✅ Authentication (JWT, 24h expiry)
- ✅ Quản lý khách hàng (CRUD đầy đủ)
- ✅ Quản lý mẫu tem (CRUD đầy đủ)
- ✅ Quản lý khổ giấy (CRUD đầy đủ)
- ✅ Quản lý cấu hình mẫu tem (CRUD đầy đủ)
- ✅ Quản lý đơn hàng cơ bản
- ✅ Quản lý dòng hàng
- ✅ Cập nhật tiến độ sản xuất (in, bế, giao)

#### Phase 4 (Nghiệp vụ nâng cao)
- ✅ Module Chất liệu (CRUD đầy đủ, foreign key)
- ✅ Mã đơn hàng tự động (DH-YYYYMMDD-XXX)
- ✅ Ngày giao hàng bắt buộc
- ✅ Tạo đơn hàng với items ngay từ đầu
- ✅ Xóa đơn hàng với lý do (soft delete)
- ✅ Cascading dropdown (Mẫu tem → Cấu hình)
- ✅ Tự động tính số tờ từ số lượng tem
- ✅ Business validation (409 Conflict cho rule violations)

### Dữ liệu hiện tại (Sau khi dọn dẹp)

**Dữ liệu nền (giữ lại):**
- Users: 1 (admin)
- Customers: 1 (Đối tác VIP)
- Materials: 3 (Decal Kraft, Decal nhựa trong, Decal nhựa trắng)
- Paper Sizes: 4 (32x35, 32x45, 32x48, 21x30)

**Dữ liệu test (đã xóa):**
- Label Templates: 0
- Template Configs: 0
- Orders: 0
- Order Items: 0
- Production Logs: 0

### Tính năng chưa làm

**Tính năng nghiệp vụ:**
- [ ] Export đơn hàng ra Excel/PDF
- [ ] Email thông báo đơn hàng sắp đến hạn
- [ ] Dashboard thống kê
- [ ] Lịch sử xóa đơn hàng (audit log)
- [ ] Filter/search nâng cao
- [ ] Phân quyền chi tiết (hiện chỉ có admin/user)
- [ ] Upload nhiều hình ảnh cho mẫu tem
- [ ] In tem trực tiếp từ hệ thống
- [ ] Quản lý kho nguyên liệu

**Cải tiến kỹ thuật:**
- [ ] Logging (Winston/Pino)
- [ ] Rate limiting
- [ ] CORS config production
- [ ] HTTPS/SSL
- [ ] Backup database tự động
- [ ] Unit tests
- [ ] E2E tests
- [ ] API documentation (Swagger)

### Cách bắt đầu thử nghiệm

**Xem hướng dẫn chi tiết:** `HANDOVER_TESTING.md`

**Truy cập nhanh:**
```
URL: http://localhost:7500
Username: admin
Password: <admin-password>
```

**Kiểm tra trạng thái:**
```bash
pm2 list | grep cnt-label-system
pm2 logs cnt-label-system --lines 20
```

### Tài liệu bàn giao

- `HANDOVER_TESTING.md` - Hướng dẫn thử nghiệm đầy đủ
- `PHASE4_SUMMARY.md` - Tóm tắt Phase 4
- `CUSTOMERS_CRUD_FIX.md` - Chi tiết fix Customers CRUD
- `README.md` - Tài liệu kỹ thuật đầy đủ (file này)

