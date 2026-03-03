import { IsInt, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
/**
 * Submit order uses the user's active cart. No body required.
 * Send empty object {} or no body.
 */
export class SubmitOrderDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Cart Master ID must be an integer' })
  cartMasterId?: number;
}
