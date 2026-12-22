import { Injectable, BadRequestException, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ChargePaymentDto, DepositDto } from './payment.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class PaymentService implements OnModuleInit {
  private isScanningEscrows = false;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.startEscrowScanner();
  }

  private startEscrowScanner() {
    const runScan = async () => {
      if (this.isScanningEscrows) return;
      this.isScanningEscrows = true;
      try {
        await this.scanAndReleaseEscrows();
      } catch (err) {
        console.error('[EscrowScanner] Error scanning escrows:', err);
      } finally {
        this.isScanningEscrows = false;
      }
    };

    // Chạy ngay sau khi khởi động 3 giây để tự đối soát & cứu hộ các đơn bị kẹt trước đó
    setTimeout(() => {
      void runScan();
    }, 3000);

    // Quét định kỳ mỗi 15 giây (có cờ khóa chống chạy chồng chéo)
    setInterval(() => {
      void runScan();
    }, 15000);
  }

  async scanAndReleaseEscrows() {
    const now = new Date();
    const activeEscrows = await this.prisma.escrowTransaction.findMany({
      where: {
        status: { in: ['HELD', 'DISPUTE_FROZEN'] },
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });

    if (activeEscrows.length === 0) return;

    for (const escrow of activeEscrows) {
      try {
        let ordData: any = null;
        try {
          const ordRes = await fetch(`${this.getOrderServiceUrl()}/orders/${escrow.orderId}`);
          if (!ordRes.ok) {
            console.warn(
              `[EscrowScanner] Order ${escrow.orderId} lookup returned HTTP ${ordRes.status}. Skip this tick.`,
            );
            continue;
          }
          ordData = await ordRes.json();
        } catch (ordCheckErr) {
          console.warn(`[EscrowScanner] Could not verify order status for ${escrow.orderId}:`, ordCheckErr);
          continue;
        }

        const ordStatus = String(ordData?.status || '').toUpperCase();

        if (['CANCELLED', 'REFUNDED', 'RETURNED', 'RETURNING'].includes(ordStatus)) {
          await this.cancelEscrow(escrow.orderId);
          console.log(`[EscrowScanner] Cancelled escrow for ${ordStatus} order ${escrow.orderId}`);
          continue;
        }

        if (
          ordStatus.startsWith('RETURN_') ||
          ordStatus.startsWith('REFUND_') ||
          ordStatus === 'DELIVERED_TO_SELLER'
        ) {
          if (escrow.status === 'HELD') {
            await this.freezeEscrow(escrow.orderId);
            console.log(`[EscrowScanner] Froze escrow for active return order ${escrow.orderId} (${ordStatus})`);
          }
          continue;
        }

        const releaseMeta = {
          shippingFee: Number(ordData?.shippingFee || 0),
          platformDiscountAmount: Number(ordData?.platformDiscountAmount || 0),
          platformShippingDiscount: Number(ordData?.platformShippingDiscount || 0),
          isFreeshipXtraVoucher: Boolean(ordData?.isFreeshipXtraVoucher),
        };

        // Tự cứu hộ: nếu đơn đã COMPLETED nhưng Escrow vẫn kẹt HELD/DISPUTE_FROZEN -> giải ngân ngay lập tức!
        if (ordStatus === 'COMPLETED') {
          if (escrow.status === 'DISPUTE_FROZEN') {
            await this.unfreezeEscrow(escrow.orderId);
          }
          await this.releaseEscrow(escrow.orderId, releaseMeta);
          console.log(`[EscrowScanner] Self-healed & released stuck escrow for COMPLETED order ${escrow.orderId}`);
          continue;
        }

        // Tự động giải ngân khi đơn hết hạn tạm giữ 7 ngày
        if (escrow.status === 'HELD' && escrow.releaseAt <= now) {
          await this.releaseEscrow(escrow.orderId, releaseMeta);
          try {
            await fetch(`${this.getOrderServiceUrl()}/orders/${escrow.orderId}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'COMPLETED' }),
            });
            console.log(`[EscrowScanner] Order ${escrow.orderId} status auto-updated to COMPLETED`);
          } catch (e) {
            console.error(`[EscrowScanner] Failed to sync order ${escrow.orderId} status:`, e);
          }
        }
      } catch (err) {
        console.error(`[EscrowScanner] Failed to process escrow for order ${escrow.orderId}:`, err);
      }
    }
  }

  async getWallet(buyerId: string) {
    let wallet = await this.prisma.wallet.findUnique({
      where: { buyerId },
    });

    if (!wallet) {
      wallet = await this.prisma.wallet.create({
        data: {
          buyerId,
          balance: 0, // Mọi ví mới tạo (User/Shop/Hệ thống) đều bắt đầu từ 0đ
        },
      });
    }

    let netOnHoldBalance = wallet.onHoldBalance || 0;
    let estimatedOnHoldCommission = 0;

    if ((wallet.onHoldBalance || 0) > 0) {
      const heldEscrows = await this.prisma.escrowTransaction.findMany({
        where: {
          shopId: buyerId,
          status: { in: ['HELD', 'DISPUTE_FROZEN'] },
        },
        select: { amount: true, commissionRate: true },
      });

      if (heldEscrows.length > 0) {
        const netSum = heldEscrows.reduce((sum, esc) => {
          const amt = Math.round(Number(esc.amount || 0));
          const rate = Number(esc.commissionRate || 0);
          const comm = Math.round(amt * (rate / 100));
          return sum + Math.max(0, amt - comm);
        }, 0);
        netOnHoldBalance = Math.round(netSum);
        estimatedOnHoldCommission = Math.max(0, Math.round((wallet.onHoldBalance || 0) - netOnHoldBalance));
      }
    }

    return {
      ...wallet,
      netOnHoldBalance,
      estimatedOnHoldCommission,
    };
  }

  async deposit(dto: DepositDto) {
    if (dto.amount <= 0) {
      throw new BadRequestException('Số tiền nạp vào ví phải lớn hơn 0!');
    }

    const wallet = await this.getWallet(dto.buyerId);

    // Thực hiện nạp tiền và ghi sổ cái (Ledger Transaction) trong một transaction nguyên tử duy nhất
    return this.prisma.$transaction(async (prismaTx) => {
      const updatedWallet = await prismaTx.wallet.update({
        where: { buyerId: dto.buyerId },
        data: {
          balance: {
            increment: dto.amount,
          },
        },
      });

      await prismaTx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: dto.amount,
          type: 'DEPOSIT',
          description: dto.description || 'Nạp tiền vào ví qua cổng VietQR',
          status: 'SUCCESS',
        },
      });

      await this.adjustCompanyBankBalance(dto.amount, prismaTx);

      return updatedWallet;
    });
  }

  // Tạo pending WalletTransaction để tracking khi quét QR nạp ví
  async createDepositPending(buyerId: string, amount: number, memo: string) {
    const wallet = await this.getWallet(buyerId);
    const tx = await this.prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        amount,
        type: 'DEPOSIT',
        description: `Đang chờ chuyển khoản QR (Memo: ${memo})`,
        status: 'PENDING',
      },
    });
    return { transactionId: tx.id, walletId: wallet.id };
  }

  // Polling trạng thái WalletTransaction theo ID (dùng để frontend poll)
  async getWalletTransactionStatus(txId: string) {
    const tx = await this.prisma.walletTransaction.findUnique({ where: { id: txId } });
    if (!tx) return { status: 'NOT_FOUND' };
    return { status: tx.status };
  }

  // Hủy / Xóa WalletTransaction PENDING khi người dùng bấm ✕ đóng modal nạp tiền
  async cancelWalletTransaction(txId: string) {
    try {
      const tx = await this.prisma.walletTransaction.findUnique({ where: { id: txId } });
      if (tx && tx.status === 'PENDING') {
        await this.prisma.walletTransaction.delete({ where: { id: txId } });
      }
      return { success: true };
    } catch (e) {
      return { success: false, message: e.message };
    }
  }

  async chargePayment(dto: ChargePaymentDto) {
    // 1. Kiểm tra xem giao dịch cho orderId này đã tồn tại chưa (Idempotent Check)
    let txRecord = await this.prisma.transaction.findUnique({
      where: { orderId: dto.orderId },
    });

    if (txRecord) {
      if (txRecord.status === 'SUCCESS') {
        console.log(`[PaymentService] Order ${dto.orderId} already paid successfully (Idempotent response).`);
        return txRecord;
      }
      // Nếu đã có record nhưng đang PENDING, tái sử dụng txRecord
    } else {
      try {
        txRecord = await this.prisma.transaction.create({
          data: {
            orderId: dto.orderId,
            buyerId: dto.buyerId,
            amount: dto.amount,
            paymentMethod: dto.paymentMethod,
            status: 'PENDING',
          },
        });
      } catch (createErr: any) {
        // Nếu có 2 luồng đồng thời cố tạo transaction cho cùng 1 orderId
        if (createErr.code === 'P2002' || createErr.message?.includes('orderId')) {
          txRecord = await this.prisma.transaction.findUnique({
            where: { orderId: dto.orderId },
          });
          if (txRecord && txRecord.status === 'SUCCESS') {
            return txRecord;
          }
        } else {
          throw createErr;
        }
      }
    }

    if (!txRecord) {
      throw new BadRequestException('Không thể khởi tạo hoặc tìm thấy phiên thanh toán!');
    }

    const activeTxId = txRecord.id;

    try {
      if (dto.paymentMethod === 'cod') {
        // Đối với COD, giữ trạng thái giao dịch PENDING và đơn hàng PENDING chờ người bán bấm xác nhận đơn hàng
        return txRecord;
      }

      if (dto.paymentMethod === 'zeropay') {
        // Đảm bảo ví tồn tại trước khi khóa
        await this.getWallet(dto.buyerId);

        // Khóa dòng cấp cơ sở dữ liệu (Pessimistic Row Lock: SELECT ... FOR UPDATE) ngăn chặn hoàn toàn Double Spending
        await this.prisma.$transaction(async (prismaTx) => {
          const lockedWallets: any[] = await prismaTx.$queryRaw`
            SELECT id, "buyerId", balance, "onHoldBalance"
            FROM payment."Wallet"
            WHERE "buyerId" = ${dto.buyerId}
            FOR UPDATE
          `;

          if (!lockedWallets || lockedWallets.length === 0) {
            throw new BadRequestException('Không tìm thấy thông tin ví của người dùng!');
          }

          const currentWallet = lockedWallets[0];
          if (currentWallet.balance < dto.amount) {
            throw new BadRequestException(
              `Số dư ví ZeroPay (${Number(currentWallet.balance).toLocaleString('vi-VN')}đ) không đủ để thanh toán đơn hàng (${Number(dto.amount).toLocaleString('vi-VN')}đ)!`
            );
          }

          // Cập nhật số dư nguyên tử trong phiên giữ khóa
          await prismaTx.$executeRaw`
            UPDATE payment."Wallet"
            SET balance = balance - ${dto.amount},
                "updatedAt" = NOW()
            WHERE id = ${currentWallet.id}
          `;

          await prismaTx.walletTransaction.create({
            data: {
              walletId: currentWallet.id,
              amount: dto.amount,
              type: 'PAYMENT',
              description: `Thanh toán đơn hàng #${dto.orderId}`,
              status: 'SUCCESS',
            },
          });

          txRecord = await prismaTx.transaction.update({
            where: { id: activeTxId },
            data: {
              status: 'SUCCESS',
              providerTxId: `ZPAY-${randomUUID()}`,
            },
          });
        });

        // Gọi order-service để cập nhật đơn hàng thành PROCESSING (đã thanh toán)
        await this.updateOrderStatusOnOrderService(dto.orderId, 'PROCESSING');
        return txRecord;
      }

      if (dto.paymentMethod === 'sepay') {
        // Đối với Sepay, giữ trạng thái giao dịch PENDING cho đến khi nhận được Webhook ngân hàng
        return txRecord;
      }

      // Đối với các phương thức online khác (napas, card, gpay)
      // Giả lập thanh toán online thành công ngay lập tức
      txRecord = await this.prisma.transaction.update({
        where: { id: txRecord.id },
        data: {
          status: 'SUCCESS',
          providerTxId: `ONLINE-${randomUUID()}`,
        },
      });

      await this.adjustCompanyBankBalance(dto.amount);
      await this.updateOrderStatusOnOrderService(dto.orderId, 'PROCESSING');
      return txRecord;

    } catch (error) {
      // Đảm bảo cập nhật transaction thành FAILED nếu có bất kì lỗi logic nghiệp vụ nào xảy ra
      if (dto.paymentMethod !== 'cod') {
        try {
          await this.prisma.transaction.update({
            where: { orderId: dto.orderId },
            data: { status: 'FAILED' },
          });
        } catch (e) {
          // ignore
        }
      }
      throw error;
    }
  }

  private getOrderServiceUrl(): string {
    return process.env.ORDER_SERVICE_URL || 'http://order-service:3004';
  }

  private async fetchCheckoutGroupOrderIds(orderId: string): Promise<string[]> {
    try {
      const orderServiceUrl = this.getOrderServiceUrl();
      const orderRes = await fetch(`${orderServiceUrl}/orders/${orderId}`);
      if (!orderRes.ok) return [orderId];
      const orderData: any = await orderRes.json();
      const groupId = orderData?.checkoutGroupId;
      if (!groupId) return [orderId];

      const groupRes = await fetch(`${orderServiceUrl}/orders/group/${encodeURIComponent(groupId)}`);
      if (!groupRes.ok) return [orderId];
      const groupOrders: any[] = await groupRes.json();
      if (!Array.isArray(groupOrders) || groupOrders.length === 0) return [orderId];
      return groupOrders.map((o) => o.id).filter(Boolean);
    } catch (e) {
      console.error('Error fetching checkout group orders from order-service:', e);
      return [orderId];
    }
  }

  private async updateOrderStatusOnOrderService(orderId: string, status: string) {
    try {
      const orderServiceUrl = process.env.ORDER_SERVICE_URL || 'http://order-service:3004';
      const url = `${orderServiceUrl}/orders/${orderId}/status`;
      console.log(`PaymentService: Calling order-service to update status to ${status} for order ${orderId} at ${url}`);
      
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        console.error(`Failed to update order status on order-service: ${res.statusText}`);
      } else {
        console.log(`PaymentService: Successfully updated order ${orderId} to ${status}`);
      }
    } catch (e) {
      console.error('Error calling order-service to update status:', e);
    }
  }

  async getTransactionStatus(orderId: string) {
    const tx = await this.prisma.transaction.findFirst({
      where: { orderId },
    });
    if (!tx) {
      return { status: 'NOT_FOUND' };
    }
    return { status: tx.status };
  }

  async processSepayWebhook(body: any) {
    console.log('PaymentService: Received Sepay webhook payload:', JSON.stringify(body));

    // Sepay có thể gửi nội dung ở nhiều field khác nhau tùy nguồn (API test vs bank thật vs MoMo)
    const transactionContent = body.transaction_content || body.transactionContent
      || body.content || body.description || '';
    const code = body.code || '';
    const amountIn = parseFloat(body.amount_in || body.amountIn || body.transferAmount) || 0;
    const referenceNumber = body.reference_number || body.referenceNumber
      || body.referenceCode || `SEPAY-${Date.now()}`;

    console.log(`PaymentService: Parsed content="${transactionContent}", amount=${amountIn}, ref=${referenceNumber}`);

    // ------------------------------------------------------------------
    // A. KIỂM TRA GIAO DỊCH GIẢI NGÂN RÚT TIỀN (OUTBOUND PAYOUT WEBHOOK)
    // Nội dung: RUTTIEN ZM WR100234 hoặc RUTTIEN ZM WR-100234
    // ------------------------------------------------------------------
    let withdrawCode = '';
    const withdrawMatch = transactionContent.match(/RUTTIEN\s*(?:ZM)?\s*(?:WR-?)?([a-zA-Z0-9]+)/i);
    if (withdrawMatch && withdrawMatch[1]) {
      withdrawCode = withdrawMatch[1].toUpperCase();
    }

    if (withdrawCode) {
      console.log(`PaymentService: Detected withdrawal payout webhook with code: ${withdrawCode}`);
      
      const pendingWithdrawals = await this.prisma.withdrawRequest.findMany({
        where: { status: 'PENDING' },
      });

      const matchedRequest = pendingWithdrawals.find(req => {
        const numericId = req.id.replace(/-/g, '').substring(0, 8);
        const hexNum = String((parseInt(numericId, 16) % 899999) + 100000);
        return req.id.toLowerCase().includes(withdrawCode.toLowerCase()) || 
               hexNum === withdrawCode ||
               `WR${hexNum}` === withdrawCode ||
               `WR-${hexNum}` === withdrawCode;
      });

      if (matchedRequest) {
        console.log(`PaymentService: Auto-approving withdraw request ${matchedRequest.id} via Sepay webhook`);
        await this.approveWithdrawRequest(matchedRequest.id, 'APPROVED', {
          actorEmail: 'SEPAY_WEBHOOK (Ngân hàng Công ty)',
          actorName: 'Hệ thống đối soát SePay',
          payoutChannel: 'SEPAY_WEBHOOK',
          bankReference: referenceNumber,
          note: transactionContent,
        });
        return { success: true, message: `Tự động phê duyệt giải ngân lệnh rút tiền #${matchedRequest.id} thành công` };
      } else {
        console.warn(`PaymentService: No pending withdraw request matched payout code ${withdrawCode}`);
      }
    }
    let walletShortId = '';
    const walletMatch = transactionContent.match(/ZMWALLET([a-zA-Z0-9]+)/i);
    if (walletMatch && walletMatch[1]) {
      walletShortId = walletMatch[1];
    }

    if (walletShortId) {
      console.log(`PaymentService: Detected wallet deposit webhook for user short ID: ${walletShortId}, amount: ${amountIn}`);
      // Tìm ví của user có ID bắt đầu bằng walletShortId
      const wallet = await this.prisma.wallet.findFirst({
        where: {
          buyerId: {
            startsWith: walletShortId.toLowerCase(),
          },
        },
      });

      if (!wallet) {
        console.error(`PaymentService: No wallet matches user short ID: ${walletShortId}`);
        return { success: false, message: `Không tìm thấy ví của người dùng với mã ${walletShortId}` };
      }

      // Kiểm tra xem giao dịch này đã được xử lý chưa để tránh cộng tiền trùng lặp (Idempotency Check)
      const existingTx = await this.prisma.walletTransaction.findFirst({
        where: {
          walletId: wallet.id,
          description: {
            contains: `Ref: ${referenceNumber}`,
          },
        },
      });

      if (existingTx) {
        console.log(`PaymentService: Deposit reference ${referenceNumber} already processed for wallet ${wallet.id}`);
        return { success: true, message: 'Giao dịch đã được xử lý trước đó' };
      }

      // Tìm pending WalletTransaction của ví này để update thành SUCCESS
      const pendingTx = await this.prisma.walletTransaction.findFirst({
        where: {
          walletId: wallet.id,
          status: 'PENDING',
          type: 'DEPOSIT',
        },
        orderBy: { createdAt: 'desc' },
      });

      // Cộng tiền vào ví
      await this.prisma.wallet.update({
        where: { id: wallet.id },
        data: { balance: { increment: amountIn } },
      });

      if (pendingTx) {
        // Update pending tx thành SUCCESS và ghi đúng số tiền thực tế
        await this.prisma.walletTransaction.update({
          where: { id: pendingTx.id },
          data: {
            amount: amountIn,
            status: 'SUCCESS',
            description: `Nạp tiền thành công qua QR (Ref: ${referenceNumber})`,
          },
        });
        console.log(`PaymentService: Updated pending tx ${pendingTx.id} to SUCCESS for wallet ${wallet.id}`);
      } else {
        // Không có pending tx → tạo mới
        await this.prisma.walletTransaction.create({
          data: {
            walletId: wallet.id,
            amount: amountIn,
            type: 'DEPOSIT',
            description: `Nạp tiền tự động qua QR Ngân hàng (Ref: ${referenceNumber})`,
            status: 'SUCCESS',
          },
        });
      }

      console.log(`PaymentService: Successfully credited ${amountIn} to wallet of user ${wallet.buyerId}`);
      await this.adjustCompanyBankBalance(amountIn);
      return { success: true, message: 'Nạp tiền ví thành công' };
    }

    // Tìm mã đơn hàng từ trường code hoặc transactionContent (Regex ZM[A-Z0-9]+)
    let orderShortId = code ? code.replace(/^ZM/i, '') : '';
    if (!orderShortId && transactionContent) {
      const match = transactionContent.match(/ZM([a-zA-Z0-9]+)/i);
      if (match && match[1]) {
        orderShortId = match[1];
      }
    }

    if (!orderShortId) {
      console.error('PaymentService: Cannot extract Order ID from content:', transactionContent);
      return { success: false, message: 'Nội dung chuyển khoản không hợp lệ' };
    }

    const orderMatchWhere = {
      OR: [
        { orderId: { equals: orderShortId, mode: 'insensitive' as const } },
        { orderId: { endsWith: orderShortId, mode: 'insensitive' as const } },
        { orderId: { startsWith: orderShortId, mode: 'insensitive' as const } },
      ],
    };

    // Ưu tiên tìm giao dịch PENDING mới nhất khớp với mã (tránh đụng đơn cũ cùng prefix ngày/giờ)
    const pendingMatches = await this.prisma.transaction.findMany({
      where: {
        ...orderMatchWhere,
        status: 'PENDING',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (pendingMatches.length === 0) {
      const completedTx = await this.prisma.transaction.findFirst({
        where: {
          ...orderMatchWhere,
          status: 'SUCCESS',
        },
        orderBy: { createdAt: 'desc' },
      });

      if (completedTx) {
        console.log(`PaymentService: Transaction ${completedTx.id} already processed`);
        return { success: true, message: 'Giao dịch đã được xử lý trước đó' };
      }

      // Lưới an toàn chuyển khoản muộn: nếu đơn đã quá hạn 15p hoặc bị hủy nhưng tiền thật đã vào Ngân hàng -> tự động hoàn vào Ví ZeroPay
      const expiredTx = await this.prisma.transaction.findFirst({
        where: {
          ...orderMatchWhere,
          status: { in: ['EXPIRED', 'FAILED'] },
        },
        orderBy: { createdAt: 'desc' },
      });

      if (expiredTx && amountIn > 0) {
        return this.creditLatePaymentToWallet(
          expiredTx.buyerId,
          expiredTx.orderId,
          amountIn,
          referenceNumber,
        );
      }

      console.error(`PaymentService: No transaction matching short order ID: ${orderShortId}`);
      return { success: false, message: `Không tìm thấy đơn hàng với mã ${orderShortId}` };
    }

    // Nếu trùng tiền chính xác với 1 đơn lẻ trong danh sách PENDING, ưu tiên chọn đơn đó
    const exactSingleTx = pendingMatches.find(
      (tx) => amountIn > 0 && Math.abs(amountIn - Number(tx.amount)) <= 100,
    );
    const primaryTx = exactSingleTx || pendingMatches[0];

    // Kiểm tra xem đơn này có thuộc nhóm checkout nhiều shop (cùng checkoutGroupId) không
    const groupOrderIds = await this.fetchCheckoutGroupOrderIds(primaryTx.orderId);
    const pendingGroupTxs = await this.prisma.transaction.findMany({
      where: {
        orderId: { in: groupOrderIds },
        status: 'PENDING',
      },
    });

    const targetTxs = (() => {
      if (pendingGroupTxs.length > 1 && amountIn > 0) {
        const groupTotal = pendingGroupTxs.reduce((sum, tx) => sum + Number(tx.amount), 0);
        // Cho phép sai số làm tròn +-100đ khi cộng nhiều đơn shop
        if (amountIn >= groupTotal - 100) {
          return pendingGroupTxs;
        }
        // Nếu khách thanh toán lại đúng 1 đơn lẻ trong nhóm
        if (exactSingleTx) {
          return [exactSingleTx];
        }
      }
      return [primaryTx];
    })();

    // Chặn race condition: kiểm tra trạng thái thực tế bên order-service trước khi chốt SUCCESS
    try {
      const ordRes = await fetch(
        `${this.getOrderServiceUrl()}/orders/${encodeURIComponent(primaryTx.orderId)}`,
      );
      if (ordRes.ok) {
        const ordData: any = await ordRes.json();
        if (ordData?.status === 'CANCELLED') {
          await this.prisma.transaction.updateMany({
            where: { id: { in: targetTxs.map((t) => t.id) }, status: 'PENDING' },
            data: { status: 'EXPIRED' },
          });
          if (amountIn > 0) {
            return this.creditLatePaymentToWallet(
              primaryTx.buyerId,
              primaryTx.orderId,
              amountIn,
              referenceNumber,
            );
          }
          return {
            success: false,
            message: `Đơn hàng #${primaryTx.orderId} đã bị hủy trước khi nhận thanh toán.`,
          };
        }
      }
    } catch (e) {
      console.warn('[PaymentService] Could not check order status before webhook commit:', e);
    }

    const expectedTotal = targetTxs.reduce((sum, tx) => sum + Number(tx.amount), 0);
    if (amountIn > 0 && amountIn < expectedTotal - 100) {
      console.warn(
        `PaymentService: Received amount ${amountIn} < expected ${expectedTotal} for order short ID ${orderShortId}`,
      );
      return {
        success: false,
        message: `Số tiền chuyển khoản (${amountIn}) nhỏ hơn giá trị cần thanh toán (${expectedTotal})`,
      };
    }

    await this.prisma.transaction.updateMany({
      where: { id: { in: targetTxs.map((tx) => tx.id) } },
      data: {
        status: 'SUCCESS',
        providerTxId: referenceNumber,
      },
    });

    await this.adjustCompanyBankBalance(amountIn > 0 ? amountIn : expectedTotal);

    await Promise.all(
      targetTxs.map((tx) => this.updateOrderStatusOnOrderService(tx.orderId, 'PROCESSING')),
    );

    console.log(
      `PaymentService: Successfully verified payment (${targetTxs.length} order(s)) for ${targetTxs.map((t) => t.orderId).join(', ')}`,
    );
    return { success: true, message: 'Thanh toán thành công' };
  }

  /**
   * Đóng giao dịch PENDING sang EXPIRED khi đơn VietQR quá hạn hoặc bị hủy trước khi thanh toán.
   */
  async expireOrderTransaction(orderId: string, reason?: string) {
    const res = await this.prisma.transaction.updateMany({
      where: { orderId, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
    return {
      success: true,
      orderId,
      expiredCount: res.count,
      reason: reason || 'EXPIRED',
    };
  }

  /**
   * Lưới an toàn chống mất tiền khi Buyer chuyển khoản muộn sau khi đơn đã hết hạn/hủy:
   * Tự động ghi có số tiền đã chuyển vào Ví ZeroPay của khách (có idempotency theo mã ref).
   */
  private async creditLatePaymentToWallet(
    buyerId: string,
    orderId: string,
    amountIn: number,
    referenceNumber: string,
  ) {
    const wallet = await this.getWallet(buyerId);

    const existingRefund = await this.prisma.walletTransaction.findFirst({
      where: {
        walletId: wallet.id,
        type: 'REFUND',
        description: { contains: referenceNumber },
      },
    });
    if (existingRefund) {
      return {
        success: true,
        duplicate: true,
        latePaymentRefunded: true,
        refundedAmount: amountIn,
        buyerId,
        orderId,
        message: 'Giao dịch hoàn tiền chuyển khoản muộn đã được ghi nhận trước đó.',
      };
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.wallet.update({
        where: { id: wallet.id },
        data: { balance: { increment: amountIn } },
      });
      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: amountIn,
          type: 'REFUND',
          description: `Tự động hoàn tiền vào Ví ZeroPay do chuyển khoản muộn sau khi đơn #${orderId} đã hết hạn thanh toán VietQR (Ref: ${referenceNumber})`,
          status: 'SUCCESS',
        },
      });
      await this.adjustCompanyBankBalance(amountIn, tx);
    });

    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      await fetch(`${authUrl}/auth/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: 'Hệ thống Đối soát SePay',
          action: `Hoàn ${Math.round(amountIn).toLocaleString('vi-VN')}đ vào Ví ZeroPay của ${buyerId} do chuyển khoản muộn cho đơn đã hết hạn #${orderId} (Ref: ${referenceNumber})`,
          module: 'FINANCE',
          actionType: 'LATE_PAYMENT_REFUND',
          targetId: orderId,
          targetName: buyerId,
        }),
      });
    } catch (e) {
      console.warn('[PaymentService] Failed to log late-payment refund audit:', e);
    }

    return {
      success: true,
      latePaymentRefunded: true,
      refundedAmount: amountIn,
      buyerId,
      orderId,
      message: `Đơn #${orderId} đã hết hạn thanh toán. Hệ thống đã tự động hoàn ${Math.round(amountIn).toLocaleString('vi-VN')}đ vào Ví ZeroPay của khách.`,
    };
  }

  async getWalletTransactions(buyerId: string) {
    const wallet = await this.getWallet(buyerId);
    return this.prisma.walletTransaction.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createWithdrawRequest(
    shopId: string,
    amount: number,
    bankName: string,
    bankAccount: string,
    accountName: string,
    idempotencyKey?: string,
  ) {
    if (amount <= 0) {
      throw new BadRequestException('Số tiền rút phải lớn hơn 0!');
    }

    // 1. Kiểm tra Idempotency trước khi trừ tiền ví
    if (idempotencyKey) {
      const existingReq = await this.prisma.withdrawRequest.findUnique({
        where: { idempotencyKey },
      });
      if (existingReq) {
        console.log(
          `[PaymentService] Idempotent duplicate withdraw request detected for key "${idempotencyKey}". Returning existing request.`,
        );
        return existingReq;
      }
    }

    const wallet = await this.getWallet(shopId);

    try {
      return await this.prisma.$transaction(async (prismaTx) => {
        // Khóa dòng ví cấp CSDL (Pessimistic Row Lock: SELECT ... FOR UPDATE)
        const lockedWallets: any[] = await prismaTx.$queryRaw`
          SELECT id, "buyerId", balance
          FROM payment."Wallet"
          WHERE "buyerId" = ${shopId}
          FOR UPDATE
        `;

        if (!lockedWallets || lockedWallets.length === 0) {
          throw new BadRequestException('Không tìm thấy thông tin ví doanh thu!');
        }

        const currentWallet = lockedWallets[0];
        if (currentWallet.balance < amount) {
          throw new BadRequestException(
            `Số dư ví doanh thu (${Number(currentWallet.balance).toLocaleString('vi-VN')}đ) không đủ để rút (${Number(amount).toLocaleString('vi-VN')}đ)!`
          );
        }

        await prismaTx.$executeRaw`
          UPDATE payment."Wallet"
          SET balance = balance - ${amount},
              "updatedAt" = NOW()
          WHERE id = ${currentWallet.id}
        `;

        const request = await prismaTx.withdrawRequest.create({
          data: {
            shopId,
            amount,
            bankName,
            bankAccount,
            accountName,
            status: 'PENDING',
            idempotencyKey: idempotencyKey || null,
          },
        });

        await prismaTx.walletTransaction.create({
          data: {
            walletId: currentWallet.id,
            amount,
            type: 'WITHDRAW',
            description: `Rút tiền về tài khoản ngân hàng ${bankName} (${bankAccount}) - Mã yêu cầu: ${request.id}`,
            status: 'PENDING',
          },
        });

        return request;
      });
    } catch (err: any) {
      if (
        err.code === 'P2002' ||
        err.message?.includes('uq_withdraw_idempotency_key') ||
        err.message?.includes('idempotencyKey')
      ) {
        if (idempotencyKey) {
          const winningReq = await this.prisma.withdrawRequest.findUnique({
            where: { idempotencyKey },
          });
          if (winningReq) {
            console.log(
              `[PaymentService] Concurrent duplicate withdraw caught via unique constraint. Returning winning request.`,
            );
            return winningReq;
          }
        }
      }
      throw err;
    }
  }

  private formatWithdrawDisplayCode(id: string): string {
    if (!id) return '#WR-000000';
    if (id.startsWith('#WR-')) return id;
    const hex = id.replace(/-/g, '').substring(0, 8);
    const num = (parseInt(hex, 16) % 899999) + 100000;
    return `#WR-${num}`;
  }

  private async recordWithdrawalAuditLog(
    request: any,
    status: 'APPROVED' | 'REJECTED',
    meta?: {
      actorEmail?: string;
      actorName?: string;
      payoutChannel?: string;
      bankReference?: string;
      note?: string;
    },
  ) {
    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      let recipientName = request.accountName || request.shopId;
      try {
        const shopRes = await fetch(`${authUrl}/auth/shops/${encodeURIComponent(request.shopId)}`);
        if (shopRes.ok) {
          const shopData: any = await shopRes.json();
          if (shopData?.name) recipientName = shopData.name;
        }
      } catch {
        // Fallback sang accountName nếu là tài khoản Buyer hoặc auth-service không trả Shop
      }

      const displayCode = this.formatWithdrawDisplayCode(request.id);
      const amountStr = Math.round(Number(request.amount || 0)).toLocaleString('vi-VN');
      const actor = meta?.actorEmail || meta?.actorName || 'CSKH ZeroMall';
      const bankRef = meta?.bankReference?.trim();
      const note = meta?.note?.trim();

      const actionText =
        status === 'APPROVED'
          ? `[GIẢI NGÂN RÚT TIỀN] Đã chuyển khoản ${amountStr}đ từ TK Ngân hàng Công ty tới ${recipientName} (${request.bankName} • STK: ${request.bankAccount} • Chủ TK: ${request.accountName}) — Mã lệnh ${displayCode}${
              bankRef ? ` • Mã GD: ${bankRef}` : ''
            }`
          : `[TỪ CHỐI RÚT TIỀN] Từ chối lệnh rút ${amountStr}đ của ${recipientName} (${displayCode}), đã hoàn tiền lại vào ví${
              note ? ` • Lý do: ${note}` : ''
            }`;

      const res = await fetch(`${authUrl}/auth/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: actor,
          action: actionText,
          module: 'FINANCE',
          actionType: status === 'APPROVED' ? 'APPROVE' : 'REJECT',
          targetId: displayCode,
          targetName: `${recipientName} (${request.bankName} - ${request.bankAccount})`,
          metadata: {
            withdrawRequestId: request.id,
            displayCode,
            ownerId: request.shopId,
            recipientName,
            amount: Number(request.amount || 0),
            bankName: request.bankName,
            bankAccount: request.bankAccount,
            accountName: request.accountName,
            payoutChannel: meta?.payoutChannel || 'CS_QR_MANUAL',
            bankReference: bankRef || null,
            note: note || null,
            processedAt: request.processedAt || new Date().toISOString(),
          },
        }),
      });
      if (!res.ok) {
        console.warn(`[PaymentService] AuditLog API returned ${res.status} for withdraw ${request.id}`);
      }
    } catch (err) {
      console.warn('[PaymentService] Failed to record withdrawal AuditLog:', (err as Error).message);
    }
  }

  async approveWithdrawRequest(
    id: string,
    status: 'APPROVED' | 'REJECTED',
    meta?: {
      actorEmail?: string;
      actorName?: string;
      payoutChannel?: string;
      bankReference?: string;
      note?: string;
    },
  ) {
    const request = await this.prisma.withdrawRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Không tìm thấy yêu cầu rút tiền');
    }

    if (request.status !== 'PENDING') {
      if (request.status === status) {
        return request;
      }
      throw new BadRequestException('Yêu cầu rút tiền này đã được xử lý trước đó!');
    }

    const processedBy = meta?.actorEmail || meta?.actorName || 'CSKH ZeroMall';
    const payoutChannel = meta?.payoutChannel || 'CS_QR_MANUAL';
    const bankReference = meta?.bankReference?.trim() || null;
    const reviewNote = meta?.note?.trim() || null;
    const now = new Date();

    const updated = await this.prisma.$transaction(async (prismaTx) => {
      const updatedRequest = await prismaTx.withdrawRequest.update({
        where: { id },
        data: {
          status,
          processedBy,
          processedAt: now,
          payoutChannel,
          bankReference,
          reviewNote,
        },
      });

      const wallet = await prismaTx.wallet.findUnique({
        where: { buyerId: request.shopId },
      });

      if (wallet) {
        if (status === 'APPROVED') {
          const withdrawTx = await prismaTx.walletTransaction.findFirst({
            where: {
              walletId: wallet.id,
              type: 'WITHDRAW',
              description: { contains: id },
            },
          });
          if (withdrawTx) {
            const suffix = ` (Đã giải ngân bởi ${processedBy}${
              bankReference ? `, Mã GD: ${bankReference}` : ''
            })`;
            await prismaTx.walletTransaction.update({
              where: { id: withdrawTx.id },
              data: {
                status: 'SUCCESS',
                description: withdrawTx.description.includes('Đã giải ngân bởi')
                  ? withdrawTx.description
                  : `${withdrawTx.description}${suffix}`,
              },
            });
          }
          await this.adjustCompanyBankBalance(-request.amount, prismaTx);
        } else if (status === 'REJECTED') {
          await prismaTx.wallet.update({
            where: { buyerId: request.shopId },
            data: {
              balance: {
                increment: request.amount,
              },
            },
          });

          await prismaTx.walletTransaction.create({
            data: {
              walletId: wallet.id,
              amount: request.amount,
              type: 'REFUND',
              description: `Hoàn tiền rút về tài khoản ngân hàng do yêu cầu bị từ chối (${processedBy}${
                reviewNote ? `: ${reviewNote}` : ''
              }) - Mã: ${id}`,
              status: 'SUCCESS',
            },
          });

          await prismaTx.walletTransaction.updateMany({
            where: {
              walletId: wallet.id,
              type: 'WITHDRAW',
              description: { contains: id },
            },
            data: { status: 'FAILED' },
          });
        }
      }

      return updatedRequest;
    });

    await this.recordWithdrawalAuditLog(updated, status, {
      actorEmail: processedBy,
      actorName: meta?.actorName,
      payoutChannel,
      bankReference: bankReference || undefined,
      note: reviewNote || undefined,
    });

    return updated;
  }

  async getWithdrawRequests(shopId?: string) {
    if (shopId) {
      return this.prisma.withdrawRequest.findMany({
        where: { shopId },
        orderBy: { createdAt: 'desc' },
      });
    }
    return this.prisma.withdrawRequest.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getWithdrawRequestById(id: string) {
    return this.prisma.withdrawRequest.findUnique({
      where: { id },
    });
  }

  // Hoàn tiền đơn hàng vào ví người mua (kèm kiểm tra thanh toán & chống hoàn trùng)
  async refundOrder(orderId: string, buyerId: string, amount: number) {
    const numericAmount = Number(amount || 0);
    if (numericAmount <= 0 || isNaN(numericAmount)) {
      console.log(`[PaymentService] Skip refund for order ${orderId}: non-positive amount ${amount}`);
      return { skipped: true, reason: 'NON_POSITIVE_AMOUNT' };
    }

    const paidTx = await this.prisma.transaction.findFirst({
      where: { orderId, status: 'SUCCESS' },
    });
    if (!paidTx) {
      console.warn(`[PaymentService] Skip refund for unpaid order ${orderId} (no SUCCESS payment transaction)`);
      return { skipped: true, reason: 'UNPAID_ORDER' };
    }

    const wallet = await this.getWallet(buyerId);

    const existingRefund = await this.prisma.walletTransaction.findFirst({
      where: {
        walletId: wallet.id,
        type: 'REFUND',
        status: 'SUCCESS',
        description: { contains: `#${orderId}` },
      },
    });
    if (existingRefund) {
      console.log(`[PaymentService] Refund already processed for order ${orderId}. Skipping duplicate.`);
      return wallet;
    }

    const activeEscrow = await this.prisma.escrowTransaction.findFirst({
      where: { orderId, status: { in: ['HELD', 'DISPUTE_FROZEN'] } },
    });
    if (activeEscrow) {
      await this.cancelEscrow(orderId);
    }

    const updatedWallet = await this.prisma.$transaction(async (tx) => {
      const w = await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: {
            increment: numericAmount,
          },
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: wallet.id,
          amount: numericAmount,
          type: 'REFUND',
          description: `Hoàn tiền trả hàng cho đơn hàng #${orderId}`,
          status: 'SUCCESS',
        },
      });

      return w;
    });

    console.log(`PaymentService: Refunded ${numericAmount} for order ${orderId} to user ${buyerId} wallet`);
    return updatedWallet;
  }

  async getCommissionRate(): Promise<number> {
    const config = await this.prisma.systemConfig.findUnique({
      where: { key: 'commission_rate' },
    });
    if (!config) {
      return 5.0; // Mặc định chiết khấu sàn 5.0%
    }
    return parseFloat(config.value);
  }

  async updateCommissionRate(rate: number) {
    return this.prisma.systemConfig.upsert({
      where: { key: 'commission_rate' },
      update: { value: rate.toString() },
      create: { key: 'commission_rate', value: rate.toString() },
    });
  }

  async creditShopRevenue(payload: { orderId: string; totalAmount: number; items: { shopId: string; amount: number }[] }) {
    const rate = await this.getCommissionRate();
    
    // Kiểm tra trùng lặp
    const existingTx = await this.prisma.walletTransaction.findFirst({
      where: {
        description: {
          contains: `đơn hàng #${payload.orderId}`
        }
      }
    });
    if (existingTx) {
      console.log(`PaymentService: Revenue already credited for order ${payload.orderId}`);
      return { success: true, message: 'Revenue already credited' };
    }

    return this.prisma.$transaction(async (prismaTx) => {
      for (const item of payload.items) {
        const shopItemsTotal = item.amount;
        const commissionFee = shopItemsTotal * (rate / 100);
        const netRevenue = shopItemsTotal - commissionFee;

        // 1. Cộng tiền ví Shop
        let shopWallet = await prismaTx.wallet.findUnique({
          where: { buyerId: item.shopId }
        });
        if (!shopWallet) {
          shopWallet = await prismaTx.wallet.create({
            data: { buyerId: item.shopId, balance: 0 }
          });
        }

        const updatedShopWallet = await prismaTx.wallet.update({
          where: { id: shopWallet.id },
          data: {
            balance: {
              increment: netRevenue
            }
          }
        });

        await prismaTx.walletTransaction.create({
          data: {
            walletId: updatedShopWallet.id,
            amount: netRevenue,
            type: 'REVENUE',
            description: `Nhận doanh thu đơn hàng #${payload.orderId} (Đã khấu trừ chiết khấu sàn ${rate}%: -${Math.round(commissionFee).toLocaleString('vi-VN')}đ)`,
            status: 'SUCCESS'
          }
        });

        // 2. Cộng tiền chiết khấu về ví Sàn
        let platformWallet = await prismaTx.wallet.findUnique({
          where: { buyerId: 'PLATFORM' }
        });
        if (!platformWallet) {
          platformWallet = await prismaTx.wallet.create({
            data: { buyerId: 'PLATFORM', balance: 0 }
          });
        }

        const updatedPlatformWallet = await prismaTx.wallet.update({
          where: { id: platformWallet.id },
          data: {
            balance: {
              increment: commissionFee
            }
          }
        });

        await prismaTx.walletTransaction.create({
          data: {
            walletId: updatedPlatformWallet.id,
            amount: commissionFee,
            type: 'COMMISSION',
            description: `Chiết khấu sàn đơn hàng #${payload.orderId} từ Shop ${item.shopId}`,
            status: 'SUCCESS'
          }
        });
      }

      return { success: true };
    });
  }

  // ─── ESCROW MANAGEMENT ───────────────────────────────────────────────────

  async createEscrow(orderId: string, shopId: string, amount: number, customCommissionRate?: number) {
    // Idempotency check: Đã có escrow cho đơn này chưa?
    const existing = await this.prisma.escrowTransaction.findUnique({
      where: { orderId_shopId: { orderId, shopId } }
    });
    if (existing) {
      console.log(`[Escrow] Escrow for order ${orderId} already exists (status: ${existing.status}). Skip.`);
      return existing;
    }

    // Ưu tiên tỷ lệ chiết khấu được truyền vào (bảo lưu tại thời điểm đặt hàng), nếu không có thì lấy tỷ lệ hiện tại của sàn
    let commissionRate = customCommissionRate;
    if (commissionRate === undefined || commissionRate === null) {
      const config = await this.prisma.systemConfig.findUnique({ where: { key: 'commission_rate' } });
      commissionRate = config ? parseFloat(config.value) : 5;
    }

    // Thời gian tạm giữ 7 ngày chuẩn sàn TMĐT
    const HOLD_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
    const releaseAt = new Date(Date.now() + HOLD_DURATION_MS);

    return await this.prisma.$transaction(async (tx) => {
      // Tạo bản ghi Escrow
      const escrow = await tx.escrowTransaction.create({
        data: {
          orderId,
          shopId,
          amount,
          commissionRate,
          status: 'HELD',
          releaseAt
        }
      });

      // Cộng vào onHoldBalance của Shop
      let shopWallet = await tx.wallet.findUnique({ where: { buyerId: shopId } });
      if (!shopWallet) {
        shopWallet = await tx.wallet.create({ data: { buyerId: shopId, balance: 0, onHoldBalance: 0 } });
      }
      await tx.wallet.update({
        where: { id: shopWallet.id },
        data: { onHoldBalance: { increment: amount } }
      });

      console.log(`[Escrow] Created escrow for order ${orderId}: ${amount}đ, shopId=${shopId}, releaseAt=${releaseAt.toISOString()}`);
      return escrow;
    });
  }

  async releaseEscrow(
    orderId: string,
    meta?: {
      shippingFee?: number;
      platformDiscountAmount?: number;
      platformShippingDiscount?: number;
      isFreeshipXtraVoucher?: boolean;
      freeshipFee?: number;
    },
  ) {
    let escrow = await this.prisma.escrowTransaction.findFirst({ where: { orderId } });
    let resolvedShippingFee = meta?.shippingFee;
    let resolvedPlatformDiscount = meta?.platformDiscountAmount;
    let resolvedShippingDiscount = meta?.platformShippingDiscount;
    let resolvedIsFreeshipXtraVoucher = meta?.isFreeshipXtraVoucher;
    let resolvedFreeshipFee = meta?.freeshipFee;

    if (
      !escrow ||
      resolvedShippingFee === undefined ||
      resolvedPlatformDiscount === undefined ||
      resolvedShippingDiscount === undefined ||
      resolvedIsFreeshipXtraVoucher === undefined ||
      resolvedFreeshipFee === undefined
    ) {
      try {
        const orderRes = await fetch(`${this.getOrderServiceUrl()}/orders/${orderId}`);
        if (orderRes.ok) {
          const orderData: any = await orderRes.json();
          if (resolvedShippingFee === undefined) {
            resolvedShippingFee = Number(orderData.shippingFee || 0);
          }
          if (resolvedPlatformDiscount === undefined) {
            resolvedPlatformDiscount = Number(orderData.platformDiscountAmount || 0);
          }
          if (resolvedShippingDiscount === undefined) {
            resolvedShippingDiscount = Number(orderData.platformShippingDiscount || 0);
          }
          if (resolvedIsFreeshipXtraVoucher === undefined) {
            resolvedIsFreeshipXtraVoucher = Boolean(orderData.isFreeshipXtraVoucher);
          }
          if (!escrow) {
            console.log(`[Escrow] Escrow record not found for order ${orderId}, auto-creating from order-service...`);
            const shopId = orderData.shopId || (orderData.items && orderData.items[0]?.shopId) || 'default-shop-id';
            const itemSubtotal = orderData.items?.reduce((s: number, i: any) => s + i.price * i.quantity, 0) ?? (orderData.totalAmount - (orderData.shippingFee || 0));
            const shopDiscount = orderData.shopDiscountAmount || 0;
            const amount = Math.max(0, itemSubtotal - shopDiscount);
            const commRate = orderData.commissionRate ?? 5;
            escrow = await this.createEscrow(orderId, shopId, amount, commRate);
          }
          if (resolvedFreeshipFee === undefined && escrow) {
            try {
              const targetShopId = escrow.shopId || orderData.shopId || orderData.items?.[0]?.shopId;
              const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
              if (targetShopId) {
                const shopRes = await fetch(`${authUrl}/auth/shops/${targetShopId}`);
                if (shopRes.ok) {
                  const shopData: any = await shopRes.json();
                  const settings =
                    typeof shopData?.shippingSettings === 'string'
                      ? JSON.parse(shopData.shippingSettings)
                      : shopData?.shippingSettings || {};
                  if (settings?.hasFreeshipXtra) {
                    const rate = Number(settings.freeshipXtraRate) || 7;
                    const shopItems = Array.isArray(orderData.items)
                      ? orderData.items.filter((it: any) => !it.shopId || it.shopId === targetShopId)
                      : [];
                    let computedFsx = 0;
                    for (const item of shopItems) {
                      const perUnit = Math.min(Math.round(Number(item.price || 0) * (rate / 100)), 30000);
                      computedFsx += perUnit * Number(item.quantity || 1);
                    }
                    resolvedFreeshipFee = computedFsx;
                  } else {
                    resolvedFreeshipFee = 0;
                  }
                }
              }
            } catch (fsErr) {
              console.warn(`[Escrow] Could not resolve Freeship Xtra fee for order ${orderId}:`, fsErr);
            }
          }
        }
      } catch (err) {
        console.error(`[Escrow] Error fetching order ${orderId} from order-service:`, err);
      }
    }

    if (!escrow) {
      console.log(`[Escrow] Could not resolve escrow for order ${orderId}. Skipping.`);
      return { success: true, skipped: true };
    }

    if (escrow.status !== 'HELD') {
      console.log(`[Escrow] Order ${orderId} escrow already ${escrow.status}. Skip release.`);
      return { success: true, skipped: true };
    }

    const commission = Math.round(escrow.amount * (escrow.commissionRate / 100));
    const grossAfterCommission = Math.max(0, Math.round(escrow.amount) - commission);
    const freeshipFee = Math.min(grossAfterCommission, Math.max(0, Math.round(Number(resolvedFreeshipFee || 0))));
    const netRevenue = Math.max(0, grossAfterCommission - freeshipFee);
    const shippingFee = Math.max(0, Math.round(Number(resolvedShippingFee || 0)));
    const platformSubsidy = Math.max(0, Math.round(Number(resolvedPlatformDiscount || 0)));
    const shippingSubsidy = Math.max(0, Math.round(Number(resolvedShippingDiscount || 0)));
    const isFreeshipXtraVoucher = Boolean(resolvedIsFreeshipXtraVoucher);

    // Nếu là Freeship Xtra: ZMX Express chịu phần giảm ship (đã bù bằng phí Freeship Xtra từ shop).
    // Nếu là Freeship Toàn Sàn thường: Sàn (PLATFORM_SUBSIDY) chịu, ZMX vẫn nhận đủ cước gốc.
    const zmxShippingRevenue = isFreeshipXtraVoucher ? shippingFee : shippingFee + shippingSubsidy;
    const platformFreeshipSubsidy = isFreeshipXtraVoucher ? 0 : shippingSubsidy;
    const zmxFreeshipXtraSubsidy = isFreeshipXtraVoucher ? shippingSubsidy : 0;

    return await this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái escrow nguyên tử (idempotent chống giải ngân trùng)
      const claimed = await tx.escrowTransaction.updateMany({
        where: { id: escrow.id, status: 'HELD' },
        data: { status: 'RELEASED' },
      });
      if (claimed.count === 0) {
        console.log(`[Escrow] Order ${orderId} escrow was already released concurrently. Skip.`);
        return { success: true, skipped: true };
      }

      // 2. Trừ onHoldBalance và cộng balance của Shop
      let shopWallet = await tx.wallet.findUnique({ where: { buyerId: escrow.shopId } });
      if (!shopWallet) {
        shopWallet = await tx.wallet.create({
          data: { buyerId: escrow.shopId, balance: 0, onHoldBalance: 0 },
        });
      }
      await tx.$executeRaw`
        UPDATE payment."Wallet"
        SET "onHoldBalance" = GREATEST(0, "onHoldBalance" - ${escrow.amount}),
            balance = balance + ${netRevenue},
            "updatedAt" = NOW()
        WHERE id = ${shopWallet.id}
      `;
      await tx.walletTransaction.create({
        data: {
          walletId: shopWallet.id,
          amount: netRevenue,
          type: 'REVENUE',
          description: freeshipFee > 0
            ? `Giải ngân doanh thu đơn hàng #${orderId} (sau chiết khấu ${escrow.commissionRate}% & phí Freeship Xtra -${Math.round(freeshipFee).toLocaleString('vi-VN')}đ)`
            : `Giải ngân doanh thu đơn hàng #${orderId} (sau chiết khấu ${escrow.commissionRate}%)`,
          status: 'SUCCESS',
        },
      });

      // 3. Cộng chiết khấu sàn vào ví sàn (PLATFORM) — tách riêng với phí Freeship Xtra của ZMX Express
      let platformWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM' } });
      if (!platformWallet) {
        platformWallet = await tx.wallet.create({ data: { buyerId: 'PLATFORM', balance: 0, onHoldBalance: 0 } });
      }
      await tx.wallet.update({
        where: { id: platformWallet.id },
        data: { balance: { increment: commission } }
      });
      await tx.walletTransaction.create({
        data: {
          walletId: platformWallet.id,
          amount: commission,
          type: 'COMMISSION',
          description: `Chiết khấu sàn ${escrow.commissionRate}% đơn hàng #${orderId} từ Shop ${escrow.shopId}`,
          status: 'SUCCESS'
        }
      });

      // 4. Hạch toán doanh thu vận chuyển & Phí dịch vụ Freeship Xtra vào ví ZMX Express (ZMX_LOGISTICS)
      if (zmxShippingRevenue > 0 || freeshipFee > 0 || zmxFreeshipXtraSubsidy > 0) {
        let logisticsWallet = await tx.wallet.findUnique({ where: { buyerId: 'ZMX_LOGISTICS' } });
        if (!logisticsWallet) {
          logisticsWallet = await tx.wallet.create({
            data: { buyerId: 'ZMX_LOGISTICS', balance: 0, onHoldBalance: 0 },
          });
        }
        const totalZmxCredit = zmxShippingRevenue + freeshipFee;
        if (totalZmxCredit > 0) {
          await tx.wallet.update({
            where: { id: logisticsWallet.id },
            data: { balance: { increment: totalZmxCredit } },
          });
        }
        if (zmxShippingRevenue > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: logisticsWallet.id,
              amount: zmxShippingRevenue,
              type: 'SHIPPING_REVENUE',
              description: `Doanh thu cước vận chuyển ZMX đơn hàng #${orderId}`,
              status: 'SUCCESS',
            },
          });
        }
        if (freeshipFee > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: logisticsWallet.id,
              amount: freeshipFee,
              type: 'FREESHIP_XTRA_FEE',
              description: `Phí dịch vụ Freeship Xtra đơn hàng #${orderId} từ Shop ${escrow.shopId}`,
              status: 'SUCCESS',
            },
          });
        }
        if (zmxFreeshipXtraSubsidy > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: logisticsWallet.id,
              amount: zmxFreeshipXtraSubsidy,
              type: 'FREESHIP_XTRA_SUBSIDY',
              description: `ZMX Express tài trợ mã Freeship Xtra đơn hàng #${orderId}`,
              status: 'INFO',
            },
          });
        }
      }

      // 5. Ghi nhận chi phí Quỹ Voucher Toàn Sàn (PLATFORM_SUBSIDY)
      const totalPlatformFundSpent = platformSubsidy + platformFreeshipSubsidy;
      if (totalPlatformFundSpent > 0) {
        let subsidyWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM_SUBSIDY' } });
        if (!subsidyWallet) {
          subsidyWallet = await tx.wallet.create({
            data: { buyerId: 'PLATFORM_SUBSIDY', balance: 0, onHoldBalance: 0 },
          });
        }
        // Ưu tiên trừ từ ngân sách đang cấp cho các mã (onHoldBalance) trước, phần vượt trừ vào balance khả dụng
        // Giới hạn không để âm (tránh lỗi CHECK balance >= 0 làm rollback tiền giải ngân của Shop)
        const currentHold = Math.max(0, Number(subsidyWallet.onHoldBalance || 0));
        const currentBal = Math.max(0, Number(subsidyWallet.balance || 0));
        const deductFromHold = Math.min(currentHold, totalPlatformFundSpent);
        const remainingNeeded = totalPlatformFundSpent - deductFromHold;
        const deductFromBalance = Math.min(currentBal, remainingNeeded);
        const uncoveredShortfall = remainingNeeded - deductFromBalance;
        if (uncoveredShortfall > 0) {
          console.warn(
            `[Escrow] PLATFORM_SUBSIDY shortfall ${uncoveredShortfall}đ on order #${orderId} (needed=${totalPlatformFundSpent}đ, hold=${currentHold}đ, bal=${currentBal}đ). Shop payout proceeds; please top up PLATFORM_SUBSIDY.`,
          );
        }
        if (deductFromHold > 0 || deductFromBalance > 0) {
          await tx.$executeRaw`
            UPDATE payment."Wallet"
            SET "onHoldBalance" = GREATEST(0, "onHoldBalance" - ${deductFromHold}),
                balance = GREATEST(0, balance - ${deductFromBalance}),
                "updatedAt" = NOW()
            WHERE id = ${subsidyWallet.id}
          `;
        }
        if (platformSubsidy > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: subsidyWallet.id,
              amount: platformSubsidy,
              type: 'VOUCHER_SUBSIDY',
              description: `Quỹ Voucher Sàn trợ giá đơn hàng #${orderId}`,
              status: 'SUCCESS',
            },
          });
        }
        if (platformFreeshipSubsidy > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: subsidyWallet.id,
              amount: platformFreeshipSubsidy,
              type: 'FREESHIP_SUBSIDY',
              description: `Quỹ Voucher Sàn trợ giá vận chuyển đơn hàng #${orderId}`,
              status: 'SUCCESS',
            },
          });
        }
      }

      console.log(
        `[Escrow] Released order ${orderId}: shopNet=${netRevenue}đ, commission=${commission}đ, zmxShip=${zmxShippingRevenue}đ, fsxFee=${freeshipFee}đ, fsxSubsidy=${zmxFreeshipXtraSubsidy}đ, platformSubsidy=${totalPlatformFundSpent}đ`,
      );
      return {
        success: true,
        netRevenue,
        commission,
        shippingFee: zmxShippingRevenue,
        freeshipFee,
        platformSubsidy: totalPlatformFundSpent,
      };
    });
  }

  async cancelEscrow(orderId: string) {
    const escrow = await this.prisma.escrowTransaction.findFirst({ where: { orderId } });
    if (!escrow) {
      console.log(`[Escrow] No escrow found for order ${orderId}. Nothing to cancel.`);
      return { success: true, skipped: true };
    }
    if (escrow.status !== 'HELD' && escrow.status !== 'DISPUTE_FROZEN') {
      console.log(`[Escrow] Order ${orderId} escrow already ${escrow.status}. Skip cancel.`);
      return { success: true, skipped: true };
    }

    return await this.prisma.$transaction(async (tx) => {
      // Cập nhật escrow sang CANCELLED nguyên tử
      const claimed = await tx.escrowTransaction.updateMany({
        where: { id: escrow.id, status: { in: ['HELD', 'DISPUTE_FROZEN'] } },
        data: { status: 'CANCELLED' },
      });
      if (claimed.count === 0) {
        console.log(`[Escrow] Order ${orderId} escrow was already processed concurrently. Skip cancel.`);
        return { success: true, skipped: true };
      }

      // Trừ onHoldBalance của Shop (tiền sẽ được hoàn cho người mua riêng)
      const shopWallet = await tx.wallet.findUnique({ where: { buyerId: escrow.shopId } });
      if (shopWallet) {
        await tx.$executeRaw`
          UPDATE payment."Wallet"
          SET "onHoldBalance" = GREATEST(0, "onHoldBalance" - ${escrow.amount}),
              "updatedAt" = NOW()
          WHERE id = ${shopWallet.id}
        `;
      }

      console.log(`[Escrow] Cancelled escrow for order ${orderId}: ${escrow.amount}đ released from onHold of shop ${escrow.shopId}`);
      return { success: true };
    });
  }

  async getEscrowStatus(orderId: string) {
    const escrow = await this.prisma.escrowTransaction.findFirst({ where: { orderId } });
    return escrow || null;
  }

  async freezeEscrow(orderId: string) {
    const escrow = await this.prisma.escrowTransaction.findFirst({ where: { orderId } });
    if (!escrow) {
      console.log(`[Escrow] No escrow found to freeze for order ${orderId}`);
      return { success: false, message: 'Không tìm thấy Escrow' };
    }
    if (escrow.status === 'HELD') {
      await this.prisma.escrowTransaction.update({
        where: { id: escrow.id },
        data: { status: 'DISPUTE_FROZEN' },
      });
      console.log(`[Escrow] Frozen escrow for order ${orderId} due to return request`);
    }
    return { success: true, status: 'DISPUTE_FROZEN' };
  }

  async unfreezeEscrow(orderId: string) {
    const escrow = await this.prisma.escrowTransaction.findFirst({ where: { orderId } });
    if (!escrow) {
      return { success: false, message: 'Không tìm thấy Escrow' };
    }
    if (escrow.status === 'DISPUTE_FROZEN') {
      await this.prisma.escrowTransaction.update({
        where: { id: escrow.id },
        data: { status: 'HELD' },
      });
      console.log(`[Escrow] Unfrozen escrow for order ${orderId}, resumed HELD`);
    }
    return { success: true, status: 'HELD' };
  }

  async processReturnRefund(dto: {
    orderId: string;
    buyerId: string;
    shopId: string;
    refundAmount: number;
    reason?: string;
  }) {
    const { orderId, buyerId, shopId, reason } = dto;
    let refundAmount = Math.max(0, Number(dto.refundAmount || 0));

    // Giới hạn trần số tiền hoàn <= tổng tiền thực tế Buyer đã thanh toán (sau Voucher Sàn)
    try {
      const orderRes = await fetch(`${this.getOrderServiceUrl()}/orders/${orderId}`);
      if (orderRes.ok) {
        const orderData: any = await orderRes.json();
        const actualPaidTotal = Number(orderData?.totalAmount || 0);
        if (actualPaidTotal > 0 && refundAmount > actualPaidTotal) {
          console.log(
            `[Payment] Capped refundAmount ${refundAmount}đ -> ${actualPaidTotal}đ (actual paid after vouchers) for order #${orderId}`,
          );
          refundAmount = actualPaidTotal;
        }
      }
    } catch (err) {
      console.warn(`[Payment] Could not verify order totalAmount for refund cap on #${orderId}:`, err);
    }

    console.log(`[Payment] Processing return refund for order #${orderId}, amount: ${refundAmount}đ to buyer ${buyerId}`);

    const escrow = await this.prisma.escrowTransaction.findFirst({
      where: { orderId },
    });

    const buyerWallet = await this.getWallet(buyerId);

    // Guard chống hoàn tiền trùng lặp (idempotency)
    if (escrow && escrow.status === 'REFUNDED') {
      console.log(`[Payment] Order #${orderId} escrow is already REFUNDED. Skipping duplicate return refund.`);
      return {
        success: true,
        skipped: true,
        type: 'ALREADY_REFUNDED',
        refundedAmount: 0,
        buyerBalance: buyerWallet.balance,
      };
    }

    // Trường hợp 1: Escrow đang được giữ (HELD hoặc DISPUTE_FROZEN)
    if (escrow && (escrow.status === 'HELD' || escrow.status === 'DISPUTE_FROZEN')) {
      return await this.prisma.$transaction(async (tx) => {
        // Kiểm tra trả 1 phần hay trả toàn bộ
        const isPartial = refundAmount < escrow.amount - 100; // Tránh sai số làm tròn nhỏ
        const remainingAmount = Math.max(0, escrow.amount - refundAmount);

        if (isPartial && remainingAmount > 0) {
          // Trả 1 phần: Cập nhật lại số tiền còn lại trong Escrow và mở lại trạng thái HELD để sau này giải ngân
          await tx.escrowTransaction.update({
            where: { id: escrow.id },
            data: {
              amount: remainingAmount,
              status: 'HELD',
            },
          });
        } else {
          // Trả toàn bộ đơn
          await tx.escrowTransaction.update({
            where: { id: escrow.id },
            data: { status: 'REFUNDED' },
          });
        }

        // Trừ đúng số tiền hàng của đơn (tối đa escrow.amount của Shop) ra khỏi onHoldBalance của Shop
        // Phí vận chuyển ban đầu (nếu có trong refundAmount) do Sàn hoàn trả cho Người mua, không trừ vào ví Shop
        const shopDeduction = Math.min(refundAmount, escrow.amount);
        const shopWallet = await tx.wallet.findUnique({ where: { buyerId: shopId } });
        if (shopWallet) {
          const newOnHold = Math.max(0, shopWallet.onHoldBalance - shopDeduction);
          await tx.wallet.update({
            where: { id: shopWallet.id },
            data: { onHoldBalance: newOnHold },
          });
        }

        const updatedBuyerWallet = await tx.wallet.update({
          where: { id: buyerWallet.id },
          data: { balance: { increment: refundAmount } },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: buyerWallet.id,
            amount: refundAmount,
            type: 'REFUND',
            description: `Hoàn tiền trả hàng cho đơn hàng #${orderId}${reason ? ` (${reason})` : ''}`,
            status: 'SUCCESS',
          },
        });

        return {
          success: true,
          type: isPartial ? 'PARTIAL_ESCROW_REFUND' : 'ESCROW_REFUND',
          refundedAmount: refundAmount,
          remainingEscrowAmount: remainingAmount,
          buyerBalance: updatedBuyerWallet.balance,
        };
      });
    }

    // Trường hợp 2: Escrow đã RELEASED -> CLAWBACK từ ví shop, ví Sàn & ví ZMX (theo số thực nhận & có ghi sổ cái đầy đủ)
    if (escrow && escrow.status === 'RELEASED') {
      return await this.prisma.$transaction(async (tx) => {
        let shopWallet = await tx.wallet.findUnique({ where: { buyerId: shopId } });
        if (!shopWallet) {
          shopWallet = await tx.wallet.create({
            data: { buyerId: shopId, balance: 0, onHoldBalance: 0 },
          });
        }

        const existingClawback = await tx.walletTransaction.findFirst({
          where: {
            walletId: shopWallet.id,
            type: 'CLAWBACK',
            status: 'SUCCESS',
            description: { contains: `#${orderId}` },
          },
        });
        if (existingClawback) {
          console.log(`[Payment] Clawback already processed for order #${orderId}. Skipping duplicate.`);
          return {
            success: true,
            type: 'CLAWBACK',
            skipped: true,
            refundedAmount: refundAmount,
            shopBalance: shopWallet.balance,
            buyerBalance: buyerWallet.balance,
          };
        }

        const platformWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM' } });
        const logisticsWallet = await tx.wallet.findUnique({ where: { buyerId: 'ZMX_LOGISTICS' } });

        const [revenueTx, commissionTx, fsxFeeTx] = await Promise.all([
          tx.walletTransaction.findFirst({
            where: {
              walletId: shopWallet.id,
              type: 'REVENUE',
              status: 'SUCCESS',
              description: { contains: `#${orderId}` },
            },
          }),
          platformWallet
            ? tx.walletTransaction.findFirst({
                where: {
                  walletId: platformWallet.id,
                  type: 'COMMISSION',
                  status: 'SUCCESS',
                  description: { contains: `#${orderId}` },
                },
              })
            : Promise.resolve(null),
          logisticsWallet
            ? tx.walletTransaction.findFirst({
                where: {
                  walletId: logisticsWallet.id,
                  type: 'FREESHIP_XTRA_FEE',
                  status: 'SUCCESS',
                  description: { contains: `#${orderId}` },
                },
              })
            : Promise.resolve(null),
        ]);

        const refundRatio = escrow.amount > 0 ? Math.min(1, refundAmount / escrow.amount) : 1;
        const shopActualReceived = revenueTx
          ? Number(revenueTx.amount)
          : Math.max(0, escrow.amount * (1 - escrow.commissionRate / 100));
        const targetShopClawback = Math.round(shopActualReceived * refundRatio);
        const actualShopClawback = Math.min(
          targetShopClawback,
          Math.max(0, Number(shopWallet.balance || 0)),
        );

        const updatedShopWallet = await tx.wallet.update({
          where: { id: shopWallet.id },
          data: { balance: { decrement: actualShopClawback } },
        });

        if (actualShopClawback > 0) {
          await tx.walletTransaction.create({
            data: {
              walletId: shopWallet.id,
              amount: actualShopClawback,
              type: 'CLAWBACK',
              description: `Thu hồi tiền do đơn hàng #${orderId} bị trả hàng/hoàn tiền sau khi đã giải ngân (Số dư ví: ${updatedShopWallet.balance.toLocaleString('vi-VN')}đ)`,
              status: 'SUCCESS',
            },
          });
        }

        const updatedBuyerWallet = await tx.wallet.update({
          where: { id: buyerWallet.id },
          data: { balance: { increment: refundAmount } },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: buyerWallet.id,
            amount: refundAmount,
            type: 'REFUND',
            description: `Hoàn tiền trả hàng cho đơn hàng #${orderId}${reason ? ` (${reason})` : ''}`,
            status: 'SUCCESS',
          },
        });

        const baseCommission = commissionTx
          ? Number(commissionTx.amount)
          : escrow.amount * (escrow.commissionRate / 100);
        const targetCommRefund = Math.round(baseCommission * refundRatio);
        if (platformWallet && targetCommRefund > 0) {
          const actualCommRefund = Math.min(
            targetCommRefund,
            Math.max(0, Number(platformWallet.balance || 0)),
          );
          if (actualCommRefund > 0) {
            await tx.wallet.update({
              where: { id: platformWallet.id },
              data: { balance: { decrement: actualCommRefund } },
            });
            await tx.walletTransaction.create({
              data: {
                walletId: platformWallet.id,
                amount: actualCommRefund,
                type: 'CLAWBACK',
                description: `Hoàn lại chiết khấu sàn do đơn hàng #${orderId} hoàn tiền`,
                status: 'SUCCESS',
              },
            });
          }
        }

        if (logisticsWallet && fsxFeeTx) {
          const targetFsxRefund = Math.round(Number(fsxFeeTx.amount || 0) * refundRatio);
          const actualFsxRefund = Math.min(
            targetFsxRefund,
            Math.max(0, Number(logisticsWallet.balance || 0)),
          );
          if (actualFsxRefund > 0) {
            await tx.wallet.update({
              where: { id: logisticsWallet.id },
              data: { balance: { decrement: actualFsxRefund } },
            });
            await tx.walletTransaction.create({
              data: {
                walletId: logisticsWallet.id,
                amount: actualFsxRefund,
                type: 'CLAWBACK',
                description: `Hoàn lại phí Freeship Xtra do đơn hàng #${orderId} hoàn tiền`,
                status: 'SUCCESS',
              },
            });
          }
        }

        if (refundRatio >= 0.99) {
          await tx.escrowTransaction.update({
            where: { id: escrow.id },
            data: { status: 'REFUNDED' },
          });
        }

        return {
          success: true,
          type: 'CLAWBACK',
          refundedAmount: refundAmount,
          shopClawbackAmount: actualShopClawback,
          shopBalance: updatedShopWallet.balance,
          buyerBalance: updatedBuyerWallet.balance,
        };
      });
    }

    // Trường hợp 3: Hoàn tiền trực tiếp (khi chưa có Escrow)
    return await this.prisma.$transaction(async (tx) => {
      const existingDirectRefund = await tx.walletTransaction.findFirst({
        where: {
          walletId: buyerWallet.id,
          type: 'REFUND',
          status: 'SUCCESS',
          description: { contains: `#${orderId}` },
        },
      });
      if (existingDirectRefund) {
        console.log(`[Payment] Direct refund already processed for order #${orderId}. Skipping duplicate.`);
        return {
          success: true,
          skipped: true,
          type: 'ALREADY_REFUNDED',
          refundedAmount: 0,
          buyerBalance: buyerWallet.balance,
        };
      }

      const updatedBuyerWallet = await tx.wallet.update({
        where: { id: buyerWallet.id },
        data: { balance: { increment: refundAmount } },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: buyerWallet.id,
          amount: refundAmount,
          type: 'REFUND',
          description: `Hoàn tiền trả hàng cho đơn hàng #${orderId}${reason ? ` (${reason})` : ''}`,
          status: 'SUCCESS',
        },
      });

      return {
        success: true,
        type: 'DIRECT_REFUND',
        refundedAmount: refundAmount,
        buyerBalance: updatedBuyerWallet.balance,
      };
    });
  }

  async getPlatformFinanceSummary(from?: string, to?: string) {
    const wallets = await this.prisma.wallet.findMany({
      where: {
        buyerId: { in: ['PLATFORM', 'PLATFORM_SUBSIDY', 'ZMX_LOGISTICS'] },
      },
    });

    const walletByKey = new Map(wallets.map((w) => [w.buyerId, w]));
    const walletIds = wallets.map((w) => w.id);

    const dateFilter: any = {};
    if (from) {
      const fromDate = new Date(from);
      if (!isNaN(fromDate.getTime())) dateFilter.gte = fromDate;
    }
    if (to) {
      const toDate = new Date(to);
      if (!isNaN(toDate.getTime())) dateFilter.lte = toDate;
    }

    const transactions =
      walletIds.length > 0
        ? await this.prisma.walletTransaction.findMany({
            where: {
              walletId: { in: walletIds },
              ...(Object.keys(dateFilter).length > 0 ? { createdAt: dateFilter } : {}),
            },
            orderBy: { createdAt: 'desc' },
          })
        : [];

    const platformWallet = walletByKey.get('PLATFORM');
    const subsidyWallet = walletByKey.get('PLATFORM_SUBSIDY');
    const zmxWallet = walletByKey.get('ZMX_LOGISTICS');

    let commissionTotal = 0;
    let commissionCount = 0;
    let voucherSubsidyTotal = 0;
    let freeshipSubsidyTotal = 0;
    let subsidyCount = 0;
    let fundTopupTotal = 0;
    let shippingRevenueTotal = 0;
    let freeshipXtraFeeTotal = 0;
    let freeshipXtraSubsidyTotal = 0;

    for (const tx of transactions) {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'COMMISSION') {
        commissionTotal += amt;
        commissionCount += 1;
      } else if (tx.type === 'VOUCHER_SUBSIDY') {
        voucherSubsidyTotal += amt;
        subsidyCount += 1;
      } else if (tx.type === 'FREESHIP_SUBSIDY') {
        freeshipSubsidyTotal += amt;
        subsidyCount += 1;
      } else if (tx.type === 'SUBSIDY_FUND_TOPUP') {
        fundTopupTotal += amt;
      } else if (tx.type === 'SHIPPING_REVENUE') {
        shippingRevenueTotal += amt;
      } else if (tx.type === 'FREESHIP_XTRA_FEE') {
        freeshipXtraFeeTotal += amt;
      } else if (tx.type === 'FREESHIP_XTRA_SUBSIDY') {
        freeshipXtraSubsidyTotal += amt;
      } else if (tx.type === 'CLAWBACK' && tx.status === 'SUCCESS') {
        if (platformWallet && tx.walletId === platformWallet.id) {
          commissionTotal = Math.max(0, commissionTotal - amt);
        } else if (zmxWallet && tx.walletId === zmxWallet.id) {
          freeshipXtraFeeTotal = Math.max(0, freeshipXtraFeeTotal - amt);
        }
      }
    }

    return {
      platformRevenue: {
        commission: Math.round(commissionTotal),
        commissionCount,
        walletBalance: Math.round(Number(platformWallet?.balance || 0)),
      },
      platformSubsidy: {
        voucherSubsidy: Math.round(voucherSubsidyTotal),
        freeshipSubsidy: Math.round(freeshipSubsidyTotal),
        totalSubsidy: Math.round(voucherSubsidyTotal + freeshipSubsidyTotal),
        fundTopupTotal: Math.round(fundTopupTotal),
        subsidyCount,
        walletBalance: Math.round(Number(subsidyWallet?.balance || 0)),
        allocatedOnHold: Math.round(Number(subsidyWallet?.onHoldBalance || 0)),
        totalWalletEquity: Math.round(
          Number(subsidyWallet?.balance || 0) + Number(subsidyWallet?.onHoldBalance || 0),
        ),
      },
      zmxLogistics: {
        shippingRevenue: Math.round(shippingRevenueTotal),
        freeshipXtraFee: Math.round(freeshipXtraFeeTotal),
        freeshipXtraSubsidy: Math.round(freeshipXtraSubsidyTotal),
        totalRevenue: Math.round(shippingRevenueTotal + freeshipXtraFeeTotal),
        walletBalance: Math.round(Number(zmxWallet?.balance || 0)),
      },
    };
  }

  async topupSubsidyFund(
    amount: number,
    note?: string,
    source: 'PLATFORM_WALLET' | 'EXTERNAL_CAPITAL' = 'EXTERNAL_CAPITAL',
  ) {
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0 || isNaN(numericAmount)) {
      throw new BadRequestException('Số tiền nạp quỹ phải lớn hơn 0đ!');
    }

    const normalizedSource = source === 'PLATFORM_WALLET' ? 'PLATFORM_WALLET' : 'EXTERNAL_CAPITAL';
    const cleanNote = note && note.trim() ? note.trim() : '';

    return await this.prisma.$transaction(async (tx) => {
      let platformWalletBalance: number | null = null;

      // Bút toán kép: trích thật từ Ví Công Ty (PLATFORM) sang Quỹ Voucher Sàn (PLATFORM_SUBSIDY)
      if (normalizedSource === 'PLATFORM_WALLET') {
        const platformWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM' } });
        const currentBalance = Number(platformWallet?.balance || 0);
        if (!platformWallet || currentBalance < numericAmount) {
          throw new BadRequestException(
            `Số dư Ví Công Ty (PLATFORM) hiện có ${Math.round(currentBalance).toLocaleString('vi-VN')}đ, không đủ để trích ${Math.round(numericAmount).toLocaleString('vi-VN')}đ sang Quỹ Voucher Sàn!`,
          );
        }

        const updatedPlatform = await tx.wallet.update({
          where: { id: platformWallet.id },
          data: { balance: { decrement: numericAmount } },
        });
        platformWalletBalance = Math.round(updatedPlatform.balance);

        await tx.walletTransaction.create({
          data: {
            walletId: platformWallet.id,
            amount: numericAmount,
            type: 'TRANSFER_TO_SUBSIDY_FUND',
            description: cleanNote
              ? `Trích sang Quỹ Voucher Sàn: ${cleanNote}`
              : 'Trích từ Ví Công Ty sang Quỹ Voucher Sàn',
            status: 'SUCCESS',
          },
        });
      }

      let subsidyWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM_SUBSIDY' } });
      if (!subsidyWallet) {
        subsidyWallet = await tx.wallet.create({
          data: { buyerId: 'PLATFORM_SUBSIDY', balance: 0, onHoldBalance: 0 },
        });
      }

      const updated = await tx.wallet.update({
        where: { id: subsidyWallet.id },
        data: { balance: { increment: numericAmount } },
      });

      const prefix =
        normalizedSource === 'PLATFORM_WALLET' ? '[Trích từ Ví Công Ty] ' : '[Vốn Marketing Công Ty] ';

      await tx.walletTransaction.create({
        data: {
          walletId: subsidyWallet.id,
          amount: numericAmount,
          type: 'SUBSIDY_FUND_TOPUP',
          description: `${prefix}${cleanNote || 'Admin nạp ngân sách Quỹ Voucher Sàn'}`,
          status: 'SUCCESS',
        },
      });

      if (normalizedSource === 'EXTERNAL_CAPITAL') {
        await this.adjustCompanyBankBalance(numericAmount, tx);
      }

      return {
        success: true,
        source: normalizedSource,
        amount: numericAmount,
        walletBalance: Math.round(updated.balance),
        platformWalletBalance,
      };
    });
  }

  /**
   * Tự động cộng/trừ số dư Ngân hàng Công ty khi có dòng tiền thật vào/ra hệ thống
   * (nếu đã chốt mốc cân bằng ban đầu trong SystemConfig).
   */
  private async adjustCompanyBankBalance(delta: number, tx?: any) {
    const roundedDelta = Math.round(Number(delta || 0));
    if (!roundedDelta || isNaN(roundedDelta)) return;

    try {
      const client = tx || this.prisma;
      const existing = await client.systemConfig.findUnique({
        where: { key: 'COMPANY_BANK_BALANCE' },
      });
      if (!existing || existing.value === '' || isNaN(Number(existing.value))) {
        return;
      }

      const currentVal = Number(existing.value);
      const nextBalance = Math.max(0, Math.round(currentVal + roundedDelta));
      const nowIso = new Date().toISOString();

      await Promise.all([
        client.systemConfig.update({
          where: { key: 'COMPANY_BANK_BALANCE' },
          data: { value: String(nextBalance) },
        }),
        client.systemConfig.upsert({
          where: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT' },
          update: { value: nowIso },
          create: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT', value: nowIso },
        }),
      ]);
    } catch (err) {
      console.warn('[PaymentService] adjustCompanyBankBalance failed:', err);
    }
  }

  /**
   * Cập nhật số dư sao kê Ngân hàng Công ty thực tế phục vụ đối soát sổ cái toàn sàn.
   */
  async updateCompanyBankBalance(
    actualBankBalance: number,
    note?: string,
    actorName?: string,
  ) {
    const numericBalance = Number(actualBankBalance);
    if (
      actualBankBalance === null ||
      actualBankBalance === undefined ||
      isNaN(numericBalance) ||
      numericBalance < 0
    ) {
      throw new BadRequestException('Số dư ngân hàng thực tế phải >= 0đ!');
    }

    const roundedBalance = Math.round(numericBalance);
    const updatedAt = new Date().toISOString();
    const cleanNote = (note || '').trim();

    await this.prisma.$transaction([
      this.prisma.systemConfig.upsert({
        where: { key: 'COMPANY_BANK_BALANCE' },
        update: { value: String(roundedBalance) },
        create: { key: 'COMPANY_BANK_BALANCE', value: String(roundedBalance) },
      }),
      this.prisma.systemConfig.upsert({
        where: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT' },
        update: { value: updatedAt },
        create: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT', value: updatedAt },
      }),
      this.prisma.systemConfig.upsert({
        where: { key: 'COMPANY_BANK_BALANCE_NOTE' },
        update: { value: cleanNote },
        create: { key: 'COMPANY_BANK_BALANCE_NOTE', value: cleanNote },
      }),
      this.prisma.systemConfig.deleteMany({
        where: { key: 'COMPANY_BANK_SYNCED_SETTLED_COD' },
      }),
    ]);

    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      await fetch(`${authUrl}/auth/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: actorName || 'Admin ZeroMall',
          action: `Cập nhật số dư sao kê Ngân hàng Công ty: ${roundedBalance.toLocaleString('vi-VN')}đ${cleanNote ? ` (${cleanNote})` : ''}`,
          module: 'FINANCE',
          actionType: 'BANK_RECONCILE',
          targetId: 'COMPANY_BANK_BALANCE',
          targetName: 'Sao kê Ngân hàng Công ty',
        }),
      });
    } catch (e) {
      console.warn('[PaymentService] Could not write bank balance AuditLog:', e);
    }

    return {
      success: true,
      actualBankBalance: roundedBalance,
      updatedAt,
      note: cleanNote,
    };
  }

  /**
   * Đối soát Thanh khoản & Cân bằng Sổ cái Toàn Sàn (Kế toán kép 2 tầng: Tiền Công ty vs Tiền Giữ hộ).
   */
  async getLiquidityReconciliation() {
    const [
      wallets,
      activeEscrows,
      allEscrows,
      paidPrepaidTxs,
      escrowShopRows,
      withdrawRequests,
      configs,
    ] = await Promise.all([
      this.prisma.wallet.findMany({
        select: {
          id: true,
          buyerId: true,
          balance: true,
          onHoldBalance: true,
          updatedAt: true,
        },
      }),
      this.prisma.escrowTransaction.findMany({
        where: { status: { in: ['HELD', 'DISPUTE_FROZEN'] } },
        select: {
          id: true,
          orderId: true,
          shopId: true,
          amount: true,
          status: true,
        },
      }),
      this.prisma.escrowTransaction.findMany({
        select: {
          orderId: true,
          amount: true,
          status: true,
        },
      }),
      this.prisma.transaction.findMany({
        where: {
          status: 'SUCCESS',
          paymentMethod: { not: 'cod' },
        },
        select: {
          orderId: true,
          amount: true,
          paymentMethod: true,
        },
      }),
      this.prisma.escrowTransaction.findMany({
        select: { shopId: true },
        distinct: ['shopId'],
      }),
      this.prisma.withdrawRequest.findMany({
        select: { shopId: true, amount: true, status: true },
      }),
      this.prisma.systemConfig.findMany({
        where: {
          key: {
            in: [
              'COMPANY_BANK_BALANCE',
              'COMPANY_BANK_BALANCE_UPDATED_AT',
              'COMPANY_BANK_BALANCE_NOTE',
              'COMPANY_BANK_SYNCED_SETTLED_COD',
            ],
          },
        },
      }),
    ]);

    // 1. Lấy danh sách Shop thực từ auth-service để phân loại chuẩn Ví Shop vs Ví Buyer
    const shopIdSet = new Set<string>();
    const shopNameMap = new Map<string, string>();
    let authShopsSynced = false;

    for (const row of escrowShopRows) {
      if (row.shopId) shopIdSet.add(row.shopId);
    }
    for (const wr of withdrawRequests) {
      if (wr.shopId) shopIdSet.add(wr.shopId);
    }

    try {
      const authUrl = process.env.AUTH_SERVICE_URL || 'http://auth-service:3001';
      const shopsRes = await fetch(`${authUrl}/auth/shops`);
      if (shopsRes.ok) {
        const shopsData = await shopsRes.json();
        if (Array.isArray(shopsData)) {
          authShopsSynced = true;
          for (const s of shopsData) {
            if (s?.id) {
              shopIdSet.add(s.id);
              if (s.name) shopNameMap.set(s.id, s.name);
            }
          }
        }
      }
    } catch (e) {
      console.warn('[Reconciliation] Could not sync shop list from auth-service:', e);
    }

    // 2. Lấy tổng hợp COD Shipper/Hub đang cầm từ delivery-service
    let deliveryCodSynced = false;
    let codSummary = {
      driverHoldingCod: 0,
      driverHoldingCount: 0,
      hubHoldingCod: 0,
      hubHoldingCount: 0,
      unsettledCodTotal: 0,
      settledCodTotal: 0,
      settledCount: 0,
      pendingCodTotal: 0,
      pendingCount: 0,
    };

    try {
      const deliveryUrl =
        process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3008';
      const codRes = await fetch(`${deliveryUrl}/delivery/cod/summary`);
      if (codRes.ok) {
        const codData = await codRes.json();
        deliveryCodSynced = true;
        codSummary = {
          driverHoldingCod: Math.round(Number(codData?.driverHoldingCod || 0)),
          driverHoldingCount: Number(codData?.driverHoldingCount || 0),
          hubHoldingCod: Math.round(Number(codData?.hubHoldingCod || 0)),
          hubHoldingCount: Number(codData?.hubHoldingCount || 0),
          unsettledCodTotal: Math.round(Number(codData?.unsettledCodTotal || 0)),
          settledCodTotal: Math.round(Number(codData?.settledCodTotal || 0)),
          settledCount: Number(codData?.settledCount || 0),
          pendingCodTotal: Math.round(Number(codData?.pendingCodTotal || 0)),
          pendingCount: Number(codData?.pendingCount || 0),
        };
      }
    } catch (e) {
      console.warn('[Reconciliation] Could not sync COD summary from delivery-service:', e);
    }

    // 3. Phân loại toàn bộ các ví theo 2 tầng kế toán (không bỏ sót ví nào)
    let platformAvailable = 0;
    let platformOnHold = 0;
    let subsidyAvailable = 0;
    let subsidyOnHold = 0;
    let zmxAvailable = 0;
    let zmxOnHold = 0;
    let sponsorPoolTotal = 0;
    let sponsorPoolCount = 0;

    let shopsAvailable = 0;
    let shopsOnHold = 0;
    let shopsCount = 0;

    let buyersAvailable = 0;
    let buyersOnHold = 0;
    let buyersCount = 0;

    let negativeWalletsCount = 0;

    const shopWalletsList: Array<{
      shopId: string;
      shopName: string;
      balance: number;
      onHoldBalance: number;
      total: number;
    }> = [];

    for (const w of wallets) {
      const bal = Number(w.balance || 0);
      const hold = Number(w.onHoldBalance || 0);
      if (bal < 0 || hold < 0) {
        negativeWalletsCount += 1;
      }

      if (w.buyerId === 'PLATFORM') {
        platformAvailable += bal;
        platformOnHold += hold;
      } else if (w.buyerId === 'PLATFORM_SUBSIDY') {
        subsidyAvailable += bal;
        subsidyOnHold += hold;
      } else if (w.buyerId === 'ZMX_LOGISTICS') {
        zmxAvailable += bal;
        zmxOnHold += hold;
      } else if (
        w.buyerId === 'SPONSOR_POOL' ||
        w.buyerId.startsWith('SPONSOR_')
      ) {
        sponsorPoolTotal += bal + hold;
        sponsorPoolCount += 1;
      } else if (shopIdSet.has(w.buyerId) || w.buyerId.startsWith('shop_')) {
        shopsAvailable += bal;
        shopsOnHold += hold;
        shopsCount += 1;
        shopWalletsList.push({
          shopId: w.buyerId,
          shopName: shopNameMap.get(w.buyerId) || w.buyerId,
          balance: Math.round(bal),
          onHoldBalance: Math.round(hold),
          total: Math.round(bal + hold),
        });
      } else {
        buyersAvailable += bal;
        buyersOnHold += hold;
        buyersCount += 1;
      }
    }

    shopWalletsList.sort((a, b) => b.total - a.total);

    // 4. Tổng hợp Escrow đang tạm giữ (HELD 7 ngày & DISPUTE_FROZEN)
    let heldEscrow = 0;
    let heldEscrowCount = 0;
    let disputeFrozenEscrow = 0;
    let disputeFrozenCount = 0;

    for (const esc of activeEscrows) {
      const amt = Number(esc.amount || 0);
      if (esc.status === 'DISPUTE_FROZEN') {
        disputeFrozenEscrow += amt;
        disputeFrozenCount += 1;
      } else {
        heldEscrow += amt;
        heldEscrowCount += 1;
      }
    }

    // 5. Tổng hợp lệnh rút tiền Shop (đối khớp với onHoldBalance của các ví Shop)
    let pendingWithdrawTotal = 0;
    let pendingWithdrawCount = 0;
    let approvedWithdrawTotal = 0;
    let approvedWithdrawCount = 0;

    for (const wr of withdrawRequests) {
      const amt = Number(wr.amount || 0);
      if (wr.status === 'PENDING') {
        pendingWithdrawTotal += amt;
        pendingWithdrawCount += 1;
      } else if (wr.status === 'APPROVED') {
        approvedWithdrawTotal += amt;
        approvedWithdrawCount += 1;
      }
    }

    // 5b. Tổng hợp tiền đơn đã thanh toán trước (Online/ZeroPay) đang giao chưa giải ngân
    let ordersSynced = false;
    const orderStatusMap = new Map<string, string>();
    try {
      const ordRes = await fetch(`${this.getOrderServiceUrl()}/orders`);
      if (ordRes.ok) {
        const ordersData = await ordRes.json();
        if (Array.isArray(ordersData)) {
          ordersSynced = true;
          for (const ord of ordersData) {
            if (ord?.id) {
              orderStatusMap.set(ord.id, String(ord.status || ''));
            }
          }
        }
      }
    } catch (e) {
      console.warn('[Reconciliation] Could not sync orders from order-service:', e);
    }

    const escrowByOrderMap = new Map<
      string,
      { activeAmount: number; hasClosed: boolean }
    >();
    for (const esc of allEscrows) {
      if (!esc.orderId) continue;
      const entry = escrowByOrderMap.get(esc.orderId) || {
        activeAmount: 0,
        hasClosed: false,
      };
      if (esc.status === 'RELEASED' || esc.status === 'REFUNDED') {
        entry.hasClosed = true;
      } else if (esc.status === 'HELD' || esc.status === 'DISPUTE_FROZEN') {
        entry.activeAmount += Number(esc.amount || 0);
      }
      escrowByOrderMap.set(esc.orderId, entry);
    }

    const EXCLUDED_ORDER_STATUSES = new Set([
      'CANCELLED',
      'REFUNDED',
      'RETURNED',
      'COMPLETED',
      'EXPIRED',
    ]);
    let inTransitPrepaidTotal = 0;
    let inTransitPrepaidCount = 0;

    for (const tx of paidPrepaidTxs) {
      if (!tx.orderId) continue;
      const escInfo = escrowByOrderMap.get(tx.orderId);
      if (escInfo?.hasClosed) continue;

      if (ordersSynced) {
        const ordStatus = orderStatusMap.get(tx.orderId);
        if (!ordStatus || EXCLUDED_ORDER_STATUSES.has(ordStatus)) {
          continue;
        }
      }

      const txAmount = Number(tx.amount || 0);
      if (txAmount <= 0) continue;

      if (escInfo && escInfo.activeAmount > 0) {
        const remaining = Math.max(0, txAmount - escInfo.activeAmount);
        if (remaining > 0) {
          inTransitPrepaidTotal += remaining;
          inTransitPrepaidCount += 1;
        }
      } else {
        inTransitPrepaidTotal += txAmount;
        inTransitPrepaidCount += 1;
      }
    }

    // 6. Tính toán 2 tầng sổ cái & phương trình cân bằng thanh khoản
    const platformTotal = Math.round(platformAvailable + platformOnHold);
    const subsidyTotal = Math.round(subsidyAvailable + subsidyOnHold);
    const zmxTotal = Math.round(zmxAvailable + zmxOnHold);
    const companyEquityTotal = platformTotal + subsidyTotal;

    const shopsAvailableRounded = Math.round(shopsAvailable);
    const shopsTotal = Math.round(shopsAvailable + shopsOnHold);
    const buyersTotal = Math.round(buyersAvailable + buyersOnHold);
    const totalEscrow = Math.round(heldEscrow + disputeFrozenEscrow);
    const inTransitPrepaidRounded = Math.round(inTransitPrepaidTotal);
    const sponsorPoolRounded = Math.round(sponsorPoolTotal);

    // Không cộng shopsOnHold vì khoản tạm giữ đã được hạch toán tại totalEscrow (tránh đếm trùng)
    const clientLiabilitiesTotal =
      shopsAvailableRounded +
      buyersTotal +
      totalEscrow +
      inTransitPrepaidRounded +
      sponsorPoolRounded +
      zmxTotal;
    const totalSystemLedger = companyEquityTotal + clientLiabilitiesTotal;
    const expectedBankBalance = totalSystemLedger - codSummary.unsettledCodTotal;

    // 7. Số dư ngân hàng công ty (tự động chốt mốc cân bằng ban đầu nếu chưa từng lưu & đồng bộ COD đã nộp về sàn)
    const configMap = new Map(configs.map((c) => [c.key, c.value]));
    const rawBankStr = configMap.get('COMPANY_BANK_BALANCE');
    const parsedBank =
      rawBankStr !== undefined && rawBankStr !== '' ? Number(rawBankStr) : NaN;
    let actualBankBalance: number | null =
      !isNaN(parsedBank) && parsedBank >= 0 ? Math.round(parsedBank) : null;

    let bankUpdatedAt = configMap.get('COMPANY_BANK_BALANCE_UPDATED_AT') || null;
    let bankNote = configMap.get('COMPANY_BANK_BALANCE_NOTE') || '';

    if (actualBankBalance === null) {
      const baselineBank = Math.max(0, Math.round(expectedBankBalance));
      const nowIso = new Date().toISOString();
      const autoNote = 'Tự động chốt mốc cân bằng ban đầu';
      await this.prisma.$transaction([
        this.prisma.systemConfig.upsert({
          where: { key: 'COMPANY_BANK_BALANCE' },
          update: { value: String(baselineBank) },
          create: { key: 'COMPANY_BANK_BALANCE', value: String(baselineBank) },
        }),
        this.prisma.systemConfig.upsert({
          where: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT' },
          update: { value: nowIso },
          create: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT', value: nowIso },
        }),
        this.prisma.systemConfig.upsert({
          where: { key: 'COMPANY_BANK_BALANCE_NOTE' },
          update: { value: autoNote },
          create: { key: 'COMPANY_BANK_BALANCE_NOTE', value: autoNote },
        }),
        ...(deliveryCodSynced
          ? [
              this.prisma.systemConfig.upsert({
                where: { key: 'COMPANY_BANK_SYNCED_SETTLED_COD' },
                update: { value: String(codSummary.settledCodTotal) },
                create: {
                  key: 'COMPANY_BANK_SYNCED_SETTLED_COD',
                  value: String(codSummary.settledCodTotal),
                },
              }),
            ]
          : []),
      ]);
      actualBankBalance = baselineBank;
      bankUpdatedAt = nowIso;
      bankNote = autoNote;
    } else if (deliveryCodSynced) {
      const rawSyncedCod = configMap.get('COMPANY_BANK_SYNCED_SETTLED_COD');
      if (rawSyncedCod === undefined || rawSyncedCod === '' || isNaN(Number(rawSyncedCod))) {
        await this.prisma.systemConfig.upsert({
          where: { key: 'COMPANY_BANK_SYNCED_SETTLED_COD' },
          update: { value: String(codSummary.settledCodTotal) },
          create: {
            key: 'COMPANY_BANK_SYNCED_SETTLED_COD',
            value: String(codSummary.settledCodTotal),
          },
        });
      } else {
        const settledCodDelta = Math.round(codSummary.settledCodTotal - Number(rawSyncedCod));
        if (settledCodDelta !== 0) {
          const nextBank = Math.max(0, Math.round(actualBankBalance + settledCodDelta));
          const nowIso = new Date().toISOString();
          await this.prisma.$transaction([
            this.prisma.systemConfig.upsert({
              where: { key: 'COMPANY_BANK_BALANCE' },
              update: { value: String(nextBank) },
              create: { key: 'COMPANY_BANK_BALANCE', value: String(nextBank) },
            }),
            this.prisma.systemConfig.upsert({
              where: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT' },
              update: { value: nowIso },
              create: { key: 'COMPANY_BANK_BALANCE_UPDATED_AT', value: nowIso },
            }),
            this.prisma.systemConfig.upsert({
              where: { key: 'COMPANY_BANK_SYNCED_SETTLED_COD' },
              update: { value: String(codSummary.settledCodTotal) },
              create: {
                key: 'COMPANY_BANK_SYNCED_SETTLED_COD',
                value: String(codSummary.settledCodTotal),
              },
            }),
          ]);
          actualBankBalance = nextBank;
          bankUpdatedAt = nowIso;
        }
      }
    }

    const totalLiquidAssets =
      actualBankBalance !== null
        ? actualBankBalance + codSummary.unsettledCodTotal
        : null;
    const ledgerVariance =
      totalLiquidAssets !== null
        ? Math.round(totalLiquidAssets - totalSystemLedger)
        : null;
    const liquidityCoverageRatio =
      actualBankBalance !== null
        ? clientLiabilitiesTotal > 0
          ? Number(((actualBankBalance / clientLiabilitiesTotal) * 100).toFixed(2))
          : 100
        : null;
    const bankCoversClientLiabilities =
      actualBankBalance !== null
        ? actualBankBalance >= clientLiabilitiesTotal
        : null;

    let reconciliationStatus:
      | 'PENDING_BANK_INPUT'
      | 'BALANCED'
      | 'SURPLUS'
      | 'DEFICIT' = 'PENDING_BANK_INPUT';
    if (ledgerVariance !== null) {
      reconciliationStatus =
        ledgerVariance === 0
          ? 'BALANCED'
          : ledgerVariance > 0
          ? 'SURPLUS'
          : 'DEFICIT';
    }

    const onHoldWithdrawDelta = Math.round(shopsOnHold - pendingWithdrawTotal);

    return {
      generatedAt: new Date().toISOString(),
      status: reconciliationStatus,
      assets: {
        actualBankBalance,
        expectedBankBalance: Math.round(expectedBankBalance),
        bankUpdatedAt,
        bankNote,
        cod: codSummary,
        totalLiquidAssets,
      },
      companyEquity: {
        platformWallet: {
          available: Math.round(platformAvailable),
          onHold: Math.round(platformOnHold),
          total: platformTotal,
        },
        subsidyFund: {
          available: Math.round(subsidyAvailable),
          onHold: Math.round(subsidyOnHold),
          total: subsidyTotal,
        },
        total: companyEquityTotal,
      },
      clientLiabilities: {
        shopWallets: {
          available: Math.round(shopsAvailable),
          onHold: Math.round(shopsOnHold),
          total: shopsTotal,
          count: shopsCount,
        },
        buyerWallets: {
          available: Math.round(buyersAvailable),
          onHold: Math.round(buyersOnHold),
          total: buyersTotal,
          count: buyersCount,
        },
        zmxLogistics: {
          available: Math.round(zmxAvailable),
          onHold: Math.round(zmxOnHold),
          total: zmxTotal,
        },
        escrow: {
          held: Math.round(heldEscrow),
          heldCount: heldEscrowCount,
          disputeFrozen: Math.round(disputeFrozenEscrow),
          disputeFrozenCount,
          total: totalEscrow,
        },
        inTransitPrepaid: {
          total: inTransitPrepaidRounded,
          count: inTransitPrepaidCount,
        },
        sponsorPool: {
          total: sponsorPoolRounded,
          count: sponsorPoolCount,
        },
        total: clientLiabilitiesTotal,
      },
      totals: {
        companyEquityTotal,
        clientLiabilitiesTotal,
        totalSystemLedger,
        totalLiquidAssets,
        ledgerVariance,
        liquidityCoverageRatio,
        bankCoversClientLiabilities,
        totalWalletsCount: wallets.length,
      },
      withdrawals: {
        pendingTotal: Math.round(pendingWithdrawTotal),
        pendingCount: pendingWithdrawCount,
        approvedTotal: Math.round(approvedWithdrawTotal),
        approvedCount: approvedWithdrawCount,
      },
      integrityChecks: {
        negativeWalletsCount,
        onHoldWithdrawDelta,
        onHoldMatchesPendingWithdraw: onHoldWithdrawDelta === 0,
        authShopsSynced,
        deliveryCodSynced,
      },
      topShopWallets: shopWalletsList.slice(0, 10),
    };
  }

  /**
   * Trích & đóng băng ngân sách từ Quỹ Voucher Sàn khả dụng (balance -> onHoldBalance) khi cấp cho 1 mã Voucher.
   */
  async allocateSubsidyFund(amount: number, voucherCode: string, note?: string) {
    const roundedAmount = Math.round(Number(amount));
    if (!roundedAmount || roundedAmount <= 0 || isNaN(roundedAmount)) {
      throw new BadRequestException('Ngân sách phân bổ cho mã phải lớn hơn 0đ!');
    }
    const cleanCode = (voucherCode || '').toUpperCase().trim() || 'VOUCHER';

    return await this.prisma.$transaction(async (tx) => {
      const locked: any[] = await tx.$queryRaw`
        SELECT id, balance, "onHoldBalance"
        FROM payment."Wallet"
        WHERE "buyerId" = 'PLATFORM_SUBSIDY'
        FOR UPDATE
      `;
      if (!locked || locked.length === 0) {
        throw new BadRequestException(
          'Quỹ Voucher Sàn (PLATFORM_SUBSIDY) chưa được khởi tạo hoặc số dư khả dụng bằng 0đ!',
        );
      }

      const currentBal = Number(locked[0].balance || 0);
      if (currentBal < roundedAmount) {
        throw new BadRequestException(
          `Số dư Quỹ Voucher Sàn khả dụng (${Math.round(currentBal).toLocaleString('vi-VN')}đ) không đủ để cấp ${roundedAmount.toLocaleString('vi-VN')}đ cho mã ${cleanCode}! Vui lòng nạp thêm Quỹ Sàn.`,
        );
      }

      const updated = await tx.wallet.update({
        where: { id: locked[0].id },
        data: {
          balance: { decrement: roundedAmount },
          onHoldBalance: { increment: roundedAmount },
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: locked[0].id,
          amount: roundedAmount,
          type: 'VOUCHER_ALLOCATE',
          description:
            note?.trim() ||
            `Cấp & đóng băng ngân sách ${roundedAmount.toLocaleString('vi-VN')}đ cho mã ${cleanCode}`,
          status: 'SUCCESS',
        },
      });

      return {
        success: true,
        voucherCode: cleanCode,
        allocatedAmount: roundedAmount,
        availableBalance: Math.round(updated.balance),
        onHoldBalance: Math.round(updated.onHoldBalance),
      };
    });
  }

  /**
   * Thu hồi ngân sách chưa sử dụng của mã Voucher (onHoldBalance -> balance) khi xóa mã hoặc rollback.
   */
  async releaseSubsidyFund(amount: number, voucherCode: string, note?: string) {
    const roundedAmount = Math.round(Number(amount));
    if (!roundedAmount || roundedAmount <= 0 || isNaN(roundedAmount)) {
      return { success: true, releasedAmount: 0 };
    }
    const cleanCode = (voucherCode || '').toUpperCase().trim() || 'VOUCHER';

    return await this.prisma.$transaction(async (tx) => {
      const locked: any[] = await tx.$queryRaw`
        SELECT id, balance, "onHoldBalance"
        FROM payment."Wallet"
        WHERE "buyerId" = 'PLATFORM_SUBSIDY'
        FOR UPDATE
      `;
      if (!locked || locked.length === 0) {
        return { success: true, releasedAmount: 0 };
      }

      const currentHold = Math.max(0, Number(locked[0].onHoldBalance || 0));
      const actualRelease = Math.min(currentHold, roundedAmount);
      if (actualRelease <= 0) {
        return {
          success: true,
          releasedAmount: 0,
          availableBalance: Math.round(Number(locked[0].balance || 0)),
          onHoldBalance: Math.round(currentHold),
        };
      }

      const updated = await tx.wallet.update({
        where: { id: locked[0].id },
        data: {
          onHoldBalance: { decrement: actualRelease },
          balance: { increment: actualRelease },
        },
      });

      await tx.walletTransaction.create({
        data: {
          walletId: locked[0].id,
          amount: actualRelease,
          type: 'VOUCHER_RELEASE',
          description:
            note?.trim() ||
            `Thu hồi ${actualRelease.toLocaleString('vi-VN')}đ ngân sách chưa sử dụng từ mã ${cleanCode} về Quỹ Sàn`,
          status: 'SUCCESS',
        },
      });

      return {
        success: true,
        voucherCode: cleanCode,
        releasedAmount: actualRelease,
        availableBalance: Math.round(updated.balance),
        onHoldBalance: Math.round(updated.onHoldBalance),
      };
    });
  }
}
