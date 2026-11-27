# Basket (Giỏ Hàng), Checkout & Order Management API Specification

Tài liệu đặc tả toàn bộ API thuộc **Module Basket (Giỏ hàng)** và **Module Ordering (Thanh toán, Vận chuyển, Quản lý Đơn hàng cho Khách hàng & CMS Admin)** dành cho Frontend (Web Client, Mobile App & CMS Admin) của hệ thống Bakery Shop.

---

## 1. Thông tin chung

- **Base URL:** `/api/v1`
- **Content-Type:** `application/json`
- **Nhận diện người dùng (Identity Resolution):**
  - **Khách hàng / Admin đã đăng nhập:** Gửi kèm header `Authorization: Bearer <access_token>`. Hệ thống tự động xác định danh tính và quyền hạn thông qua `ICurrentUserService`.
  - **Khách hàng vãng lai (Anonymous):** Gửi kèm header `X-Session-Id: <uuid>` (Client tự sinh một UUID lưu vào LocalStorage/Cookie).
  - *Nếu gửi cả hai, hệ thống sẽ ưu tiên gắn giỏ hàng vào `UserId` của người dùng.*
- **Quy ước định danh đơn hàng:**
  - **User / Khách hàng:** Sử dụng mã đơn hàng `orderCode` (Ví dụ: `ORD202611108472AB`).
  - **Admin (CMS):** Có thể tra cứu linh hoạt bằng cả `id` (`long`, ví dụ `101`) hoặc mã đơn `orderCode`.

### Cấu trúc Response chuẩn (`ApiResponse<T>`)

**Thành công (200 OK / 201 Created):**
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": { ... },
  "errors": null,
  "timestamp": "2026-11-11T07:30:00Z",
  "traceId": null
}
```

---

## 2. Danh Sách API Endpoints

### 2.1 Cấu hình Thanh toán & Vận chuyển
| STT | Method | Endpoint | Mô tả |
| :---: | :---: | :--- | :--- |
| 1 | `GET` | `/api/v1/payment-methods` | Lấy danh sách phương thức thanh toán (`?onlyActive=true/false`) |
| 2 | `PATCH` | `/api/v1/payment-methods/{code}/toggle` | **Bật / Tắt (Toggle)** phương thức thanh toán |
| 3 | `GET` | `/api/v1/shipping-methods` | Lấy danh sách phương thức vận chuyển (`?onlyActive=true/false`) |
| 4 | `PATCH` | `/api/v1/shipping-methods/{code}/toggle` | **Bật / Tắt (Toggle)** phương thức vận chuyển |

### 2.2 Giỏ hàng & Checkout (`Basket`)
| STT | Method | Endpoint | Mô tả |
| :---: | :---: | :--- | :--- |
| 5 | `POST` | `/api/v1/basket` | Khởi tạo hoặc lấy giỏ hàng đang active |
| 6 | `GET` | `/api/v1/basket/{basketId}` | Lấy chi tiết giỏ hàng (Tự động Revalidate với Catalog) |
| 7 | `PUT` | `/api/v1/basket/{basketId}` | Cập nhật toàn bộ giỏ: số lượng, địa chỉ, phương thức thanh toán, vận chuyển, ghi chú |
| 8 | `DELETE`| `/api/v1/basket/{basketId}` | Xóa sạch giỏ hàng (Clear Basket) |
| 9 | `POST` | `/api/v1/basket/{basketId}/checkout` | **Chốt đơn hàng** (Không cần body, lấy toàn bộ thông tin từ Basket) |

### 2.3 Quản lý Đơn hàng Hợp nhất (`Orders`)
Toàn bộ nghiệp vụ đơn hàng được quy tụ về route `/api/v1/orders`. Hệ thống sử dụng `ICurrentUserService` để nhận diện Admin hay User tự động, không còn phân tách trùng lặp:

| STT | Method | Endpoint | Quyền | Mô tả |
| :---: | :---: | :--- | :---: | :--- |
| 10 | `GET` | `/api/v1/orders` | `User` / `Admin` | Danh sách đơn hàng (Tự động nhận diện: Admin xem toàn hệ thống hoặc theo `userId`, User chỉ xem đơn của mình; đầy đủ bộ lọc tùy chọn) |
| 11 | `GET` | `/api/v1/orders/summary` | `User` / `Admin` | Thống kê số lượng đơn theo từng tab trạng thái (`all`, `pending`, `preparing`...) |
| 12 | `GET` | `/api/v1/orders/statistics` | `Admin` (`Order.View`) | [Admin] Thống kê tổng quan đơn hàng & doanh thu hôm nay / trong tháng |
| 13 | `GET` | `/api/v1/orders/{orderCode}` | `User` / `Admin` | Chi tiết đơn hàng theo `orderCode` (Admin xem bất kỳ đơn nào, User chỉ xem đơn của mình) |
| 14 | `GET` | `/api/v1/orders/{id}` | `Admin` (`Order.View`) | [Admin] Chi tiết đơn hàng theo `id` (`long`, ví dụ `101`) |
| 15 | `PATCH`| `/api/v1/orders/{id}/status` | `Admin` (`Order.Update`) | [Admin] Cập nhật trạng thái đơn (Duyệt, làm bánh, giao hàng, hoàn thành, hủy...) |
| 16 | `PATCH`| `/api/v1/orders/{id}/payment-status`| `Admin` (`Order.Update`) | [Admin] Cập nhật trạng thái thanh toán (`Paid`, `Refunded`...) |
| 17 | `PATCH`| `/api/v1/orders/{orderCode}/cancel`| `User` | User hủy đơn hàng của chính mình (Chỉ được hủy khi đang ở trạng thái `Pending`) |
| 18 | `POST` | `/api/v1/orders/tracking` | `Public` | **Theo dõi / Tra cứu đơn hàng** bằng Mã đơn + SĐT (Bảo mật, mask thông tin) |

---

## 3. Chi Tiết API Integration

### 3.1 Lấy danh sách Phương thức Thanh toán (`GET /api/v1/payment-methods`)
- **Endpoint:** `GET /api/v1/payment-methods`
- **Query Params:**
  - `onlyActive` (boolean, optional, mặc định `true`): `true` = chỉ lấy PT đang bật; `false` = lấy tất cả (dành cho Admin).
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": [
    {
      "code": "COD",
      "name": "Thanh toán khi nhận hàng (COD)",
      "description": "Thanh toán bằng tiền mặt khi shipper giao tới nơi",
      "iconUrl": "/icons/cod.png",
      "isEnabled": true
    },
    {
      "code": "VNPAY",
      "name": "Cổng VNPAY / Quét mã QR",
      "description": "Thanh toán qua ứng dụng ngân hàng hoặc ví VNPAY",
      "iconUrl": "/icons/vnpay.png",
      "isEnabled": true
    }
  ]
}
```

---

### 3.2 Bật / Tắt Phương thức Thanh toán (`PATCH /api/v1/payment-methods/{code}/toggle`)
- **Endpoint:** `PATCH /api/v1/payment-methods/{code}/toggle`
- **Path Param:** `code` (ví dụ: `COD`) hoặc `id` (ví dụ: `1`).
- **Request Body (Optional):** `{ "isEnabled": true }` hoặc body rỗng để đảo trạng thái.
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Cập nhật trạng thái phương thức thanh toán thành công.",
  "data": {
    "code": "COD",
    "isEnabled": false
  }
}
```

---

### 3.3 Lấy danh sách Phương thức Vận chuyển (`GET /api/v1/shipping-methods`)
- **Endpoint:** `GET /api/v1/shipping-methods`
- **Query Params:**
  - `onlyActive` (boolean, optional, mặc định `true`).
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": [
    {
      "code": "INTERNAL",
      "name": "Cửa hàng tự giao",
      "fee": 15000.00,
      "feeDescription": "Nội ô bán kính 5km",
      "estimatedDeliveryTime": "30 - 45 phút",
      "isEnabled": true
    }
  ]
}
```

---

### 3.4 Bật / Tắt Phương thức Vận chuyển (`PATCH /api/v1/shipping-methods/{code}/toggle`)
- **Endpoint:** `PATCH /api/v1/shipping-methods/{code}/toggle`
- **Path Param:** `code` (ví dụ: `INTERNAL`) hoặc `id` (ví dụ: `1`).
- **Request Body (Optional):** `{ "isEnabled": true }` hoặc rỗng để đảo trạng thái.
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Cập nhật trạng thái phương thức vận chuyển thành công.",
  "data": {
    "code": "INTERNAL",
    "isEnabled": true
  }
}
```

---

### 3.5 Chốt đơn hàng (`POST /api/v1/basket/{basketId}/checkout`)
- **Endpoint:** `POST /api/v1/basket/{basketId}/checkout`
- **Request Body:** Không có (rỗng).
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Đặt hàng thành công.",
  "data": {
    "orderCode": "ORD202611118472AB",
    "totalAmount": 750000.00,
    "paymentStatus": "Unpaid"
  }
}
```

---

### 3.6 Danh sách Đơn hàng (`GET /api/v1/orders`)
Endpoint hợp nhất dùng cho cả **Khách hàng** và **CMS Admin**:
> [!NOTE]
> Hệ thống sử dụng `ICurrentUserService` để tự động nhận diện quyền:
> - **Nếu là Admin**: Lấy toàn bộ danh sách đơn hàng của cả hệ thống (hoặc có thể lọc theo `userId` nếu Admin truyền vào).
> - **Nếu là User**: Tự động cố định danh sách đơn thuộc về tài khoản của chính mình (lấy theo `UserId` từ Token, bảo mật tuyệt đối).

- **Headers:** `Authorization: Bearer <token>`
- **Query Params** (Tất cả đều là tùy chọn - optional):
  - `keyword` (string, optional): Tìm kiếm theo mã đơn hàng (`orderCode`).
  - `status` (string, optional): `Pending`, `Confirmed`, `Preparing`, `ReadyForPickup`, `Shipping`, `Completed`, `Cancelled`.
  - `paymentStatus` (string, optional): `Pending`, `Paid`, `Failed`, `Refunded`.
  - `fulfillmentType` (string, optional): `Pickup`, `Delivery`.
  - `fromDate` (datetime, optional): Ngày bắt đầu tạo đơn (ISO string).
  - `toDate` (datetime, optional): Ngày kết thúc tạo đơn (ISO string).
  - `userId` (Guid, optional, chỉ Admin có hiệu lực): Lọc theo ID người dùng cụ thể.
  - `page` (int, mặc định 1).
  - `pageSize` (int, mặc định 10).

#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "data": {
    "items": [
      {
        "id": 101,
        "orderCode": "ORD202611118472AB",
        "userId": "b2f5d723-5d6b-4e67-a066-5e5d32653bb7",
        "sessionId": null,
        "fulfillmentType": "Delivery",
        "customerInfo": {
          "name": "Nguyễn Văn A",
          "phone": "0901234567",
          "email": "nguyenvana@gmail.com"
        },
        "shippingAddress": {
          "address": "123 Lê Lợi",
          "provinceId": 201,
          "wardId": 1002,
          "latitude": 10.7769,
          "longitude": 106.7009
        },
        "shippingMethodCode": "INTERNAL",
        "shippingMethodName": "Cửa hàng tự giao",
        "shippingFee": 15000.00,
        "shippingFeeNote": "Miễn phí đơn trên 500k",
        "paymentMethodCode": "COD",
        "paymentMethodName": "Thanh toán khi nhận hàng (COD)",
        "paymentStatus": "Unpaid",
        "status": "Pending",
        "subtotal": 750000.00,
        "discountAmount": 0.00,
        "totalAmount": 765000.00,
        "note": "Giao bánh lạnh trước 17h chiều",
        "cancelReason": null,
        "cancelledAt": null,
        "createdAt": "2026-11-11T07:15:00Z",
        "items": [
          {
            "id": 201,
            "productId": 1,
            "productName": "Bánh Tiramisu Ý",
            "variantId": 10,
            "variantName": "Hộp 15cm",
            "productImageUrl": "https://example.com/images/tiramisu-15cm.jpg",
            "quantity": 3,
            "price": 250000.00,
            "discountPrice": 0.00,
            "discountPercent": 0.00,
            "finalPrice": 250000.00,
            "totalItemPrice": 750000.00
          }
        ]
      }
    ],
    "page": 1,
    "pageSize": 10,
    "totalCount": 1,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  }
}
```

---

### 3.7 Thống kê Số lượng Đơn hàng theo Trạng thái (`GET /api/v1/orders/summary`)
Phục vụ hiển thị thanh Tabs trạng thái kèm số lượng badge cho cả Khách hàng & CMS Admin:
> [!NOTE]
> Hệ thống sử dụng `ICurrentUserService` để tự động nhận diện:
> - Nếu Token là **Admin**: trả về số lượng đơn toàn hệ thống.
> - Nếu Token là **User**: trả về số lượng đơn thuộc về tài khoản của chính mình.
- **Headers:** `Authorization: Bearer <token>`
- **Query Params:**
  - `keyword` (string, optional): Lọc số lượng theo từ khóa mã đơn hàng khi người dùng đang gõ tìm kiếm.
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "data": {
    "all": 12,
    "pending": 1,
    "confirmed": 2,
    "preparing": 3,
    "readyForPickup": 1,
    "shipping": 2,
    "completed": 2,
    "cancelled": 1
  }
}
```

---

### 3.8 [Admin CMS] Thống kê Tổng quan & Doanh thu (`GET /api/v1/orders/statistics`)
Thống kê phục vụ Dashboard CMS Admin:
- **Headers:** `Authorization: Bearer <admin_token>`
- **Quyền yêu cầu:** `Order.View`
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "data": {
    "totalOrders": 150,
    "pendingCount": 5,
    "confirmedCount": 10,
    "preparingCount": 12,
    "readyForPickupCount": 4,
    "shippingCount": 8,
    "completedCount": 105,
    "cancelledCount": 6,
    "todayRevenue": 3500000.00,
    "monthRevenue": 82000000.00
  }
}
```

---

### 3.9 Chi tiết Đơn hàng theo Mã đơn (`GET /api/v1/orders/{orderCode}`)
- **Headers:** `Authorization: Bearer <token>`
- **Quyền:** `User` (Xem đơn của chính mình) hoặc `Admin` (Xem bất kỳ đơn nào).
- **Path Param:** `orderCode` (ví dụ: `ORD202611118472AB`).
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Success.",
  "data": {
    "id": 101,
    "orderCode": "ORD202611118472AB",
    "userId": "b2f5d723-5d6b-4e67-a066-5e5d32653bb7",
    "sessionId": null,
    "fulfillmentType": "Delivery",
    "customerInfo": {
      "name": "Nguyễn Văn A",
      "phone": "0901234567",
      "email": "nguyenvana@gmail.com"
    },
    "shippingAddress": {
      "address": "123 Lê Lợi",
      "provinceId": 201,
      "wardId": 1002,
      "latitude": 10.7769,
      "longitude": 106.7009
    },
    "shippingMethodCode": "INTERNAL",
    "shippingMethodName": "Cửa hàng tự giao",
    "shippingFee": 15000.00,
    "shippingFeeNote": "Miễn phí đơn trên 500k",
    "paymentMethodCode": "COD",
    "paymentMethodName": "Thanh toán khi nhận hàng (COD)",
    "paymentStatus": "Unpaid",
    "status": "Pending",
    "subtotal": 750000.00,
    "discountAmount": 0.00,
    "totalAmount": 765000.00,
    "note": "Giao bánh lạnh trước 17h chiều",
    "cancelReason": null,
    "cancelledAt": null,
    "createdAt": "2026-11-11T07:15:00Z",
    "items": [
      {
        "id": 201,
        "productId": 1,
        "productName": "Bánh Tiramisu Ý",
        "variantId": 10,
        "variantName": "Hộp 15cm",
        "productImageUrl": "https://example.com/images/tiramisu-15cm.jpg",
        "quantity": 3,
        "price": 250000.00,
        "discountPrice": 0.00,
        "discountPercent": 0.00,
        "finalPrice": 250000.00,
        "totalItemPrice": 750000.00
      }
    ]
  }
}
```

---

### 3.10 [Admin CMS] Chi tiết Đơn hàng theo ID (`GET /api/v1/orders/{id}`)
- **Headers:** `Authorization: Bearer <admin_token>`
- **Quyền yêu cầu:** `Order.View`
- **Path Param:** `id` (`long`, ví dụ: `101`).
#### Response: `200 OK`
*(Cấu trúc tương tự như mục 3.9).*

---

### 3.11 [Admin CMS] Cập nhật Trạng thái Đơn hàng (`PATCH /api/v1/orders/{id}/status`)
- **Headers:** `Authorization: Bearer <admin_token>`
- **Quyền yêu cầu:** `Order.Update`
- **Path Param:** `id` (`long`).
#### Request Body:
```json
{
  "status": "Confirmed",
  "cancelReason": null
}
```
*(Nếu `status = Cancelled`, bắt buộc kèm `cancelReason`).*
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Cập nhật trạng thái đơn hàng thành công."
}
```

---

### 3.12 [Admin CMS] Cập nhật Trạng thái Thanh toán (`PATCH /api/v1/orders/{id}/payment-status`)
- **Headers:** `Authorization: Bearer <admin_token>`
- **Quyền yêu cầu:** `Order.Update`
- **Path Param:** `id` (`long`).
#### Request Body:
```json
{
  "paymentStatus": "Paid"
}
```
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Cập nhật trạng thái thanh toán thành công."
}
```

---

### 3.13 Hủy Đơn hàng (`PATCH /api/v1/orders/{orderCode}/cancel`)
- **Headers:** `Authorization: Bearer <token>`
- **Điều kiện:** Đơn hàng phải thuộc tài khoản người dùng hiện tại và đang ở trạng thái `Pending`.
#### Request Body:
```json
{
  "reason": "Tôi muốn đổi sang vị bánh khác"
}
```
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "message": "Hủy đơn hàng thành công."
}
```

---

### 3.14 Tra cứu / Theo dõi Đơn hàng Công khai (`POST /api/v1/orders/tracking`)
Dành cho khách hàng vãng lai không đăng nhập. Cơ chế bảo mật yêu cầu cung cấp **Mã đơn hàng** VÀ **Số điện thoại nhận hàng**, đồng thời hệ thống tự động làm mờ (mask) số điện thoại, tên khách và địa chỉ chi tiết.
- **Quyền:** `Public` (Không cần Token)
#### Request Body:
```json
{
  "orderCode": "ORD202611118472AB",
  "phoneNumber": "0901234567"
}
```
#### Response: `200 OK`
```json
{
  "isSuccess": true,
  "statusCode": 200,
  "data": {
    "orderCode": "ORD202611118472AB",
    "status": "Shipping",
    "paymentStatus": "Unpaid",
    "paymentMethodCode": "COD",
    "paymentMethodName": "Thanh toán khi nhận hàng (COD)",
    "shippingMethodCode": "INTERNAL",
    "shippingMethodName": "Cửa hàng tự giao",
    "fulfillmentType": "Delivery",
    "maskedCustomerName": "Nguyễn V** A",
    "maskedPhoneNumber": "0901***567",
    "maskedAddress": "***, Phường Bến Nghé, Quận 1, TP.HCM",
    "subtotal": 750000.00,
    "shippingFee": 0.00,
    "totalAmount": 750000.00,
    "note": "Giao trước 18h",
    "cancelReason": null,
    "createdAt": "2026-11-11T07:15:00Z",
    "items": [
      {
        "id": 1,
        "productId": 1,
        "productName": "Bánh Tiramisu Ý",
        "variantId": 10,
        "variantName": "Hộp 15cm",
        "productImageUrl": "https://example.com/images/tiramisu-15cm.jpg",
        "quantity": 3,
        "price": 250000.00,
        "discountPrice": 0.00,
        "discountPercent": 0.00,
        "finalPrice": 250000.00,
        "totalItemPrice": 750000.00
      }
    ]
  }
}
```

---

## 4. TypeScript Interfaces Dành Cho Frontend & CMS

```typescript
export type FulfillmentType = "Pickup" | "Delivery";
export type OrderStatus = "Pending" | "Confirmed" | "Preparing" | "ReadyForPickup" | "Shipping" | "Completed" | "Cancelled";
export type PaymentStatus = "Unpaid" | "Paid" | "Failed" | "Refunded";

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
}

export interface ShippingAddress {
  address: string;
  provinceId: number;
  wardId: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  variantId: number;
  variantName: string;
  productImageUrl?: string | null;
  quantity: number;
  price: number;
  discountPrice: number;
  discountPercent: number;
  finalPrice: number;
  totalItemPrice: number;
}

export interface OrderDto {
  id: number; // long
  orderCode: string;
  userId?: string | null; // Guid
  sessionId?: string | null;
  fulfillmentType: FulfillmentType;
  customerInfo: CustomerInfo;
  shippingAddress?: ShippingAddress | null;
  shippingMethodCode?: string | null;
  shippingMethodName?: string | null;
  shippingFee: number;
  shippingFeeNote?: string | null;
  paymentMethodCode: string;
  paymentMethodName: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  note?: string | null;
  cancelReason?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface UserOrderItemSummary {
  productId: number;
  productName: string;
  variantId: number;
  variantName: string;
  productImageUrl?: string | null;
  quantity: number;
  finalPrice: number;
  totalItemPrice: number;
}

export interface UserOrderSummaryDto {
  orderCode: string;
  createdAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethodCode: string;
  paymentMethodName: string;
  shippingMethodCode?: string | null;
  shippingMethodName?: string | null;
  fulfillmentType: FulfillmentType;
  totalAmount: number;
  totalItems: number;
  items: UserOrderItemSummary[];
}

export interface OrderSummaryDto {
  all: number;
  pending: number;
  confirmed: number;
  preparing: number;
  readyForPickup: number;
  shipping: number;
  completed: number;
  cancelled: number;
}

export interface CancelOrderRequest {
  reason: string;
}

export interface OrderTrackingRequest {
  orderCode: string;
  phoneNumber: string;
}

export interface OrderTrackingDto {
  orderCode: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethodCode: string;
  paymentMethodName: string;
  shippingMethodCode?: string | null;
  shippingMethodName?: string | null;
  fulfillmentType: FulfillmentType;
  maskedCustomerName: string;
  maskedPhoneNumber: string;
  maskedAddress?: string | null;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  note?: string | null;
  cancelReason?: string | null;
  createdAt: string;
  items: OrderItem[];
}

export interface AdminOrderStatisticsDto {
  totalOrders: number;
  pendingCount: number;
  confirmedCount: number;
  preparingCount: number;
  readyForPickupCount: number;
  shippingCount: number;
  completedCount: number;
  cancelledCount: number;
  todayRevenue: number;
  monthRevenue: number;
}

export interface AdminUpdateOrderStatusRequest {
  status: OrderStatus;
  cancelReason?: string | null;
}

export interface AdminUpdateOrderPaymentStatusRequest {
  paymentStatus: PaymentStatus;
}
```
