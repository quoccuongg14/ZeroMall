import { Controller, Post, Get, Patch, Param, Body } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './order.dto';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async createOrder(@Body() dto: CreateOrderDto) {
    return this.orderService.createOrder(dto);
  }

  @Get()
  async getAllOrders() {
    return this.orderService.getAllOrders();
  }

  @Get('buyer/:buyerId')
  async getOrdersByBuyer(@Param('buyerId') buyerId: string) {
    return this.orderService.getOrdersByBuyer(buyerId);
  }

  @Get('seller/:shopId')
  async getOrdersBySeller(@Param('shopId') shopId: string) {
    return this.orderService.getOrdersBySeller(shopId);
  }

  @Get('analytics/financial-summary')
  async getFinancialSummary(
    @Param('shopId') _shopId?: string,
    @Body() _body?: any,
  ) {
    return this.orderService.getFinancialSummary();
  }

  @Get('analytics/financial-summary/:shopId')
  async getShopFinancialSummary(
    @Param('shopId') shopId: string,
  ) {
    return this.orderService.getFinancialSummary(shopId);
  }

  @Get('group/:checkoutGroupId')
  async getOrdersByCheckoutGroup(
    @Param('checkoutGroupId') checkoutGroupId: string,
  ) {
    return this.orderService.getOrdersByCheckoutGroup(checkoutGroupId);
  }

  @Get('config/payment-timeout')
  getPaymentTimeoutConfig() {
    return this.orderService.getPaymentTimeoutConfig();
  }

  @Get(':id')
  async getOrderById(@Param('id') id: string) {
    return this.orderService.getOrderById(id);
  }

  @Patch(':id/status')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orderService.updateOrderStatus(id, dto);
  }
}
