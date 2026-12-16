import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { toBookResponse } from '../books/book.mapper';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), ConfigService)
export class LoansService {
  constructor(loansRepository, config) {
    this.loansRepository = loansRepository;
    this.config = config;
  }

  // Bentuk data peminjaman yang dibaca oleh ReactJS (sama dengan API Laravel)
  toResponse(loan) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? toBookResponse(loan.book, appUrl) : null,
    };
  }

  today() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  async findEntity(id) {
    const numericId = Number(id);
    const loan = Number.isInteger(numericId)
      ? await this.loansRepository.findOne({
          where: { id: numericId },
          relations: { book: true },
        })
      : null;
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    return loan;
  }

  // Hanya pemilik peminjaman yang boleh lanjut
  async findOwned(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah peminjaman ini');
    }
    return loan;
  }

  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwned(id, userId));
  }

  async create(data, userId) {
    const saved = await this.loansRepository.manager.transaction(async (manager) => {
      const book = await manager.findOne(Book, { where: { id: data.book_id } });
      if (!book) {
        throw new UnprocessableEntityException({
          message: 'Data yang dikirim tidak valid',
          errors: { book_id: ['Buku tidak ditemukan'] },
        });
      }
      if (book.stok < 1) {
        throw new UnprocessableEntityException({ message: 'Stok buku habis' });
      }
      await manager.decrement(Book, { id: book.id }, 'stok', 1);
      return manager.save(
        manager.create(Loan, {
          book_id: book.id,
          user_id: Number(userId),
          tanggal_pinjam: data.tanggal_pinjam,
          tanggal_kembali: data.tanggal_kembali ?? null,
          status: 'Dipinjam',
        }),
      );
    });
    return this.toResponse(await this.findEntity(saved.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwned(id, userId);

    await this.loansRepository.manager.transaction(async (manager) => {
      const updates = {};
      if (data.tanggal_pinjam !== undefined) updates.tanggal_pinjam = data.tanggal_pinjam;
      if (data.tanggal_kembali !== undefined) updates.tanggal_kembali = data.tanggal_kembali;

      if (data.status !== undefined) {
        if (data.status !== loan.status) {
          if (data.status === 'Dikembalikan') {
            await manager.increment(Book, { id: loan.book_id }, 'stok', 1);
            updates.tanggal_kembali = data.tanggal_kembali ?? this.today();
          } else {
            const book = await manager.findOne(Book, { where: { id: loan.book_id } });
            if (!book || book.stok < 1) {
              throw new UnprocessableEntityException({ message: 'Stok buku habis' });
            }
            await manager.decrement(Book, { id: book.id }, 'stok', 1);
          }
        }
        updates.status = data.status;
      }

      if (Object.keys(updates).length > 0) {
        await manager.update(Loan, { id: loan.id }, updates);
      }
    });

    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwned(id, userId);
    await this.loansRepository.manager.transaction(async (manager) => {
      if (loan.status === 'Dipinjam') {
        await manager.increment(Book, { id: loan.book_id }, 'stok', 1); // kembalikan stok
      }
      await manager.delete(Loan, { id: loan.id });
    });
    return { message: 'Peminjaman berhasil dihapus' };
  }
}