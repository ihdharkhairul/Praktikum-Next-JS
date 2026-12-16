// Bentuk data buku yang dibaca oleh ReactJS (sama dengan API Laravel)
export function toBookResponse(book, appUrl) {
  return {
    id: book.id,
    judul: book.judul,
    penulis: book.penulis,
    penerbit: book.penerbit,
    tahun_terbit: book.tahun_terbit,
    stok: book.stok,
    created_at: book.created_at,
    updated_at: book.updated_at,
    cover_url: book.cover ? `${appUrl}/api/books/${book.id}/cover` : null,
  };
}