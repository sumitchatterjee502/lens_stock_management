import { IsInt, IsNotEmpty } from 'class-validator';

export class ImportProductDto {
  @IsInt({ message: 'Category ID must be an integer' })
  @IsNotEmpty({ message: 'Category ID is required' })
  categoryId: number;
}
