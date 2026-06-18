import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class GenerateInvoiceDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}-\d{2}$/)
  period: string;
}
