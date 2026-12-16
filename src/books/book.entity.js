import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  judul;

  @Column({ type: 'varchar', length: 100 })
  penulis;

  @Column({ type: 'varchar', length: 100 })
  penerbit;

  @Column({ type: 'int' })
  tahun_terbit;

  @Column({ type: 'int', default: 0 })
  stok;

  // Lokasi file sampul di folder uploads (tidak dikirim ke client)
  @Column({ type: 'varchar', length: 255, nullable: true })
  cover;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}