import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import BookCover from "../components/BookCover";
import ErrorAlert from "../components/ErrorAlert";

export default function LoanDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loan, setLoan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [errorStatus, setErrorStatus] = useState(null);

  useEffect(() => {
    async function loadLoan() {
      setLoading(true);
      setError("");
      setErrorStatus(null);
      try {
        const res = await apiRequest(`/loans/${id}`);
        setLoan(res.data);
      } catch (err) {
        setError(err.message);
        setErrorStatus(err.status || null);
      } finally {
        setLoading(false);
      }
    }
    loadLoan();
  }, [id]);

  async function handleMarkReturned() {
    setError("");
    setSubmitting(true);
    try {
      const res = await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoan(res.data);
    } catch (err) {
      setError(err.message);
      setErrorStatus(err.status || null);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Hapus catatan peminjaman #${id}? Tindakan ini tidak dapat dibatalkan.`,
    );
    if (!confirmed) return;

    setError("");
    setSubmitting(true);
    try {
      await apiRequest(`/loans/${id}`, { method: "DELETE" });
      navigate("/loans");
    } catch (err) {
      setError(err.message);
      setErrorStatus(err.status || null);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat detail peminjaman...
        </p>
      </div>
    );
  }

  if (!loan) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center">
        {errorStatus && (
          <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">
            HTTP {errorStatus}
          </p>
        )}
        <ErrorAlert message={error || "Peminjaman tidak ditemukan."} />
        <Link
          to="/loans"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke Daftar Peminjaman
        </Link>
      </div>
    );
  }

  const isReturned = loan.status === "Dikembalikan";

  return (
    <section className="max-w-3xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
      <div className="mb-6">
        <Link
          to="/loans"
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Kembali ke Daftar Peminjaman
        </Link>
      </div>

      <ErrorAlert message={error} className="mb-6" />

      <div className="flex flex-col sm:flex-row gap-6">
        {loan.book && (
          <div className="sm:w-40 shrink-0">
            <BookCover
              book={loan.book}
              className="w-full h-56 object-cover rounded-xl border border-gray-200 dark:border-gray-700"
            />
          </div>
        )}

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Peminjaman #{loan.id}
            </span>
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                isReturned
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
              }`}
            >
              {loan.status}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            <Link
              to={`/books/${loan.book_id}`}
              className="hover:text-primary-600 dark:hover:text-primary-400"
            >
              {loan.book?.judul || `Buku #${loan.book_id}`}
            </Link>
          </h1>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700 text-sm mb-6">
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Peminjam</dt>
              <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                {loan.user?.name || `User #${loan.user_id}`}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">Status</dt>
              <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                {loan.status}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">
                Tanggal Pinjam
              </dt>
              <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                {loan.tanggal_pinjam}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500 dark:text-gray-400">
                Tanggal Kembali
              </dt>
              <dd className="font-semibold text-gray-900 dark:text-white mt-0.5">
                {loan.tanggal_kembali || "-"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            {!isReturned && (
              <button
                type="button"
                onClick={handleMarkReturned}
                disabled={submitting}
                className="text-white bg-emerald-600 hover:bg-emerald-700 focus:ring-4 focus:ring-emerald-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Memproses..." : "Tandai Dikembalikan"}
              </button>
            )}
            <button
              type="button"
              onClick={handleDelete}
              disabled={submitting}
              className="text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Hapus Peminjaman
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
