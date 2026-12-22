import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { PrismaService } from './prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './order.dto';
import { randomInt, randomUUID } from 'crypto';

@Injectable()
export class OrderService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    try {
      await this.kafkaClient.connect();
      console.log('[Kafka] OrderService connected to Kafka successfully');
    } catch (e) {
      console.error('[Kafka] OrderService failed to connect to Kafka:', e);
    }
    this.startAutoCancelScanner();
  }

  getVietQrExpireMinutes(): number {
    const raw = Number(process.env.VIETQR_EXPIRE_MINUTES);
    if (Number.isFinite(raw) && raw >= 1 && raw <= 1440) {
      return Math.floor(raw);
    }
    return 15;
  }

  getSellerSlaHours(): number {
    const raw = Number(process.env.SELLER_SLA_HOURS);
    if (Number.isFinite(raw) && raw >= 1 && raw <= 336) {
      return Math.floor(raw);
    }
    return 48;
  }

  getPaymentTimeoutConfig() {
    return {
      vietqrExpireMinutes: this.getVietQrExpireMinutes(),
      sellerSlaHours: this.getSellerSlaHours(),
      scanIntervalSeconds: 60,
    };
  }

  private startAutoCancelScanner() {
    // Quét mỗi 60 giây để kịp thời hủy đơn VietQR quá hạn và đơn Shop quá hạn SLA 48 giờ
    setInterval(
      async () => {
        try {
          await this.cancelOverdueOrders();
          await this.cancelOverdueSellerSlaOrders();
        } catch (err) {
          console.error('[AutoCancel] Error scanning overdue orders:', err);
        }
      },
      60 * 1000,
    );

    // Chạy kiểm tra ban đầu sau 10 giây
    setTimeout(async () => {
      try {
        await this.cancelOverdueOrders();
        await this.cancelOverdueSellerSlaOrders();
      } catch (err) {
        console.error('[AutoCancel] Initial scan error:', err);
      }
    }, 10000);
  }

  async cancelOverdueOrders() {
    const expireMinutes = this.getVietQrExpireMinutes();
    const cutoffTime = new Date(Date.now() - expireMinutes * 60 * 1000);

    const overdueOrders = await this.prisma.order.findMany({
      where: {
        status: 'PENDING_PAYMENT',
        createdAt: {
          lt: cutoffTime,
        },
      },
      include: {
        items: true,
      },
    });

    if (overdueOrders.length === 0) {
      return;
    }

    console.log(
      `[AutoCancel] Found ${overdueOrders.length} overdue PENDING_PAYMENT orders (>${expireMinutes}m). Proceeding to cancel...`,
    );

    const deliveryServiceUrl =
      process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3008';
    const paymentServiceUrl =
      process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';

    for (const order of overdueOrders) {
      // Khóa điều kiện nguyên tử để tránh hủy nhầm đơn vừa được SePay xác nhận thanh toán cùng lúc
      const cancelResult = await this.prisma.order.updateMany({
        where: { id: order.id, status: 'PENDING_PAYMENT' },
        data: {
          status: 'CANCELLED',
          refundReason: `Tự động hủy do quá hạn thanh toán VietQR (${expireMinutes} phút)`,
          refundDescription: `Hệ thống tự động hủy đơn vì chưa ghi nhận chuyển khoản trong thời hạn ${expireMinutes} phút. Tồn kho và mã giảm giá (nếu có) đã được hoàn trả.`,
        },
      });

      if (cancelResult.count === 0) {
        continue;
      }

      if (order.appliedVoucherIds) {
        await this.rollbackVouchers(
          order.appliedVoucherIds,
          order.checkoutGroupId || order.id,
          order.buyerId,
        );
      }
      if (order.items && order.items.length > 0) {
        await this.rollbackProductStock(order.items);
      }

      // Đóng giao dịch PENDING bên payment-service sang EXPIRED (kích hoạt lưới an toàn nếu khách chuyển trễ)
      try {
        await fetch(`${paymentServiceUrl}/payments/expire/${encodeURIComponent(order.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reason: `Quá hạn thanh toán VietQR (${expireMinutes} phút)`,
          }),
        });
      } catch (payErr) {
        console.error(
          `[AutoCancel] Error expiring payment transaction for order ${order.id}:`,
          payErr,
        );
      }

      // Hủy shipment nếu có bên delivery-service
      try {
        await fetch(
          `${deliveryServiceUrl}/delivery/shipments/cancel-by-order/${order.id}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reason: `Đơn hàng quá hạn thanh toán VietQR ${expireMinutes} phút (Auto-Cancel)`,
            }),
          },
        );
      } catch (delErr) {
        console.error(
          `[AutoCancel] Error cancelling delivery shipment for order ${order.id}:`,
          delErr,
        );
      }

      // Bắn sự kiện Kafka order.updated để thông báo realtime cho Buyer
      try {
        this.kafkaClient.emit(
          'order.updated',
          JSON.stringify({
            orderId: order.id,
            buyerId: order.buyerId,
            buyerName: order.buyerName,
            status: 'CANCELLED',
            previousStatus: 'PENDING_PAYMENT',
            items: order.items,
            updatedAt: new Date().toISOString(),
          }),
        );
      } catch (kafkaErr) {
        console.error(
          `[AutoCancel] Failed to publish Kafka order.updated for ${order.id}:`,
          kafkaErr,
        );
      }

      console.log(
        `[AutoCancel] Expired order #${order.id} (>${expireMinutes}m), rolled back stock/vouchers & marked payment EXPIRED.`,
      );
    }
  }

  /**
   * Quét tự động hủy các đơn Shop quá hạn chuẩn bị hàng SLA (mặc định 48 giờ)
   * và tự hoàn tiền + cộng +2 điểm Sao Quả Tạ cho Shop.
   */
  async cancelOverdueSellerSlaOrders() {
    const slaHours = this.getSellerSlaHours();
    const cutoffTime = new Date(Date.now() - slaHours * 60 * 60 * 1000);

    const overdueSlaOrders = await this.prisma.order.findMany({
      where: {
        status: { in: ['PENDING', 'PROCESSING'] },
        createdAt: { lt: cutoffTime },
      },
      include: { items: true },
    });

    if (overdueSlaOrders.length === 0) {
      return;
    }

    console.log(
      `[SellerSLA] Found ${overdueSlaOrders.length} overdue orders (>${slaHours}h without dispatch). Auto-cancelling...`,
    );

    const deliveryServiceUrl =
      process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3008';
    const paymentServiceUrl =
      process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
    const authServiceUrl =
      process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';

    for (const order of overdueSlaOrders) {
      const cancelRes = await this.prisma.order.updateMany({
        where: { id: order.id, status: { in: ['PENDING', 'PROCESSING'] } },
        data: {
          status: 'CANCELLED',
          refundReason: `Shop quá hạn ${slaHours} giờ không chuẩn bị hàng (Auto-Cancel SLA)`,
          refundDescription: `Hệ thống tự động hủy đơn vì Người bán không bàn giao vận chuyển trong thời hạn ${slaHours} giờ. Tiền thanh toán (nếu có), tồn kho và voucher đã được hoàn trả.`,
        },
      });

      if (cancelRes.count === 0) {
        continue;
      }

      if (order.appliedVoucherIds) {
        await this.rollbackVouchers(
          order.appliedVoucherIds,
          order.checkoutGroupId || order.id,
          order.buyerId,
        );
      }
      if (order.items && order.items.length > 0) {
        await this.rollbackProductStock(order.items);
      }

      if (order.paymentMethod === 'zeropay' || order.paymentMethod === 'sepay') {
        try {
          await fetch(`${paymentServiceUrl}/payments/refund`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: order.id,
              buyerId: order.buyerId,
              amount: order.totalAmount,
            }),
          });
        } catch (payErr) {
          console.error(
            `[SellerSLA] Error refunding buyer for SLA-expired order ${order.id}:`,
            payErr,
          );
        }
      }

      try {
        await fetch(
          `${deliveryServiceUrl}/delivery/shipments/cancel-by-order/${order.id}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reason: `Shop quá hạn ${slaHours} giờ không bàn giao hàng (Auto-Cancel SLA)`,
            }),
          },
        );
      } catch (delErr) {
        console.error(
          `[SellerSLA] Error cancelling delivery for order ${order.id}:`,
          delErr,
        );
      }

      try {
        this.kafkaClient.emit(
          'order.updated',
          JSON.stringify({
            orderId: order.id,
            buyerId: order.buyerId,
            buyerName: order.buyerName,
            status: 'CANCELLED',
            previousStatus: order.status,
            items: order.items,
            updatedAt: new Date().toISOString(),
          }),
        );
      } catch (kafkaErr) {
        console.error(
          `[SellerSLA] Failed to emit Kafka event for order ${order.id}:`,
          kafkaErr,
        );
      }

      // Cộng +2 điểm Sao Quả Tạ cho Shop
      const targetShopId = order.shopId || order.items?.[0]?.shopId;
      if (targetShopId) {
        try {
          await fetch(
            `${authServiceUrl}/auth/shops/${encodeURIComponent(targetShopId)}/penalties`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                points: 2,
                reasonType: 'SLA_48H_EXPIRED',
                orderId: order.id,
                description: `Quá hạn ${slaHours} giờ không xác nhận/bàn giao đơn hàng #${order.id}`,
                actor: 'Hệ thống SLA ZeroMall',
              }),
            },
          );
        } catch (penErr) {
          console.error(
            `[SellerSLA] Failed to record penalty for shop ${targetShopId}:`,
            penErr,
          );
        }
      }

      console.log(
        `[SellerSLA] Auto-cancelled overdue order #${order.id} (>${slaHours}h) & penalized shop ${targetShopId}.`,
      );
    }
  }

  private generateNumericOrderId(): string {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const ms = String(now.getMilliseconds()).padStart(3, '0'); // Miligiây (000-999)
    const rand = randomInt(100000, 999999);
    return `${yy}${mm}${dd}${hh}${min}${ss}${ms}${rand}`;
  }

  async createOrder(dto: CreateOrderDto) {
    const checkoutGroupId = dto.checkoutGroupId || dto.idempotencyKey || randomUUID();
    const idempotencyBase = dto.idempotencyKey || dto.checkoutGroupId || null;

    // 1. Kiểm tra Idempotency trước khi xử lý tồn kho / voucher (Idempotent Pre-Check)
    if (idempotencyBase) {
      const existingOrders = await this.prisma.order.findMany({
        where: {
          OR: [
            { checkoutGroupId: checkoutGroupId },
            { idempotencyKey: { startsWith: `${idempotencyBase}_` } },
          ],
        },
        include: { items: true },
      });
      if (existingOrders.length > 0) {
        console.log(
          `[OrderService] Idempotent duplicate checkout detected for key "${idempotencyBase}". Returning existing ${existingOrders.length} orders.`,
        );
        return existingOrders;
      }
    }

    // 2. Chặn thanh toán COD nếu tài khoản người mua đang bị khóa COD (Chống bom hàng COD)
    if (
      (dto.paymentMethod || '').toLowerCase() === 'cod' &&
      dto.buyerId &&
      dto.buyerId !== 'guest-buyer-id'
    ) {
      let codStatus: any = null;
      try {
        const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
        const codRes = await fetch(
          `${authUrl}/auth/users/${encodeURIComponent(dto.buyerId)}/cod-status`,
        );
        if (codRes.ok) {
          codStatus = await codRes.json();
        }
      } catch (e) {
        console.warn('[OrderService] Could not check buyer COD status:', e);
      }

      if (codStatus && codStatus.allowed === false) {
        const untilStr = codStatus.codBlockedUntil
          ? new Date(codStatus.codBlockedUntil).toLocaleString('vi-VN', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              timeZone: 'Asia/Ho_Chi_Minh',
            })
          : null;
        throw new BadRequestException(
          `Tài khoản của bạn đang bị tạm khóa phương thức Thanh toán khi nhận hàng (COD)${untilStr ? ` đến ${untilStr}` : ''} do lịch sử giao COD thất bại (${codStatus.codFailCount || 3}/3 đơn). Vui lòng chọn Ví ZeroPay hoặc Chuyển khoản VietQR để tiếp tục đặt hàng.`,
        );
      }
    }

    // Lấy tỉ lệ chiết khấu hiện tại từ payment-service và bảo lưu vào đơn hàng
    let commissionRate = 5;
    try {
      const paymentUrl = process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
      const cfgRes = await fetch(`${paymentUrl}/payments/commission-rate`);
      if (cfgRes.ok) {
        const cfgData = await cfgRes.json();
        const parsedRate = Number(cfgData?.rate ?? cfgData?.commissionRate ?? cfgData?.value);
        if (!isNaN(parsedRate) && parsedRate >= 0) {
          commissionRate = parsedRate;
        }
      }
    } catch (e) {
      console.warn('[Order] Could not fetch commission rate, using default 5%');
    }

    // Group items by shopId
    const itemsByShop: Record<string, typeof dto.items> = {};
    let totalItemsValue = 0;

    for (const item of dto.items) {
      if (!itemsByShop[item.shopId]) {
        itemsByShop[item.shopId] = [];
      }
      itemsByShop[item.shopId].push(item);
      totalItemsValue += item.price * item.quantity;
    }

    const shopIds = Object.keys(itemsByShop);
    const shopCount = shopIds.length;
    const createdOrders: any[] = [];
    
    // Chuẩn Shopee: Trừ/Tạm giữ tồn kho ngay khi bấm đặt hàng
    // Nếu bất kỳ sản phẩm nào không đủ kho, notifyProductPurchase sẽ ném lỗi BadRequestException
    await this.notifyProductPurchase(dto.items);

    // Ghi nhận và kiểm tra hiệu lực sử dụng Voucher (chống mua vượt hạn mức)
    if (dto.appliedVoucherIds) {
      try {
        await this.consumeVouchers(
          dto.appliedVoucherIds,
          dto.buyerId,
          checkoutGroupId,
          dto.voucherAmounts,
        );
      } catch (voucherErr) {
        await this.rollbackProductStock(dto.items);
        throw voucherErr;
      }
    }

    const totalRawShippingFee = shopIds.reduce(
      (sum, sId) => sum + (dto.shopShippingFees?.[sId] ?? 22000),
      0,
    );
    const isXtraVoucher = Boolean(dto.isFreeshipXtraVoucher);
    const xtraShopSet = new Set(
      (dto.freeshipXtraShopIds || []).filter((id) => shopIds.includes(id)),
    );
    const totalXtraRawShippingFee = shopIds
      .filter((sId) => xtraShopSet.has(sId))
      .reduce((sum, sId) => sum + (dto.shopShippingFees?.[sId] ?? 22000), 0);

    try {
      // Create a separate order per shop
      for (const shopId of shopIds) {
        const customOrderId = this.generateNumericOrderId();
        const shopItems = itemsByShop[shopId];
        const shopSubtotal = shopItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );

        const itemRatio =
          totalItemsValue > 0 ? shopSubtotal / totalItemsValue : 1 / shopCount;

        const rawShopShipFee =
          dto.shopShippingFees && dto.shopShippingFees[shopId] !== undefined
            ? dto.shopShippingFees[shopId]
            : totalRawShippingFee > 0
              ? Math.round(totalRawShippingFee / shopCount)
              : 22000;

        const shipRatio =
          totalRawShippingFee > 0
            ? rawShopShipFee / totalRawShippingFee
            : 1 / shopCount;

        let allocatedShippingDiscount = 0;
        let allocatedShippingFee = rawShopShipFee;
        let orderIsFreeshipXtra = false;

        if (isXtraVoucher && xtraShopSet.size > 0) {
          if (xtraShopSet.has(shopId)) {
            const xtraRatio =
              totalXtraRawShippingFee > 0
                ? rawShopShipFee / totalXtraRawShippingFee
                : 1 / xtraShopSet.size;
            allocatedShippingDiscount = Math.min(
              rawShopShipFee,
              Math.round((dto.platformShippingDiscount || 0) * xtraRatio),
            );
            allocatedShippingFee = Math.max(
              0,
              rawShopShipFee - allocatedShippingDiscount,
            );
            orderIsFreeshipXtra = true;
          } else {
            allocatedShippingDiscount = 0;
            allocatedShippingFee = rawShopShipFee;
            orderIsFreeshipXtra = false;
          }
        } else {
          allocatedShippingDiscount = Math.min(
            rawShopShipFee,
            Math.round((dto.platformShippingDiscount || 0) * shipRatio),
          );
          allocatedShippingFee =
            dto.shippingFee !== undefined && dto.shippingFee !== null
              ? dto.shopShippingFees && dto.shopShippingFees[shopId] !== undefined
                ? Math.max(0, rawShopShipFee - allocatedShippingDiscount)
                : Math.round(dto.shippingFee * shipRatio)
              : rawShopShipFee;
          orderIsFreeshipXtra = false;
        }

        const allocatedPlatformDiscount = Math.round(
          (dto.platformDiscountAmount || 0) * itemRatio,
        );
        const allocatedShopDiscount =
          dto.shopDiscounts && dto.shopDiscounts[shopId] !== undefined
            ? dto.shopDiscounts[shopId]
            : Math.round((dto.shopDiscountAmount || 0) / shopCount);

        const totalAmount = Math.max(
          0,
          shopSubtotal +
            allocatedShippingFee -
            allocatedPlatformDiscount -
            allocatedShopDiscount,
        );

        const invoiceDateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const customInvoiceNo = `HD${invoiceDateStr}-${customOrderId.slice(-6).toUpperCase()}`;
        const shopIdempotencyKey = idempotencyBase ? `${idempotencyBase}_${shopId}` : null;

        const order = await this.prisma.$transaction(async (tx) => {
          return await tx.order.create({
            data: {
              id: customOrderId,
              invoiceNo: customInvoiceNo,
              shopId: shopId,
              checkoutGroupId: checkoutGroupId,
              idempotencyKey: shopIdempotencyKey,
              buyerId: dto.buyerId,
              buyerEmail: dto.buyerEmail,
              buyerName: dto.buyerName,
              buyerPhone: dto.buyerPhone,
              shippingAddress: dto.shippingAddress,
              totalAmount: totalAmount,
              shippingFee: allocatedShippingFee,
              paymentMethod: dto.paymentMethod,
              status: dto.paymentMethod === 'cod' ? 'PENDING' : 'PENDING_PAYMENT',
              shopDiscountAmount: allocatedShopDiscount,
              platformDiscountAmount: allocatedPlatformDiscount,
              platformShippingDiscount: allocatedShippingDiscount,
              isFreeshipXtraVoucher: orderIsFreeshipXtra,
              shopVoucherCode: dto.shopVoucherCode || null,
              platformVoucherCode: dto.platformVoucherCode || null,
              appliedVoucherIds: dto.appliedVoucherIds || null,
              ghnDistrictId: dto.ghnDistrictId || null,
              ghnWardCode: dto.ghnWardCode || null,
              commissionRate: commissionRate,
              items: {
                create: shopItems.map((item) => ({
                  productId: item.productId,
                  shopId: item.shopId,
                  name: item.name,
                  image: item.image,
                  variant: item.variant || null,
                  price: item.price,
                  originalPrice: item.originalPrice !== undefined && item.originalPrice !== null ? Number(item.originalPrice) : item.price,
                  costPrice: item.costPrice !== undefined && item.costPrice !== null ? Number(item.costPrice) : 0,
                  quantity: item.quantity,
                })),
              },
            },
            include: {
              items: true,
            },
          });
        });

        createdOrders.push(order);

        // Bắn sự kiện order.created sang Kafka bất đồng bộ sau khi lưu DB thành công
        try {
          this.kafkaClient.emit(
            'order.created',
            JSON.stringify({
              orderId: order.id,
              shopId: order.shopId,
              checkoutGroupId: order.checkoutGroupId,
              buyerId: order.buyerId,
              buyerEmail: order.buyerEmail,
              buyerName: order.buyerName,
              buyerPhone: order.buyerPhone,
              shippingAddress: order.shippingAddress,
              totalAmount: order.totalAmount,
              shippingFee: order.shippingFee,
              paymentMethod: order.paymentMethod,
              status: order.status,
              items: order.items,
              createdAt: order.createdAt,
            }),
          );
          console.log(
            `[Kafka] Published order.created event for order ${order.id}`,
          );
        } catch (e) {
          console.error('[Kafka] Failed to publish order.created event:', e);
        }
      }
      return createdOrders;
    } catch (orderError: any) {
      console.error(
        '[OrderService] Order creation failed after stock deduction. Rolling back stock & vouchers...',
        orderError,
      );
      await this.rollbackProductStock(dto.items);
      if (dto.appliedVoucherIds) {
        await this.rollbackVouchers(dto.appliedVoucherIds, checkoutGroupId, dto.buyerId);
      }

      // Xử lý race condition đồng thời (Concurrent Idempotency Violation):
      // Nếu là lỗi trùng Unique Constraint (uq_order_idempotency_key), lấy đơn hàng đã được nhánh thắng tạo và trả về
      if (
        orderError.code === 'P2002' ||
        orderError.message?.includes('uq_order_idempotency_key') ||
        orderError.message?.includes('idempotencyKey')
      ) {
        const winningOrders = await this.prisma.order.findMany({
          where: {
            OR: [
              { checkoutGroupId: checkoutGroupId },
              ...(idempotencyBase ? [{ idempotencyKey: { startsWith: `${idempotencyBase}_` } }] : []),
            ],
          },
          include: { items: true },
        });
        if (winningOrders.length > 0) {
          console.log(
            `[OrderService] Concurrent duplicate order caught via unique constraint. Seamlessly returning ${winningOrders.length} winning orders.`,
          );
          return winningOrders;
        }
      }

      throw orderError;
    }
  }

  private async notifyProductPurchase(
    items: { productId: string; quantity: number }[],
  ) {
    if (!items || items.length === 0) return;
    const productServiceUrl =
      process.env.PRODUCT_SERVICE_URL || 'http://product-service:3002';
    const url = `${productServiceUrl}/products/purchase`;
    console.log(
      `[OrderService] Notifying product-service of purchase for ${items.length} items at ${url}`,
    );
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });
      if (res.ok) {
        console.log(
          '[OrderService] Product sales and stock updated successfully',
        );
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new BadRequestException(
          errData.message || 'Không thể trừ tồn kho sản phẩm (có thể đã hết hàng)',
        );
      }
    } catch (err: any) {
      console.error(
        '[OrderService] Error calling product-service purchase endpoint:',
        err,
      );
      if (err instanceof BadRequestException) {
        throw err;
      }
      throw new BadRequestException(
        err.message || 'Lỗi khi kiểm tra và trừ tồn kho sản phẩm',
      );
    }
  }

  private async rollbackProductStock(
    items: { productId: string; quantity: number }[],
  ) {
    if (!items || items.length === 0) return;
    try {
      const productServiceUrl =
        process.env.PRODUCT_SERVICE_URL || 'http://product-service:3002';
      const url = `${productServiceUrl}/products/restock`;
      console.log(
        `[OrderService] Notifying product-service to RESTOCK for ${items.length} items at ${url}`,
      );
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        }),
      });
      if (res.ok) {
        console.log('[OrderService] Product stock successfully restored');
      } else {
        console.error('[OrderService] Product service restock error:', res.status);
      }
    } catch (err) {
      console.error(
        '[OrderService] Error calling product-service restock endpoint:',
        err,
      );
    }
  }

  async getOrdersByBuyer(buyerId: string) {
    return this.prisma.order.findMany({
      where: { buyerId },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getOrdersBySeller(shopId: string) {
    return this.prisma.order.findMany({
      where: {
        OR: [
          { shopId: shopId },
          { items: { some: { shopId: shopId } } },
        ],
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateOrderStatus(id: string, dto: UpdateOrderStatusDto) {
    const exists = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!exists) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    if (exists.status === 'CANCELLED' && dto.status !== 'CANCELLED') {
      console.warn(
        `[OrderService] Order ${id} is already CANCELLED. Rejecting status change to ${dto.status}.`,
      );
      return exists;
    }

    const updateData: any = {
      status: dto.status,
    };
    if (dto.ghnOrderCode !== undefined) {
      updateData.ghnOrderCode = dto.ghnOrderCode;
    }
    if (dto.refundReason !== undefined) {
      updateData.refundReason = dto.refundReason;
    }
    if (dto.refundDescription !== undefined) {
      updateData.refundDescription = dto.refundDescription;
    }
    if (dto.refundEmail !== undefined) {
      updateData.refundEmail = dto.refundEmail;
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        items: true,
      },
    });

    // Stock is reserved/deducted upon order creation (Shopee standard)
    // When order is CANCELLED, restore product stock & rollback vouchers
    if (dto.status === 'CANCELLED' && exists.status !== 'CANCELLED') {
      if (exists.appliedVoucherIds) {
        this.rollbackVouchers(
          exists.appliedVoucherIds,
          exists.checkoutGroupId || exists.id,
          exists.buyerId,
        );
      }
      if (exists.items && exists.items.length > 0) {
        await this.rollbackProductStock(exists.items);
      }

      // Hủy shipment và yêu cầu phân công tài xế bên delivery-service
      try {
        const deliveryServiceUrl =
          process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3008';
        await fetch(
          `${deliveryServiceUrl}/delivery/shipments/cancel-by-order/${exists.id}`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              reason:
                dto.refundReason ||
                dto.refundDescription ||
                'Đơn hàng đã được hủy',
            }),
          },
        );
        console.log(
          `[OrderService] Notified delivery-service to cancel shipment for order ${exists.id}`,
        );
      } catch (delErr) {
        console.error(
          `[OrderService] Error notifying delivery-service of cancellation for order ${exists.id}:`,
          delErr,
        );
      }

      // Nếu hủy đơn đang chờ thanh toán -> đóng giao dịch PENDING sang EXPIRED
      if (['PENDING_PAYMENT', 'UNPAID'].includes(exists.status)) {
        try {
          const paymentServiceUrl =
            process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
          await fetch(`${paymentServiceUrl}/payments/expire/${encodeURIComponent(exists.id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: dto.refundReason || 'Đơn hàng đã bị hủy' }),
          });
        } catch (expErr) {
          console.error('[OrderService] Error expiring payment transaction on cancel:', expErr);
        }
      }

      // Nếu Người bán tự hủy đơn (lỗi do Shop như hết hàng, không phải khách yêu cầu) -> cộng +1 điểm Sao Quả Tạ
      const isSellerInitiatedCancel = Boolean(
        dto.refundDescription &&
          dto.refundDescription.startsWith('Người bán hủy đơn:'),
      );
      const reasonLower = (
        dto.refundReason ||
        dto.refundDescription ||
        ''
      ).toLowerCase();
      const isBuyerRequested =
        reasonLower.includes('người mua yêu cầu') ||
        reasonLower.includes('khách yêu cầu');
      const cancelShopId = exists.shopId || exists.items?.[0]?.shopId;

      if (
        isSellerInitiatedCancel &&
        !isBuyerRequested &&
        ['PENDING', 'PROCESSING'].includes(exists.status) &&
        cancelShopId
      ) {
        try {
          const authUrl =
            process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
          await fetch(
            `${authUrl}/auth/shops/${encodeURIComponent(cancelShopId)}/penalties`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                points: 1,
                reasonType: 'SELLER_CANCEL',
                orderId: exists.id,
                description: `Người bán tự hủy đơn #${exists.id} (${dto.refundReason || 'Hết hàng / Từ chối giao'})`,
                actor: 'Hệ thống SLA ZeroMall',
              }),
            },
          );
        } catch (penErr) {
          console.error(
            `[OrderService] Failed to record SELLER_CANCEL penalty for shop ${cancelShopId}:`,
            penErr,
          );
        }
      }

      // Chỉ hoàn tiền về Ví ZeroPay nếu đơn đã thực sự thanh toán thành công (không ở trạng thái PENDING_PAYMENT/UNPAID)
      if (
        (exists.paymentMethod === 'zeropay' || exists.paymentMethod === 'sepay') &&
        !['PENDING_PAYMENT', 'UNPAID'].includes(exists.status)
      ) {
        try {
          const paymentServiceUrl =
            process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
          await fetch(`${paymentServiceUrl}/payments/refund`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: exists.id,
              buyerId: exists.buyerId,
              amount: exists.totalAmount,
            }),
          });
          console.log(
            `[OrderService] Automatically refunded ${exists.totalAmount}đ to wallet of buyer ${exists.buyerId} for cancelled order ${exists.id}`,
          );
        } catch (e) {
          console.error(
            '[OrderService] Error auto-refunding buyer on order cancellation:',
            e,
          );
        }
      }
    }

    // Chuẩn Shopee & Tự động hoàn RTO:
    // - Nếu chuyển hoàn RTO trực tiếp từ lúc đang vận chuyển / đang chuyển hoàn (khách chưa nhận/chưa mở hàng) -> tự động hoàn kho & hoàn tiền đơn trả trước.
    // - Nếu là đơn trả hàng do khách gửi về (từ DELIVERED_TO_SELLER) -> giữ nguyên quy trình chờ Shop kiểm tra (RESTOCK/SCRAP) để tránh cộng tồn kho 2 lần.
    const isRtoCompletion =
      dto.status === 'RETURNED' &&
      exists.status !== 'RETURNED' &&
      ['RETURNING', 'SHIPPED', 'SHIPPING', 'IN_TRANSIT', 'DELIVERING'].includes(
        exists.status,
      );

    if (isRtoCompletion) {
      if (exists.items && exists.items.length > 0) {
        await this.rollbackProductStock(exists.items);
      }

      if (
        (exists.paymentMethod === 'zeropay' || exists.paymentMethod === 'sepay') &&
        !['PENDING_PAYMENT', 'UNPAID'].includes(exists.status)
      ) {
        try {
          const paymentServiceUrl =
            process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
          await fetch(`${paymentServiceUrl}/payments/refund`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: exists.id,
              buyerId: exists.buyerId,
              amount: exists.totalAmount,
            }),
          });
          console.log(
            `[OrderService] Auto-refunded prepaid RTO order ${exists.id} (${exists.totalAmount}đ) to buyer ${exists.buyerId}`,
          );
        } catch (e) {
          console.error(
            `[OrderService] Error auto-refunding prepaid RTO order ${exists.id}:`,
            e,
          );
        }
      }
      console.log(
        `[OrderService] RTO completed for order ${exists.id} (${exists.status} -> RETURNED): auto-restocked inventory.`,
      );
    } else if (dto.status === 'RETURNED' && exists.status !== 'RETURNED') {
      console.log(`[OrderService] Order ${exists.id} marked as RETURNED. Stock restock is deferred to Seller decision.`);
    }

    // Bắn sự kiện order.updated sang Kafka để gửi thông báo Realtime cho Khách hàng
    try {
      this.kafkaClient.emit(
        'order.updated',
        JSON.stringify({
          orderId: updatedOrder.id,
          buyerId: updatedOrder.buyerId,
          buyerName: updatedOrder.buyerName,
          status: updatedOrder.status,
          previousStatus: exists.status,
          items: updatedOrder.items,
          updatedAt: updatedOrder.updatedAt,
        }),
      );
      console.log(
        `[Kafka] Published order.updated event for order ${updatedOrder.id} with status ${updatedOrder.status}`,
      );
    } catch (e) {
      console.error('[Kafka] Failed to publish order.updated event:', e);
    }

    if (
      (dto.status === 'DELIVERED' && exists.status !== 'DELIVERED') ||
      dto.status === 'COMPLETED'
    ) {
      const paymentServiceUrl =
        process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
      try {
        // Nhóm các item theo shopId và tính tiền Escrow chuẩn: Subtotal - ShopVoucherDiscount
        const shopItemsMap: Record<string, typeof exists.items> = {};
        for (const item of exists.items) {
          if (!shopItemsMap[item.shopId]) shopItemsMap[item.shopId] = [];
          shopItemsMap[item.shopId].push(item);
        }

        const shopCount = Object.keys(shopItemsMap).length;
        const shopDiscountPerShop =
          shopCount > 0 ? (exists.shopDiscountAmount || 0) / shopCount : 0;

        for (const [shopId, items] of Object.entries(shopItemsMap)) {
          const shopSubtotal = items.reduce(
            (sum, i) => sum + i.price * i.quantity,
            0,
          );
          const shopEscrowAmount = Math.max(
            0,
            shopSubtotal - shopDiscountPerShop,
          );

          const escrowRes = await fetch(`${paymentServiceUrl}/payments/escrow`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: exists.id,
              shopId,
              amount: shopEscrowAmount,
              commissionRate: (exists as any).commissionRate ?? 5,
            }),
          });
          if (!escrowRes.ok) {
            const errBody = await escrowRes.text().catch(() => '');
            console.error(
              `[Order] Failed to create escrow for shop ${shopId} order ${exists.id}: HTTP ${escrowRes.status} ${errBody}`,
            );
          } else {
            console.log(
              `[Order] Escrow created/verified for shop ${shopId} order ${exists.id}: ${shopEscrowAmount}đ (subtotal ${shopSubtotal}đ - shopDiscount ${shopDiscountPerShop}đ)`,
            );
          }
        }

        // Nếu chuyển sang COMPLETED (khách bấm Đã Nhận Hàng hoặc Đánh Giá SP), giải ngân ngay lập tức vào Ví Shop + ZMX Logistics + Sàn!
        if (dto.status === 'COMPLETED') {
          let freeshipFee = 0;
          try {
            const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
            for (const [shopId, items] of Object.entries(shopItemsMap)) {
              const shopRes = await fetch(`${authUrl}/auth/shops/${shopId}`);
              if (shopRes.ok) {
                const shopData: any = await shopRes.json();
                const settings =
                  typeof shopData?.shippingSettings === 'string'
                    ? JSON.parse(shopData.shippingSettings)
                    : shopData?.shippingSettings || {};
                if (settings?.hasFreeshipXtra) {
                  const rate = Number(settings.freeshipXtraRate) || 7;
                  for (const item of items) {
                    const perUnitFee = Math.min(Math.round(Number(item.price || 0) * (rate / 100)), 30000);
                    freeshipFee += perUnitFee * Number(item.quantity || 1);
                  }
                }
              }
            }
          } catch (fsErr) {
            console.warn(`[Order] Could not resolve Freeship Xtra fee for order ${exists.id}:`, fsErr);
          }

          const releasePayload = JSON.stringify({
            shippingFee: exists.shippingFee || 0,
            platformDiscountAmount: exists.platformDiscountAmount || 0,
            platformShippingDiscount: exists.platformShippingDiscount || 0,
            isFreeshipXtraVoucher: Boolean(exists.isFreeshipXtraVoucher),
            freeshipFee,
          });
          const releaseUrl = `${paymentServiceUrl}/payments/escrow/${exists.id}/release`;
          let releaseRes = await fetch(releaseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: releasePayload,
          });
          if (!releaseRes.ok) {
            const errBody = await releaseRes.text().catch(() => '');
            console.error(
              `[Order] Failed to release escrow (attempt 1) for COMPLETED order ${exists.id}: HTTP ${releaseRes.status} ${errBody}. Retrying...`,
            );
            await new Promise((resolve) => setTimeout(resolve, 500));
            releaseRes = await fetch(releaseUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: releasePayload,
            });
          }

          if (releaseRes.ok) {
            console.log(
              `[Order] Escrow released immediately for COMPLETED order ${exists.id} (ship=${exists.shippingFee}, platformDiscount=${exists.platformDiscountAmount}, shipDiscount=${exists.platformShippingDiscount}, isFSX=${exists.isFreeshipXtraVoucher}, freeshipFee=${freeshipFee})`,
            );
          } else {
            const retryErrBody = await releaseRes.text().catch(() => '');
            console.error(
              `[Order] Failed to release escrow (attempt 2) for COMPLETED order ${exists.id}: HTTP ${releaseRes.status} ${retryErrBody}. EscrowScanner will auto-reconcile.`,
            );
          }
        }
      } catch (err) {
        console.error('[Order] Error managing escrow for order:', err);
      }
    }

    return updatedOrder;
  }

  private async consumeVouchers(
    appliedVoucherIdsJson: string,
    userId?: string,
    orderId?: string,
    voucherAmounts?: Record<string, number>,
  ) {
    if (!appliedVoucherIdsJson) return;
    let voucherIds: string[] = [];
    try {
      voucherIds = JSON.parse(appliedVoucherIdsJson);
    } catch {
      voucherIds = appliedVoucherIdsJson
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (voucherIds.length === 0) return;

    const discountServiceUrl =
      process.env.DISCOUNT_SERVICE_URL || 'http://discount-service:3003';
    console.log(
      `[OrderService] Consuming ${voucherIds.length} vouchers for user ${userId}`,
    );
    const res = await fetch(`${discountServiceUrl}/discounts/use`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voucherIds, userId, orderId, voucherAmounts }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new BadRequestException(
        err.message || 'Không thể áp dụng mã giảm giá (có thể đã hết lượt hoặc hết hạn)!',
      );
    }
  }

  private async rollbackVouchers(
    appliedVoucherIdsJson: string,
    orderId?: string,
    userId?: string,
  ) {
    if (!appliedVoucherIdsJson) return;
    try {
      let voucherIds: string[] = [];
      try {
        voucherIds = JSON.parse(appliedVoucherIdsJson);
      } catch {
        voucherIds = appliedVoucherIdsJson
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      if (voucherIds.length === 0) return;

      const discountServiceUrl =
        process.env.DISCOUNT_SERVICE_URL || 'http://discount-service:3003';
      console.log(
        `[OrderService] Rolling back voucher usage for ${voucherIds.length} vouchers`,
      );
      await fetch(`${discountServiceUrl}/discounts/rollback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voucherIds, userId, orderId }),
      });
    } catch (e) {
      console.error('[OrderService] Failed to rollback voucher usage:', e);
    }
  }

  async getAllOrders() {
    return this.prisma.order.findMany({
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getOrderById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  async getOrdersByCheckoutGroup(checkoutGroupId: string) {
    return this.prisma.order.findMany({
      where: { checkoutGroupId },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async getFinancialSummary(shopId?: string, year?: number, quarter?: string, month?: number) {
    const targetYear = year || new Date().getFullYear();
    let startDate = new Date(targetYear, 0, 1);
    let endDate = new Date(targetYear + 1, 0, 1);

    if (month && month >= 1 && month <= 12) {
      startDate = new Date(targetYear, month - 1, 1);
      endDate = new Date(targetYear, month, 1);
    } else if (quarter) {
      if (quarter === 'Q1') {
        startDate = new Date(targetYear, 0, 1);
        endDate = new Date(targetYear, 3, 1);
      } else if (quarter === 'Q2') {
        startDate = new Date(targetYear, 3, 1);
        endDate = new Date(targetYear, 6, 1);
      } else if (quarter === 'Q3') {
        startDate = new Date(targetYear, 6, 1);
        endDate = new Date(targetYear, 9, 1);
      } else if (quarter === 'Q4') {
        startDate = new Date(targetYear, 9, 1);
        endDate = new Date(targetYear + 1, 0, 1);
      }
    }

    const whereClause: any = {
      createdAt: {
        gte: startDate,
        lt: endDate,
      },
    };

    if (shopId && shopId !== 'ALL') {
      whereClause.shopId = shopId;
    }

    const orders = await this.prisma.order.findMany({
      where: whereClause,
      include: {
        items: true,
      },
    });

    let totalGMV = 0;
    let totalShopDiscount = 0;
    let totalPlatformFee = 0;
    let totalNetPayout = 0;
    let totalCOGS = 0;
    let totalGrossProfit = 0;
    const totalInvoices = orders.length;
    let completedInvoices = 0;
    let cancelledInvoices = 0;

    for (const order of orders) {
      const isCancelled = ['CANCELLED', 'REFUNDED', 'RETURNED', 'RETURNING', 'PENDING', 'PENDING_PAYMENT', 'UNPAID'].includes(order.status);
      if (isCancelled) {
        cancelledInvoices++;
        continue;
      }

      completedInvoices++;
      const itemSubtotal = order.items.reduce((sum, it) => sum + (it.price || 0) * (it.quantity || 1), 0);
      const itemCOGS = order.items.reduce((sum, it) => sum + (it.costPrice || 0) * (it.quantity || 1), 0);
      const shopDiscount = order.shopDiscountAmount || 0;
      const netSubtotal = Math.max(0, itemSubtotal - shopDiscount);
      const commRate = order.commissionRate ?? 5;
      const commAmount = Math.round(netSubtotal * (commRate / 100));
      const netPayout = Math.max(0, netSubtotal - commAmount);

      totalGMV += itemSubtotal;
      totalShopDiscount += shopDiscount;
      totalPlatformFee += commAmount;
      totalNetPayout += netPayout;
      totalCOGS += itemCOGS;
      totalGrossProfit += (netPayout - itemCOGS);
    }

    return {
      period: {
        year: targetYear,
        quarter: quarter || null,
        month: month || null,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      summary: {
        totalInvoices,
        completedInvoices,
        cancelledInvoices,
        totalGMV,
        totalShopDiscount,
        totalPlatformFee,
        totalNetPayout,
        totalCOGS,
        totalGrossProfit,
      },
    };
  }
}
