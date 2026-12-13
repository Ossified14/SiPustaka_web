import { useState } from "react";
import { getBookCoverUrl } from "../api/client";

export default function BookCover({
  book,
  className = "w-full h-56 object-cover",
}) {
  const [failedCover, setFailedCover] = useState(null);
  const coverKey = book?.cover ? `${book.id}:${book.cover}` : null;
  const showImage = Boolean(book?.id && book?.cover && failedCover !== coverKey);

  if (!showImage) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-700/60 text-gray-400 dark:text-gray-500 ${className}`}
      >
        <svg
          className="w-12 h-12 mb-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        <span className="text-xs font-medium">Tanpa Sampul</span>
      </div>
    );
  }

  const coverUrl = `${getBookCoverUrl(book.id)}?v=${encodeURIComponent(book.cover)}`;

  return (
    <img
      src={coverUrl}
      alt={`Sampul ${book.judul || "Buku"}`}
      className={className}
      onError={() => setFailedCover(coverKey)}
    />
  );
}
