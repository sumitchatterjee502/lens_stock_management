import { IsOptional, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateBannerDto {
  @IsOptional()
  @IsBoolean({ message: 'Status must be a boolean' })
  @Transform(({ value }) => {
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    return value;
  })
  status?: boolean;
}
