import { Body, Controller, Get, Headers, Param, Post, Query } from '@nestjs/common';
import { RouteAccountsService } from './route-accounts.service';

@Controller('delivery/route-accounts')
export class RouteAccountsController {
  constructor(private readonly routeAccountsService: RouteAccountsService) {}

  @Get('orders')
  async listOrders(
    @Headers('x-demo-pin') pin?: string,
    @Query('search') search?: string,
  ) {
    this.routeAccountsService.verifyPin(pin);
    return this.routeAccountsService.listRecentOrders(search);
  }

  @Get('trace/:identifier')
  async traceOrder(
    @Param('identifier') identifier: string,
    @Headers('x-demo-pin') pin?: string,
  ) {
    this.routeAccountsService.verifyPin(pin);
    return this.routeAccountsService.traceRouteAccounts(identifier);
  }

  @Get('next-step/:identifier')
  async getNextStep(
    @Param('identifier') identifier: string,
    @Headers('x-demo-pin') pin?: string,
    @Query('hubId') hubId?: string,
    @Query('portal') portal?: string,
  ) {
    this.routeAccountsService.verifyPin(pin);
    return this.routeAccountsService.getNextStepHint(identifier, hubId, portal);
  }

  @Post('fast-forward/:identifier')
  async fastForwardOrder(
    @Param('identifier') identifier: string,
    @Headers('x-demo-pin') pin?: string,
    @Body() body?: { settleCod?: boolean },
  ) {
    this.routeAccountsService.verifyPin(pin);
    return this.routeAccountsService.fastForwardToDelivered(identifier, body);
  }

  @Post('fast-forward-return/:identifier')
  async fastForwardReturn(
    @Param('identifier') identifier: string,
    @Headers('x-demo-pin') pin?: string,
    @Body() body?: { completeRefund?: boolean; restockAction?: 'RESTOCK' | 'SCRAP' },
  ) {
    this.routeAccountsService.verifyPin(pin);
    return this.routeAccountsService.fastForwardReturnToSeller(identifier, body);
  }
}
