import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CartMaster, CartStatus } from '../../models/cart-master.model';
import { CartDetail } from '../../models/cart-detail.model';
import { CartProduct } from '../../models/cart-product.model';
import { Product } from '../../models/product.model';
import { SubCategoryMaster } from '../../models/sub-category-master.model';
import { SubCatImage } from '../../models/sub-cat-image.model';
import { AddToCartDto, EyePrescriptionDto } from './dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(CartMaster)
    private readonly cartMasterModel: typeof CartMaster,
    @InjectModel(CartDetail)
    private readonly cartDetailModel: typeof CartDetail,
    @InjectModel(CartProduct)
    private readonly cartProductModel: typeof CartProduct,
    @InjectModel(Product)
    private readonly productModel: typeof Product,
    @InjectModel(SubCategoryMaster)
    private readonly subCategoryModel: typeof SubCategoryMaster,
  ) {}

  /**
   * Get or create the active cart for a user
   */
  private async getOrCreateActiveCart(userId: number): Promise<CartMaster> {
    let cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
    });

    if (!cart) {
      cart = await this.cartMasterModel.create({
        userId,
        totalNoItem: 0,
        totalPrice: 0,
        status: CartStatus.ACTIVE,
      });
    }

    return cart;
  }

  /**
   * Find a product by subcategory, eye type, and prescription specs
   */
  private async findProductBySpecs(
    subCategoryId: number,
    eyeType: 'RE' | 'LE',
    prescription: EyePrescriptionDto,
  ): Promise<Product> {
    const where: Record<string, unknown> = {
      subCategoryId,
      eyeType,
      sph: prescription.sph,
      cyl: prescription.cyl,
      status: true,
    };

    if (prescription.add !== undefined) {
      where.add = prescription.add;
    }
    if (prescription.axis !== undefined) {
      where.axis = prescription.axis;
    }

    const product = await this.productModel.findOne({ where });

    if (!product) {
      throw new BadRequestException(
        `No matching product found for ${eyeType === 'RE' ? 'Right Eye' : 'Left Eye'} with SPH: ${prescription.sph}, CYL: ${prescription.cyl}${prescription.add !== undefined ? ', ADD: ' + prescription.add : ''}${prescription.axis !== undefined ? ', AXIS: ' + prescription.axis : ''} in the selected lens type`,
      );
    }

    return product;
  }

  /**
   * Recalculate cart_detail totals from its cart_products.
   * cart_details.qty = line quantity (payload qty, e.g. 2); same as each cart_product qty for the pair.
   * cart_master.totalNoItem = sum of cart_details.qty (total units).
   */
  private async recalculateCartDetail(cartDetailId: number): Promise<void> {
    const cartProducts = await this.cartProductModel.findAll({
      where: { cartDetailId },
    });

    const lineQty = cartProducts.length > 0 ? cartProducts[0].qty : 0;
    const price = cartProducts.reduce((sum, cp) => sum + (cp.qty * Number(cp.itemPrice)), 0);

    await this.cartDetailModel.update(
      { qty: lineQty, price },
      { where: { id: cartDetailId } },
    );
  }

  /**
   * Recalculate cart_master totals from its cart_details
   */
  private async recalculateCartMaster(cartMasterId: number): Promise<void> {
    const cartDetails = await this.cartDetailModel.findAll({
      where: { cartMasterId },
    });

    const totalNoItem = cartDetails.reduce((sum, cd) => sum + cd.qty, 0);
    const totalPrice = cartDetails.reduce((sum, cd) => sum + Number(cd.price), 0);

    await this.cartMasterModel.update(
      { totalNoItem, totalPrice },
      { where: { id: cartMasterId } },
    );
  }

  /**
   * Calculate price based on prescription specs (before adding to cart)
   */
  async calculatePrice(addToCartDto: AddToCartDto) {
    const { subCategoryId, rightEye, leftEye, qty } = addToCartDto;

    // Validate subcategory exists and load images for display
    const subCategory = await this.subCategoryModel.findByPk(subCategoryId, {
      attributes: ['id', 'name', 'code'],
      include: [
        {
          model: SubCatImage,
          as: 'images',
          where: { status: true },
          attributes: ['id', 'image', 'isPrimary'],
          required: false,
        },
      ],
    });
    if (!subCategory) {
      throw new BadRequestException('Sub-category not found');
    }
    const subCategoryJson = subCategory.toJSON() as { images?: { image: string; isPrimary?: boolean }[] };
    const images = subCategoryJson.images || [];
    const primaryImage = images.find((img) => img.isPrimary);
    const subCategoryImage = (primaryImage || images[0])?.image ?? null;

    // Find matching products by prescription specs
    const rightEyeProduct = await this.findProductBySpecs(subCategoryId, 'RE', rightEye);
    const leftEyeProduct = await this.findProductBySpecs(subCategoryId, 'LE', leftEye);

    const rightEyeUnitPrice = Number(rightEyeProduct.price);
    const leftEyeUnitPrice = Number(leftEyeProduct.price);
    const rightEyeTotalPrice = rightEyeUnitPrice * qty;
    const leftEyeTotalPrice = leftEyeUnitPrice * qty;
    const grandTotal = rightEyeTotalPrice + leftEyeTotalPrice;

    return {
      subCategory: {
        id: subCategory.id,
        name: subCategory.name,
        code: subCategory.code,
        image: subCategoryImage,
      },
      qty,
      rightEye: {
        productId: rightEyeProduct.id,
        name: rightEyeProduct.name,
        skuCode: rightEyeProduct.skuCode,
        eyeType: 'RE',
        sph: rightEyeProduct.sph,
        cyl: rightEyeProduct.cyl,
        add: rightEyeProduct.add,
        axis: rightEyeProduct.axis,
        unitPrice: rightEyeUnitPrice,
        totalPrice: rightEyeTotalPrice,
        availableStock: rightEyeProduct.qty,
      },
      leftEye: {
        productId: leftEyeProduct.id,
        name: leftEyeProduct.name,
        skuCode: leftEyeProduct.skuCode,
        eyeType: 'LE',
        sph: leftEyeProduct.sph,
        cyl: leftEyeProduct.cyl,
        add: leftEyeProduct.add,
        axis: leftEyeProduct.axis,
        unitPrice: leftEyeUnitPrice,
        totalPrice: leftEyeTotalPrice,
        availableStock: leftEyeProduct.qty,
      },
      priceBreakdown: {
        rightEyeTotal: rightEyeTotalPrice,
        leftEyeTotal: leftEyeTotalPrice,
        grandTotal,
      },
    };
  }

  /**
   * Add to cart using prescription (Right Eye + Left Eye specs).
   * New row by default; only if same subcategory + same power for both eyes, update qty on that line.
   */
  async addToCart(userId: number, addToCartDto: AddToCartDto): Promise<CartMaster> {
    const { subCategoryId, rightEye, leftEye, qty } = addToCartDto;

    // Validate subcategory exists
    const subCategory = await this.subCategoryModel.findByPk(subCategoryId);
    if (!subCategory) {
      throw new BadRequestException('Sub-category not found');
    }

    // Find matching products by prescription specs
    const rightEyeProduct = await this.findProductBySpecs(subCategoryId, 'RE', rightEye);
    const leftEyeProduct = await this.findProductBySpecs(subCategoryId, 'LE', leftEye);

    // Get or create active cart
    const cart = await this.getOrCreateActiveCart(userId);

    // Find existing line with same subcategory + same power (same RE product + same LE product)
    const detailsForSubCat = await this.cartDetailModel.findAll({
      where: { cartMasterId: cart.id, subCategoryId },
      include: [{ model: CartProduct }],
    });

    let matchingDetail: CartDetail | null = null;
    for (const d of detailsForSubCat) {
      const products = d.cartProducts || [];
      const hasRE = products.some((p) => p.productId === rightEyeProduct.id);
      const hasLE = products.some((p) => p.productId === leftEyeProduct.id);
      if (hasRE && hasLE) {
        matchingDetail = d;
        break;
      }
    }

    if (matchingDetail) {
      // Same category + same power: update qty on both cart_products of this line
      const reRow = await this.cartProductModel.findOne({
        where: { cartDetailId: matchingDetail.id, productId: rightEyeProduct.id },
      });
      const leRow = await this.cartProductModel.findOne({
        where: { cartDetailId: matchingDetail.id, productId: leftEyeProduct.id },
      });
      if (reRow && leRow) {
        const newQty = reRow.qty + qty;
        if (rightEyeProduct.qty < newQty) {
          throw new BadRequestException(
            `Insufficient stock for Right Eye product "${rightEyeProduct.name}" (available: ${rightEyeProduct.qty}, in cart: ${reRow.qty}, adding: ${qty})`,
          );
        }
        if (leftEyeProduct.qty < newQty) {
          throw new BadRequestException(
            `Insufficient stock for Left Eye product "${leftEyeProduct.name}" (available: ${leftEyeProduct.qty}, in cart: ${leRow.qty}, adding: ${qty})`,
          );
        }
        await reRow.update({ qty: newQty, itemPrice: rightEyeProduct.price });
        await leRow.update({ qty: newQty, itemPrice: leftEyeProduct.price });
        await this.recalculateCartDetail(matchingDetail.id);
        await this.recalculateCartMaster(cart.id);
        return this.getCart(userId);
      }
    }

    // No matching line: add new row (new cart_detail + 2 cart_products with stored power)
    if (rightEyeProduct.qty < qty) {
      throw new BadRequestException(
        `Insufficient stock for Right Eye product "${rightEyeProduct.name}" (available: ${rightEyeProduct.qty}, adding: ${qty})`,
      );
    }
    if (leftEyeProduct.qty < qty) {
      throw new BadRequestException(
        `Insufficient stock for Left Eye product "${leftEyeProduct.name}" (available: ${leftEyeProduct.qty}, adding: ${qty})`,
      );
    }

    const cartDetail = await this.cartDetailModel.create({
      cartMasterId: cart.id,
      subCategoryId,
      qty: 0,
      price: 0,
    });

    await this.createCartProductWithPower(cartDetail.id, rightEyeProduct, 'RE', rightEye, qty);
    await this.createCartProductWithPower(cartDetail.id, leftEyeProduct, 'LE', leftEye, qty);

    await this.recalculateCartDetail(cartDetail.id);
    await this.recalculateCartMaster(cart.id);

    return this.getCart(userId);
  }

  /**
   * Create a cart product row with stored power (eyeType, sph, cyl, add, axis)
   */
  private async createCartProductWithPower(
    cartDetailId: number,
    product: Product,
    eyeType: 'RE' | 'LE',
    prescription: EyePrescriptionDto,
    qty: number,
  ): Promise<void> {
    await this.cartProductModel.create({
      cartDetailId,
      productId: product.id,
      qty,
      itemPrice: product.price,
      eyeType,
      sph: prescription.sph,
      cyl: prescription.cyl,
      add: prescription.add,
      axis: prescription.axis,
    });
  }

  /**
   * Get the active cart with all details and price breakdown
   */
  async getCart(userId: number) {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
      include: [
        {
          model: CartDetail,
          include: [
            {
              model: SubCategoryMaster,
              attributes: ['id', 'name', 'code'],
              include: [
                {
                  model: SubCatImage,
                  as: 'images',
                  where: { status: true },
                  attributes: ['id', 'image', 'isPrimary'],
                  required: false,
                },
              ],
            },
            {
              model: CartProduct,
              include: [
                {
                  model: Product,
                  attributes: ['id', 'name', 'skuCode', 'skuName', 'price', 'qty', 'eyeType', 'sph', 'cyl', 'add', 'axis'],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!cart) {
      throw new NotFoundException('No active cart found');
    }

    // Build price breakdown and subcategory display fields per cart detail
    const cartJson = cart.toJSON() as any;
    if (cartJson.cartDetails) {
      for (const detail of cartJson.cartDetails) {
        detail.subCategoryName = detail.subCategory?.name ?? null;
        const images = detail.subCategory?.images || [];
        const primaryImage = images.find((img: { isPrimary?: boolean }) => img.isPrimary);
        detail.subCategoryImage = (primaryImage || images[0])?.image ?? null;

        const rightEyeProducts = (detail.cartProducts || []).filter(
          (cp: any) => (cp.eyeType ?? cp.product?.eyeType) === 'RE',
        );
        const leftEyeProducts = (detail.cartProducts || []).filter(
          (cp: any) => (cp.eyeType ?? cp.product?.eyeType) === 'LE',
        );

        // Use stored power from cart_products (snapshot at add time); fallback to product for backward compat
        detail.priceBreakdown = {
          rightEye: {
            items: rightEyeProducts.map((cp: any) => ({
              cartProductId: cp.id,
              productId: cp.productId,
              name: cp.product?.name,
              eyeType: cp.eyeType ?? 'RE',
              sph: cp.sph ?? cp.product?.sph,
              cyl: cp.cyl ?? cp.product?.cyl,
              add: cp.add ?? cp.product?.add,
              axis: cp.axis ?? cp.product?.axis,
              qty: cp.qty,
              unitPrice: Number(cp.itemPrice),
              totalPrice: cp.qty * Number(cp.itemPrice),
            })),
            subtotal: rightEyeProducts.reduce(
              (sum: number, cp: any) => sum + cp.qty * Number(cp.itemPrice),
              0,
            ),
          },
          leftEye: {
            items: leftEyeProducts.map((cp: any) => ({
              cartProductId: cp.id,
              productId: cp.productId,
              name: cp.product?.name,
              eyeType: cp.eyeType ?? 'LE',
              sph: cp.sph ?? cp.product?.sph,
              cyl: cp.cyl ?? cp.product?.cyl,
              add: cp.add ?? cp.product?.add,
              axis: cp.axis ?? cp.product?.axis,
              qty: cp.qty,
              unitPrice: Number(cp.itemPrice),
              totalPrice: cp.qty * Number(cp.itemPrice),
            })),
            subtotal: leftEyeProducts.reduce(
              (sum: number, cp: any) => sum + cp.qty * Number(cp.itemPrice),
              0,
            ),
          },
          detailTotal: Number(detail.price),
        };
      }
    }

    return cartJson;
  }

  /**
   * Update quantity for a cart line by cart_details.id.
   * Updates both RE and LE cart_products to the new qty and recalculates cart_detail + cart_master.
   */
  async updateCartDetailQty(
    userId: number,
    cartDetailId: number,
    qty: number,
  ): Promise<CartMaster> {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
    });

    if (!cart) {
      throw new NotFoundException('No active cart found');
    }

    const cartDetail = await this.cartDetailModel.findOne({
      where: { id: cartDetailId, cartMasterId: cart.id },
      include: [{ model: CartProduct }],
    });

    if (!cartDetail) {
      throw new NotFoundException('Cart detail not found');
    }

    const cartProducts = cartDetail.cartProducts || [];
    if (cartProducts.length === 0) {
      throw new BadRequestException('Cart detail has no products');
    }

    // Validate stock for each product in this line (RE and LE)
    for (const cp of cartProducts) {
      const product = await this.productModel.findByPk(cp.productId);
      if (!product) {
        throw new BadRequestException(`Product ID ${cp.productId} no longer exists`);
      }
      if (!product.status) {
        throw new BadRequestException(`Product "${product.name}" is no longer active`);
      }
      if (product.qty < qty) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}" (available: ${product.qty}, requested: ${qty})`,
        );
      }
    }

    // Update qty and itemPrice for both RE and LE cart_products in this detail
    for (const cp of cartProducts) {
      const product = await this.productModel.findByPk(cp.productId);
      if (!product) continue; // already validated above
      await cp.update({ qty, itemPrice: product.price });
    }

    await this.recalculateCartDetail(cartDetail.id);
    await this.recalculateCartMaster(cart.id);

    return this.getCart(userId);
  }

  /**
   * Remove a specific product from cart
   */
  async removeCartProduct(userId: number, cartProductId: number): Promise<CartMaster | { message: string }> {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
    });

    if (!cart) {
      throw new NotFoundException('No active cart found');
    }

    const cartProduct = await this.cartProductModel.findByPk(cartProductId, {
      include: [
        {
          model: CartDetail,
          where: { cartMasterId: cart.id },
        },
      ],
    });

    if (!cartProduct) {
      throw new NotFoundException('Cart product not found');
    }

    const cartDetailId = cartProduct.cartDetailId;
    await cartProduct.destroy();

    // Check if cart_detail has any remaining products
    const remainingProducts = await this.cartProductModel.count({
      where: { cartDetailId },
    });

    if (remainingProducts === 0) {
      await this.cartDetailModel.destroy({ where: { id: cartDetailId } });
    } else {
      await this.recalculateCartDetail(cartDetailId);
    }

    // Check if cart has any remaining details
    const remainingDetails = await this.cartDetailModel.count({
      where: { cartMasterId: cart.id },
    });

    if (remainingDetails === 0) {
      await cart.update({ totalNoItem: 0, totalPrice: 0 });
      return { message: 'Cart is now empty' };
    }

    await this.recalculateCartMaster(cart.id);
    return this.getCart(userId);
  }

  /**
   * Remove an entire subcategory group from cart
   */
  async removeCartDetail(userId: number, cartDetailId: number): Promise<CartMaster | { message: string }> {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
    });

    if (!cart) {
      throw new NotFoundException('No active cart found');
    }

    const cartDetail = await this.cartDetailModel.findOne({
      where: { id: cartDetailId, cartMasterId: cart.id },
    });

    if (!cartDetail) {
      throw new NotFoundException('Cart detail not found');
    }

    await this.cartProductModel.destroy({ where: { cartDetailId } });
    await cartDetail.destroy();

    const remainingDetails = await this.cartDetailModel.count({
      where: { cartMasterId: cart.id },
    });

    if (remainingDetails === 0) {
      await cart.update({ totalNoItem: 0, totalPrice: 0 });
      return { message: 'Cart is now empty' };
    }

    await this.recalculateCartMaster(cart.id);
    return this.getCart(userId);
  }

  /**
   * Clear entire cart
   */
  async clearCart(userId: number): Promise<{ message: string }> {
    const cart = await this.cartMasterModel.findOne({
      where: { userId, status: CartStatus.ACTIVE },
    });

    if (!cart) {
      throw new NotFoundException('No active cart found');
    }

    const cartDetails = await this.cartDetailModel.findAll({
      where: { cartMasterId: cart.id },
      attributes: ['id'],
    });

    const cartDetailIds = cartDetails.map((cd) => cd.id);

    if (cartDetailIds.length > 0) {
      await this.cartProductModel.destroy({
        where: { cartDetailId: cartDetailIds },
      });
      await this.cartDetailModel.destroy({
        where: { cartMasterId: cart.id },
      });
    }

    await cart.update({ totalNoItem: 0, totalPrice: 0 });

    return { message: 'Cart cleared successfully' };
  }
}
