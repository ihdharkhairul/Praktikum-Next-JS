import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsOptional } from 'class-validator';

const toDate = ({ value }) =>
  typeof value === 'string' ? (value.trim() === '' ? null : value.trim().slice(0, 10)) : value;

// Semua field opsional karena pengguna boleh mengubah sebagian data saja
export class UpdateLoanDto {
  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], { message: 'Status harus Dipinjam atau Dikembalikan' })
  status;

  @IsOptional()
  @Transform(toDate)
  @IsDateString({ strict: true }, { message: 'Tanggal pinjam harus berformat YYYY-MM-DD' })
  tanggal_pinjam;

  @IsOptional()
  @Transform(toDate)
  @IsDateString({ strict: true }, { message: 'Tanggal kembali harus berformat YYYY-MM-DD' })
  tanggal_kembali;
}