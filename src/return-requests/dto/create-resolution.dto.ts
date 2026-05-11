import { IsString, IsNotEmpty, IsEnum, IsOptional, IsNumber, Min } from 'class-validator';
import { ResolutionType } from '../../common/enums/resolution-type.enum';

export class CreateResolutionDto {
  @IsEnum(ResolutionType)
  @IsNotEmpty()
  type: ResolutionType;

  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  newProductSku?: string;

  @IsString()
  @IsOptional()
  newProductName?: string;

  @IsString()
  @IsNotEmpty()
  resolutionNotes: string;
}
