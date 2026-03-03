import { IsArray, IsInt, ArrayNotEmpty } from 'class-validator';

export class AssignRolesDto {
  @IsArray({ message: 'Role IDs must be an array' })
  @ArrayNotEmpty({ message: 'At least one role ID is required' })
  @IsInt({ each: true, message: 'Each role ID must be an integer' })
  roleIds: number[];
}
