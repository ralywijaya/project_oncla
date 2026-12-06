import { useParams } from "react-router-dom";
import useDetailPengguna from "../costomHook/DetailPenggunaHook";

const HalamanDetailPengguna = () => {
  const { id_pengguna } = useParams();
  const { pengguna, isLoading, isError, pesanError, refetch } =
    useDetailPengguna(id_pengguna);

  if (isLoading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Memuat profil pengguna...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 rounded-lg border border-red-200 bg-red-50 text-red-700">
        <p className="font-medium">{pesanError}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (!pengguna) {
    return (
      <div className="p-6 text-center text-gray-500">
        Data pengguna tidak tersedia.
      </div>
    );
  }

  return (
    <div className="max-w-xl p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
      <div className="flex items-center gap-4 pb-5 border-b border-gray-200">
        {pengguna.foto_profil ? (
          <img
            src={pengguna.foto_profil}
            alt={pengguna.nama}
            className="w-20 h-20 rounded-full object-cover border border-gray-300"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
            {pengguna.nama?.charAt(0)?.toUpperCase() || "U"}
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold text-gray-900">{pengguna.nama}</h2>
          <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
            {pengguna.peran}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-3 text-sm">
        <div>
          <span className="block text-gray-500">Email</span>
          <span className="font-medium text-gray-900">{pengguna.email}</span>
        </div>

        <div>
          <span className="block text-gray-500">Nomor Telepon</span>
          <span className="font-medium text-gray-900">
            {pengguna.nomor_telepon || "-"}
          </span>
        </div>

        <div>
          <span className="block text-gray-500">Alamat</span>
          <span className="font-medium text-gray-900">
            {pengguna.alamat || "-"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default HalamanDetailPengguna;
