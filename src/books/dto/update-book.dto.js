import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) =>
  value === '' || value === null || value === undefined ? undefined : Number(value);

// Semua field opsional karena pengguna boleh mengubah sebagian data saja
export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(100, { message: 'Penulis maksimal 100 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(100, { message: 'Penerbit maksimal 100 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  tahun_terbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka bulat' })
  @Min(0, { message: 'Stok tidak boleh negatif' })
  stok;

  // Bernilai 1 jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1', 'true', 'false', 0, 1, true, false], { message: 'remove_cover tidak valid' })
  remove_cover;
}