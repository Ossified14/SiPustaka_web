import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import BookCover from "../components/BookCover";
import ErrorAlert from "../components/ErrorAlert";
import { useAuth } from "../context/AuthContext";

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [loanForm, setLoanForm] = useState({
    tanggal_pinjam: todayDateString(),
    tanggal_kembali: "",
    status: "Dipinjam",
  });
  const [loanSubmitting, setLoanSubmitting] = useState(false);
  const [loanError, setLoanError] = useState("");
  const [loanFieldErrors, setLoanFieldErrors] = useState(null);
  const [loanSuccess, setLoanSuccess] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        setBook(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Hapus buku "${book?.judul}" beserta sampulnya? Tindakan ini tidak dapat dibatalkan.`,
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  function handleLoanChange(event) {
    setLoanForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setLoanError("");
    setLoanFieldErrors(null);
    setLoanSuccess("");
    setLoanSubmitting(true);

    try {
      const payload = {
        book_id: Number(id),
        tanggal_pinjam: loanForm.tanggal_pinjam,
        tanggal_kembali: loanForm.tanggal_kembali || null,
        status: loanForm.status,
      };
      const res = await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setLoanSuccess(
        res.message || "Peminjaman buku berhasil dicatat.",
      );
      setLoanForm({
        tanggal_pinjam: todayDateString(),
        tanggal_kembali: "",
        status: "Dipinjam",
      });
    } catch (err) {
      setLoanError(err.message);
      setLoanFieldErrors(err.errors || null);
    } finally {
      setLoanSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat detail buku...
        </p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center">
        <ErrorAlert message={error || "Buku tidak ditemukan."} />
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke katalog buku
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          >
            ← Kembali ke Katalog Buku
          </Link>
        </div>

        <ErrorAlert message={error} className="mb-6" />

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-1">
            <BookCover
              book={book}
              className="w-full h-80 object-cover rounded-xl border border-gray-200 dark:border-gray-700"
            />
          </div>

          <div className="md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-sm ${
                    book.stok > 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                  }`}
                >
                  {book.stok > 0 ? `Tersedia (${book.stok} buku)` : "Stok Habis"}
                </span>
                <span className="text-xs font-medium px-2.5 py-1 rounded-sm bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-300">
                  Tahun Terbit: {book.tahun_terbit}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">
                {book.judul}
              </h1>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700 text-sm">
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Penulis</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                    {book.penulis}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Penerbit</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                    {book.penerbit}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">
                    Tahun Terbit
                  </dt>
                  <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                    {book.tahun_terbit}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">
                    Stok Tersedia
                  </dt>
                  <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                    {book.stok}
                  </dd>
                </div>
              </dl>
            </div>

            {token && (
              <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
                <Link
                  to={`/books/${book.id}/edit`}
                  className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                >
                  Ubah Buku
                </Link>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Hapus Buku"}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Pinjam Buku Ini
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
          Catat peminjaman buku ke akun Anda melalui endpoint{" "}
          <code className="text-xs px-1.5 py-0.5 rounded-sm bg-gray-100 dark:bg-gray-800">
            POST /api/loans
          </code>
          .
        </p>

        {!token ? (
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Silakan login terlebih dahulu untuk meminjam buku atau mengelola
              katalog.
            </p>
            <Link
              to="/login"
              state={{ from: `/books/${id}` }}
              className="inline-flex items-center justify-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 transition-colors"
            >
              Login Sekarang
            </Link>
          </div>
        ) : (
          <>
            {loanSuccess && (
              <div className="p-4 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-2">
                <span>{loanSuccess}</span>
                <Link
                  to="/loans"
                  className="font-semibold underline hover:text-emerald-900 dark:hover:text-emerald-300"
                >
                  Lihat Daftar Peminjaman →
                </Link>
              </div>
            )}

            <ErrorAlert message={loanError} errors={loanFieldErrors} />

            <form
              onSubmit={handleBorrow}
              noValidate
              className="grid gap-4 sm:grid-cols-3 items-end"
            >
              <div>
                <label
                  htmlFor="tanggal_pinjam"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Tanggal Pinjam
                </label>
                <input
                  id="tanggal_pinjam"
                  name="tanggal_pinjam"
                  type="date"
                  value={loanForm.tanggal_pinjam}
                  onChange={handleLoanChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="tanggal_kembali"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Tanggal Kembali (Opsional)
                </label>
                <input
                  id="tanggal_kembali"
                  name="tanggal_kembali"
                  type="date"
                  value={loanForm.tanggal_kembali}
                  onChange={handleLoanChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={loanForm.status}
                  onChange={handleLoanChange}
                  className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                >
                  <option value="Dipinjam">Dipinjam</option>
                  <option value="Dikembalikan">Dikembalikan</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={loanSubmitting}
                  className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loanSubmitting ? "Memproses peminjaman..." : "Pinjam Buku"}
                </button>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
