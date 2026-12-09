import { Injectable, NotFoundException, BadRequestException, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { normalizeLocationText, resolveSocCodeForProvince } from './vietnam-regions';

@Injectable()
export class DeliveryService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DeliveryService.name);
  private eodTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    setTimeout(() => {
      this.autoEndOfDayCodSettlement(false).catch((err) =>
        this.logger.warn(`Auto EOD COD startup check error: ${(err as Error).message}`),
      );
    }, 3000);

    this.eodTimer = setInterval(() => {
      this.autoEndOfDayCodSettlement(false).catch((err) =>
        this.logger.warn(`Auto EOD COD interval error: ${(err as Error).message}`),
      );
    }, 15 * 60 * 1000);
  }

  onModuleDestroy() {
    if (this.eodTimer) {
      clearInterval(this.eodTimer);
      this.eodTimer = null;
    }
  }

  // 1. Tạo Shipment (Vận đơn SPX) độc lập khi Seller xác nhận giao hàng
  async createShipment(dto: {
    orderId: string;
    sellerId?: string;
    shopId?: string;
    buyerId?: string;
    buyerName?: string;
    buyerPhone?: string;
    deliveryAddress?: string;
    shippingAddress?: string;
    pickupAddressId?: string;
    declaredValue?: number;
    codAmount?: number;
    shippingFee?: number;
    totalAmount?: number;
    paymentMethod?: string;
    weight?: number;
    itemsSummary?: string;
    fragile?: boolean;
    liquid?: boolean;
  }) {
    const existing = await this.prisma.shipment.findUnique({
      where: { orderId: dto.orderId },
      include: {
        package: true,
        pickupAddress: true,
        currentHub: true,
        trackingLogs: { orderBy: { timestamp: 'desc' } },
        assignments: { include: { driver: true } },
        codTransaction: true,
      },
    });

    if (existing) {
      return existing;
    }

    const sellerId = dto.sellerId || dto.shopId || 'seller-default';
    const deliveryAddress = dto.deliveryAddress || dto.shippingAddress || '';
    const buyerId = dto.buyerId || 'buyer-default';
    const buyerName = dto.buyerName || 'Khách hàng';
    const buyerPhone = dto.buyerPhone || '0900000000';
    const declaredValue = dto.declaredValue || dto.totalAmount || 0;
    const codAmount = dto.codAmount !== undefined 
      ? dto.codAmount 
      : (dto.paymentMethod === 'cod' ? (dto.totalAmount || 0) : 0);

    let shippingFee =
      dto.shippingFee !== undefined && dto.shippingFee !== null
        ? Number(dto.shippingFee)
        : NaN;
    if (isNaN(shippingFee) || shippingFee === 0) {
      try {
        const orderServiceUrl = process.env.ORDER_SERVICE_URL || 'http://order-service:3004';
        const ordRes = await fetch(`${orderServiceUrl}/orders/${encodeURIComponent(dto.orderId)}`);
        if (ordRes.ok) {
          const ordData: any = await ordRes.json();
          shippingFee = this.resolveCarrierShippingFeeFromOrder(ordData);
        }
      } catch (ordErr) {
        this.logger.warn(`Could not resolve shippingFee from order-service for ${dto.orderId}: ${(ordErr as Error).message}`);
      }
    }
    if (isNaN(shippingFee) || shippingFee < 0) {
      shippingFee = 0;
    }

    // Tự động tìm hoặc đồng bộ địa chỉ lấy hàng của Shop từ auth-service nếu chưa có
    let pickupAddressId = dto.pickupAddressId;
    if (!pickupAddressId && sellerId) {
      let sellerAddr = await this.prisma.sellerAddress.findFirst({
        where: { sellerId },
      });

      if (!sellerAddr) {
        try {
          const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
          const shopRes = await fetch(`${authUrl}/auth/shops/${sellerId}`);
          if (shopRes.ok) {
            const shopData = await shopRes.json();
            if (shopData.pickupAddress) {
              const parsed = typeof shopData.pickupAddress === 'string'
                ? JSON.parse(shopData.pickupAddress)
                : shopData.pickupAddress;

              sellerAddr = await this.prisma.sellerAddress.create({
                data: {
                  sellerId,
                  name: shopData.name || 'Kho người bán',
                  contactName: parsed.fullName || shopData.name || 'Chủ Shop',
                  phone: parsed.phoneNumber || shopData.phoneNumber || '0900000000',
                  address: parsed.detailAddress || parsed.address || '',
                  province: parsed.province || '',
                  district: parsed.district || '',
                  ward: parsed.ward || '',
                  latitude: parsed.coordinates?.lat || null,
                  longitude: parsed.coordinates?.lng || null,
                  isDefault: true,
                },
              });
              this.logger.log(`Auto-synced SellerAddress for shop ${sellerId} from auth-service`);
            }
          }
        } catch (e) {
          this.logger.warn(`Could not fetch shop pickup address from auth-service: ${(e as Error).message}`);
        }
      }

      if (!sellerAddr) {
        sellerAddr = await this.prisma.sellerAddress.findFirst({
          where: { isDefault: true },
        });
      }

      if (sellerAddr) {
        pickupAddressId = sellerAddr.id;
      }
    }

    const now = new Date();
    const yy = String(now.getFullYear()).slice(2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const trackingNumber = `ZMX${yy}${mm}${dd}${rand}`;

    // Tìm Hub gốc tương ứng với địa chỉ lấy hàng của Shop (Ưu tiên Bưu cục phát địa phương -> Quận/Huyện -> Tỉnh/Thành)
    let originHub: any = null;
    if (pickupAddressId) {
      const pAddr = await this.prisma.sellerAddress.findUnique({ where: { id: pickupAddressId } });
      if (pAddr) {
        const cleanSellerProv = normalizeLocationText(pAddr.province);
        const cleanSellerDist = normalizeLocationText(pAddr.district);
        const sellerFullAddr = normalizeLocationText(
          [pAddr.address, pAddr.ward, pAddr.district, pAddr.province].filter(Boolean).join(', '),
        );

        const allHubs = await this.prisma.hub.findMany({ where: { status: 'ACTIVE' } });
        const orderedHubs = [...allHubs].sort((a, b) => {
          const aIsSoc = a.type === 'SORTING_CENTER' ? 1 : 0;
          const bIsSoc = b.type === 'SORTING_CENTER' ? 1 : 0;
          return aIsSoc - bIsSoc;
        });

        // 1. Ưu tiên 1: Khớp chính xác Quận/Huyện (District Geofencing)
        if (cleanSellerDist || sellerFullAddr) {
          originHub = orderedHubs.find((h) => {
            const cleanHubDist = normalizeLocationText(h.district);
            const cleanHubProv = normalizeLocationText(h.province);
            const hubName = normalizeLocationText(h.name);
            const hubAddr = normalizeLocationText(h.address);

            const provinceMatch =
              !cleanSellerProv ||
              !cleanHubProv ||
              cleanHubProv.includes(cleanSellerProv) ||
              cleanSellerProv.includes(cleanHubProv);

            if (!provinceMatch) return false;

            if (cleanSellerDist && cleanHubDist) {
              if (cleanSellerDist.includes(cleanHubDist) || cleanHubDist.includes(cleanSellerDist)) {
                return true;
              }
            }

            if (cleanSellerDist && (hubName.includes(cleanSellerDist) || hubAddr.includes(cleanSellerDist))) {
              return true;
            }

            if (cleanHubDist && sellerFullAddr.includes(cleanHubDist)) {
              return true;
            }

            return false;
          });
        }

        // 2. Ưu tiên 2: Khớp theo Tỉnh/Thành (nếu Quận chưa có Bưu cục riêng)
        if (!originHub && cleanSellerProv) {
          originHub = orderedHubs.find((h) => {
            const cleanHubProv = normalizeLocationText(h.province);
            return cleanHubProv && (cleanHubProv.includes(cleanSellerProv) || cleanSellerProv.includes(cleanHubProv));
          });
        }
      }
    }
    if (!originHub) {
      // Fallback: ưu tiên Bưu cục phát active đầu tiên trước khi fallback sang SOC
      originHub =
        (await this.prisma.hub.findFirst({
          where: { status: 'ACTIVE', type: { not: 'SORTING_CENTER' } },
        })) || (await this.prisma.hub.findFirst({ where: { status: 'ACTIVE' } }));
    }

    const shipment = await this.prisma.$transaction(async (tx) => {
      const createdShipment = await tx.shipment.create({
        data: {
          orderId: dto.orderId,
          sellerId,
          buyerId,
          trackingNumber,
          pickupAddressId: pickupAddressId || null,
          deliveryAddress,
          buyerName,
          buyerPhone,
          declaredValue,
          codAmount,
          shippingFee,
          carrierId: 'ZMX',
          status: 'CREATED',
          currentHubId: originHub?.id || null,
          package: {
            create: {
              weight: dto.weight || 0.5,
              length: 15,
              width: 10,
              height: 10,
              declaredValue,
              fragile: dto.fragile || false,
              liquid: dto.liquid || false,
              itemsSummary: dto.itemsSummary || 'Bưu kiện ZeroMall Express',
            },
          },
          trackingLogs: {
            create: {
              status: 'CREATED',
              title: 'Người bán đã tạo đơn vận chuyển',
              description: `Vận đơn ${trackingNumber} được khởi tạo thành công. Hệ thống ZeroMall Express (ZMX) đang chờ phân công tài xế lấy hàng.`,
              location: 'Kênh Người Bán ZeroMall',
            },
          },
          codTransaction: {
            create: {
              orderId: dto.orderId,
              sellerId,
              codAmount,
              status: codAmount > 0 ? 'PENDING' : 'NOT_APPLICABLE',
            },
          },
        },
        include: {
          package: true,
          trackingLogs: true,
          codTransaction: true,
        },
      });

      return createdShipment;
    });

    // Tự động gán Shipper khu vực đi lấy hàng (Auto-Dispatch Pickup Driver)
    try {
      await this.autoDispatch(shipment.id, 'PICKUP');
      this.logger.log(`Auto-dispatched pickup driver for shipment ${shipment.trackingNumber}`);
    } catch (err) {
      this.logger.error(`Failed to auto-dispatch pickup driver for shipment ${shipment.trackingNumber}: ${(err as Error).message}`);
    }

    return this.prisma.shipment.findUnique({
      where: { id: shipment.id },
      include: {
        package: true,
        pickupAddress: true,
        currentHub: true,
        assignments: { include: { driver: true } },
        trackingLogs: { orderBy: { timestamp: 'desc' } },
        codTransaction: true,
      },
    });
  }

  // Hủy Vận đơn và Hủy toàn bộ yêu cầu lấy/giao hàng khi Đơn hàng bị Hủy
  async cancelShipmentByOrderId(orderId: string, reason?: string) {
    const shipment = await this.prisma.shipment.findUnique({
      where: { orderId },
      include: { assignments: true },
    });

    if (!shipment) {
      this.logger.debug(`cancelShipmentByOrderId: No shipment found for order ${orderId}`);
      return { success: true, message: 'No shipment to cancel' };
    }

    const cancelReason = reason || 'Đơn hàng đã bị hủy';

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật shipment status -> CANCELLED
      const updatedShipment = await tx.shipment.update({
        where: { id: shipment.id },
        data: {
          status: 'CANCELLED',
        },
      });

      // 2. Hủy toàn bộ phân công của tài xế và giải phóng trạng thái tài xế
      for (const assign of shipment.assignments) {
        const remainingTasks = await tx.deliveryAssignment.count({
          where: {
            driverId: assign.driverId,
            id: { not: assign.id },
            status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] },
          },
        });
        if (remainingTasks === 0) {
          await tx.driver.update({
            where: { id: assign.driverId },
            data: { status: 'AVAILABLE' },
          });
        }
      }

      await tx.deliveryAssignment.deleteMany({
        where: { shipmentId: shipment.id },
      });

      // 3. Xóa các log điều phối / lấy hàng cũ và ghi 1 log hủy duy nhất
      await tx.shipmentTracking.deleteMany({
        where: { shipmentId: shipment.id },
      });

      await tx.shipmentTracking.create({
        data: {
          shipmentId: shipment.id,
          status: 'CANCELLED',
          title: 'Đơn hàng đã bị hủy',
          description: `Đơn hàng đã bị hủy (${cancelReason}). Toàn bộ yêu cầu vận chuyển và điều phối tài xế đã được xóa khỏi hệ thống.`,
          location: 'Hệ thống ZeroMall Express (ZMX)',
        },
      });

      // 4. Hủy giao dịch COD nếu có
      await tx.codTransaction.updateMany({
        where: { shipmentId: shipment.id, status: { not: 'SETTLED' } },
        data: { status: 'CANCELLED' },
      });

      // 5. Hủy yêu cầu trả hàng Return liên quan nếu có
      await tx.return.updateMany({
        where: { shipmentId: shipment.id, status: { notIn: ['COMPLETED', 'CANCELLED', 'REJECTED'] } },
        data: { status: 'CANCELLED' },
      });

      return updatedShipment;
    });

    this.logger.log(`Successfully cancelled shipment and driver tasks for order ${orderId}`);
    return { success: true, message: 'Shipment and driver assignments cancelled', shipment: result };
  }

  // 2. Tra cứu danh sách vận đơn (hỗ trợ lọc theo sellerId, driverId, status)
  async getShipments(query: { sellerId?: string; status?: string; search?: string }) {
    const where: any = {};
    if (query.sellerId) where.sellerId = query.sellerId;
    if (query.status && query.status !== 'ALL') where.status = query.status;
    if (query.search) {
      where.OR = [
        { trackingNumber: { contains: query.search, mode: 'insensitive' } },
        { orderId: { contains: query.search, mode: 'insensitive' } },
        { buyerName: { contains: query.search, mode: 'insensitive' } },
        { buyerPhone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const shipments = await this.prisma.shipment.findMany({
      where,
      include: {
        package: true,
        pickupAddress: true,
        currentHub: true,
        assignments: {
          include: { driver: true },
          orderBy: { assignedAt: 'desc' },
        },
        trackingLogs: {
          orderBy: { timestamp: 'desc' },
        },
        codTransaction: true,
        attempts: {
          orderBy: { attemptNumber: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Tự động phân tích và gắn địa chỉ kho thực tế của Shop nếu shipment chưa được link pickupAddress
    for (const s of shipments) {
      if (!s.pickupAddress && s.sellerId) {
        let sellerAddr = await this.prisma.sellerAddress.findFirst({
          where: { sellerId: s.sellerId },
        });

        if (!sellerAddr) {
          try {
            const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
            const shopRes = await fetch(`${authUrl}/auth/shops/${s.sellerId}`);
            if (shopRes.ok) {
              const shopData = await shopRes.json();
              if (shopData.pickupAddress) {
                const parsed = typeof shopData.pickupAddress === 'string'
                  ? JSON.parse(shopData.pickupAddress)
                  : shopData.pickupAddress;

                sellerAddr = await this.prisma.sellerAddress.create({
                  data: {
                    sellerId: s.sellerId,
                    name: shopData.name || 'Kho người bán',
                    contactName: parsed.fullName || shopData.name || 'Chủ Shop',
                    phone: parsed.phoneNumber || shopData.phoneNumber || '0900000000',
                    address: parsed.detailAddress || parsed.address || '',
                    province: parsed.province || '',
                    district: parsed.district || '',
                    ward: parsed.ward || '',
                    latitude: parsed.coordinates?.lat || null,
                    longitude: parsed.coordinates?.lng || null,
                    isDefault: true,
                  },
                });
              }
            }
          } catch (e) {
            console.warn('[SPX-Logistics] Could not auto-sync shop address in getShipments:', e);
          }
        }

        if (sellerAddr) {
          (s as any).pickupAddress = sellerAddr;
          this.prisma.shipment.update({
            where: { id: s.id },
            data: { pickupAddressId: sellerAddr.id },
          }).catch(() => {});
        }
      }
    }

    return shipments;
  }

  // 3. Tra cứu timeline vận đơn theo orderId hoặc trackingNumber (cho Buyer & Seller)
  async getTracking(identifier: string) {
    const shipment = await this.prisma.shipment.findFirst({
      where: {
        OR: [
          { orderId: identifier },
          { trackingNumber: identifier },
        ],
      },
      include: {
        package: true,
        pickupAddress: true,
        currentHub: true,
        assignments: {
          include: { driver: true },
          orderBy: { assignedAt: 'desc' },
        },
        trackingLogs: {
          orderBy: { timestamp: 'desc' },
        },
        codTransaction: true,
        attempts: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!shipment) {
      // Auto-fallback: Tự động khởi tạo shipment nếu chưa có VÀ đơn hàng không bị hủy
      try {
        const orderRes = await fetch(`http://order-service:3004/orders/${identifier}`);
        if (orderRes.ok) {
          const ord = await orderRes.json();
          if (ord.status === 'CANCELLED') {
            return {
              orderId: ord.id,
              status: 'CANCELLED',
              trackingLogs: [{
                status: 'CANCELLED',
                title: 'Đơn hàng đã bị hủy',
                description: 'Đơn hàng đã được hủy. Yêu cầu vận chuyển và điều phối tài xế đã được xóa khỏi hệ thống.',
                timestamp: ord.updatedAt || ord.createdAt,
              }],
            };
          }
          // Tuyệt đối không tự tạo vận đơn hay điều phối tài xế khi Shop chưa xác nhận & bàn giao cho ĐVVC
          if (['PENDING_PAYMENT', 'UNPAID', 'PENDING', 'PROCESSING', 'CONFIRMED'].includes(ord.status)) {
            return {
              orderId: ord.id,
              status: 'WAITING_SELLER_HANDOVER',
              trackingNumber: null,
              trackingLogs: [],
            };
          }
          const itemsSummary = ord.items?.map((i: any) => `${i.name} x${i.quantity}`).join(', ');
          return this.createShipment({
            orderId: ord.id,
            sellerId: ord.items[0]?.shopId || 'seller-default',
            buyerId: ord.buyerId,
            buyerName: ord.buyerName,
            buyerPhone: ord.buyerPhone,
            deliveryAddress: ord.shippingAddress,
            codAmount: ord.paymentMethod === 'cod' ? ord.totalAmount : 0,
            declaredValue: ord.totalAmount,
            shippingFee: this.resolveCarrierShippingFeeFromOrder(ord),
            itemsSummary,
          });
        }
      } catch (e) {
        console.error('Error auto-creating shipment for tracking:', e);
      }
      throw new NotFoundException(`Không tìm thấy thông tin vận đơn cho mã ${identifier}`);
    }

    return shipment;
  }

  // 4.1. Tự Động Định Tuyến & Gán Shipper Khu Vực (Auto-Dispatch by Area & Geofencing)
  async autoDispatch(shipmentId: string, type: 'PICKUP' | 'DELIVERY') {
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: { pickupAddress: true, currentHub: true },
    });

    if (!shipment) throw new NotFoundException('Không tìm thấy Vận đơn');
    if (shipment.status === 'CANCELLED') {
      this.logger.debug(`autoDispatch: Shipment ${shipmentId} is CANCELLED. Skipping auto-dispatch.`);
      return { success: false, message: 'Shipment is cancelled' };
    }

    // Trích xuất thông tin địa lý có cấu trúc từ pickupAddress (SellerAddress) hoặc deliveryAddress
    // Ưu tiên dùng province/district có cấu trúc thay vì match chuỗi address thô
    let targetProvince = '';
    let targetDistrict = '';
    let targetFullAddress = '';

    if (type === 'PICKUP' && shipment.pickupAddress) {
      targetProvince = shipment.pickupAddress.province || '';
      targetDistrict = shipment.pickupAddress.district || '';
      // Ghép đầy đủ các trường có cấu trúc để tăng khả năng match
      targetFullAddress = [
        shipment.pickupAddress.address,
        shipment.pickupAddress.ward,
        shipment.pickupAddress.district,
        shipment.pickupAddress.province,
      ].filter(Boolean).join(', ');
    } else {
      targetFullAddress = shipment.deliveryAddress || '';
    }

    // Nếu không có thông tin gì, log cảnh báo
    if (!targetProvince && !targetFullAddress) {
      console.warn(`[SPX-Logistics] autoDispatch: Shipment ${shipmentId} has no address info for ${type}`);
    }

    const lowerProvince = normalizeLocationText(targetProvince);
    const lowerDistrict = normalizeLocationText(targetDistrict);
    const lowerFullAddr = normalizeLocationText(targetFullAddress);

    // Tìm Driver khả dụng: CHỈ CHỌN TÀI XẾ ĐANG ONLINE / AVAILABLE (ĐÃ ĐIỂM DANH VÀO CA)
    // Tuyệt đối không chọn tài xế OFFLINE hoặc chưa vào ca làm việc
    const allDrivers = await this.prisma.driver.findMany({
      where: { status: { in: ['AVAILABLE', 'ONLINE'] } },
      include: { hub: true },
    });

    let matchedDriver: any = null;

    if (allDrivers.length > 0) {
      const allDriverIds = allDrivers.map((d) => d.id);

      // 4.1.1. Tối ưu triệt để theo chuẩn Postgres Architect (data-n-plus-one.md):
      // Gom toàn bộ N câu query tính Hạn Mức COD thành 1 câu truy vấn gộp duy nhất (Single Batch Query)
      const heldCodRows: Array<{ driverId: string; heldCod: string | number }> = await this.prisma.$queryRaw`
        SELECT 
          a."driverId", 
          COALESCE(SUM(s."codAmount"), 0) AS "heldCod"
        FROM delivery."DeliveryAssignment" a
        JOIN delivery."Shipment" s ON s.id = a."shipmentId"
        JOIN delivery."CodTransaction" c ON c."shipmentId" = s.id
        WHERE a."driverId" = ANY(${allDriverIds})
          AND a.type = 'DELIVERY'
          AND s.status = 'DELIVERED'
          AND c.status = 'COLLECTED'
        GROUP BY a."driverId"
      `;

      const heldCodMap = new Map<string, number>();
      for (const row of heldCodRows) {
        heldCodMap.set(row.driverId, Number(row.heldCod) || 0);
      }

      const activeDrivers = allDrivers.map((d) => {
        const heldCod = heldCodMap.get(d.id) || 0;
        return { ...d, heldCod, isBlocked: heldCod >= 10000000 };
      });

      // === MATCHING STRATEGY (Chuẩn Logistics Sàn TMĐT) ===
      // 1. Sắp xếp ưu tiên: Shipper nội thành (Xe máy/Van) trước Xe tải đường dài (TRUCK)
      // 2. Ưu tiên khớp chính xác Quận/Huyện (assignedDistrict / operatingArea)
      // 3. Sau đó khớp Tỉnh/Thành (assignedProvince / hub.province)
      // 4. Cân bằng tải cho tài xế có ít đơn đang nhận nhất
      const eligible = activeDrivers.filter((d) => !d.isBlocked);
      if (eligible.length > 0) {
        const eligibleDriverIds = eligible.map((d) => d.id);

        // Tối ưu chuẩn data-n-plus-one.md: Gom toàn bộ N câu query đếm tải thành 1 câu GROUP BY duy nhất
        const activeCountRows: Array<{ driverId: string; activeCount: string | number }> = await this.prisma.$queryRaw`
          SELECT 
            "driverId", 
            COUNT(id)::int AS "activeCount"
          FROM delivery."DeliveryAssignment"
          WHERE "driverId" = ANY(${eligibleDriverIds})
            AND status IN ('ASSIGNED', 'IN_PROGRESS')
          GROUP BY "driverId"
        `;

        const activeCountMap = new Map<string, number>();
        for (const row of activeCountRows) {
          activeCountMap.set(row.driverId, Number(row.activeCount) || 0);
        }

        const driversWithLoad = eligible.map((d) => ({
          ...d,
          activeCount: activeCountMap.get(d.id) || 0,
        }));

        // Sắp xếp: Ưu tiên xe máy/van (vehicleType != 'TRUCK') lên trước, sau đó sắp theo số đơn active tăng dần
        const sortedDrivers = driversWithLoad.sort((a, b) => {
          const aIsTruck = a.vehicleType === 'TRUCK' ? 1 : 0;
          const bIsTruck = b.vehicleType === 'TRUCK' ? 1 : 0;
          if (aIsTruck !== bIsTruck) return aIsTruck - bIsTruck;
          return a.activeCount - b.activeCount;
        });

        const hasWholeTerm = (haystack: string, needle: string): boolean => {
          if (!haystack || !needle || needle.length < 3) return false;
          const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(haystack);
        };

        const provTarget = lowerProvince || lowerFullAddr;
        const isDriverInTargetProvince = (d: any): boolean => {
          if (!provTarget) return false;
          const driverProvince = normalizeLocationText(d.assignedProvince);
          const hubProvince = normalizeLocationText(d.hub?.province);
          return (
            (Boolean(driverProvince) &&
              (hasWholeTerm(provTarget, driverProvince) ||
                (Boolean(lowerProvince) && hasWholeTerm(driverProvince, lowerProvince)))) ||
            (Boolean(hubProvince) &&
              (hasWholeTerm(provTarget, hubProvince) ||
                (Boolean(lowerProvince) && hasWholeTerm(hubProvince, lowerProvince))))
          );
        };

        // Bắt buộc lọc theo cùng Tỉnh/Thành trước khi khớp Quận/Huyện để không bao giờ gán nhầm tài xế tỉnh khác
        const sameProvinceDrivers = provTarget ? sortedDrivers.filter(isDriverInTargetProvince) : [];
        const searchPool = sameProvinceDrivers.length > 0 ? sameProvinceDrivers : lowerProvince ? [] : sortedDrivers;

        // Priority 1: Khớp chính xác theo Quận/Huyện (district có cấu trúc)
        if (lowerDistrict && searchPool.length > 0) {
          matchedDriver = searchPool.find((d) => {
            const driverDistrict = normalizeLocationText(d.assignedDistrict);
            if (driverDistrict && (hasWholeTerm(lowerDistrict, driverDistrict) || hasWholeTerm(driverDistrict, lowerDistrict))) {
              return true;
            }
            if (d.operatingArea) {
              const areas = d.operatingArea.split(',');
              if (
                areas.some((a) => {
                  const areaNorm = normalizeLocationText(a);
                  return areaNorm && (hasWholeTerm(lowerDistrict, areaNorm) || hasWholeTerm(areaNorm, lowerDistrict));
                })
              ) {
                return true;
              }
            }
            return false;
          });
        }

        // Priority 2: Khớp theo chuỗi địa chỉ đầy đủ (fullAddress text search)
        if (!matchedDriver && lowerFullAddr && searchPool.length > 0) {
          matchedDriver = searchPool.find((d) => {
            const driverDistrict = normalizeLocationText(d.assignedDistrict);
            if (driverDistrict && hasWholeTerm(lowerFullAddr, driverDistrict)) return true;
            if (d.operatingArea) {
              const areas = d.operatingArea.split(',');
              if (
                areas.some((a) => {
                  const areaNorm = normalizeLocationText(a);
                  return areaNorm && hasWholeTerm(lowerFullAddr, areaNorm);
                })
              ) {
                return true;
              }
            }
            return false;
          });
        }

        // Priority 3: Khớp theo Tỉnh/Thành (province có cấu trúc hoặc trong fullAddress)
        if (!matchedDriver && provTarget && sameProvinceDrivers.length > 0) {
          matchedDriver = sameProvinceDrivers[0];
        }

        // Priority 4: Khớp Hub cùng tỉnh/thành
        if (!matchedDriver && provTarget && searchPool.length > 0) {
          matchedDriver = searchPool.find((d) => {
            const hubProvince = normalizeLocationText(d.hub?.province);
            return hubProvince && (hubProvince === lowerProvince || hasWholeTerm(provTarget, hubProvince));
          });
        }
    }
  }

    // NẾU KHÔNG CÓ TÀI XẾ ONLINE PHÙ HỢP TRONG KHU VỰC:
    // Tuyệt đối KHÔNG gán cho tài xế OFFLINE! Đơn hàng được đưa vào Hàng Đợi Bưu Cục (WAITING_PICKUP)
    if (!matchedDriver) {
      this.logger.log(`autoDispatch: Không có tài xế ONLINE trong khu vực (tỉnh="${targetProvince}"). Đơn hàng ${shipment.trackingNumber} đưa vào Hàng Đợi Bưu Cục.`);

      await this.prisma.shipment.update({
        where: { id: shipmentId },
        data: { status: 'WAITING_PICKUP' },
      });

      const hubName = shipment.currentHub?.name || 'Bưu cục khu vực';
      await this.prisma.shipmentTracking.create({
        data: {
          shipmentId,
          status: 'WAITING_PICKUP',
          title: 'Đang trong Hàng Đợi Bưu Cục',
          description: `Đơn hàng đang chờ tại ${hubName}. Hiện chưa có tài xế trong ca làm việc tại khu vực này. Hệ thống sẽ tự động gán ngay khi tài xế điểm danh vào ca.`,
          location: hubName,
        },
      });

      return {
        success: true,
        queued: true,
        status: 'WAITING_PICKUP',
        message: `Đơn hàng đã được lưu vào Hàng Đợi Bưu Cục (${hubName}), chờ tài xế điểm danh vào ca.`,
      };
    }

    this.logger.log(`autoDispatch: Matched driver ${matchedDriver.name} (${matchedDriver.id}) for ${type} shipment ${shipmentId} | Target: province="${targetProvince}", district="${targetDistrict}" | Driver: assignedProvince="${matchedDriver.assignedProvince}", hub="${matchedDriver.hub?.name}"`);

    return this.assignDriver(shipmentId, matchedDriver.id, type);
  }

  // 4.1.2. Nộp Tiền COD Về Bưu Cục Cuối Ngày (Driver Remittance)
  async remitDriverCod(driverId: string, amount: number, paymentMethod: 'CASH' | 'BANK_TRANSFER', proof?: string) {
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId }, include: { hub: true } });
    if (!driver) throw new NotFoundException('Không tìm thấy tài xế');

    // Chuyển toàn bộ các giao dịch COD của tài xế này sang trạng thái HUB_HOLDING (tiền đã vào két Bưu cục HUD, chờ HUD nộp về Sàn)
    const assignments = await this.prisma.deliveryAssignment.findMany({
      where: { driverId, type: 'DELIVERY' },
      include: { shipment: true },
    });

    const shipmentIds = assignments.map((a) => a.shipmentId);

    await this.prisma.codTransaction.updateMany({
      where: {
        shipmentId: { in: shipmentIds },
        status: 'COLLECTED',
      },
      data: {
        status: 'HUB_HOLDING',
      },
    });

    // Mở khóa lại trạng thái AVAILABLE cho tài xế nếu trước đó bị khóa
    await this.prisma.driver.update({
      where: { id: driverId },
      data: { status: 'AVAILABLE' },
    });

    return {
      success: true,
      message: `Tài xế ${driver.name} đã nộp thành công ${amount.toLocaleString('vi-VN')}đ tiền COD về két ${driver.hub?.name || 'Bưu cục'} (${paymentMethod === 'CASH' ? 'Tiền mặt' : 'Chuyển khoản'}).`,
      remittedAt: new Date(),
    };
  }

  // 4.1.3. Bưu Cục HUD Chốt Két Nộp Tiền COD Về Admin / Sàn
  async settleHubCod(hubId: string, shipmentIds?: string[]) {
    const hub = await this.prisma.hub.findUnique({ where: { id: hubId } });
    if (!hub) throw new NotFoundException('Không tìm thấy Bưu cục');

    let targetShipmentIds = Array.isArray(shipmentIds) ? shipmentIds.filter(Boolean) : [];
    if (targetShipmentIds.length === 0) {
      const hubDrivers = await this.prisma.driver.findMany({
        where: { hubId },
        select: { id: true },
      });
      const driverIds = hubDrivers.map((d) => d.id);
      const shipments = await this.prisma.shipment.findMany({
        where: {
          OR: [
            { currentHubId: hubId },
            ...(driverIds.length > 0
              ? [{ assignments: { some: { driverId: { in: driverIds }, type: 'DELIVERY' } } }]
              : []),
          ],
        },
        select: { id: true },
      });
      targetShipmentIds = shipments.map((s) => s.id);
    }

    if (targetShipmentIds.length === 0) {
      return { success: true, settledCount: 0, totalAmount: 0, settledAt: new Date() };
    }

    const pendingTxs = await this.prisma.codTransaction.findMany({
      where: {
        shipmentId: { in: targetShipmentIds },
        status: { in: ['COLLECTED', 'HUB_HOLDING'] },
      },
    });

    const settledAt = new Date();
    const totalAmount = pendingTxs.reduce((sum, t) => sum + Number(t.collectedAmount || t.codAmount || 0), 0);

    if (pendingTxs.length > 0) {
      await this.prisma.codTransaction.updateMany({
        where: { id: { in: pendingTxs.map((t) => t.id) } },
        data: {
          status: 'SETTLED',
          settledAt,
        },
      });
    }

    return {
      success: true,
      hubId,
      hubName: hub.name,
      settledCount: pendingTxs.length,
      totalAmount,
      settledAt,
    };
  }

  // 4.1.4. Tự động bàn giao COD cuối ngày: Shipper (COLLECTED) -> Hub (HUB_HOLDING) -> Sàn (SETTLED)
  async autoEndOfDayCodSettlement(includeToday = false) {
    const now = new Date();
    let cutoffDate: Date;

    if (includeToday) {
      cutoffDate = new Date(now.getTime() + 1000);
    } else {
      const vnOffsetMs = 7 * 60 * 60 * 1000;
      const vnNow = new Date(now.getTime() + vnOffsetMs);
      cutoffDate = new Date(
        Date.UTC(vnNow.getUTCFullYear(), vnNow.getUTCMonth(), vnNow.getUTCDate()) - vnOffsetMs,
      );
    }

    const toHubTxs = await this.prisma.codTransaction.findMany({
      where: {
        status: 'COLLECTED',
        OR: [
          { collectedAt: { lt: cutoffDate } },
          { collectedAt: null, createdAt: { lt: cutoffDate } },
        ],
      },
    });

    let remittedAmount = 0;
    if (toHubTxs.length > 0) {
      remittedAmount = toHubTxs.reduce(
        (sum, t) => sum + Number(t.collectedAmount || t.codAmount || 0),
        0,
      );
      await this.prisma.codTransaction.updateMany({
        where: { id: { in: toHubTxs.map((t) => t.id) } },
        data: { status: 'HUB_HOLDING' },
      });
      for (const tx of toHubTxs.filter((t) => !t.collectedAt)) {
        await this.prisma.codTransaction.update({
          where: { id: tx.id },
          data: { collectedAt: tx.createdAt },
        });
      }
      this.logger.log(
        `[Auto-EOD COD] Đã tự động bàn giao ${toHubTxs.length} đơn COD (${remittedAmount.toLocaleString('vi-VN')}đ) từ Shipper về két Hub.`,
      );
    }

    const toPlatformTxs = await this.prisma.codTransaction.findMany({
      where: {
        status: 'HUB_HOLDING',
        OR: [
          { collectedAt: { lt: cutoffDate } },
          { collectedAt: null, createdAt: { lt: cutoffDate } },
        ],
      },
    });

    let settledAmount = 0;
    if (toPlatformTxs.length > 0) {
      settledAmount = toPlatformTxs.reduce(
        (sum, t) => sum + Number(t.collectedAmount || t.codAmount || 0),
        0,
      );
      await this.prisma.codTransaction.updateMany({
        where: { id: { in: toPlatformTxs.map((t) => t.id) } },
        data: {
          status: 'SETTLED',
          settledAt: now,
        },
      });
      this.logger.log(
        `[Auto-EOD COD] Đã tự động chốt két ${toPlatformTxs.length} đơn COD (${settledAmount.toLocaleString('vi-VN')}đ) từ Hub về Sàn.`,
      );
    }

    return {
      success: true,
      includeToday,
      cutoffDate,
      remittedToHubCount: toHubTxs.length,
      remittedAmount,
      settledToPlatformCount: toPlatformTxs.length,
      settledAmount,
      executedAt: now,
    };
  }

  /**
   * Thống kê tổng hợp trạng thái tiền thu hộ COD trên toàn hệ thống (dùng cho Đối soát Thanh khoản Admin).
   */
  async getCodSummary() {
    const groups = await this.prisma.codTransaction.groupBy({
      by: ['status'],
      _sum: {
        codAmount: true,
        collectedAmount: true,
      },
      _count: {
        _all: true,
      },
    });

    let driverHoldingCod = 0;
    let driverHoldingCount = 0;
    let hubHoldingCod = 0;
    let hubHoldingCount = 0;
    let settledCodTotal = 0;
    let settledCount = 0;
    let pendingCodTotal = 0;
    let pendingCount = 0;
    let cancelledCodTotal = 0;
    let cancelledCount = 0;

    for (const g of groups) {
      const codSum = Number(g._sum?.codAmount || 0);
      const collectedSum = Number(g._sum?.collectedAmount || 0);
      const effectiveCollected = collectedSum > 0 ? collectedSum : codSum;
      const cnt = Number(g._count?._all || 0);

      switch (g.status) {
        case 'COLLECTED':
          driverHoldingCod += effectiveCollected;
          driverHoldingCount += cnt;
          break;
        case 'HUB_HOLDING':
          hubHoldingCod += effectiveCollected;
          hubHoldingCount += cnt;
          break;
        case 'SETTLED':
          settledCodTotal += effectiveCollected;
          settledCount += cnt;
          break;
        case 'PENDING':
          pendingCodTotal += codSum;
          pendingCount += cnt;
          break;
        case 'CANCELLED':
          cancelledCodTotal += codSum;
          cancelledCount += cnt;
          break;
      }
    }

    return {
      driverHoldingCod: Math.round(driverHoldingCod),
      driverHoldingCount,
      hubHoldingCod: Math.round(hubHoldingCod),
      hubHoldingCount,
      unsettledCodTotal: Math.round(driverHoldingCod + hubHoldingCod),
      settledCodTotal: Math.round(settledCodTotal),
      settledCount,
      pendingCodTotal: Math.round(pendingCodTotal),
      pendingCount,
      cancelledCodTotal: Math.round(cancelledCodTotal),
      cancelledCount,
      updatedAt: new Date().toISOString(),
    };
  }

  // 4. Gán Tài xế (Driver Assignment: PICKUP hoặc DELIVERY)
  async assignDriver(shipmentId: string, driverId: string, type: 'PICKUP' | 'DELIVERY') {
    const shipment = await this.prisma.shipment.findUnique({ where: { id: shipmentId } });
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId }, include: { hub: true } });

    if (!shipment || !driver) {
      throw new NotFoundException('Không tìm thấy Vận đơn hoặc Tài xế');
    }

    if (shipment.status === 'CANCELLED') {
      throw new BadRequestException('Không thể gán tài xế cho vận đơn đã bị hủy');
    }

    const nextStatus = type === 'PICKUP' ? 'PICKUP_ASSIGNED' : 'DELIVERY_ASSIGNED';
    const title = type === 'PICKUP' ? 'Đã điều phối tài xế lấy hàng' : 'Đã phân công Shipper giao hàng';
    const desc = type === 'PICKUP'
      ? `Tài xế ${driver.name} (SĐT: ${driver.phone} - Xe: ${driver.vehicleNumber} - Tuyến: ${driver.operatingArea || 'Khu vực phụ trách'}) đang trên đường đến địa chỉ người bán để lấy kiện hàng.`
      : `Bưu cục ${driver.hub?.name || ''} đã phân tuyến cho Shipper ${driver.name} (SĐT: ${driver.phone} - Xe: ${driver.vehicleNumber} - Tuyến: ${driver.operatingArea || 'Khu vực phụ trách'}). Bưu kiện đang ở kệ phân tuyến tại bưu cục, chờ Shipper quét nhận lên xe.`;

    const result = await this.prisma.$transaction(async (tx) => {
      await tx.deliveryAssignment.create({
        data: {
          shipmentId,
          driverId,
          type,
          status: 'ASSIGNED',
        },
      });

      const updateData: any = {
        status: nextStatus,
        trackingLogs: {
          create: {
            status: nextStatus,
            driverId,
            title,
            description: desc,
            location: `${driver.name} (${driver.vehicleNumber})`,
          },
        },
      };

      if (type === 'PICKUP' && driver.hubId) {
        updateData.currentHubId = driver.hubId;
      }

      const updated = await tx.shipment.update({
        where: { id: shipmentId },
        data: updateData,
        include: {
          trackingLogs: { orderBy: { timestamp: 'desc' } },
          assignments: { include: { driver: true } },
        },
      });

      return updated;
    });

    return result;
  }

  // 5. Cập nhật trạng thái chuyển chặng (State Machine Chặt Chẽ)
  async updateStatus(shipmentId: string, dto: {
    status: string;
    hubId?: string;
    driverId?: string;
    note?: string;
    failureReason?: string;
    proofImage?: string;
    truckNumber?: string;
    truckDriver?: string;
    truckDriverPhone?: string;
    sealNumber?: string;
    targetHubId?: string;
  }) {
    const MAX_DELIVERY_ATTEMPTS = 3;
    const shipment = await this.prisma.shipment.findUnique({
      where: { id: shipmentId },
      include: {
        currentHub: true,
        pickupAddress: true,
        assignments: { orderBy: { assignedAt: 'desc' } },
      },
    });

    if (!shipment) {
      throw new NotFoundException('Không tìm thấy vận đơn');
    }

    if (
      dto.status === 'DELIVERY_FAILED' &&
      ['DELIVERED', 'RETURNED', 'CANCELLED'].includes(shipment.status)
    ) {
      throw new BadRequestException(
        'Vận đơn đã kết thúc, không thể ghi nhận giao thất bại',
      );
    }

    const isLinehaulDiscrepancy = Boolean(
      dto.note && dto.note.includes('BẤT THƯỜNG ĐỐI SOÁT CHUYẾN XE'),
    );
    const isDeliveryFailAttempt =
      dto.status === 'DELIVERY_FAILED' && !isLinehaulDiscrepancy;
    const prevAttemptsCount = await this.prisma.deliveryAttempt.count({
      where: { shipmentId },
    });
    const nextAttemptNumber = prevAttemptsCount + 1;
    const shouldTriggerAutoRto =
      isDeliveryFailAttempt && nextAttemptNumber >= MAX_DELIVERY_ATTEMPTS;

    let title = '';
    let desc = '';
    let location = shipment.currentHub?.name || 'Trạm trung chuyển SPX';

    switch (dto.status) {
      case 'PICKED_UP':
        title = 'Tài xế đã lấy hàng thành công';
        desc = 'Kiện hàng đã được tài xế tiếp nhận từ người bán và đang trên đường nhập kho xuất phát.';
        location = 'Kho người bán';
        break;
      case 'AT_ORIGIN_HUB':
        title = 'Đơn hàng đã đến kho xuất phát';
        desc = `Bưu kiện đã nhập kho ${location}. Đang chuẩn bị quét mã vạch và phân loại.`;
        break;
      case 'SORTING':
        title = 'Đang phân loại bưu kiện';
        desc = `Bưu kiện đang được máy phân loại tự động điều hướng sang tuyến xe tải liên tỉnh.`;
        break;
      case 'IN_TRANSIT':
        title = 'Đang vận chuyển liên tỉnh (Xe tải trung chuyển)';
        if (dto.truckNumber) {
          const sealPart = dto.sealNumber ? ` • Niêm phong Seal: [${dto.sealNumber}]` : '';
          const driverPart = dto.truckDriver ? ` • Bác tài: ${dto.truckDriver}${dto.truckDriverPhone ? ` (${dto.truckDriverPhone})` : ''}` : '';
          let destDesc = 'đến bưu cục đích';
          if (dto.targetHubId) {
            const destHub = await this.prisma.hub.findUnique({ where: { id: dto.targetHubId } });
            if (destHub) {
              destDesc = `đến ${destHub.name}`;
            }
          }
          desc = `Bưu kiện đã được xếp lên Xe tải Linehaul [${dto.truckNumber}]${driverPart}${sealPart}. Xe đang vận chuyển trên tuyến liên tỉnh ${destDesc}.`;
          location = `Xe tải ${dto.truckNumber}`;
        } else {
          desc = dto.note || `Bưu kiện đã rời kho xuất phát và đang trên xe tải trung chuyển đến Bưu cục phát hàng địa phương.`;
          location = 'Xe trung chuyển SPX';
        }
        break;
      case 'AT_DESTINATION_HUB':
        title = 'Đã đến bưu cục phát hàng địa phương';
        desc = `Bưu kiện đã đến bưu cục khu vực người nhận và sẵn sàng phân chia tuyến phát cho shipper.`;
        break;
      case 'DELIVERY_ASSIGNED':
        title = 'Đã phân công Shipper giao hàng';
        desc = `Bưu kiện đã được phân tuyến cho Shipper phụ trách tại bưu cục. Bưu kiện đang chờ Shipper quét nhận lên xe để xuất kho đi phát.`;
        break;
      case 'OUT_FOR_DELIVERY':
        if (shipment.status === 'DELIVERY_FAILED' && prevAttemptsCount > 0) {
          title = `Shipper xuất kho giao lại (Lần ${prevAttemptsCount + 1}/${MAX_DELIVERY_ATTEMPTS})`;
          desc = `Shipper đã nhận lại bưu kiện tại bưu cục để phát lại lần ${prevAttemptsCount + 1}/${MAX_DELIVERY_ATTEMPTS}. Vui lòng chú ý điện thoại.`;
        } else {
          title = 'Shipper đã quét xuất kho & đang giao đến bạn';
          desc = `Shipper đã nhận bưu kiện rời bưu cục và đang di chuyển đến địa chỉ của bạn. Vui lòng chú ý điện thoại.`;
        }
        break;
      case 'DELIVERED':
        title = 'Giao hàng thành công';
        desc = shipment.codAmount > 0
          ? `Giao hàng thành công. Tài xế đã thu COD: ${shipment.codAmount.toLocaleString('vi-VN')}đ. Khách hàng đã ký nhận.`
          : 'Giao hàng thành công. Người nhận đã nhận đầy đủ bưu phẩm.';
        location = shipment.deliveryAddress;
        break;
      case 'DELIVERY_FAILED':
        if (isLinehaulDiscrepancy) {
          title = 'Ghi nhận bất thường đối soát tuyến Linehaul';
          desc = dto.note || dto.failureReason || 'Bất thường đối soát chuyến xe trung chuyển.';
        } else {
          const failReasonText = dto.failureReason || 'Khách không nghe máy';
          title = `Giao hàng không thành công (Lần ${nextAttemptNumber}/${MAX_DELIVERY_ATTEMPTS})`;
          desc = shouldTriggerAutoRto
            ? `Lý do: ${failReasonText}. Đã đạt giới hạn ${MAX_DELIVERY_ATTEMPTS}/${MAX_DELIVERY_ATTEMPTS} lần giao thất bại — hệ thống kích hoạt tự động chuyển hoàn về kho Người bán (RTO).`
            : `Lý do: ${failReasonText}. Bưu kiện lưu tại bưu cục, còn ${MAX_DELIVERY_ATTEMPTS - nextAttemptNumber} lần phát lại trước khi tự động chuyển hoàn về Shop.`;
        }
        break;
      case 'RETURNING':
        title = 'Đơn hàng đang chuyển hoàn về Người Bán';
        desc = dto.note || `Sau ${MAX_DELIVERY_ATTEMPTS} lần phát không thành công hoặc người mua từ chối nhận, bưu kiện đang được chuyển hoàn về kho người bán.`;
        break;
      case 'RETURNED': {
        title = 'Đã hoàn trả thành công về Người Bán';
        desc = `Người bán đã nhận lại bưu phẩm hoàn. Đơn hàng kết thúc quy trình vận chuyển.`;
        const shopLocParts = shipment.pickupAddress
          ? [
              shipment.pickupAddress.name,
              shipment.pickupAddress.address,
              shipment.pickupAddress.district,
              shipment.pickupAddress.province,
            ]
              .filter(Boolean)
              .map((v) => String(v).trim())
              .filter(Boolean)
          : [];
        location = shopLocParts.length > 0 ? shopLocParts.join(' - ') : 'Kho Người Bán';
        break;
      }
      default:
        title = dto.note || 'Cập nhật trạng thái vận đơn';
        desc = dto.note || 'Trạng thái bưu kiện đã được ghi nhận trên hệ thống SPX.';
    }

    const updatedShipment = await this.prisma.$transaction(async (tx) => {
      // Xác định driverId thực tế từ DTO hoặc DeliveryAssignment (tuyệt đối không gán cứng ID giả)
      let resolvedDriverId: string | null = null;
      if (dto.driverId) {
        const driverExists = await tx.driver.findUnique({
          where: { id: dto.driverId },
          select: { id: true },
        });
        if (driverExists) {
          resolvedDriverId = driverExists.id;
        }
      }
      if (!resolvedDriverId) {
        const deliveryAsn = shipment.assignments?.find((a) => a.type === 'DELIVERY' && a.driverId);
        const fallbackAsn = shipment.assignments?.find((a) => Boolean(a.driverId));
        resolvedDriverId = deliveryAsn?.driverId || fallbackAsn?.driverId || null;
      }

      // 1. Cập nhật Shipment
      await tx.shipment.update({
        where: { id: shipmentId },
        data: {
          status: dto.status,
          currentHubId: dto.hubId || shipment.currentHubId,
          pickedUpAt: dto.status === 'PICKED_UP' ? new Date() : shipment.pickedUpAt,
          deliveredAt: dto.status === 'DELIVERED' ? new Date() : shipment.deliveredAt,
          trackingLogs: {
            create: {
              status: dto.status,
              hubId: dto.hubId || shipment.currentHubId,
              driverId: resolvedDriverId || undefined,
              title,
              description: desc,
              location,
              proofImage: dto.proofImage || null,
            },
          },
        },
      });

      // Nếu xuất kho giao hàng -> cập nhật assignment DELIVERY sang IN_PROGRESS
      if (dto.status === 'OUT_FOR_DELIVERY') {
        await tx.deliveryAssignment.updateMany({
          where: {
            shipmentId,
            type: 'DELIVERY',
            status: { in: ['ASSIGNED', 'ACCEPTED'] },
          },
          data: { status: 'IN_PROGRESS' },
        });
      }

      // Nếu là Lấy Hàng Thành Công (PICKED_UP) -> Hoàn thành DeliveryAssignment và lưu proofImage
      if (dto.status === 'PICKED_UP') {
        const pickupAssignment = await tx.deliveryAssignment.findFirst({
          where: { shipmentId, type: 'PICKUP', status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] } },
        });
        if (pickupAssignment) {
          await tx.deliveryAssignment.update({
            where: { id: pickupAssignment.id },
            data: {
              status: 'COMPLETED',
              completedAt: new Date(),
              proofImage: dto.proofImage || null,
            },
          });
        }
      }

      // 2. Nếu quét tại Hub -> ghi HubScan
      if (['AT_ORIGIN_HUB', 'SORTING', 'IN_TRANSIT', 'AT_DESTINATION_HUB'].includes(dto.status) && (dto.hubId || shipment.currentHubId)) {
        await tx.hubScan.create({
          data: {
            shipmentId,
            hubId: (dto.hubId || shipment.currentHubId)!,
            scanType: dto.status,
            note: dto.note || (dto.truckNumber ? `Xuất xe Linehaul: [${dto.truckNumber}] • Bác tài: ${dto.truckDriver || 'N/A'} • Seal: ${dto.sealNumber || 'N/A'}` : undefined),
          },
        });
      }

      // 2.2 Tự động gán Shipper khi bưu kiện về tới Bưu cục phát địa phương (DESTINATION_HUB)
      let autoAssignedDriver: any = null;
      if (dto.status === 'AT_DESTINATION_HUB') {
        const destHubId = dto.hubId || shipment.currentHubId;
        const targetHub = destHubId ? await tx.hub.findUnique({ where: { id: destHubId } }) : null;
        if (targetHub && targetHub.type === 'DESTINATION_HUB') {
          const matchedDriver =
            (await tx.driver.findFirst({
              where: {
                hubId: targetHub.id,
                vehicleType: 'MOTORBIKE',
              },
            })) ||
            (await tx.driver.findFirst({
              where: { hubId: targetHub.id },
            }));

          if (matchedDriver) {
            const existingAsn = await tx.deliveryAssignment.findFirst({
              where: { shipmentId, type: 'DELIVERY' },
            });

            if (!existingAsn) {
              await tx.deliveryAssignment.create({
                data: {
                  shipmentId,
                  driverId: matchedDriver.id,
                  type: 'DELIVERY',
                  status: 'ASSIGNED',
                },
              });

              await tx.shipment.update({
                where: { id: shipmentId },
                data: { status: 'DELIVERY_ASSIGNED' },
              });

              await tx.shipmentTracking.create({
                data: {
                  shipmentId,
                  status: 'DELIVERY_ASSIGNED',
                  driverId: matchedDriver.id,
                  hubId: targetHub.id,
                  title: 'Đã phân công Shipper giao hàng',
                  description: `Bưu cục ${targetHub.name} đã tự động phân tuyến cho Shipper ${matchedDriver.name} (SĐT: ${matchedDriver.phone} - Xe: ${matchedDriver.vehicleNumber}). Bưu kiện đang chờ Shipper nhận lên xe đi phát.`,
                  location: `${matchedDriver.name} (${matchedDriver.vehicleNumber})`,
                },
              });

              autoAssignedDriver = {
                id: matchedDriver.id,
                name: matchedDriver.name,
                phone: matchedDriver.phone,
                vehicleNumber: matchedDriver.vehicleNumber,
                hubName: targetHub.name,
                hubCode: targetHub.code,
                email:
                  matchedDriver.phone === '0909888777'
                    ? 'shipper_govap@zeromall.com'
                    : matchedDriver.phone === '0909555444'
                    ? 'shipper_binhthanh@zeromall.com'
                    : matchedDriver.phone === '0908123456'
                    ? 'shipper1@zeromall.com'
                    : `shipper_${matchedDriver.phone.replace(/[^0-9]/g, '')}@spx.zeromall.vn`,
              };
            }
          }
        }
      }

      // 2.1 Đồng bộ trạng thái đơn hàng hoàn (Return) nếu shipment này gắn với yêu cầu trả hàng đang mở
      const linkedReturn = await tx.return.findFirst({
        where: {
          shipmentId,
          status: { notIn: ['CANCELLED', 'REJECTED', 'COMPLETED'] },
        },
        orderBy: { createdAt: 'desc' },
      });
      let activeReturnStatus: string | null = linkedReturn ? linkedReturn.status : null;
      if (linkedReturn) {
        let newReturnStatus: string | null = null;
        if (dto.status === 'IN_TRANSIT') {
          newReturnStatus = 'RETURN_IN_TRANSIT';
        } else if (dto.status === 'AT_DESTINATION_HUB') {
          newReturnStatus = 'RETURN_AT_HUB';
        } else if (dto.status === 'DELIVERED') {
          newReturnStatus = 'DELIVERED_TO_SELLER';
        }

        if (newReturnStatus && newReturnStatus !== linkedReturn.status) {
          await tx.return.update({
            where: { id: linkedReturn.id },
            data: {
              status: newReturnStatus,
              sellerInspectDeadline: newReturnStatus === 'DELIVERED_TO_SELLER'
                ? new Date(Date.now() + 48 * 60 * 60 * 1000)
                : linkedReturn.sellerInspectDeadline,
            },
          });
          activeReturnStatus = newReturnStatus;
        }
      }

      // 3. Nếu giao thất bại -> ghi DeliveryAttempt & kiểm tra ngưỡng 3 lần để tự động chuyển hoàn RTO
      let autoRtoTriggered = false;
      if (isDeliveryFailAttempt) {
        const txAttemptsCount = await tx.deliveryAttempt.count({ where: { shipmentId } });
        const attemptNum = txAttemptsCount + 1;
        const failReasonText = dto.failureReason || 'Khách không nghe máy';

        if (resolvedDriverId) {
          await tx.deliveryAttempt.create({
            data: {
              shipmentId,
              driverId: resolvedDriverId,
              attemptNumber: attemptNum,
              failureReason: failReasonText,
              note: dto.note,
              proofImage: dto.proofImage,
            },
          });
        } else {
          this.logger.warn(
            `Shipment ${shipmentId}: No valid driverId resolved for DeliveryAttempt #${attemptNum}`,
          );
        }

        if (attemptNum >= MAX_DELIVERY_ATTEMPTS) {
          autoRtoTriggered = true;
          await tx.shipment.update({
            where: { id: shipmentId },
            data: { status: 'RETURNING' },
          });

          await tx.shipmentTracking.create({
            data: {
              shipmentId,
              status: 'RETURNING',
              hubId: dto.hubId || shipment.currentHubId,
              driverId: resolvedDriverId || undefined,
              title: 'Tự động chuyển hoàn về Shop (RTO) sau 3 lần giao thất bại',
              description: `Kiện hàng đã giao không thành công đủ ${attemptNum}/${MAX_DELIVERY_ATTEMPTS} lần (Lý do gần nhất: ${failReasonText}). Hệ thống tự động hoàn trả về kho Người bán${
                shipment.codAmount > 0
                  ? ` và hủy thu hộ COD ${shipment.codAmount.toLocaleString('vi-VN')}đ`
                  : ''
              }.`,
              location: shipment.currentHub?.name || 'Bưu cục phát địa phương',
            },
          });

          await tx.deliveryAssignment.updateMany({
            where: {
              shipmentId,
              type: 'DELIVERY',
              status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] },
            },
            data: {
              status: 'CANCELLED',
              completedAt: new Date(),
              note: `Tự động chuyển hoàn RTO sau ${attemptNum} lần giao thất bại`,
            },
          });

          await tx.codTransaction.updateMany({
            where: { shipmentId, status: { not: 'SETTLED' } },
            data: { status: 'CANCELLED', collectedAmount: 0 },
          });
        }
      }

      // 3.1 Nếu chuyển hoàn thủ công hoặc hoàn tất trả Shop -> đóng phân công & hủy thu hộ COD
      if (dto.status === 'RETURNING' || dto.status === 'RETURNED') {
        await tx.deliveryAssignment.updateMany({
          where: {
            shipmentId,
            type: 'DELIVERY',
            status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] },
          },
          data: {
            status: dto.status === 'RETURNED' ? 'COMPLETED' : 'CANCELLED',
            completedAt: new Date(),
            note: dto.note || 'Chuyển hoàn về Người bán (RTO)',
          },
        });

        await tx.codTransaction.updateMany({
          where: { shipmentId, status: { not: 'SETTLED' } },
          data: { status: 'CANCELLED', collectedAmount: 0 },
        });
      }

      // 4. Nếu giao thành công & có COD (và không phải kiện hoàn) -> Cập nhật CodTransaction
      if (!activeReturnStatus && dto.status === 'DELIVERED' && shipment.codAmount > 0) {
        await tx.codTransaction.updateMany({
          where: { shipmentId },
          data: {
            status: 'COLLECTED',
            collectedAmount: shipment.codAmount,
            collectedAt: new Date(),
          },
        });
      }

      const finalShipment = await tx.shipment.findUnique({
        where: { id: shipmentId },
        include: {
          package: true,
          pickupAddress: true,
          currentHub: true,
          assignments: {
            include: { driver: true },
            orderBy: { assignedAt: 'desc' },
          },
          trackingLogs: { orderBy: { timestamp: 'desc' } },
          codTransaction: true,
          attempts: { orderBy: { attemptNumber: 'asc' } },
        },
      });

      return {
        ...finalShipment,
        autoAssignedDriver,
        activeReturnStatus,
        effectiveStatus: finalShipment?.status || dto.status,
        attemptsCount: finalShipment?.attempts?.length || 0,
        autoRtoTriggered,
      };
    });

    const effectiveStatus =
      (updatedShipment as any).effectiveStatus || updatedShipment.status;
    const autoRtoTriggered = Boolean((updatedShipment as any).autoRtoTriggered);
    let codStrikeResult: any = null;

    // Đồng bộ trạng thái đơn hàng sang order-service, auth-service & payment-service
    const activeReturnStatus = (updatedShipment as any).activeReturnStatus;
    if (activeReturnStatus) {
      if (activeReturnStatus === 'DELIVERED_TO_SELLER') {
        await this.syncOrderStatus(shipment.orderId, 'DELIVERED_TO_SELLER');
      } else {
        await this.syncOrderStatus(shipment.orderId, 'RETURN_SHIPPING');
      }
    } else if (effectiveStatus === 'RETURNING') {
      await this.syncOrderStatus(shipment.orderId, 'RETURNING');

      // Nếu là đơn COD bị hoàn RTO tự động sau 3 lần giao thất bại -> ghi nhận 1 strike bom COD vào auth-service
      if (autoRtoTriggered && shipment.codAmount > 0 && shipment.buyerId) {
        try {
          const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
          const strikeRes = await fetch(
            `${authUrl}/auth/users/${encodeURIComponent(shipment.buyerId)}/cod-strike`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: shipment.orderId,
                trackingNumber: shipment.trackingNumber,
                reason:
                  dto.failureReason ||
                  'Giao COD thất bại 3 lần (Tự động chuyển hoàn RTO)',
              }),
            },
          );
          if (strikeRes.ok) {
            codStrikeResult = await strikeRes.json().catch(() => null);
            this.logger.log(
              `Recorded COD strike for buyer ${shipment.buyerId} on order ${shipment.orderId}: ${JSON.stringify(codStrikeResult)}`,
            );
          } else {
            this.logger.warn(
              `auth-service returned HTTP ${strikeRes.status} for COD strike on buyer ${shipment.buyerId}`,
            );
          }
        } catch (e) {
          this.logger.error(
            `Failed to record COD strike to auth-service: ${(e as Error).message}`,
          );
        }
      }
    } else if (effectiveStatus === 'RETURNED') {
      await this.syncOrderStatus(shipment.orderId, 'RETURNED');
    } else if (effectiveStatus === 'DELIVERED') {
      await this.syncOrderStatus(shipment.orderId, 'DELIVERED');
      
      // Nếu là đơn thanh toán COD -> Cập nhật trạng thái giao dịch trong payment-service thành SUCCESS
      if (shipment.codAmount > 0) {
        try {
          const paymentUrl = process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
          await fetch(`${paymentUrl}/payments/charge`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: shipment.orderId,
              buyerId: shipment.buyerId,
              amount: shipment.codAmount,
              paymentMethod: 'cod',
            }),
          });
          this.logger.log(`Synced COD payment success for order ${shipment.orderId}`);
        } catch (e) {
          this.logger.error(`Failed to sync COD payment to payment-service: ${(e as Error).message}`);
        }
      }
    } else if (['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(effectiveStatus)) {
      await this.syncOrderStatus(shipment.orderId, 'SHIPPED');
    }

    return {
      ...updatedShipment,
      codStrikeResult,
    };
  }

  // 6. Quản lý Hubs
  async getHubs() {
    return this.prisma.hub.findMany({
      include: {
        drivers: true,
        parentSoc: true,
        childHubs: {
          include: {
            drivers: true,
            _count: { select: { shipments: true, drivers: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { shipments: true, drivers: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createHub(data: {
    code: string;
    name: string;
    address: string;
    province: string;
    district: string;
    ward?: string;
    type?: string;
    latitude?: number;
    longitude?: number;
    email?: string;
    password?: string;
    parentSocId?: string;
  }) {
    const cleanCode = data.code.toUpperCase().trim();
    const existing = await this.prisma.hub.findUnique({ where: { code: cleanCode } });
    if (existing) {
      throw new BadRequestException(`Mã bưu cục ${cleanCode} đã tồn tại trên hệ thống`);
    }

    const hubType = data.type || 'DESTINATION_HUB';
    let parentSocId = hubType === 'SORTING_CENTER' ? null : (data.parentSocId || null);

    // Tự động tìm SOC chủ quản cho đủ 63/63 tỉnh thành nếu là Hub con và chưa gán parentSocId
    if (hubType !== 'SORTING_CENTER' && !parentSocId) {
      const socCode = resolveSocCodeForProvince(data.province);
      const matchedSoc = await this.prisma.hub.findFirst({
        where: { code: socCode, type: 'SORTING_CENTER' },
      });
      if (matchedSoc) {
        parentSocId = matchedSoc.id;
      }
    }

    const cleanEmail = data.email ? data.email.toLowerCase().trim() : null;

    const createdHub = await this.prisma.hub.create({
      data: {
        code: cleanCode,
        name: data.name.trim(),
        address: data.address.trim(),
        province: data.province.trim(),
        district: data.district.trim(),
        ward: data.ward?.trim() || null,
        type: hubType,
        latitude: data.latitude ? Number(data.latitude) : null,
        longitude: data.longitude ? Number(data.longitude) : null,
        status: 'ACTIVE',
        email: cleanEmail,
        parentSocId,
      },
      include: {
        drivers: true,
        parentSoc: true,
        childHubs: true,
        _count: { select: { shipments: true, drivers: true } },
      },
    });

    // Đồng bộ tạo tài khoản HUB_OPERATOR bên auth-service nếu có cung cấp email
    if (cleanEmail) {
      try {
        const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
        await fetch(`${authUrl}/auth/hub-operators/upsert`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            password: data.password || '123456',
            name: `${hubType === 'SORTING_CENTER' ? 'Điều Phối Viên SOC' : 'Trưởng Bưu Cục'} (${createdHub.name})`,
            hubId: createdHub.id,
            role: 'HUB_OPERATOR',
          }),
        });
      } catch (err) {
        console.error('Failed to sync hub operator account with auth-service:', err);
      }
    }

    return createdHub;
  }

  async updateHub(id: string, data: any) {
    const hub = await this.prisma.hub.findUnique({ where: { id } });
    if (!hub) throw new NotFoundException('Không tìm thấy Bưu cục');

    const cleanEmail = data.email !== undefined ? (data.email ? data.email.toLowerCase().trim() : null) : undefined;
    const parentSocId = data.type === 'SORTING_CENTER' ? null : (data.parentSocId !== undefined ? data.parentSocId : undefined);

    const updatedHub = await this.prisma.hub.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.address && { address: data.address.trim() }),
        ...(data.province && { province: data.province.trim() }),
        ...(data.district && { district: data.district.trim() }),
        ...(data.ward !== undefined && { ward: data.ward?.trim() || null }),
        ...(data.type && { type: data.type }),
        ...(data.status && { status: data.status }),
        ...(data.latitude !== undefined && { latitude: data.latitude ? Number(data.latitude) : null }),
        ...(data.longitude !== undefined && { longitude: data.longitude ? Number(data.longitude) : null }),
        ...(cleanEmail !== undefined && { email: cleanEmail }),
        ...(parentSocId !== undefined && { parentSocId }),
      },
      include: {
        drivers: true,
        parentSoc: true,
        childHubs: true,
        _count: { select: { shipments: true, drivers: true } },
      },
    });

    // Đồng bộ tài khoản sang auth-service nếu có email hoặc mật khẩu mới
    const targetEmail = cleanEmail || hub.email;
    if (targetEmail && (cleanEmail !== undefined || data.password)) {
      try {
        const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
        await fetch(`${authUrl}/auth/hub-operators/upsert`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: targetEmail,
            password: data.password || undefined,
            name: `${updatedHub.type === 'SORTING_CENTER' ? 'Điều Phối Viên SOC' : 'Trưởng Bưu Cục'} (${updatedHub.name})`,
            hubId: updatedHub.id,
            role: 'HUB_OPERATOR',
          }),
        });
      } catch (err) {
        console.error('Failed to update hub operator account with auth-service:', err);
      }
    }

    return updatedHub;
  }

  async deleteHub(id: string) {
    const hub = await this.prisma.hub.findUnique({
      where: { id },
      include: {
        _count: { select: { shipments: true, drivers: true } },
      },
    });
    if (!hub) throw new NotFoundException('Không tìm thấy Bưu cục');
    if (hub._count.shipments > 0) {
      throw new BadRequestException(
        `Không thể xóa bưu cục đang có ${hub._count.shipments} vận đơn liên kết!`,
      );
    }
    if (hub._count.drivers > 0) {
      throw new BadRequestException(
        `Không thể xóa bưu cục đang có ${hub._count.drivers} tài xế trực thuộc. Vui lòng điều chuyển tài xế sang bưu cục khác trước!`,
      );
    }

    return this.prisma.hub.delete({ where: { id } });
  }

  // 7. Quản lý Drivers & Trạng Thái Hoạt Động (Online / Offline / Available / Busy)
  async getDrivers(hubId?: string) {
    const where: any = {};
    if (hubId) where.hubId = hubId;
    return this.prisma.driver.findMany({
      where,
      include: {
        hub: true,
        assignments: {
          where: { status: { in: ['ASSIGNED', 'IN_PROGRESS'] } },
          include: { shipment: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createDriver(data: {
    name: string;
    phone: string;
    vehicleNumber: string;
    vehicleType?: string;
    hubId: string;
    operatingArea?: string;
    assignedDistrict?: string;
    assignedProvince?: string;
    email?: string;
    password?: string;
  }) {
    const rawHubId = (data.hubId || '').trim();
    let hub = await this.prisma.hub.findUnique({ where: { id: rawHubId } }).catch(() => null);

    if (!hub && rawHubId) {
      hub = await this.prisma.hub.findUnique({ where: { code: rawHubId.toUpperCase() } }).catch(() => null);
    }

    if (!hub && rawHubId) {
      hub = await this.prisma.hub.findFirst({
        where: {
          OR: [
            { code: { equals: rawHubId, mode: 'insensitive' } },
            { name: { contains: rawHubId, mode: 'insensitive' } },
          ],
        },
      }).catch(() => null);
    }

    if (!hub) throw new NotFoundException('Không tìm thấy Bưu cục chỉ định');

    if (hub.type !== 'SORTING_CENTER' && data.vehicleType === 'TRUCK') {
      throw new BadRequestException('Bưu cục giao hàng không được phép tuyển xe tải tuyến đường dài (chỉ Mega SOC mới quản lý xe tải)');
    }

    const assignedProvince = data.assignedProvince || hub.province;
    const assignedDistrict = data.assignedDistrict || hub.district;

    let userId: string | null = null;
    const cleanPhone = data.phone.trim();
    const cleanVehicleNumber = data.vehicleNumber.trim().toUpperCase();
    const driverEmail = data.email ? data.email.toLowerCase().trim() : `shipper_${cleanPhone.replace(/[^0-9]/g, '')}@spx.zeromall.vn`;

    // Cấp tài khoản đăng nhập cho tài xế bên auth-service
    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      const userRes = await fetch(`${authUrl}/auth/drivers/upsert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: driverEmail,
          password: data.password || '123456',
          name: data.name.trim(),
          phoneNumber: cleanPhone,
          hubId: hub.id,
        }),
      });
      if (userRes.ok) {
        const userObj: any = await userRes.json();
        userId = userObj.id || null;
      }
    } catch (err) {
      console.error('Failed to sync driver user account:', err);
    }

    return this.prisma.driver.create({
      data: {
        name: data.name.trim(),
        phone: cleanPhone,
        vehicleNumber: cleanVehicleNumber,
        vehicleType: data.vehicleType || 'MOTORBIKE',
        hubId: hub.id,
        userId,
        operatingArea: data.operatingArea?.trim() || `${assignedDistrict}, ${assignedProvince}`,
        assignedDistrict,
        assignedProvince,
        status: 'AVAILABLE',
      },
      include: { hub: true },
    });
  }

  async updateDriver(id: string, data: any) {
    const driver = await this.prisma.driver.findUnique({ where: { id } });
    if (!driver) throw new NotFoundException('Không tìm thấy Tài xế');

    return this.prisma.driver.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.phone && { phone: data.phone.trim() }),
        ...(data.vehicleNumber && { vehicleNumber: data.vehicleNumber.trim().toUpperCase() }),
        ...(data.vehicleType && { vehicleType: data.vehicleType }),
        ...(data.hubId && { hubId: data.hubId }),
        ...(data.operatingArea !== undefined && { operatingArea: data.operatingArea }),
        ...(data.assignedDistrict !== undefined && { assignedDistrict: data.assignedDistrict }),
        ...(data.assignedProvince !== undefined && { assignedProvince: data.assignedProvince }),
        ...(data.status && { status: data.status }),
      },
      include: { hub: true },
    });
  }

  async deleteDriver(id: string) {
    const driver = await this.prisma.driver.findUnique({
      where: { id },
      include: {
        assignments: { where: { status: { in: ['ASSIGNED', 'IN_PROGRESS'] } } },
        _count: { select: { assignments: true, attendances: true } },
      },
    });
    if (!driver) throw new NotFoundException('Không tìm thấy Tài xế');
    if (driver.assignments.length > 0) {
      throw new BadRequestException('Không thể xóa tài xế đang có đơn giao nhận dở dang');
    }

    // Nếu tài xế đã từng có lịch sử giao nhận hoặc điểm danh, ngưng hoạt động an toàn (Soft Deactivate)
    // để không làm mất dữ liệu lịch sử đối soát và vận đơn
    if (driver._count.assignments > 0 || driver._count.attendances > 0) {
      return this.prisma.driver.update({
        where: { id },
        data: {
          status: 'OFFLINE',
          hubId: null,
        },
      });
    }

    return this.prisma.driver.delete({ where: { id } });
  }

  async updateDriverStatus(driverId: string, status: string, lat?: number, lng?: number) {
    return this.prisma.driver.update({
      where: { id: driverId },
      data: {
        status,
        currentLat: lat !== undefined ? lat : undefined,
        currentLng: lng !== undefined ? lng : undefined,
      },
      include: { hub: true },
    });
  }

  // Helper tính khoảng cách Haversine (mét) giữa 2 tọa độ GPS
  private calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Bán kính Trái Đất (mét)
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  // 7.2. Tự động quét hàng đợi gom đơn của Hub khi Tài Xế Điểm Danh vào ca hoặc bấm Quét Hàng Đợi
  async dispatchPendingHubQueue(driverId: string) {
    const driver = await this.prisma.driver.findUnique({
      where: { id: driverId },
      include: { hub: true },
    });
    if (!driver || driver.status === 'SUSPENDED') return [];

    // Helper chuẩn hóa tên hành chính (áp dụng toàn quốc: Hà Nội, TP.HCM, Hải Phòng, Đà Nẵng, Cần Thơ,...)
    const cleanAdminName = (str?: string | null) => {
      if (!str) return '';
      return str
        .toLowerCase()
        .replace(/^(thành phố|tỉnh|tp\.?)\s+/i, '')
        .replace(/^(quận|huyện|thị xã|tx\.?)\s+/i, '')
        .replace(/^(phường|xã|thị trấn)\s+/i, '')
        .trim();
    };

    const rawProvince = driver.assignedProvince || driver.hub?.province || '';
    const rawDistrict = driver.assignedDistrict || driver.hub?.district || '';
    const cleanProv = cleanAdminName(rawProvince);
    const cleanDist = cleanAdminName(rawDistrict);

    // Xây dựng điều kiện tìm kiếm đơn hàng đang chờ lấy (WAITING_PICKUP hoặc CREATED chưa có tài xế active)
    const orConditions: any[] = [];
    if (driver.hubId) {
      orConditions.push({ currentHubId: driver.hubId });
    }
    if (cleanProv) {
      orConditions.push({
        pickupAddress: {
          province: { contains: cleanProv, mode: 'insensitive' },
        },
      });
      orConditions.push({
        pickupAddress: {
          address: { contains: cleanProv, mode: 'insensitive' },
        },
      });
    }

    if (orConditions.length === 0) {
      return [];
    }

    // Tìm các đơn hàng WAITING_PICKUP hoặc CREATED chưa có phân công active
    const pendingShipments = await this.prisma.shipment.findMany({
      where: {
        status: { in: ['WAITING_PICKUP', 'CREATED'] },
        assignments: { none: { status: { in: ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS'] } } },
        OR: orConditions,
      },
      include: { pickupAddress: true, currentHub: true },
      take: 20, // Gom tối đa 20 đơn
    });

    // Sắp xếp ưu tiên: Các đơn đúng Quận/Huyện phụ trách sẽ được ưu tiên gán trước
    if (cleanDist) {
      pendingShipments.sort((a, b) => {
        const aDist = cleanAdminName(a.pickupAddress?.district) || '';
        const bDist = cleanAdminName(b.pickupAddress?.district) || '';
        const aAddr = (a.pickupAddress?.address || '').toLowerCase();
        const bAddr = (b.pickupAddress?.address || '').toLowerCase();

        const aMatch = aDist.includes(cleanDist) || cleanDist.includes(aDist) || aAddr.includes(cleanDist);
        const bMatch = bDist.includes(cleanDist) || cleanDist.includes(bDist) || bAddr.includes(cleanDist);

        if (aMatch && !bMatch) return -1;
        if (!aMatch && bMatch) return 1;
        return 0;
      });
    }

    this.logger.log(
      `dispatchPendingHubQueue: Tìm thấy ${pendingShipments.length} đơn chờ lấy cho tài xế ${driver.name} (Hub: ${driver.hub?.name || 'N/A'}, Khu vực: ${rawProvince} - ${rawDistrict})`
    );

    const dispatched: any[] = [];
    for (const s of pendingShipments) {
      try {
        const assignment = await this.assignDriver(s.id, driver.id, 'PICKUP');
        dispatched.push(assignment);
      } catch (err) {
        this.logger.error(`Không thể gán đơn ${s.trackingNumber} cho tài xế ${driver.name}: ${(err as Error).message}`);
      }
    }

    return dispatched;
  }

  // 7.3. Điểm danh ca làm việc (Check-in ca sáng / vào ca)
  async checkInDriverShift(driverId: string, dto: { faceImage?: string; lat?: number; lng?: number; note?: string }) {
    const driver = await this.prisma.driver.findUnique({
      where: { id: driverId },
      include: { hub: true },
    });

    if (!driver) throw new NotFoundException('Không tìm thấy tài xế');

    // Bắt buộc ảnh khuôn mặt chụp trực tiếp từ Camera (không chấp nhận ảnh tải lên từ thư viện)
    if (!dto.faceImage || typeof dto.faceImage !== 'string' || !dto.faceImage.startsWith('data:image')) {
      throw new BadRequestException('Quy định SPX: Bắt buộc chụp ảnh nhận diện khuôn mặt trực tiếp từ Camera tại Bưu cục. Không được phép tải ảnh từ thư viện hoặc để trống.');
    }

    let distanceToHub: number | null = null;
    let isWithinHub = true;

    if (driver.hub?.latitude && driver.hub?.longitude && dto.lat && dto.lng) {
      distanceToHub = this.calculateDistanceMeters(
        dto.lat,
        dto.lng,
        driver.hub.latitude,
        driver.hub.longitude
      );
      // Bán kính hợp lệ tại Bưu cục: trong vòng 1000m (hoặc chấp nhận nếu GPS mô phỏng)
      if (distanceToHub > 1000) {
        isWithinHub = false;
      }
    }

    // Tạo bản ghi điểm danh
    const attendance = await this.prisma.driverAttendance.create({
      data: {
        driverId,
        hubId: driver.hubId,
        faceImage: dto.faceImage || null,
        latitude: dto.lat || driver.hub?.latitude || null,
        longitude: dto.lng || driver.hub?.longitude || null,
        distanceToHub: distanceToHub,
        status: 'CHECKED_IN',
        note: dto.note || (isWithinHub ? 'Điểm danh tại Bưu cục thành công' : `Điểm danh ngoài phạm vi Hub (${distanceToHub}m)`),
      },
    });

    // Cập nhật trạng thái tài xế sang AVAILABLE (ONLINE)
    await this.prisma.driver.update({
      where: { id: driverId },
      data: {
        status: 'AVAILABLE',
        currentLat: dto.lat || driver.hub?.latitude || null,
        currentLng: dto.lng || driver.hub?.longitude || null,
      },
    });

    this.logger.log(`Tài xế ${driver.name} đã điểm danh vào ca làm việc tại Hub: ${driver.hub?.name}`);

    // Tự động quét và điều phối các đơn trong hàng đợi của Hub cho tài xế vừa vào ca
    const assignedQueue = await this.dispatchPendingHubQueue(driverId);

    return {
      success: true,
      attendance,
      driver: {
        id: driver.id,
        name: driver.name,
        status: 'AVAILABLE',
        hub: driver.hub,
      },
      assignedOrdersCount: assignedQueue.length,
      message: `Điểm danh ca làm việc thành công. Đã tự động phân công ${assignedQueue.length} đơn hàng đang chờ trong khu vực.`,
    };
  }

  // 7.4. Kết thúc ca làm việc (Check-out ca)
  async checkOutDriverShift(driverId: string) {
    const driver = await this.prisma.driver.findUnique({ where: { id: driverId } });
    if (!driver) throw new NotFoundException('Không tìm thấy tài xế');

    // Cập nhật bản ghi điểm danh gần nhất
    const latestAttendance = await this.prisma.driverAttendance.findFirst({
      where: { driverId, status: 'CHECKED_IN' },
      orderBy: { checkInAt: 'desc' },
    });

    if (latestAttendance) {
      await this.prisma.driverAttendance.update({
        where: { id: latestAttendance.id },
        data: {
          checkOutAt: new Date(),
          status: 'CHECKED_OUT',
        },
      });
    }

    // Chuyển trạng thái tài xế sang OFFLINE
    await this.prisma.driver.update({
      where: { id: driverId },
      data: { status: 'OFFLINE' },
    });

    this.logger.log(`Tài xế ${driver.name} đã kết thúc ca làm việc (OFFLINE).`);

    return {
      success: true,
      status: 'OFFLINE',
      message: 'Đã kết thúc ca làm việc. Chúc bạn một ngày tốt lành!',
    };
  }

  // 7.5. Lấy trạng thái điểm danh hôm nay của tài xế
  async getDriverAttendanceToday(driverId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await this.prisma.driverAttendance.findFirst({
      where: {
        driverId,
        checkInAt: { gte: today },
      },
      orderBy: { checkInAt: 'desc' },
    });

    const driver = await this.prisma.driver.findUnique({
      where: { id: driverId },
      include: { hub: true },
    });

    return {
      isCheckedIn: attendance?.status === 'CHECKED_IN' && driver?.status !== 'OFFLINE',
      attendance,
      driver,
    };
  }

  // Shipper Chấp nhận đơn / Từ chối đơn
  async respondAssignment(assignmentId: string, action: 'ACCEPT' | 'REJECT', note?: string) {
    const assignment = await this.prisma.deliveryAssignment.findUnique({
      where: { id: assignmentId },
      include: { shipment: true, driver: true },
    });

    if (!assignment) {
      throw new NotFoundException('Không tìm thấy lệnh phân công');
    }

    if (action === 'ACCEPT') {
      const nextStatus = assignment.type === 'PICKUP' ? 'PICKING_UP' : 'OUT_FOR_DELIVERY';
      const desc = assignment.type === 'PICKUP'
        ? `Tài xế ${assignment.driver.name} đã chấp nhận đơn và đang di chuyển đến địa chỉ người bán.`
        : `Tài xế ${assignment.driver.name} đã nhận kiện hàng và bắt đầu lộ trình giao đến bạn.`;

      const result = await this.prisma.$transaction(async (tx) => {
        await tx.deliveryAssignment.update({
          where: { id: assignmentId },
          data: { status: 'IN_PROGRESS' },
        });

        await tx.driver.update({
          where: { id: assignment.driverId },
          data: { status: 'BUSY' },
        });

        const updated = await tx.shipment.update({
          where: { id: assignment.shipmentId },
          data: {
            status: nextStatus,
            trackingLogs: {
              create: {
                status: nextStatus,
                driverId: assignment.driverId,
                title: assignment.type === 'PICKUP' ? 'Tài xế đang đến lấy hàng' : 'Đang tiến hành giao hàng',
                description: desc,
                location: assignment.driver.vehicleNumber,
              },
            },
          },
          include: {
            trackingLogs: { orderBy: { timestamp: 'desc' } },
            assignments: { include: { driver: true } },
          },
        });

        return updated;
      });

      return result;
    } else {
      // REJECT -> Hủy phân công, đưa đơn về lại trạng thái chờ gán
      const result = await this.prisma.$transaction(async (tx) => {
        await tx.deliveryAssignment.update({
          where: { id: assignmentId },
          data: { status: 'CANCELLED', note: note || 'Tài xế từ chối nhận cuốc' },
        });

        await tx.driver.update({
          where: { id: assignment.driverId },
          data: { status: 'AVAILABLE' },
        });

        const updated = await tx.shipment.update({
          where: { id: assignment.shipmentId },
          data: {
            status: assignment.type === 'PICKUP' ? 'WAITING_PICKUP' : 'AT_DESTINATION_HUB',
            trackingLogs: {
              create: {
                status: 'REASSIGNING',
                title: 'Đang điều phối lại tài xế',
                description: `Tài xế ${assignment.driver.name} bận, hệ thống SPX đang tự động điều phối tài xế khác.`,
              },
            },
          },
        });

        return updated;
      });

      return result;
    }
  }

  // 8. Quản lý Đối Soát (Settlement)
  async getSettlements(sellerId?: string) {
    const where: any = {};
    if (sellerId) where.sellerId = sellerId;
    return this.prisma.settlement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateSettlement(sellerId: string) {
    const codTxs = await this.prisma.codTransaction.findMany({
      where: {
        sellerId,
        status: { in: ['COLLECTED', 'HUB_HOLDING'] },
      },
      include: {
        shipment: {
          select: { shippingFee: true, orderId: true },
        },
      },
    });

    if (codTxs.length === 0) {
      throw new BadRequestException('Không có giao dịch COD nào chờ đối soát cho Shop này.');
    }

    let commissionRate = 5;
    try {
      const paymentUrl = process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3005';
      const cfgRes = await fetch(`${paymentUrl}/payments/commission-rate`);
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (typeof cfg?.rate === 'number' && cfg.rate >= 0) {
          commissionRate = cfg.rate;
        }
      }
    } catch {
      this.logger.warn('[Settlement] Could not fetch commission-rate from payment-service, using 5%');
    }

    const totalCod = codTxs.reduce((sum, tx) => sum + Number(tx.collectedAmount || tx.codAmount || 0), 0);
    const shippingFee = codTxs.reduce((sum, tx) => sum + Number(tx.shipment?.shippingFee || 0), 0);
    const merchandiseTotal = Math.max(0, totalCod - shippingFee);
    const platformFee = Math.round(merchandiseTotal * (commissionRate / 100));
    const netAmount = Math.max(0, merchandiseTotal - platformFee);

    const settlement = await this.prisma.$transaction(async (tx) => {
      const created = await tx.settlement.create({
        data: {
          sellerId,
          periodStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          periodEnd: new Date(),
          totalCod,
          shippingFee,
          platformFee,
          netAmount,
          status: 'APPROVED',
          settledAt: new Date(),
        },
      });

      await tx.codTransaction.updateMany({
        where: {
          id: { in: codTxs.map((t) => t.id) },
        },
        data: {
          status: 'SETTLED',
          settledAt: new Date(),
        },
      });

      return created;
    });

    return settlement;
  }

  // 9. Quản lý Khiếu Nại (Claims)
  async createClaim(data: {
    orderId: string;
    shipmentId: string;
    sellerId: string;
    buyerId?: string;
    claimType: string;
    description: string;
    requestedAmount: number;
    evidences?: string[];
  }) {
    return this.prisma.claim.create({
      data: {
        orderId: data.orderId,
        shipmentId: data.shipmentId,
        sellerId: data.sellerId,
        buyerId: data.buyerId,
        claimType: data.claimType,
        description: data.description,
        requestedAmount: data.requestedAmount,
        status: 'OPEN',
        evidences: {
          create: data.evidences?.map((url) => ({
            fileUrl: url,
            fileType: 'IMAGE',
          })) || [],
        },
      },
      include: { evidences: true },
    });
  }

  async getClaims(sellerId?: string) {
    const where: any = {};
    if (sellerId) where.sellerId = sellerId;
    return this.prisma.claim.findMany({
      where,
      include: {
        shipment: true,
        evidences: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Helper tính đúng cước vận chuyển thuộc ZeroExpress (không rơi fallback 25.000đ)
  private resolveCarrierShippingFeeFromOrder(ord: any): number {
    if (!ord) return 0;
    const paidShip = Number(ord.shippingFee || 0);
    if (ord.isFreeshipXtraVoucher) return Math.max(0, paidShip);
    return Math.max(0, paidShip + Number(ord.platformShippingDiscount || 0));
  }

  // Helper gọi sync order-service
  private async syncOrderStatus(orderId: string, status: string, ghnOrderCode?: string) {
    try {
      const url = `http://order-service:3004/orders/${orderId}/status`;
      await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          ghnOrderCode,
        }),
      });
      this.logger.log(`Synced order ${orderId} status to ${status}`);
    } catch (e) {
      this.logger.error(`Failed to sync order status: ${(e as Error).message}`);
    }
  }

  async getSellerAddress(sellerId: string) {
    return this.prisma.sellerAddress.findFirst({
      where: { sellerId },
    });
  }

  // 12. Tra cứu lịch sử các chuyến xe tải tuyến (Linehaul Trips History)
  async getLinehaulTripHistory(hubId: string) {
    const targetHub = await this.prisma.hub.findUnique({ where: { id: hubId } });
    if (!targetHub) return { outbound: [], inbound: [], all: [] };

    // Tìm tất cả tracking logs có thông tin xe tải / seal / trung chuyển
    const logs = await this.prisma.shipmentTracking.findMany({
      where: {
        OR: [
          { description: { contains: 'Xe tải' } },
          { description: { contains: 'Seal' } },
          { description: { contains: 'trung chuyển' } },
          { description: { contains: 'bàn giao' } },
          { description: { contains: 'Linehaul' } },
        ],
      },
      include: {
        shipment: {
          include: {
            package: true,
            pickupAddress: true,
            currentHub: true,
          },
        },
      },
      orderBy: { timestamp: 'desc' },
      take: 500,
    });

    const hubs = await this.prisma.hub.findMany();
    const hubMap = new Map(hubs.map((h) => [h.id, h]));

    // Gom nhóm theo chuyến xe (Trip Manifest)
    const tripMap = new Map<string, any>();

    for (const log of logs) {
      if (!log.shipment) continue;

      const text = log.description || '';
      const truckMatch = text.match(/\[([0-9A-Z\-\.]+)\]/) || text.match(/Xe tải\s+([0-9A-Z\-\.]+)/i);
      const sealMatch = text.match(/Seal:\s*\[?([A-Z0-9\-]+)\]?/i);
      const driverMatch = text.match(/Bác tài:\s*([^\(•]+)/i);
      const phoneMatch = text.match(/SĐT:\s*([0-9\+\.]+)/i) || text.match(/\(([0-9\+\.\s]+)\)/);
      const destMatch = text.match(/đến\s+(.*?)[\.|$]/i) || text.match(/về\s+\[?(.*?)\]?\s+để/i);

      const truckNumber = truckMatch ? truckMatch[1] : (text.toLowerCase().includes('trung chuyển') ? 'Xe Trung Chuyển ZMX' : 'Xe Tải Linehaul');
      const sealNumber = sealMatch ? sealMatch[1] : 'CHƯA-SEAL';
      const driver = driverMatch ? driverMatch[1].trim() : (text.toLowerCase().includes('trung chuyển') ? 'Đội xe trung chuyển ZMX' : 'Đội xe Linehaul');
      const driverPhone = phoneMatch ? phoneMatch[1].trim() : '';
      const destText = destMatch ? destMatch[1].trim() : '';

      // Phân tích mã Seal chì: Thường có chuẩn SEAL-ORIGIN-DEST-XXXX (ví dụ: SEAL-HUB692-BT01-4742)
      const sealParts = sealNumber.split('-');
      let sealOriginCode = '';
      let sealDestCode = '';
      if (sealParts.length >= 4 && sealParts[0].toUpperCase() === 'SEAL') {
        sealOriginCode = sealParts[1].toUpperCase();
        sealDestCode = sealParts[2].toUpperCase();
      }

      // Xác định hub đích
      let destHub = hubs.find((h) => 
        (destText && h.name && destText.toLowerCase().includes(h.name.toLowerCase())) || 
        (destText && h.code && destText.toLowerCase().includes(h.code.toLowerCase()))
      );

      // Nếu destHub chưa tìm được hoặc chỉ là chung chung, tìm bằng sealDestCode
      if ((!destHub || destText.toLowerCase().includes('bưu cục phát')) && sealDestCode) {
        const matchBySeal = hubs.find((h) => h.code && h.code.toUpperCase() === sealDestCode);
        if (matchBySeal) destHub = matchBySeal;
      }

      // Nếu vẫn chưa tìm được và đơn hàng có địa chỉ giao hàng khớp với hub đích quận/huyện
      if (!destHub && log.shipment?.deliveryAddress) {
        const addr = log.shipment.deliveryAddress.toLowerCase();
        destHub = hubs.find((h) => {
          if (h.type === 'SORTING_CENTER') return false;
          const dist = (h.district || '').toLowerCase().replace(/^(quận|huyện|thành phố|tp\.?)\s+/i, '').trim();
          return dist && dist.length >= 3 && addr.includes(dist);
        });
      }

      const logDate = new Date(log.timestamp).toISOString().split('T')[0];
      const tripKey = `${truckNumber}_${sealNumber}_${logDate}`;

      let originHub = log.hubId ? hubMap.get(log.hubId) : null;
      if (!originHub && sealOriginCode) {
        originHub = hubs.find((h) => h.code && h.code.toUpperCase() === sealOriginCode) || null;
      }

      const isOutbound = log.hubId === hubId || originHub?.id === hubId || (text.includes(targetHub.name) && (text.includes('xuất kho') || text.includes('bàn giao')));
      const isInbound = (destHub && destHub.id === hubId) || (!isOutbound && destText && (destText.toLowerCase().includes(targetHub.name.toLowerCase()) || (targetHub.district && destText.toLowerCase().includes(targetHub.district.toLowerCase()))));

      if (!isOutbound && !isInbound) continue;

      if (!tripMap.has(tripKey)) {
        const cleanSeal = sealNumber.replace(/[^A-Z0-9]/gi, '');
        const cleanDate = logDate.replace(/-/g, '');
        tripMap.set(tripKey, {
          tripId: `MNF-${cleanSeal.slice(-6) || 'TRUCK'}-${cleanDate}`,
          tripKey,
          tripType: isOutbound ? 'OUTBOUND' : 'INBOUND',
          truckNumber,
          sealNumber,
          truckDriver: driver,
          truckDriverPhone: driverPhone,
          originHubId: originHub?.id || targetHub.id,
          originHubName: originHub?.name || targetHub.name,
          originHubCode: originHub?.code || targetHub.code,
          destinationHubId: destHub?.id || null,
          destinationHubName: destHub?.name || destText || 'Bưu cục phát',
          destinationHubCode: destHub?.code || 'DEST',
          status: log.shipment.status === 'IN_TRANSIT' ? 'IN_TRANSIT' : 'ARRIVED',
          departedAt: log.timestamp,
          shipments: [],
          totalParcels: 0,
          totalWeight: 0,
        });
      }

      const trip = tripMap.get(tripKey)!;
      if (!trip.shipments.some((s: any) => s.id === log.shipment.id)) {
        trip.shipments.push({
          id: log.shipment.id,
          trackingNumber: log.shipment.trackingNumber,
          orderId: log.shipment.orderId,
          buyerName: log.shipment.buyerName,
          buyerPhone: log.shipment.buyerPhone,
          deliveryAddress: log.shipment.deliveryAddress,
          status: log.shipment.status,
          codAmount: log.shipment.codAmount,
          weight: log.shipment.package?.weight || 0.5,
          dimensions: log.shipment.package 
            ? `${log.shipment.package.length}x${log.shipment.package.width}x${log.shipment.package.height} cm` 
            : '15x10x10 cm',
        });
        trip.totalParcels += 1;
        trip.totalWeight = Number((trip.totalWeight + (log.shipment.package?.weight || 0.5)).toFixed(2));
      }
    }

    const allTrips = Array.from(tripMap.values()).sort(
      (a, b) => new Date(b.departedAt).getTime() - new Date(a.departedAt).getTime()
    );

    return {
      outbound: allTrips.filter((t) => t.tripType === 'OUTBOUND'),
      inbound: allTrips.filter((t) => t.tripType === 'INBOUND'),
      all: allTrips,
    };
  }
}
