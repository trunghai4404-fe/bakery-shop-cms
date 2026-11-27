# Store API — tài liệu tích hợp Frontend

Base URL: `/api/v1/stores`. Tất cả response dùng wrapper `ApiResponse<T>` hiện có.

## CMS

Các endpoint CMS cần JWT. Quyền được seed tự động và có thể gán cho role:

| Quyền | Tác vụ |
|---|---|
| `Store.View` | Danh sách, chi tiết |
| `Store.Create` | Tạo cửa hàng |
| `Store.Update` | Sửa, bật/tắt |
| `Store.Delete` | Xóa mềm |

### Danh sách — `GET /api/v1/stores`

Query params đều tùy chọn:

| Param | Kiểu | Ý nghĩa |
|---|---|---|
| `search` | string | Tìm gần đúng trong tên hoặc địa chỉ |
| `provinceId`, `wardId` | int | Lọc địa giới; ward phải thuộc province khi tạo/cập nhật |
| `isActive` | bool | Lọc trạng thái |
| `lat`, `long` | number | Truyền cùng nhau để sắp xếp theo khoảng cách gần nhất |
| `radiusKm` | number | Giới hạn bán kính khi truyền đủ tọa độ |
| `sortBy` | string | `name`, `createdAt`, `sortOrder` (mặc định `sortOrder`) |
| `isDescending` | bool | Thứ tự giảm dần cho sort thường |
| `page`, `pageSize` | int | Phân trang; pageSize tối đa 100 |

Trả về `data.items`, `page`, `pageSize`, `totalCount`, `totalPages`, `hasPreviousPage`, `hasNextPage`.

### Chi tiết — `GET /api/v1/stores/{id}`

`id` là `long`. Cửa hàng đã xóa mềm không xuất hiện và trả 404.

### Tạo — `POST /api/v1/stores`; cập nhật — `PUT /api/v1/stores/{id}`

Payload (PUT thay toàn bộ thông tin có thể sửa):

```json
{
  "name": "Bakery Quận 1",
  "address": "12 Nguyễn Huệ, Phường Bến Nghé",
  "provinceId": 79,
  "wardId": 26734,
  "latitude": 10.7758,
  "longitude": 106.7019,
  "phone": "02812345678",
  "email": "q1@example.com",
  "openingHours": "08:00-21:00 hàng ngày",
  "isActive": true,
  "sortOrder": 1
}
```

Tên/địa chỉ bắt buộc (tối đa 200/500 ký tự); tọa độ phải nằm trong miền latitude `-90..90`, longitude `-180..180`; province và ward phải tồn tại, đang hoạt động và đúng quan hệ. Response `data` là store object có thêm `id`, `createdAt`, `lastModifiedAt`.

### Toggle — `PATCH /api/v1/stores/{id}/toggle`

Body tùy chọn: `{ "isActive": false }`. Nếu bỏ body hoặc `isActive: null`, server đảo trạng thái. Trả `{ "id": 123, "isActive": false }`.

### Xóa mềm — `DELETE /api/v1/stores/{id}`

Chuyển `IsDeleted` và `DeletedAt`; không xóa vật lý. Trả `ApiResponse` không có data. Store đã xóa bị loại khỏi cả CMS list và Web list.

## Web app

### Danh sách cửa hàng hoạt động — `GET /api/v1/stores/active`

Public, không cần token. Chỉ trả store `isActive=true`; hỗ trợ `search`, `provinceId`, `wardId`, `lat`, `long`, `radiusKm`, `sortBy`, `isDescending`, `page`, `pageSize`. Khi có tọa độ, kết quả gần nhất đứng đầu; có thể giới hạn bằng `radiusKm`.

Response mẫu:

```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": {
    "items": [
      {
        "id": 123,
        "name": "Bakery Quận 1",
        "address": "12 Nguyễn Huệ, Phường Bến Nghé",
        "provinceId": 79,
        "wardId": 26734,
        "latitude": 10.7758,
        "longitude": 106.7019,
        "phone": "02812345678",
        "email": "q1@example.com",
        "openingHours": "08:00-21:00 hàng ngày",
        "isActive": true,
        "sortOrder": 1,
        "createdAt": "2026-11-25T10:00:00Z",
        "lastModifiedAt": null
      }
    ],
    "page": 1,
    "pageSize": 10,
    "totalCount": 1,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  },
  "errors": null,
  "timestamp": "2026-11-25T10:00:00Z",
  "traceId": null
}
```

## Gắn store vào đơn hàng khi checkout

1. Khi chọn cửa hàng, thêm `"storeId": 123` vào payload hiện có của `POST /api/v1/basket` hoặc `PUT /api/v1/basket/{basketId}`. ID phải là số nguyên dương. Nếu bỏ trường này hoặc gửi `null`, giỏ giữ lựa chọn hiện tại. Response giỏ trả `data.storeId` để Web khôi phục lựa chọn.
2. Gọi `POST /api/v1/basket/{basketId}/checkout` với request body rỗng. Server đọc `storeId` đã lưu trên giỏ.

Giỏ chưa chọn cửa hàng trả HTTP 400 (`STORE_ID_REQUIRED`) với thông báo “Vui lòng chọn cửa hàng trước khi tạo đơn hàng.” Cửa hàng không tồn tại hoặc đã ngừng hoạt động trả HTTP 404 (`STORE_NOT_FOUND`). Giỏ được giữ lại trong cả hai trường hợp.

Khi checkout thành công, chi tiết đơn (`OrderDto`) trả `store` gồm `id`, `name`, `address`, `provinceId`, `wardId`, tọa độ, `phone`, `email` và `openingHours`. Dữ liệu này là snapshot tại thời điểm checkout.

## Lỗi thường gặp

- `400 INVALID_STORE` / `INVALID_STORE_LOCATION` / `INVALID_PROVINCE` / `INVALID_WARD`: dữ liệu đầu vào hoặc địa giới không hợp lệ.
- `400 STORE_ID_REQUIRED`: chưa chọn cửa hàng khi checkout/tạo đơn.
- `404 STORE_NOT_FOUND`: ID không tồn tại, đã xóa mềm, hoặc không hoạt động khi chọn lúc checkout.
- `401/403`: thiếu token hoặc permission CMS.
