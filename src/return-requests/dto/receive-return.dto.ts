import { IsString, IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';

export class ReceiveReturnDto {
  @IsString()
  @IsNotEmpty()
  warehouseLocation: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsString()
  @IsOptional()
  conditionNotes?: string;
}
