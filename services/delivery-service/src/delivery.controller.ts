import { Controller, Get, Post, Body, Param, Query, Patch, Delete } from '@nestjs/common';
import { DeliveryService } from './delivery.service';
import { ReturnDeliveryService } from './return.service';

@Controller('delivery')
export class DeliveryController {
  constructor(
    private readonly deliveryService: DeliveryService,
    private readonly returnService: ReturnDeliveryService,
  ) {}

  // 1. Tạo Shipment (Vận đơn SPX)
  @Post('shipments')
  async createShipment(@Body() body: any) {
    return this.deliveryService.createShipment(body);
  }

  // Alias tương thích cũ
  @Post('create')
  async createLegacy(@Body() body: any) {
    return this.deliveryService.createShipment(body);
  }

  // 2. Lấy danh sách Vận đơn (hỗ trợ lọc theo sellerId, status, search)
  @Get('shipments')
  async getShipments(@Query() query: { sellerId?: string; status?: string; search?: string }) {
    return this.deliveryService.getShipments(query);
  }

  // Alias tương thích cũ
  @Get('orders')
  async getOrdersLegacy(@Query('stage') stage?: string) {
    return this.deliveryService.getShipments({ status: stage });
  }

  // 3. Tra cứu timeline tracking chi tiết
  @Get('tracking/:identifier')
  async getTracking(@Param('identifier') identifier: string) {
    return this.deliveryService.getTracking(identifier);
  }

  // 4. Phân công tài xế
  @Post('shipments/:id/assign')
  async assignDriver(
    @Param('id') id: string,
    @Body() body: { driverId: string; type: 'PICKUP' | 'DELIVERY' }
  ) {
    return this.deliveryService.assignDriver(id, body.driverId, body.type);
  }

  // 4.1. Tự Động Định Tuyến & Điều Phối Theo Khu Vực
  @Post('shipments/:id/auto-dispatch')
  async autoDispatch(
    @Param('id') id: string,
    @Body() body: { type: 'PICKUP' | 'DELIVERY' }
  ) {
    return this.deliveryService.autoDispatch(id, body.type);
  }

  // 5. Cập nhật trạng thái chuyển chặng (State Machine)
  @Patch('shipments/:id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: {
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
    }
  ) {
    return this.deliveryService.updateStatus(id, body);
  }

  // Alias tương thích cũ
  @Post(':id/advance')
  async advanceLegacy(@Param('id') id: string, @Body() body: any) {
    return this.deliveryService.updateStatus(id, body);
  }

  // 6. Quản lý Hubs
  @Get('hubs')
  async getHubs() {
    return this.deliveryService.getHubs();
  }

  @Post('hubs')
  async createHub(@Body() body: any) {
    return this.deliveryService.createHub(body);
  }

  @Patch('hubs/:id')
  async updateHub(@Param('id') id: string, @Body() body: any) {
    return this.deliveryService.updateHub(id, body);
  }

  @Delete('hubs/:id')
  async deleteHub(@Param('id') id: string) {
    return this.deliveryService.deleteHub(id);
  }

  // 6.1 Lịch sử các chuyến xe tải tuyến Linehaul (Xuất bến / Cập bến)
  @Get('hubs/:id/linehaul-trips/history')
  async getLinehaulTripHistory(@Param('id') id: string) {
    return this.deliveryService.getLinehaulTripHistory(id);
  }

  // 7. Danh sách Drivers & Trạng thái hoạt động
  @Get('drivers')
  async getDrivers(@Query('hubId') hubId?: string) {
    return this.deliveryService.getDrivers(hubId);
  }

  @Post('drivers')
  async createDriver(@Body() body: any) {
    return this.deliveryService.createDriver(body);
  }

  @Patch('drivers/:id')
  async updateDriver(@Param('id') id: string, @Body() body: any) {
    return this.deliveryService.updateDriver(id, body);
  }

  @Delete('drivers/:id')
  async deleteDriver(@Param('id') id: string) {
    return this.deliveryService.deleteDriver(id);
  }

  @Patch('drivers/:id/status')
  async updateDriverStatus(
    @Param('id') id: string,
    @Body() body: { status: string; lat?: number; lng?: number }
  ) {
    return this.deliveryService.updateDriverStatus(id, body.status, body.lat, body.lng);
  }

  // 7.1. Điểm Danh Ca Làm Việc (Check-in ca)
  @Post('drivers/:id/check-in')
  async checkInDriverShift(
    @Param('id') id: string,
    @Body() body: { faceImage?: string; lat?: number; lng?: number; note?: string }
  ) {
    return this.deliveryService.checkInDriverShift(id, body);
  }

  // 7.2. Kết Thúc Ca Làm Việc (Check-out ca)
  @Post('drivers/:id/check-out')
  async checkOutDriverShift(@Param('id') id: string) {
    return this.deliveryService.checkOutDriverShift(id);
  }

  // 7.3. Kiểm tra trạng thái Điểm Danh hôm nay
  @Get('drivers/:id/attendance-today')
  async getDriverAttendanceToday(@Param('id') id: string) {
    return this.deliveryService.getDriverAttendanceToday(id);
  }

  // 7.4. Quét gán đơn từ Hàng Đợi Bưu Cục
  @Post('drivers/:id/drain-queue')
  async drainDriverQueue(@Param('id') id: string) {
    return this.deliveryService.dispatchPendingHubQueue(id);
  }

  // 7.1. Nộp Tiền COD Cuối Ngày Về Bưu Cục
  @Post('drivers/:id/remit-cod')
  async remitDriverCod(
    @Param('id') id: string,
    @Body() body: { amount: number; paymentMethod: 'CASH' | 'BANK_TRANSFER'; proof?: string }
  ) {
    return this.deliveryService.remitDriverCod(id, body.amount, body.paymentMethod, body.proof);
  }

  // 7.2. Bưu Cục HUD Chốt Két Nộp Tiền COD Lên Admin / Sàn
  @Post('hubs/:hubId/settle-cod')
  async settleHubCod(
    @Param('hubId') hubId: string,
    @Body() body?: { shipmentIds?: string[] }
  ) {
    return this.deliveryService.settleHubCod(hubId, body?.shipmentIds);
  }

  // 7.3. Tự động bàn giao COD cuối ngày (Shipper -> Hub -> Sàn)
  @Post('cod/auto-eod-settle')
  async autoEndOfDayCodSettlement(@Body() body?: { includeToday?: boolean }) {
    return this.deliveryService.autoEndOfDayCodSettlement(Boolean(body?.includeToday));
  }

  // 7.4. Tổng hợp COD toàn sàn phục vụ Đối soát Thanh khoản Admin
  @Get('cod/summary')
  async getCodSummary() {
    return this.deliveryService.getCodSummary();
  }

  // Shipper Chấp nhận / Từ chối đơn
  @Post('assignments/:id/respond')
  async respondAssignment(
    @Param('id') id: string,
    @Body() body: { action: 'ACCEPT' | 'REJECT'; note?: string }
  ) {
    return this.deliveryService.respondAssignment(id, body.action, body.note);
  }

  // 8. Đối Soát COD & Phí (Settlements)
  @Get('settlements')
  async getSettlements(@Query('sellerId') sellerId?: string) {
    return this.deliveryService.getSettlements(sellerId);
  }

  @Post('settlements/generate')
  async generateSettlement(@Body('sellerId') sellerId: string) {
    return this.deliveryService.generateSettlement(sellerId);
  }

  // 9. Khiếu Nại & Bồi Thường (Claims)
  @Post('claims')
  async createClaim(@Body() body: any) {
    return this.deliveryService.createClaim(body);
  }

  @Get('claims')
  async getClaims(@Query('sellerId') sellerId?: string) {
    return this.deliveryService.getClaims(sellerId);
  }

  // 10. QUẢN LÝ TRẢ HÀNG & HOÀN TIỀN (RETURNS & REFUNDS)
  @Post('returns')
  async createReturn(@Body() body: any) {
    return this.returnService.createReturn(body);
  }

  @Get('returns')
  async getReturns(
    @Query('sellerId') sellerId?: string,
    @Query('buyerId') buyerId?: string,
    @Query('orderId') orderId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.returnService.getReturns({ sellerId, buyerId, orderId, status, search });
  }

  @Get('returns/:id')
  async getReturnById(@Param('id') id: string) {
    return this.returnService.getReturnById(id);
  }

  @Patch('returns/:id/respond')
  async sellerRespondReturn(
    @Param('id') id: string,
    @Body() body: { action: 'APPROVE' | 'REJECT' | 'NEGOTIATE' | 'REFUND_IMMEDIATELY'; note?: string; proposedAmount?: number; evidenceUrl?: string }
  ) {
    return this.returnService.sellerRespondReturn(id, body);
  }

  @Patch('returns/:id/negotiate-respond')
  async buyerRespondNegotiation(
    @Param('id') id: string,
    @Body() body: { accept: boolean; note?: string }
  ) {
    return this.returnService.buyerRespondNegotiation(id, body);
  }

  @Post('returns/:id/ship')
  async buyerConfirmShipReturn(
    @Param('id') id: string,
    @Body() body: { returnMethod: 'ZMX_PICKUP' | 'ZMX_DROPOFF' | 'SELF_ARRANGE'; externalTrackingNumber?: string; proofImage?: string }
  ) {
    return this.returnService.buyerConfirmShipReturn(id, body);
  }

  @Patch('returns/:id/driver-pickup')
  async shipperConfirmReturnPickup(
    @Param('id') id: string,
    @Body() body: { driverId?: string; proofImage?: string; note?: string }
  ) {
    return this.returnService.shipperConfirmReturnPickup(id, body);
  }

  @Patch('returns/:id/hub-inbound')
  async hubInboundReturn(
    @Param('id') id: string,
    @Body() body: { hubId: string; staffName?: string; note?: string }
  ) {
    return this.returnService.hubInboundReturn(id, body);
  }

  @Patch('returns/:id/mark-delivered')
  async markReturnDeliveredToSeller(@Param('id') id: string) {
    return this.returnService.markReturnDeliveredToSeller(id);
  }

  @Patch('returns/:id/quick-handover')
  async quickHandoverReturnToSeller(
    @Param('id') id: string,
    @Body()
    body?: {
      driverId?: string;
      note?: string;
      autoCompleteRefund?: boolean;
      restockAction?: 'RESTOCK' | 'SCRAP';
    },
  ) {
    return this.returnService.quickHandoverReturnToSeller(id, body || {});
  }

  @Patch('returns/:id/confirm-receive')
  async sellerConfirmReceiveReturn(
    @Param('id') id: string,
    @Body() body: { conditionOk: boolean; note?: string; restockAction?: 'RESTOCK' | 'SCRAP'; evidenceUrl?: string }
  ) {
    return this.returnService.sellerConfirmReceiveReturn(id, body);
  }

  @Patch('returns/:id/arbitrate')
  async csArbitrateReturn(
    @Param('id') id: string,
    @Body() body: { decision: 'REFUND_BUYER' | 'REJECT_RETURN'; note: string; csAgentId?: string }
  ) {
    return this.returnService.csArbitrateReturn(id, body);
  }

  @Patch('returns/:id/cancel')
  async cancelReturn(
    @Param('id') id: string,
    @Body('reason') reason?: string
  ) {
    return this.returnService.cancelReturn(id, reason);
  }

  // 11. Lấy thông tin kho lấy hàng của Shop
  @Get('seller-address/:sellerId')
  async getSellerAddress(@Param('sellerId') sellerId: string) {
    return this.deliveryService.getSellerAddress(sellerId);
  }

  // 12. Hủy Vận Đơn theo Mã Đơn Hàng (Order ID)
  @Patch('shipments/cancel-by-order/:orderId')
  async cancelShipmentByOrderId(
    @Param('orderId') orderId: string,
    @Body('reason') reason?: string,
  ) {
    return this.deliveryService.cancelShipmentByOrderId(orderId, reason);
  }

  @Delete('shipments/order/:orderId')
  async deleteShipmentByOrderId(
    @Param('orderId') orderId: string,
    @Query('reason') reason?: string,
  ) {
    return this.deliveryService.cancelShipmentByOrderId(orderId, reason);
  }
}
