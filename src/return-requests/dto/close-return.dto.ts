import { IsString, IsOptional } from 'class-validator';

export class CloseReturnDto {
  @IsString()
  @IsOptional()
  closeNotes?: string;
}
