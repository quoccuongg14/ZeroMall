import { Injectable, BadRequestException, NotFoundException, OnModuleInit } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ChargePaymentDto, DepositDto } from './payment.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class PaymentService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.startEscrowScanner();
  }

  private startEscrowScanner() {
    // Quét mỗi 10 giây trong môi trường test/demo
    setInterval(async () => {
      try {
        await this.scanAndReleaseEscrows();
      } catch (err) {
        console.error('[EscrowScanner] Error scanning escrows:', err);
      }
    }, 10000);
  }

  async scanAndReleaseEscrows() {
    const now = new Date();
    const escrowsToRelease = await this.prisma.escrowTransaction.findMany({
      where: {
        status: 'HELD',
        releaseAt: {
          lte: now
        }
      }
    });

    if (escrowsToRelease.length > 0) {
      console.log(`[EscrowScanner] Found ${escrowsToRelease.length} escrows ready for release. Processing...`);
      for (const escrow of escrowsToRelease) {
        try {
          await this.releaseEscrow(escrow.orderId);
          // Tự động chuyển đơn sang COMPLETED bên order-service sau khi hết hạn 7 ngày tạm giữ Escrow
          try {
            await fetch(`${this.getOrderServiceUrl()}/orders/${escrow.orderId}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'COMPLETED' })
            });
            console.log(`[EscrowScanner] Order ${escrow.orderId} status auto-updated to COMPLETED`);
          } catch (e) {
            console.error(`[EscrowScanner] Failed to sync order ${escrow.orderId} status:`, e);
          }
        } catch (err) {
          console.error(`[EscrowScanner] Failed to release escrow for order ${escrow.orderId}:`, err);
        }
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
          balance: 5000000, // 5.000.000đ mặc định để test
        },
      });
    }

    return wallet;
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
        await this.approveWithdrawRequest(matchedRequest.id, 'APPROVED');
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

    await Promise.all(
      targetTxs.map((tx) => this.updateOrderStatusOnOrderService(tx.orderId, 'PROCESSING')),
    );

    console.log(
      `PaymentService: Successfully verified payment (${targetTxs.length} order(s)) for ${targetTxs.map((t) => t.orderId).join(', ')}`,
    );
    return { success: true, message: 'Thanh toán thành công' };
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

  async approveWithdrawRequest(id: string, status: 'APPROVED' | 'REJECTED') {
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

    return this.prisma.$transaction(async (prismaTx) => {
      const updatedRequest = await prismaTx.withdrawRequest.update({
        where: { id },
        data: { status },
      });

      const wallet = await prismaTx.wallet.findUnique({
        where: { buyerId: request.shopId },
      });

      if (wallet) {
        if (status === 'APPROVED') {
          await prismaTx.walletTransaction.updateMany({
            where: {
              walletId: wallet.id,
              type: 'WITHDRAW',
              description: { contains: id },
            },
            data: { status: 'SUCCESS' },
          });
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
              description: `Hoàn tiền rút về tài khoản ngân hàng do yêu cầu bị từ chối - Mã: ${id}`,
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

  // Hoàn tiền đơn hàng vào ví người mua
  async refundOrder(orderId: string, buyerId: string, amount: number) {
    const wallet = await this.getWallet(buyerId);

    const updatedWallet = await this.prisma.wallet.update({
      where: { id: wallet.id },
      data: {
        balance: {
          increment: amount,
        },
      },
    });

    await this.prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        amount,
        type: 'REFUND',
        description: `Hoàn tiền trả hàng cho đơn hàng #${orderId}`,
        status: 'SUCCESS',
      },
    });

    console.log(`PaymentService: Refunded ${amount} for order ${orderId} to user ${buyerId} wallet`);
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
            data: { buyerId: item.shopId, balance: 5000000 }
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

    if (
      !escrow ||
      resolvedShippingFee === undefined ||
      resolvedPlatformDiscount === undefined ||
      resolvedShippingDiscount === undefined ||
      resolvedIsFreeshipXtraVoucher === undefined
    ) {
      try {
        const orderRes = await fetch(`${this.getOrderServiceUrl()}/orders/${orderId}`);
        if (orderRes.ok) {
          const orderData = await orderRes.json();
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

    const commission = escrow.amount * (escrow.commissionRate / 100);
    const grossAfterCommission = Math.max(0, escrow.amount - commission);
    const freeshipFee = Math.min(grossAfterCommission, Math.max(0, Number(meta?.freeshipFee || 0)));
    const netRevenue = grossAfterCommission - freeshipFee;
    const shippingFee = Math.max(0, Number(resolvedShippingFee || 0));
    const platformSubsidy = Math.max(0, Number(resolvedPlatformDiscount || 0));
    const shippingSubsidy = Math.max(0, Number(resolvedShippingDiscount || 0));
    const isFreeshipXtraVoucher = Boolean(resolvedIsFreeshipXtraVoucher);

    // Nếu là Freeship Xtra: ZMX Express chịu phần giảm ship (đã bù bằng phí Freeship Xtra từ shop).
    // Nếu là Freeship Toàn Sàn thường: Sàn (PLATFORM_SUBSIDY) chịu, ZMX vẫn nhận đủ cước gốc.
    const zmxShippingRevenue = isFreeshipXtraVoucher ? shippingFee : shippingFee + shippingSubsidy;
    const platformFreeshipSubsidy = isFreeshipXtraVoucher ? 0 : shippingSubsidy;
    const zmxFreeshipXtraSubsidy = isFreeshipXtraVoucher ? shippingSubsidy : 0;

    return await this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái escrow
      await tx.escrowTransaction.update({
        where: { id: escrow.id },
        data: { status: 'RELEASED' }
      });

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
        await tx.wallet.update({
          where: { id: subsidyWallet.id },
          data: { balance: { decrement: totalPlatformFundSpent } },
        });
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
    if (escrow.status !== 'HELD') {
      console.log(`[Escrow] Order ${orderId} escrow already ${escrow.status}. Skip cancel.`);
      return { success: true, skipped: true };
    }

    return await this.prisma.$transaction(async (tx) => {
      // Cập nhật escrow sang CANCELLED
      await tx.escrowTransaction.update({
        where: { id: escrow.id },
        data: { status: 'CANCELLED' }
      });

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

    // Trường hợp 2: Escrow đã RELEASED -> CLAWBACK từ ví shop
    if (escrow && escrow.status === 'RELEASED') {
      return await this.prisma.$transaction(async (tx) => {
        let shopWallet = await tx.wallet.findUnique({ where: { buyerId: shopId } });
        if (!shopWallet) {
          shopWallet = await tx.wallet.create({
            data: { buyerId: shopId, balance: 0, onHoldBalance: 0 },
          });
        }

        // Shop chỉ bị thu hồi tối đa số tiền hàng đã thực nhận từ đơn (escrow.amount), không bị thu hồi tiền ship
        const shopClawback = Math.min(refundAmount, escrow.amount);
        const updatedShopWallet = await tx.wallet.update({
          where: { id: shopWallet.id },
          data: { balance: { decrement: shopClawback } },
        });

        await tx.walletTransaction.create({
          data: {
            walletId: shopWallet.id,
            amount: shopClawback,
            type: 'CLAWBACK',
            description: `Thu hồi tiền do đơn hàng #${orderId} bị trả hàng/hoàn tiền sau khi đã giải ngân (Số dư ví: ${updatedShopWallet.balance.toLocaleString('vi-VN')}đ)`,
            status: 'SUCCESS',
          },
        });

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

        const commissionRefund = shopClawback * (escrow.commissionRate / 100);
        const platformWallet = await tx.wallet.findUnique({ where: { buyerId: 'PLATFORM' } });
        if (platformWallet && commissionRefund > 0) {
          await tx.wallet.update({
            where: { id: platformWallet.id },
            data: { balance: { decrement: commissionRefund } },
          });
        }

        return {
          success: true,
          type: 'CLAWBACK',
          refundedAmount: refundAmount,
          shopBalance: updatedShopWallet.balance,
          buyerBalance: updatedBuyerWallet.balance,
        };
      });
    }

    // Trường hợp 3: Hoàn tiền trực tiếp
    return await this.prisma.$transaction(async (tx) => {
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

  async topupSubsidyFund(amount: number, note?: string) {
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0 || isNaN(numericAmount)) {
      throw new BadRequestException('Số tiền nạp quỹ phải lớn hơn 0đ!');
    }

    return await this.prisma.$transaction(async (tx) => {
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

      await tx.walletTransaction.create({
        data: {
          walletId: subsidyWallet.id,
          amount: numericAmount,
          type: 'SUBSIDY_FUND_TOPUP',
          description: (note && note.trim()) || 'Admin nạp ngân sách Quỹ Voucher Sàn',
          status: 'SUCCESS',
        },
      });

      return {
        success: true,
        amount: numericAmount,
        walletBalance: Math.round(updated.balance),
      };
    });
  }
}
