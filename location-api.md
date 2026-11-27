# Location Management API Specification

Tài liệu đặc tả toàn bộ API tích hợp danh mục **Địa giới Hành chính Việt Nam (Tỉnh/Thành, Quận/Huyện và Phường/Xã)** phục vụ Frontend (Web Client, Mobile App và CMS Admin Portal) của hệ thống Bakery Shop.

> [!NOTE] Phí giao hàng & Cơ chế tìm kiếm
> - **Phí giao hàng (Shipping Fee):** Được tính động dựa theo khoảng cách (Latitude / Longitude từ vị trí khách chọn trên bản đồ tới cửa hàng), do đó danh mục địa giới hành chính đóng vai trò phân cấp địa chỉ chuẩn mực.
> - **Tìm kiếm thông minh (Smart Keyword Search):** Toàn bộ API tra cứu địa giới hỗ trợ tham số `keyword`. Hệ thống tự động chuẩn hóa và tìm kiếm không dấu / có dấu / codename (Ví dụ: tìm `ha noi`, `Hà Nội`, `thanh_pho_ha_noi` đều trả về đúng kết quả).

---

## 1. Thông tin chung

- **Base URL:** `/api/v1/locations`
- **Content-Type:** `application/json`
- **Cơ chế Cache:** Dữ liệu địa giới hành chính được lưu tại **Redis Cache** với thời gian sống (TTL) 30 ngày. Phản hồi trung bình `< 5ms`.
- **Cơ chế tìm kiếm theo `keyword`:**
  - Không phân biệt chữ hoa, chữ thường (*Case-insensitive*).
  - Tự động khử dấu tiếng Việt (*Diacritics-insensitive*), cho phép gõ tắt hoặc gõ không dấu nhanh trên thiết bị di động.
  - Tìm kiếm đồng thời trên cả `Name`, `FullName` và `Codename`.
- **Authentication:**
  - Các API truy vấn danh mục (`GET /provinces`, `GET /districts`, `GET /wards`): **Public (Không yêu cầu Token)**.
  - API đồng bộ dữ liệu (`POST /sync`): **Yêu cầu quyền Admin** (hoặc nội bộ).

### Cấu trúc Response chuẩn của hệ thống (`ApiResponse<T>`)

**Thành công (200 OK / 201 Created):**
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": { ... },
  "errors": null,
  "timestamp": "2026-11-12T09:40:00Z",
  "traceId": "00-xxxxxxxx-01"
}
```

---

## 2. Danh sách APIs

| STT | Phương thức | Endpoint | Mô tả | Query Parameters |
| :---: | :---: | :--- | :--- | :--- |
| 1 | `GET` | `/api/v1/locations/provinces` | Lấy danh sách 63 Tỉnh/Thành phố | `?keyword=...` (optional) |
| 2 | `GET` | `/api/v1/locations/districts` | Lấy danh sách Quận/Huyện | `?provinceId=...`, `?keyword=...` (optional) |
| 3 | `GET` | `/api/v1/locations/provinces/{provinceId}/districts` | Lấy danh sách Quận/Huyện theo Tỉnh (Path param) | `?keyword=...` (optional) |
| 4 | `GET` | `/api/v1/locations/wards` | Lấy danh sách Phường/Xã | `?districtId=...`, `?provinceId=...`, `?keyword=...` (optional) |
| 5 | `GET` | `/api/v1/locations/districts/{districtId}/wards` | Lấy danh sách Phường/Xã theo Quận (Path param) | `?keyword=...` (optional) |
| 6 | `POST` | `/api/v1/locations/sync` | Kích hoạt đồng bộ dữ liệu từ Open API | Không |

---

## 3. Chi tiết API Integration cho Frontend

### 3.1 Lấy danh sách 63 Tỉnh/Thành phố (`/provinces`)

- **Endpoint:** `GET /api/v1/locations/provinces`
- **Query Parameters:**
  - `keyword` (`string`, optional): Từ khóa tìm kiếm theo tên tỉnh/thành (hỗ trợ có dấu hoặc không dấu, ví dụ: `ha noi`, `Đà Nẵng`, `hcm`).

#### Request Examples:
```http
GET /api/v1/locations/provinces
GET /api/v1/locations/provinces?keyword=ha%20noi
```

#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": [
    {
      "id": 1,
      "name": "Hà Nội",
      "fullName": "Thành phố Hà Nội",
      "divisionType": "thành phố trung ương",
      "codename": "thanh_pho_ha_noi",
      "phoneCode": 24
    },
    {
      "id": 79,
      "name": "Hồ Chí Minh",
      "fullName": "Thành phố Hồ Chí Minh",
      "divisionType": "thành phố trung ương",
      "codename": "thanh_pho_ho_chi_minh",
      "phoneCode": 28
    }
  ]
}
```

---

### 3.2 Lấy danh sách Quận/Huyện (`/districts`)

- **Endpoint:** `GET /api/v1/locations/districts`
- **Query Parameters:**
  - `provinceId` (`number`, optional): Mã Tỉnh/Thành cần lọc (Ví dụ: `79` cho TP.HCM). Nếu không truyền sẽ lấy tất cả quận/huyện.
  - `keyword` (`string`, optional): Từ khóa tìm kiếm theo tên quận/huyện (Ví dụ: `quan 1`, `Bình Thạnh`, `cau giay`).

#### Request Examples:
```http
# Lấy tất cả quận/huyện của TP.HCM:
GET /api/v1/locations/districts?provinceId=79

# Tìm kiếm quận/huyện trong TP.HCM có chứa "1":
GET /api/v1/locations/districts?provinceId=79&keyword=quan%201

# Tìm kiếm quận/huyện trên phạm vi toàn quốc:
GET /api/v1/locations/districts?keyword=ba%20dinh
```

> [!TIP]
> Hệ thống cũng hỗ trợ route tương thích ngược: `GET /api/v1/locations/provinces/{provinceId}/districts?keyword=...`

#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": [
    {
      "id": 760,
      "provinceId": 79,
      "name": "1",
      "fullName": "Quận 1",
      "divisionType": "quận",
      "codename": "quan_1"
    },
    {
      "id": 769,
      "provinceId": 79,
      "name": "11",
      "fullName": "Quận 11",
      "divisionType": "quận",
      "codename": "quan_11"
    },
    {
      "id": 778,
      "provinceId": 79,
      "name": "12",
      "fullName": "Quận 12",
      "divisionType": "quận",
      "codename": "quan_12"
    }
  ]
}
```

---

### 3.3 Lấy danh sách Phường/Xã (`/wards`)

- **Endpoint:** `GET /api/v1/locations/wards`
- **Query Parameters:**
  - `districtId` (`number`, optional): Lọc theo mã quận/huyện cụ thể.
  - `provinceId` (`number`, optional): Lọc tất cả phường/xã của một tỉnh/thành.
  - `keyword` (`string`, optional): Từ khóa tìm kiếm theo tên phường/xã (Ví dụ: `ben nghe`, `Phường Bến Thành`, `dich vong`).

#### Request Examples:
```http
# Lọc phường/xã của Quận 1 (districtId = 760):
GET /api/v1/locations/wards?districtId=760

# Tìm kiếm phường trong Quận 1 có chứa "bến":
GET /api/v1/locations/wards?districtId=760&keyword=ben

# Tìm kiếm phường/xã trực tiếp theo Tỉnh (provinceId = 79) kèm keyword:
GET /api/v1/locations/wards?provinceId=79&keyword=ben%20nghe
```

> [!TIP]
> Hệ thống cũng hỗ trợ route tương thích ngược: `GET /api/v1/locations/districts/{districtId}/wards?keyword=...`

#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": [
    {
      "id": 26734,
      "districtId": 760,
      "name": "Bến Nghé",
      "fullName": "Phường Bến Nghé",
      "divisionType": "phường",
      "codename": "phuong_ben_nghe"
    },
    {
      "id": 26737,
      "districtId": 760,
      "name": "Bến Thành",
      "fullName": "Phường Bến Thành",
      "divisionType": "phường",
      "codename": "phuong_ben_thanh"
    }
  ]
}
```

---

### 3.4 Đồng bộ Danh mục Hành chính (`POST /sync`)

- **Endpoint:** `POST /api/v1/locations/sync`
- **Quyền:** `Admin` (hoặc nội bộ).
- **Mô tả:** Tự động gọi API `provinces.open-api.vn?depth=3` để đồng bộ toàn bộ 63 Tỉnh/Thành, ~700 Quận/Huyện, ~10.000 Phường/Xã vào cơ sở dữ liệu PostgreSQL và làm ấm (warm-up) Redis Cache.

#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Đồng bộ danh mục địa giới hành chính thành công.",
  "data": 63
}
```

---

## 4. TypeScript Interfaces

```typescript
export interface Province {
  id: number;
  name: string;
  fullName: string;
  divisionType: string;
  codename: string;
  phoneCode: number | null;
}

export interface District {
  id: number;
  provinceId: number;
  name: string;
  fullName: string;
  divisionType: string;
  codename: string;
}

export interface Ward {
  id: number;
  districtId: number;
  name: string;
  fullName: string;
  divisionType: string;
  codename: string;
}

export interface LocationQueryParams {
  provinceId?: number;
  districtId?: number;
  keyword?: string;
}
```
