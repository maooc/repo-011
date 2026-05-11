import { IsString, IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';

export class CreateReturnRequestDto {
  @IsString()
  @IsNotEmpty()
  serialNo: string;

  @IsString()
  @IsNotEmpty()
  productName: string;

  @IsString()
  @IsOptional()
  productSku?: string;

  @IsString()
  @IsNotEmpty()
  reasonDescription: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  quantity?: number;

  @IsString()
  @IsNotEmpty()
  dealerName: string;

  @IsString()
  @IsOptional()
  dealerContact?: string;
}
