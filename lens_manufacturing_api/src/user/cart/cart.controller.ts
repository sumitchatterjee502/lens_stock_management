import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto } from './dto';
import { UserJwtGuard } from '../guards/user-jwt.guard';

@Controller('user/cart')
@UseGuards(UserJwtGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post('calculate-price')
  async calculatePrice(@Body() addToCartDto: AddToCartDto) {
    return this.cartService.calculatePrice(addToCartDto);
  }

  @Post()
  async addToCart(@Request() req: any, @Body() addToCartDto: AddToCartDto) {
    return this.cartService.addToCart(req.user.id, addToCartDto);
  }

  @Get()
  async getCart(@Request() req: any) {
    return this.cartService.getCart(req.user.id);
  }

  /** Update line qty by cart_details.id: updates both RE and LE cart_products and recalculates totals */
  @Put('product/:cartDetailId')
  async updateCartDetailQty(
    @Request() req: any,
    @Param('cartDetailId', ParseIntPipe) cartDetailId: number,
    @Body() updateDto: UpdateCartItemDto,
  ) {
    return this.cartService.updateCartDetailQty(req.user.id, cartDetailId, updateDto.qty);
  }

  @Delete('product/:cartProductId')
  async removeCartProduct(
    @Request() req: any,
    @Param('cartProductId', ParseIntPipe) cartProductId: number,
  ) {
    return this.cartService.removeCartProduct(req.user.id, cartProductId);
  }

  @Delete('detail/:cartDetailId')
  async removeCartDetail(
    @Request() req: any,
    @Param('cartDetailId', ParseIntPipe) cartDetailId: number,
  ) {
    return this.cartService.removeCartDetail(req.user.id, cartDetailId);
  }

  @Delete()
  async clearCart(@Request() req: any) {
    return this.cartService.clearCart(req.user.id);
  }
}
