import { IsInt, IsNotEmpty, Min, Max } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsInt({ message: 'Status must be an integer' })
  @Min(1, { message: 'Status must be between 1 and 5' })
  @Max(5, { message: 'Status must be between 1 and 5' })
  @IsNotEmpty({ message: 'Status is required' })
  status: number;
}
