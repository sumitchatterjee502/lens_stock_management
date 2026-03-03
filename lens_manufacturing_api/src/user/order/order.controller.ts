import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { UserJwtGuard } from '../guards/user-jwt.guard';
import { SubmitOrderDto } from './dto';

@Controller('user/orders')
@UseGuards(UserJwtGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('submit')
  async submitOrder(@Request() req: any, @Body() _body: SubmitOrderDto) {
    return this.orderService.submitOrder(req.user.id);
  }

  @Get()
  async getOrders(@Request() req: any) {
    return this.orderService.getOrders(req.user.id);
  }

  @Get(':id')
  async getOrderById(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.getOrderById(req.user.id, id);
  }

  @Put(':id/cancel')
  async cancelOrder(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.orderService.cancelOrder(req.user.id, id);
  }
}
