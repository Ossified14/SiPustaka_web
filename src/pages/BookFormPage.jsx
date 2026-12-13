import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import BookCover from "../components/BookCover";
import ErrorAlert from "../components/ErrorAlert";

const ACCEPTED_COVER_TYPES = ["image/jpeg", "image/png"];
const ACCEPTED_COVER_EXT = /\.(jpe?g|png)$/i;
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB sesuai max:2048 KB pada StoreBookRequest

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "",
  });
  const [currentBook, setCurrentBook] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        const book = res.data;
        setCurrentBook(book);
        setForm({
          judul: book.judul ?? "",
          penulis: book.penulis ?? "",
          penerbit: book.penerbit ?? "",
          tahun_terbit: String(book.tahun_terbit ?? ""),
          stok: String(book.stok ?? ""),
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id, isEdit]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files?.[0] || null;
    if (!selected) {
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    const validMime = ACCEPTED_COVER_TYPES.includes(selected.type);
    const validExt = ACCEPTED_COVER_EXT.test(selected.name);
    if (!validMime && !validExt) {
      setError("Format file sampul harus JPG, JPEG, atau PNG.");
      event.target.value = "";
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran file sampul maksimal 2 MB.");
      event.target.value = "";
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    setError("");
    setFieldErrors(null);
    setCoverFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors(null);
    setSubmitting(true);

    // Data dikirim sebagai FormData agar dapat membawa file sampul
    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (coverFile) {
      formData.append("cover", coverFile);
    }
    if (isEdit) {
      // Method spoofing PATCH agar Laravel/PHP tetap membaca multipart FormData
      formData.append("_method", "PATCH");
    }

    try {
      const res = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      navigate(`/books/${res.data?.id ?? id}`);
    } catch (err) {
      setError(err.message);
      setFieldErrors(err.errors || null);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat data buku...
        </p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Ubah Data Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui informasi buku dan unggah sampul baru jika ingin menggantinya."
            : "Lengkapi detail buku untuk ditambahkan ke katalog SiPustaka."}
        </p>
      </div>

      <ErrorAlert message={error} errors={fieldErrors} className="mb-6" />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="judul"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Judul Buku
          </label>
          <input
            id="judul"
            name="judul"
            type="text"
            value={form.judul}
            onChange={handleChange}
            placeholder="Misal: Pemrograman Web Modern"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="penulis"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Penulis
            </label>
            <input
              id="penulis"
              name="penulis"
              type="text"
              value={form.penulis}
              onChange={handleChange}
              placeholder="Nama penulis"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              required
            />
          </div>

          <div>
            <label
              htmlFor="penerbit"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Penerbit
            </label>
            <input
              id="penerbit"
              name="penerbit"
              type="text"
              value={form.penerbit}
              onChange={handleChange}
              placeholder="Nama penerbit"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tahun_terbit"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Tahun Terbit
            </label>
            <input
              id="tahun_terbit"
              name="tahun_terbit"
              type="number"
              value={form.tahun_terbit}
              onChange={handleChange}
              placeholder="2025"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              required
            />
          </div>

          <div>
            <label
              htmlFor="stok"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={handleChange}
              placeholder="5"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cover"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Sampul Buku (opsional, JPG/JPEG/PNG, maks. 2 MB)
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            onChange={handleCoverChange}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {previewUrl ? (
            <div className="mt-4">
              <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
                Preview sampul baru:
              </p>
              <img
                src={previewUrl}
                alt="Preview sampul buku"
                className="w-40 h-56 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
              />
            </div>
          ) : (
            isEdit &&
            currentBook?.cover && (
              <div className="mt-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-2">
                  Sampul saat ini:
                </p>
                <BookCover
                  book={currentBook}
                  className="w-40 h-56 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                />
              </div>
            )
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Buku"}
          </button>
        </div>
      </form>
    </section>
  );
}
