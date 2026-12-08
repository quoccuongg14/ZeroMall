import { Controller, Post, Get, Put, Patch, Delete, Param, Body, Req, Headers, Query, UnauthorizedException } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { ChargePaymentDto, DepositDto } from './payment.dto';

@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('charge')
  async chargePayment(@Body() dto: ChargePaymentDto) {
    return this.paymentService.chargePayment(dto);
  }

  @Get('wallet/:buyerId')
  async getWallet(@Param('buyerId') buyerId: string) {
    return this.paymentService.getWallet(buyerId);
  }

  @Post('wallet/deposit')
  async deposit(@Body() dto: DepositDto) {
    return this.paymentService.deposit(dto);
  }

  @Get('wallet/:buyerId/transactions')
  async getWalletTransactions(@Param('buyerId') buyerId: string) {
    return this.paymentService.getWalletTransactions(buyerId);
  }

  // Tạo pending deposit transaction — frontend gọi trước khi hiển thị QR
  @Post('wallet/deposit-pending')
  async createDepositPending(@Body() body: { buyerId: string; amount: number; memo: string }) {
    return this.paymentService.createDepositPending(body.buyerId, body.amount, body.memo);
  }

  // Polling trạng thái WalletTransaction — frontend poll sau khi tạo pending tx
  @Get('wallet/tx/:txId/status')
  async getWalletTxStatus(@Param('txId') txId: string) {
    return this.paymentService.getWalletTransactionStatus(txId);
  }

  // Hủy/Xóa pending deposit transaction khi người dùng đóng modal QR
  @Delete('wallet/tx/:txId')
  async cancelWalletTx(@Param('txId') txId: string) {
    return this.paymentService.cancelWalletTransaction(txId);
  }

  @Get('withdraw/pending')
  async getPendingWithdrawRequests() {
    return this.paymentService.getWithdrawRequests();
  }

  @Get('withdraw')
  async getWithdrawRequests(@Query('shopId') shopId?: string) {
    return this.paymentService.getWithdrawRequests(shopId);
  }

  @Get('withdraw/:id/detail')
  async getWithdrawRequestById(@Param('id') id: string) {
    return this.paymentService.getWithdrawRequestById(id);
  }

  @Post('withdraw')
  async createWithdrawRequest(
    @Body() dto: { shopId: string; amount: number; bankName: string; bankAccount: string; accountName: string; idempotencyKey?: string }
  ) {
    return this.paymentService.createWithdrawRequest(
      dto.shopId,
      dto.amount,
      dto.bankName,
      dto.bankAccount,
      dto.accountName,
      dto.idempotencyKey
    );
  }

  @Put('withdraw/:id/approve')
  async approveWithdrawRequest(
    @Param('id') id: string,
    @Body()
    body: {
      status: 'APPROVED' | 'REJECTED';
      actorEmail?: string;
      actorName?: string;
      payoutChannel?: string;
      bankReference?: string;
      note?: string;
    },
  ) {
    return this.paymentService.approveWithdrawRequest(id, body.status, body);
  }

  @Get('status/:orderId')
  async getTransactionStatus(@Param('orderId') orderId: string) {
    return this.paymentService.getTransactionStatus(orderId);
  }

  @Patch('expire/:orderId')
  async expireOrderTransaction(
    @Param('orderId') orderId: string,
    @Body() body?: { reason?: string },
  ) {
    return this.paymentService.expireOrderTransaction(orderId, body?.reason);
  }

  @Get('sepay-config')
  async getSepayConfig() {
    return {
      bankId: process.env.SEPAY_BANK_ID || 'MBBank',
      bankAcc: process.env.SEPAY_BANK_ACC || '970422',
      bankName: process.env.SEPAY_BANK_NAME || 'CONG TY ZEROMALL',
    };
  }

  @Post('sepay-webhook')
  async sepayWebhook(@Headers('authorization') authHeader: string, @Body() body: any) {
    const secretKey = process.env.SEPAY_SECRET_KEY || 'spsk_live_ardGMMETTMTVqW8sR5aFKtJyDVawHbmH';
    console.log('PaymentController: Received Webhook from Sepay!');
    console.log('Headers Authorization:', authHeader);
    console.log('Payload body:', JSON.stringify(body));

    // Xác thực webhook từ Sepay
    if (authHeader) {
      const cleanToken = authHeader.replace(/^(Bearer|Apikey)\s+/i, '').trim();
      if (cleanToken !== secretKey) {
        console.error(`Lỗi xác thực Sepay Token: Nhận được "${cleanToken}", mong đợi "${secretKey}"`);
        throw new UnauthorizedException('Token bảo mật Sepay không hợp lệ!');
      }
    } else {
      console.warn('Cảnh báo: Sepay Webhook gọi không kèm header Authorization!');
    }

    return this.paymentService.processSepayWebhook(body);
  }

  @Post('refund')
  async refundOrder(@Body() body: { orderId: string; buyerId: string; amount: number }) {
    return this.paymentService.refundOrder(body.orderId, body.buyerId, body.amount);
  }

  @Get('commission-rate')
  async getCommissionRate() {
    const rate = await this.paymentService.getCommissionRate();
    return { rate, commissionRate: rate, value: rate };
  }

  @Post('commission-rate')
  async updateCommissionRate(@Body('rate') rate: number) {
    await this.paymentService.updateCommissionRate(rate);
    return { success: true, message: 'Commission rate updated successfully' };
  }

  @Post('credit-shop')
  async creditShopRevenue(
    @Body() payload: { orderId: string; totalAmount: number; items: { shopId: string; amount: number }[] }
  ) {
    return this.paymentService.creditShopRevenue(payload);
  }

  // ─── ESCROW ENDPOINTS ────────────────────────────────────────────────────

  @Post('escrow')
  async createEscrow(
    @Body() body: { orderId: string; shopId: string; amount: number; commissionRate?: number }
  ) {
    return this.paymentService.createEscrow(body.orderId, body.shopId, body.amount, body.commissionRate);
  }

  @Post('escrow/:orderId/release')
  async releaseEscrow(
    @Param('orderId') orderId: string,
    @Body()
    body?: {
      shippingFee?: number;
      platformDiscountAmount?: number;
      platformShippingDiscount?: number;
      isFreeshipXtraVoucher?: boolean;
      freeshipFee?: number;
    },
  ) {
    return this.paymentService.releaseEscrow(orderId, body);
  }

  @Get('platform/finance-summary')
  async getPlatformFinanceSummary(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.paymentService.getPlatformFinanceSummary(from, to);
  }

  @Post('platform/subsidy-fund/topup')
  async topupSubsidyFund(
    @Body() body: { amount: number; note?: string; source?: 'PLATFORM_WALLET' | 'EXTERNAL_CAPITAL' },
  ) {
    return this.paymentService.topupSubsidyFund(body.amount, body.note, body.source);
  }

  @Post('platform/subsidy-fund/allocate')
  async allocateSubsidyFund(
    @Body() body: { amount: number; voucherCode: string; note?: string },
  ) {
    return this.paymentService.allocateSubsidyFund(
      body.amount,
      body.voucherCode,
      body.note,
    );
  }

  @Post('platform/subsidy-fund/release')
  async releaseSubsidyFund(
    @Body() body: { amount: number; voucherCode: string; note?: string },
  ) {
    return this.paymentService.releaseSubsidyFund(
      body.amount,
      body.voucherCode,
      body.note,
    );
  }

  @Get('platform/liquidity-reconciliation')
  async getLiquidityReconciliation() {
    return this.paymentService.getLiquidityReconciliation();
  }

  @Post('platform/bank-balance')
  async updateCompanyBankBalance(
    @Body() body: { actualBankBalance: number; note?: string; actorName?: string },
  ) {
    return this.paymentService.updateCompanyBankBalance(
      body.actualBankBalance,
      body.note,
      body.actorName,
    );
  }

  @Post('escrow/:orderId/cancel')
  async cancelEscrow(@Param('orderId') orderId: string) {
    return this.paymentService.cancelEscrow(orderId);
  }

  @Post('escrow/:orderId/freeze')
  async freezeEscrow(@Param('orderId') orderId: string) {
    return this.paymentService.freezeEscrow(orderId);
  }

  @Post('escrow/:orderId/unfreeze')
  async unfreezeEscrow(@Param('orderId') orderId: string) {
    return this.paymentService.unfreezeEscrow(orderId);
  }

  @Post('return-refund')
  async processReturnRefund(@Body() body: { orderId: string; buyerId: string; shopId: string; refundAmount: number; reason?: string }) {
    return this.paymentService.processReturnRefund(body);
  }

  @Get('escrow/:orderId')
  async getEscrowStatus(@Param('orderId') orderId: string) {
    return this.paymentService.getEscrowStatus(orderId);
  }
}
