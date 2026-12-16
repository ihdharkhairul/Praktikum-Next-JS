import { Dependencies, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { toBookResponse } from './book.mapper';
import { Book } from './book.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(booksRepository, config) {
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(book) {
    return toBookResponse(book, this.config.get('APP_URL') || 'http://localhost:3000');
  }

  async findEntity(id) {
    const numericId = Number(id);
    const book = Number.isInteger(numericId)
      ? await this.booksRepository.findOne({ where: { id: numericId } })
      : null;
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    const book = await this.booksRepository.save(
      this.booksRepository.create({
        judul: data.judul,
        penulis: data.penulis,
        penerbit: data.penerbit,
        tahun_terbit: data.tahun_terbit,
        stok: data.stok ?? 0,
        cover: file ? file.path : null,
      }),
    );
    return this.findOne(book.id);
  }

  async update(id, data, file) {
    let book;
    try {
      book = await this.findEntity(id);
    } catch (error) {
      deleteStoredFile(file?.path); // buang file jika request ditolak
      throw error;
    }

    for (const field of ['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok']) {
      if (data[field] !== undefined) book[field] = data[field];
    }

    if (file) {
      deleteStoredFile(book.cover); // ganti sampul lama
      book.cover = file.path;
    } else if (['1', 'true', 1, true].includes(data.remove_cover)) {
      deleteStoredFile(book.cover); // hapus sampul
      book.cover = null;
    }

    await this.booksRepository.save(book);
    return this.findOne(book.id);
  }

  async remove(id) {
    const book = await this.findEntity(id);
    deleteStoredFile(book.cover);
    await this.booksRepository.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover || !existsSync(book.cover)) {
      throw new NotFoundException('Sampul tidak ditemukan');
    }
    return book;
  }
}