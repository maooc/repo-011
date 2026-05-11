import { IsString, IsNotEmpty, IsEnum, IsOptional } from 'class-validator';
import { InspectionResult } from '../../common/enums/inspection-result.enum';

export class InspectReturnDto {
  @IsEnum(InspectionResult)
  @IsNotEmpty()
  result: InspectionResult;

  @IsString()
  @IsOptional()
  defectDescription?: string;

  @IsString()
  @IsNotEmpty()
  inspectionNotes: string;

  @IsString()
  @IsOptional()
  inspectionReportUrl?: string;
}
