import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import BookCover from "../components/BookCover";
import ErrorAlert from "../components/ErrorAlert";
import { useAuth } from "../context/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const res = await apiRequest("/books");
        setBooks(res.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  async function handleDelete(book) {
    const confirmed = window.confirm(
      `Hapus buku "${book.judul}"? Tindakan ini tidak dapat dibatalkan.`,
    );
    if (!confirmed) return;

    setError("");
    setDeletingId(book.id);
    try {
      await apiRequest(`/books/${book.id}`, { method: "DELETE" });
      setBooks((current) => current.filter((item) => item.id !== book.id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  const filteredBooks = books.filter((book) => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return true;
    return (
      book.judul?.toLowerCase().includes(keyword) ||
      book.penulis?.toLowerCase().includes(keyword) ||
      book.penerbit?.toLowerCase().includes(keyword)
    );
  });

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-12 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center mb-8">
          <h1 className="mb-3 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Katalog Buku SiPustaka
          </h1>
          <p className="font-light text-gray-500 sm:text-lg dark:text-gray-400">
            Jelajahi koleksi buku perpustakaan secara publik, atau masuk untuk
            mengelola katalog dan melakukan peminjaman.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, penulis, atau penerbit..."
              className="w-full sm:w-80 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            />
            {token && (
              <Link
                to="/books/new"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-hidden dark:focus:ring-primary-800 transition-colors shadow-xs"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tambah Buku Baru
              </Link>
            )}
          </div>
        </div>

        <ErrorAlert message={error} className="mb-6" />

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-xl border border-gray-200 shadow-xs dark:bg-gray-800 dark:border-gray-700 overflow-hidden animate-pulse"
              >
                <div className="h-52 bg-gray-200 dark:bg-gray-700"></div>
                <div className="p-5 space-y-3">
                  <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                  <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              {books.length === 0
                ? "Belum ada buku di katalog"
                : "Tidak ada buku yang cocok dengan pencarian"}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {books.length === 0
                ? "Silakan login untuk menambahkan buku pertama."
                : "Coba kata kunci pencarian lainnya."}
            </p>
            {token && books.length === 0 && (
              <div className="mt-6">
                <Link
                  to="/books/new"
                  className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                >
                  Tambah Buku
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBooks.map((book) => (
              <article
                key={book.id}
                className="bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <Link to={`/books/${book.id}`} className="block overflow-hidden">
                    <BookCover
                      book={book}
                      className="w-full h-56 object-cover hover:scale-102 transition-transform duration-200"
                    />
                  </Link>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                          book.stok > 0
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                        }`}
                      >
                        {book.stok > 0 ? `Stok: ${book.stok}` : "Stok Habis"}
                      </span>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Tahun {book.tahun_terbit}
                      </span>
                    </div>

                    <h2 className="mb-1.5 text-xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-2">
                      <Link to={`/books/${book.id}`}>{book.judul}</Link>
                    </h2>

                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Penulis: <span className="font-medium">{book.penulis}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Penerbit: {book.penerbit}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-gray-50 dark:bg-gray-800/70 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-2">
                  <Link
                    to={`/books/${book.id}`}
                    className="inline-flex items-center font-medium text-primary-600 dark:text-primary-400 hover:underline text-sm"
                  >
                    Lihat Detail →
                  </Link>

                  {token && (
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/books/${book.id}/edit`}
                        className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600 transition-colors"
                      >
                        Ubah
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        disabled={deletingId === book.id}
                        className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {deletingId === book.id ? "..." : "Hapus"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
