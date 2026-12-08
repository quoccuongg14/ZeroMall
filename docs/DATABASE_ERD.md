# Sơ Đồ Quan Hệ Cơ Sở Dữ Liệu ZeroMall (45 Bảng Nghiệp Vụ Liên Kết / 8 Schema)

Sơ đồ ERD chính dưới đây hiển thị toàn bộ **45 bảng nghiệp vụ có quan hệ trực tiếp (100% có dây liên kết)** thuộc 8 schema trích xuất từ PostgreSQL (`zeromall`). **8 bảng cấu hình / OTP / Audit Log / Tri thức AI độc lập** được tách riêng ở bảng phụ lục cuối tài liệu để sơ đồ chính gọn và trực quan.

## Thống Kê Kiến Trúc Cơ Sở Dữ Liệu

| Schema (Microservice) | Bảng trên ERD | Tổng bảng | Bảng hiển thị trên sơ đồ ERD |
|---|---:|---:|---|
| `auth` (Auth Service) | 5 | 7 | `User`, `UserAddress`, `Shop`, `ShopFollow`, `ShopUpdateRequest` |
| `product` (Product Service) | 9 | 13 | `Category`, `Product`, `ProductLike`, `Review`, `PriceHistory`, `CostPriceHistory`, `FlashSale`, `FlashSaleItem`, `UserActivity` |
| `order` (Order Service) | 2 | 2 | `Order`, `OrderItem` |
| `discount` (Discount Service) | 3 | 3 | `Voucher`, `UserVoucherWallet`, `VoucherUsage` |
| `payment` (Payment & Escrow Service) | 5 | 6 | `Wallet`, `WalletTransaction`, `Transaction`, `EscrowTransaction`, `WithdrawRequest` |
| `delivery` (ZeroExpress Logistics & Returns) | 18 | 19 | `Hub`, `Driver`, `DriverAttendance`, `SellerAddress`, `Shipment`, `Package`, `DeliveryAssignment`, `ShipmentTracking`, `HubScan`, `DeliveryAttempt`, `CodTransaction`, `Settlement`, `Return`, `ReturnItem`, `ReturnEvidence`, `ReturnNegotiation`, `Claim`, `ClaimEvidence` |
| `chat` (Chat Service) | 2 | 2 | `Conversation`, `Message` |
| `notification` (Notification Service) | 1 | 1 | `Notification` |
| **Tổng cộng** | **45** | **53** | *(8 bảng phụ trợ độc lập liệt kê ở cuối trang)* |

## Quy Ước Đọc Sơ Đồ
- **Đường nét liền (`--`)**: Ràng buộc khóa ngoại vật lý (`FOREIGN KEY`) trực tiếp trong cùng cơ sở dữ liệu PostgreSQL.
- **Đường nét đứt (`..`)**: Liên kết logic liên microservice (qua ID đơn hàng, ID người dùng, ID gian hàng, ID sản phẩm, ID bưu cục) và quan hệ tự tham chiếu (`delivery_Hub.parentSocId`).

---

## Sơ Đồ Quan Hệ Tổng Thể (ERD — 45 Bảng Nghiệp Vụ Liên Kết)

```mermaid
erDiagram
    %% ==========================================
    %% 1. SCHEMA AUTH (5 BANG LIEN KET)
    %% ==========================================
    auth_User {
        text id PK
        text email
        text password
        text name
        text role
        timestamp createdAt
        timestamp updatedAt
        text shopId FK
        text avatar
        text birthday
        text gender
        text phoneNumber
        text status
        timestamp blockedUntil
        text blockReason
        integer codFailCount
        timestamp codBlockedUntil
        text codBlockReason
        timestamp lastCodFailAt
        text hubId "ref delivery.Hub"
        boolean mustChangePassword
        boolean emailVerified
        integer failedLoginAttempts
        timestamp loginLockedUntil
        timestamp lastLoginAt
        text lastLoginIp
    }

    auth_UserAddress {
        text id PK
        text userId FK
        text name
        text phone
        text region
        text details
        boolean isDefault
        float lat
        float lng
        integer ghnDistrictId
        text ghnWardCode
        timestamp createdAt
        timestamp updatedAt
    }

    auth_Shop {
        text id PK
        text name
        text ownerId FK
        timestamp createdAt
        timestamp updatedAt
        integer responseRate
        text responseTime
        text email
        text phoneNumber
        text pickupAddress
        text shippingSettings
        text status
        text logo
        text description
        timestamp blockedUntil
        text blockReason
        integer penaltyPoints
        integer lateDispatchCount
        integer sellerCancelCount
        integer lostDisputeCount
        text penaltyTier
        timestamp flashSaleBlockedUntil
        timestamp lastPenaltyAt
    }

    auth_ShopPenaltyRecord {
        text id PK
        text shopId FK
        integer points
        text reasonType
        text orderId
        text description
        text actor
        timestamp createdAt
    }

    auth_ShopFollow {
        text id PK
        text userId FK
        text shopId FK
        timestamp createdAt
    }

    auth_ShopUpdateRequest {
        text id PK
        text shopId FK
        jsonb oldData
        jsonb newData
        text reason
        text status
        text rejectionReason
        text reviewedBy
        timestamp reviewedAt
        timestamp createdAt
        timestamp updatedAt
    }

    %% ==========================================
    %% 2. SCHEMA PRODUCT (9 BANG LIEN KET)
    %% ==========================================
    product_Category {
        text id PK
        text name
        text slug
        timestamp createdAt
    }

    product_Product {
        text id PK
        text shopId FK
        text name
        text image
        text category
        text brand
        text description
        float price
        integer stock
        integer sales
        text status
        text sku
        text variationsText
        boolean hasVariations
        text variationGroups
        text variationRows
        text weight
        text length
        text width
        text height
        text condition
        boolean isPreOrder
        text preOrderDays
        timestamp createdAt
        timestamp updatedAt
        text images
        text video
        float originalPrice
        boolean isViolated
        integer reportsCount
        text violationReason
        text categoryId FK
        float costPrice
        vector imageEmbedding
    }

    product_ProductLike {
        text id PK
        text productId FK
        text userId FK
        timestamp createdAt
    }

    product_Review {
        text id PK
        text productId FK
        text username
        integer rating
        text comment
        text variant
        text reply
        timestamp createdAt
        text orderId "ref order.Order"
        text images
    }

    product_PriceHistory {
        text id PK
        text productId FK
        text shopId
        float oldPrice
        float newPrice
        text changeType
        text changedBy
        text changedByRole
        text reason
        timestamp createdAt
    }

    product_CostPriceHistory {
        text id PK
        text productId FK
        text shopId
        float costPrice
        integer quantity
        text invoiceCode
        text supplier
        text note
        text importedBy
        timestamp importDate
        timestamp createdAt
    }

    product_FlashSale {
        text id PK
        text timeSlot
        integer productsCount
        text status
        timestamp createdAt
    }

    product_FlashSaleItem {
        text id PK
        text flashSaleId FK
        text productId FK
        text shopId
        float flashPrice
        float originalPrice
        integer stockLimit
        integer stockSold
        text status
        timestamp createdAt
        timestamp updatedAt
    }

    product_UserActivity {
        text id PK
        text userId "ref auth.User"
        text action
        text productId
        text category
        text metadata
        timestamp createdAt
    }

    %% ==========================================
    %% 3. SCHEMA ORDER (2 BANG)
    %% ==========================================
    order_Order {
        text id PK
        text buyerId "ref auth.User"
        text buyerEmail
        text buyerName
        text buyerPhone
        text shippingAddress
        float totalAmount
        float shippingFee
        text paymentMethod
        text status
        timestamp createdAt
        timestamp updatedAt
        integer ghnDistrictId
        text ghnOrderCode
        text ghnWardCode
        text refundDescription
        text refundEmail
        text refundReason
        text refundProofImages
        float shopDiscountAmount
        float platformDiscountAmount
        text shopVoucherCode
        text platformVoucherCode
        text appliedVoucherIds
        float commissionRate
        text checkoutGroupId
        text shopId "ref auth.Shop"
        text invoiceNo
        text idempotencyKey UK
        boolean isFreeshipXtraVoucher
        float platformShippingDiscount
    }

    order_OrderItem {
        text id PK
        text orderId FK
        text productId "ref product.Product"
        text shopId
        text name
        text image
        text variant
        float price
        integer quantity
        float originalPrice
        float costPrice
    }

    %% ==========================================
    %% 4. SCHEMA DISCOUNT (3 BANG)
    %% ==========================================
    discount_Voucher {
        text id PK
        text shopId "ref auth.Shop or PLATFORM"
        text name
        text code
        text type
        float value
        float minSpend
        float maxDiscount
        integer usageLimit
        integer usedCount
        timestamp startDate
        timestamp endDate
        timestamp createdAt
        timestamp updatedAt
        text targetUserId
        boolean isClaimable
        text applyScope
        float budgetLimit
        float budgetUsed
        text category
        integer monthlyUserLimit
    }

    discount_UserVoucherWallet {
        text id PK
        text userId "ref auth.User"
        text voucherId FK
        timestamp claimedAt
    }

    discount_VoucherUsage {
        text id PK
        text voucherId FK
        text userId
        text orderId "ref order.Order"
        timestamp usedAt
        float discountAmount
    }

    %% ==========================================
    %% 5. SCHEMA PAYMENT (5 BANG LIEN KET)
    %% ==========================================
    payment_Wallet {
        text id PK
        text buyerId "ref User, Shop, or System"
        float balance
        timestamp createdAt
        timestamp updatedAt
        float onHoldBalance
    }

    payment_WalletTransaction {
        text id PK
        text walletId FK
        float amount
        text type
        text description
        text status
        timestamp createdAt
    }

    payment_Transaction {
        text id PK
        text orderId "ref order.Order"
        text buyerId
        float amount
        text paymentMethod
        text status
        text providerTxId
        timestamp createdAt
        timestamp updatedAt
    }

    payment_EscrowTransaction {
        text id PK
        text orderId "ref order.Order"
        text shopId "ref auth.Shop"
        float amount
        float commissionRate
        text status
        timestamp releaseAt
        timestamp createdAt
        timestamp updatedAt
    }

    payment_WithdrawRequest {
        text id PK
        text shopId "ref auth.Shop"
        float amount
        text bankName
        text bankAccount
        text accountName
        text status
        timestamp createdAt
        timestamp updatedAt
        text idempotencyKey UK
        text processedBy
        timestamp processedAt
        text payoutChannel
        text bankReference
        text reviewNote
    }

    %% ==========================================
    %% 6. SCHEMA DELIVERY (18 BANG LIEN KET)
    %% ==========================================
    delivery_Hub {
        text id PK
        text code UK
        text name
        text address
        text province
        text district
        text ward
        float latitude
        float longitude
        text type
        text status
        timestamp createdAt
        timestamp updatedAt
        text parentSocId "self ref delivery.Hub"
        text email
    }

    delivery_Driver {
        text id PK
        text userId "ref auth.User"
        text name
        text phone
        text vehicleType
        text vehicleNumber
        text hubId FK
        text status
        float currentLat
        float currentLng
        timestamp createdAt
        timestamp updatedAt
        text operatingArea
        text assignedDistrict
        text assignedProvince
    }

    delivery_DriverAttendance {
        text id PK
        text driverId FK
        text hubId
        timestamp checkInAt
        timestamp checkOutAt
        text faceImage
        float latitude
        float longitude
        float distanceToHub
        text status
        text note
        timestamp createdAt
    }

    delivery_SellerAddress {
        text id PK
        text sellerId "ref auth.Shop"
        text name
        text contactName
        text phone
        text address
        text province
        text district
        text ward
        float latitude
        float longitude
        boolean isDefault
        timestamp createdAt
        timestamp updatedAt
    }

    delivery_Shipment {
        text id PK
        text orderId UK "ref order.Order"
        text sellerId
        text buyerId
        text trackingNumber UK
        text pickupAddressId FK
        text deliveryAddress
        text buyerName
        text buyerPhone
        float declaredValue
        float codAmount
        float shippingFee
        text carrierId
        text status
        text currentHubId FK
        timestamp pickedUpAt
        timestamp deliveredAt
        timestamp createdAt
        timestamp updatedAt
    }

    delivery_Package {
        text id PK
        text shipmentId FK
        float weight
        float length
        float width
        float height
        text packageType
        float declaredValue
        boolean fragile
        boolean liquid
        boolean highValue
        text specialHandling
        text itemsSummary
    }

    delivery_DeliveryAssignment {
        text id PK
        text shipmentId FK
        text driverId FK
        text type
        text status
        text note
        timestamp assignedAt
        timestamp completedAt
        text proofImage
    }

    delivery_ShipmentTracking {
        text id PK
        text shipmentId FK
        text status
        text hubId
        text driverId
        float latitude
        float longitude
        text title
        text description
        text location
        timestamp timestamp
        text proofImage
    }

    delivery_HubScan {
        text id PK
        text shipmentId FK
        text hubId FK
        text scanType
        text staffId
        text note
        timestamp createdAt
    }

    delivery_DeliveryAttempt {
        text id PK
        text shipmentId FK
        text driverId FK
        integer attemptNumber
        text status
        text failureReason
        text note
        text proofImage
        timestamp createdAt
    }

    delivery_CodTransaction {
        text id PK
        text shipmentId FK
        text orderId
        text sellerId
        float codAmount
        float collectedAmount
        text status
        timestamp collectedAt
        timestamp settledAt
        timestamp createdAt
    }

    delivery_Settlement {
        text id PK
        text sellerId "ref auth.Shop"
        timestamp periodStart
        timestamp periodEnd
        float totalCod
        float shippingFee
        float platformFee
        float refund
        float adjustment
        float netAmount
        text status
        timestamp settledAt
        timestamp createdAt
    }

    delivery_Return {
        text id PK
        text orderId
        text shipmentId FK
        text sellerId
        text buyerId
        text reason
        text status
        float returnShippingFee
        timestamp createdAt
        timestamp completedAt
        timestamp buyerShipDeadline
        text csAgentId
        text csNote
        text reasonDetail
        float refundAmount
        text resolution
        text returnMethod
        text returnNumber
        text returnTrackingNumber
        timestamp sellerDeadline
        timestamp sellerInspectDeadline
        text sellerNote
        float sellerShippingCharge
        timestamp updatedAt
    }

    delivery_ReturnItem {
        text id PK
        text returnId FK
        text orderItemId
        text productId
        text productName
        text productImage
        text variant
        float price
        integer quantity
        float refundAmount
    }

    delivery_ReturnEvidence {
        text id PK
        text returnId FK
        text uploadedBy
        text fileUrl
        text fileType
        text description
        timestamp createdAt
    }

    delivery_ReturnNegotiation {
        text id PK
        text returnId FK
        text proposedBy
        float proposedAmount
        text message
        text status
        timestamp createdAt
    }

    delivery_Claim {
        text id PK
        text orderId
        text shipmentId FK
        text sellerId
        text buyerId
        text claimType
        text description
        float requestedAmount
        text status
        timestamp createdAt
        timestamp resolvedAt
    }

    delivery_ClaimEvidence {
        text id PK
        text claimId FK
        text fileUrl
        text fileType
        text description
        timestamp createdAt
    }

    %% ==========================================
    %% 7. SCHEMA CHAT (2 BANG)
    %% ==========================================
    chat_Conversation {
        text id PK
        text buyerId "ref auth.User"
        text shopId "ref auth.Shop"
        text lastMessage
        timestamp lastMessageAt
        integer unreadBuyerCount
        integer unreadShopCount
        timestamp createdAt
        timestamp updatedAt
    }

    chat_Message {
        text id PK
        text conversationId FK
        text senderId
        enum senderType
        enum type
        text content
        jsonb metadata
        boolean isRead
        timestamp createdAt
    }

    %% ==========================================
    %% 8. SCHEMA NOTIFICATION (1 BANG)
    %% ==========================================
    notification_Notification {
        text id PK
        text userId "ref auth.User"
        text title
        text content
        enum type
        boolean isRead
        jsonb metadata
        timestamp createdAt
        timestamp updatedAt
    }

    %% ==========================================
    %% QUAN HE KHOA NGOAI VAT LY (PHYSICAL FK)
    %% ==========================================
    auth_User ||--o{ auth_Shop : "owns"
    auth_Shop |o--o{ auth_User : "employs_staff"
    auth_User ||--o{ auth_UserAddress : "has_addresses"
    auth_User ||--o{ auth_ShopFollow : "follows"
    auth_Shop ||--o{ auth_ShopFollow : "followed_by"
    auth_Shop ||--o{ auth_ShopUpdateRequest : "requests_update"
    auth_Shop ||--o{ auth_ShopPenaltyRecord : "co lich su phat sao qua ta"

    auth_Shop ||--o{ product_Product : "lists"
    product_Category |o--o{ product_Product : "categorizes"
    product_Product ||--o{ product_ProductLike : "liked_in"
    auth_User ||--o{ product_ProductLike : "likes"
    product_Product ||--o{ product_Review : "reviewed_by"
    product_Product ||--o{ product_PriceHistory : "tracks_price"
    product_Product ||--o{ product_CostPriceHistory : "tracks_cost"
    product_FlashSale ||--o{ product_FlashSaleItem : "contains"
    product_Product ||--o{ product_FlashSaleItem : "featured_in"

    order_Order ||--|{ order_OrderItem : "contains_items"

    discount_Voucher ||--o{ discount_UserVoucherWallet : "saved_to"
    discount_Voucher ||--o{ discount_VoucherUsage : "recorded_in"

    payment_Wallet ||--o{ payment_WalletTransaction : "records_ledger"

    delivery_Hub |o--o{ delivery_Driver : "manages_drivers"
    delivery_Driver ||--o{ delivery_DriverAttendance : "logs_attendance"
    delivery_SellerAddress |o--o{ delivery_Shipment : "pickup_origin"
    delivery_Hub |o--o{ delivery_Shipment : "currently_holds"
    delivery_Shipment ||--|| delivery_Package : "carries_package"
    delivery_Shipment ||--o{ delivery_DeliveryAssignment : "assigns_tasks"
    delivery_Driver ||--o{ delivery_DeliveryAssignment : "assigned_to"
    delivery_Shipment ||--o{ delivery_ShipmentTracking : "logs_journey"
    delivery_Shipment ||--o{ delivery_HubScan : "scanned_events"
    delivery_Hub |o--o{ delivery_HubScan : "scans_at"
    delivery_Shipment ||--o{ delivery_DeliveryAttempt : "attempts_delivery"
    delivery_Driver ||--o{ delivery_DeliveryAttempt : "performs_attempt"
    delivery_Shipment ||--o| delivery_CodTransaction : "tracks_cod"
    delivery_Shipment ||--o{ delivery_Return : "initiates_return"
    delivery_Return ||--o{ delivery_ReturnItem : "returns_items"
    delivery_Return ||--o{ delivery_ReturnEvidence : "attaches_evidence"
    delivery_Return ||--o{ delivery_ReturnNegotiation : "negotiates"
    delivery_Shipment ||--o{ delivery_Claim : "raises_claim"
    delivery_Claim ||--o{ delivery_ClaimEvidence : "attaches_evidence"

    chat_Conversation ||--o{ chat_Message : "contains_messages"

    %% ==========================================
    %% LIEN KET LOGIC LIEN MICROSERVICES (LOGICAL)
    %% ==========================================
    delivery_Hub |o..o{ delivery_Hub : "parentSocId"
    auth_User |o..o{ delivery_Driver : "userId"
    delivery_Hub |o..o{ auth_User : "hubId"

    auth_User ||..o{ order_Order : "buyerId"
    auth_Shop ||..o{ order_Order : "shopId"
    product_Product ||..o{ order_OrderItem : "productId"

    order_Order ||..o| delivery_Shipment : "orderId"
    auth_Shop ||..o{ delivery_SellerAddress : "sellerId"
    auth_Shop ||..o{ delivery_Settlement : "sellerId"

    order_Order ||..o{ payment_Transaction : "orderId"
    order_Order ||..o{ payment_EscrowTransaction : "orderId"
    auth_Shop ||..o{ payment_EscrowTransaction : "shopId"
    auth_Shop ||..o{ payment_WithdrawRequest : "shopId"
    auth_User |o..o| payment_Wallet : "buyerId_or_system"

    auth_Shop |o..o{ discount_Voucher : "shopId_or_PLATFORM"
    auth_User ||..o{ discount_UserVoucherWallet : "userId"
    order_Order |o..o{ discount_VoucherUsage : "orderId"

    order_Order |o..o{ product_Review : "orderId"
    auth_User |o..o{ product_UserActivity : "userId"

    auth_User ||..o{ chat_Conversation : "buyerId"
    auth_Shop ||..o{ chat_Conversation : "shopId"
    auth_User ||..o{ notification_Notification : "userId"
```

---

## Phụ Lục: 8 Bảng Cấu Hình, Log & Tri Thức AI Độc Lập (Không có FK cứng)

| Bảng | Schema | Vai trò nghiệp vụ | Lý do thiết kế độc lập |
|---|---|---|---|
| `EmailOtp` | `auth` | Lưu mã OTP xác thực email đăng ký / quên mật khẩu | Phát sinh trước khi bản ghi `User` được tạo nên tra cứu theo `email` + `purpose` |
| `AuditLog` | `auth` | Nhật ký kiểm toán thao tác của Admin & nhân sự | Nhật ký bất biến; không gắn FK để không mất lịch sử khi đối tượng bị xóa |
| `SystemConfig` | `payment` | Lưu tham số cấu hình toàn sàn (`commission_rate`) | Giá trị được snapshot vào `Order` & `EscrowTransaction` tại thời điểm đặt đơn |
| `ShippingRate` | `delivery` | Bảng cước vận chuyển theo cặp tỉnh/thành & khối lượng | Dùng để tra cứu tính cước trước khi chốt vào `Order` / `Shipment` |
| `Banner` | `product` | Banner truyền thông hiển thị trên trang chủ | Điều hướng linh hoạt theo URL chiến dịch/danh mục |
| `AiSearchKnowledge` | `product` | Kho cache ý định & mở rộng từ khóa tìm kiếm AI | Tra cứu theo từ khóa tìm kiếm toàn sàn |
| `AiModerationKnowledge` | `product` | Tập mẫu văn bản kiểm duyệt nội dung vi phạm bằng AI | Tri thức dùng chung cho bộ lọc kiểm duyệt |
| `AiModelKnowledge` | `product` | Kho mẫu tri thức AI sinh tiêu đề, SEO, mô tả sản phẩm | Tra cứu theo `normalizedKey` và `category` |
