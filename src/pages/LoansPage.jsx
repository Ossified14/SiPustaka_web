import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import ErrorAlert from "../components/ErrorAlert";
import { useAuth } from "../context/AuthContext";

function todayDateString() {
  return new Date().toISOString().slice(0, 10);
}

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const [form, setForm] = useState({
    book_id: "",
    tanggal_pinjam: todayDateString(),
    tanggal_kembali: "",
    status: "Dipinjam",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [loansRes, booksRes] = await Promise.all([
          apiRequest("/loans"),
          apiRequest("/books"),
        ]);
        const bookList = booksRes.data || [];
        setLoans(loansRes.data || []);
        setBooks(bookList);
        if (bookList.length > 0) {
          setForm((current) =>
            current.book_id
              ? current
              : { ...current, book_id: String(bookList[0].id) },
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleCreateLoan(event) {
    event.preventDefault();
    setFormError("");
    setFieldErrors(null);
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: form.book_id ? Number(form.book_id) : "",
          tanggal_pinjam: form.tanggal_pinjam,
          tanggal_kembali: form.tanggal_kembali || null,
          status: form.status,
        }),
      });
      if (res.data) {
        setLoans((current) => [res.data, ...current]);
      }
      setSuccessMsg(res.message || "Peminjaman berhasil dibuat.");
      setForm((current) => ({
        ...current,
        tanggal_pinjam: todayDateString(),
        tanggal_kembali: "",
        status: "Dipinjam",
      }));
    } catch (err) {
      setFormError(err.message);
      setFieldErrors(err.errors || null);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturnLoan(loan) {
    setError("");
    setSuccessMsg("");
    setActionId(loan.id);
    try {
      const res = await apiRequest(`/loans/${loan.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      setLoans((current) =>
        current.map((item) => (item.id === loan.id ? res.data : item)),
      );
      setSuccessMsg(res.message || "Status peminjaman diubah menjadi Dikembalikan.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  }

  async function handleDeleteLoan(loan) {
    const confirmed = window.confirm(
      `Hapus data peminjaman #${loan.id} untuk buku "${loan.book?.judul || loan.book_id}"?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccessMsg("");
    setActionId(loan.id);
    try {
      const res = await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
      setLoans((current) => current.filter((item) => item.id !== loan.id));
      setSuccessMsg(res.message || "Peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          Pinjam Buku Baru
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
          Pilih buku dari katalog untuk dicatat sebagai peminjaman akun Anda.
        </p>

        <ErrorAlert message={formError} errors={fieldErrors} className="mb-4" />

        <form
          onSubmit={handleCreateLoan}
          noValidate
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end"
        >
          <div>
            <label
              htmlFor="book_id"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Pilih Buku
            </label>
            <select
              id="book_id"
              name="book_id"
              value={form.book_id}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            >
              <option value="">-- Pilih buku --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.judul} (Stok: {book.stok})
                </option>
              ))}
            </select>
          </div>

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
              value={form.tanggal_pinjam}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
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
              value={form.tanggal_kembali}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Menyimpan..." : "Catat Peminjaman"}
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {user?.role === "admin"
                ? "Semua Data Peminjaman (Admin)"
                : "Daftar Peminjaman Saya"}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Kelola status pengembalian atau hapus catatan peminjaman Anda.
            </p>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 mb-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
            {successMsg}
          </div>
        )}

        <ErrorAlert message={error} className="mb-4" />

        {loading ? (
          <div className="py-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Memuat daftar peminjaman...
            </p>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-base font-medium text-gray-900 dark:text-white">
              Belum ada catatan peminjaman
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Pinjam buku melalui form di atas atau dari halaman detail buku.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    ID
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Buku
                  </th>
                  {user?.role === "admin" && (
                    <th scope="col" className="px-4 py-3">
                      Peminjam
                    </th>
                  )}
                  <th scope="col" className="px-4 py-3">
                    Tanggal Pinjam
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Tanggal Kembali
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {loans.map((loan) => {
                  const isReturned = loan.status === "Dikembalikan";
                  return (
                    <tr
                      key={loan.id}
                      className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/60"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                        #{loan.id}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/books/${loan.book_id}`}
                          className="font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          {loan.book?.judul || `Buku #${loan.book_id}`}
                        </Link>
                        {loan.book?.penulis && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {loan.book.penulis}
                          </p>
                        )}
                      </td>
                      {user?.role === "admin" && (
                        <td className="px-4 py-3">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {loan.user?.name || `User #${loan.user_id}`}
                          </span>
                        </td>
                      )}
                      <td className="px-4 py-3 whitespace-nowrap">
                        {loan.tanggal_pinjam}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {loan.tanggal_kembali || "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                            isReturned
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/loans/${loan.id}`}
                            className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                          >
                            Detail
                          </Link>
                          {!isReturned && (
                            <button
                              type="button"
                              onClick={() => handleReturnLoan(loan)}
                              disabled={actionId === loan.id}
                              className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              {actionId === loan.id ? "..." : "Dikembalikan"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteLoan(loan)}
                            disabled={actionId === loan.id}
                            className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
