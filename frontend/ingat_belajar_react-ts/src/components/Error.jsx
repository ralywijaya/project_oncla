
const ErrorData = ({ error, onRetry }) => (
  <div className="rounded-xl border border-red-200 bg-red-50 p-5">
    <h3 className="font-semibold text-red-700">Gagal memuat data</h3>
    <p className="mt-1 text-sm text-red-600">
      {error?.response?.data?.message || error?.message || "Terjadi kesalahan."}
    </p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Coba Lagi
      </button>
    )}
  </div>
);

export default ErrorData;