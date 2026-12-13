export default function ErrorAlert({ message, errors = null, className = "mb-4" }) {
  if (!message) return null;

  const errorEntries = errors ? Object.entries(errors) : [];

  return (
    <div
      className={`p-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200 dark:border-red-900 ${className}`}
      role="alert"
    >
      <p>
        <span className="font-medium">Error:</span> {message}
      </p>
      {errorEntries.length > 0 && (
        <ul className="mt-2 list-disc list-inside space-y-0.5 text-xs">
          {errorEntries.flatMap(([field, messages]) =>
            (Array.isArray(messages) ? messages : [messages]).map(
              (msg, index) => (
                <li key={`${field}-${index}`}>
                  <span className="font-semibold">{field}:</span> {msg}
                </li>
              ),
            ),
          )}
        </ul>
      )}
    </div>
  );
}
