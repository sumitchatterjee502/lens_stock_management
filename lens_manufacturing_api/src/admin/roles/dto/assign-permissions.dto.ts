import { IsArray, IsInt, ArrayNotEmpty } from 'class-validator';

export class AssignPermissionsDto {
  @IsArray({ message: 'Permission IDs must be an array' })
  @ArrayNotEmpty({ message: 'At least one permission ID is required' })
  @IsInt({ each: true, message: 'Each permission ID must be an integer' })
  permissionIds: number[];
}
