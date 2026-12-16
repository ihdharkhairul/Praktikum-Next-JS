import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional } from 'class-validator';

const toInt = ({ value }) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);
// Mengambil bagian tanggal saja (YYYY-MM-DD); teks kosong dianggap tidak diisi
const toDate = ({ value }) =>
  typeof value === 'string' ? (value.trim() === '' ? null : value.trim().slice(0, 10)) : value;

export class CreateLoanDto {
  @Transform(toInt)
  @IsInt({ message: 'Buku wajib dipilih' })
  book_id;

  @Transform(toDate)
  @IsDateString({ strict: true }, { message: 'Tanggal pinjam wajib diisi (format YYYY-MM-DD)' })
  tanggal_pinjam;

  @IsOptional()
  @Transform(toDate)
  @IsDateString({ strict: true }, { message: 'Tanggal kembali harus berformat YYYY-MM-DD' })
  tanggal_kembali;
}