import { IsInt, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class GetProductsByCategoryDto {
  @IsNotEmpty({ message: 'categoryId is required' })
  @IsInt({ message: 'categoryId must be an integer' })
  @Type(() => Number)
  categoryId: number;
}
