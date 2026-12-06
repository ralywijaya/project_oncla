// import { useOutletContext } from "react-router-dom";
// import MuridKelas from "./CardDataMurid";
// const PageDaftarMurid = () => {
//   const { kelas } = useOutletContext();

//   return (
//     <>  <div>
//       <h2 className="text-xl font-bold text-gray-900">
//         Daftar Murid
//       </h2>

//       <p className="mt-1 text-sm text-gray-500">
//         Daftar murid pada kelas {kelas.nama_kelas}
//       </p>
//     </div>

//     <MuridKelas/>
//     </>

//   );
// };

// export default PageDaftarMurid;

import { useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import useMuridKelas from "../../../costomHook/DataMurid";
import LoadingData from "../../../components/Loading";
import EmptyData from "../../../components/DataKosong";
import ErrorData from "../../../components/Error";

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
};

const MuridKelas = () => {
  const { id_kelas } = useParams();
  const { kelas } = useOutletContext();
  const navigate = useNavigate();

  const { murid, isLoading, isError, error, refetch, hapusMurid, isDeleting } =
    useMuridKelas(id_kelas);

  const [muridDihapus, setMuridDihapus] = useState(null);
  const [pesanSukses, setPesanSukses] = useState("");
  const [pesanError, setPesanError] = useState("");

  const handleKonfirmasiHapus = async () => {
    if (!muridDihapus?.id_anggota || isDeleting) return;

    setPesanSukses("");
    setPesanError("");

    try {
      const res = await hapusMurid(muridDihapus.id_anggota);
      setPesanSukses(res?.message || "Murid berhasil dihapus dari kelas.");
      setMuridDihapus(null);
    } catch (err) {
      setPesanError(getErrorMessage(err));
      setMuridDihapus(null);
    }
  };

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Daftar Murid</h2>
          <p className="mt-1 text-sm text-gray-500">
            Murid yang tergabung dalam {kelas.nama_kelas}.
          </p>
        </div>

        <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
          {murid.length} Murid
        </span>
      </div>

      {/* Notifikasi Sukses */}
      {pesanSukses && (
        <div className="flex items-center justify-between rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <span>{pesanSukses}</span>
          <button
            type="button"
            onClick={() => setPesanSukses("")}
            className="font-medium hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Notifikasi Error */}
      {pesanError && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg bg-red-50 p-3 text-sm text-red-600"
        >
          <span>{pesanError}</span>
          <button
            type="button"
            onClick={() => setPesanError("")}
            className="font-medium hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      {murid.length === 0 ? (
        <EmptyData
          title="Belum ada murid"
          description="Murid yang bergabung dengan kelas ini akan muncul di sini."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                <tr>
                  <th className="px-5 py-4">Murid</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Bergabung</th>
                  <th className="px-5 py-4 text-right">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {murid.map((item) => {
                  const siswa = item.pengguna ?? item;

                  return (
                    <tr key={item.id_anggota} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {siswa.foto_profil ? (
                            <img
                              src={siswa.foto_profil}
                              alt={siswa.nama}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                              {siswa.nama?.charAt(0)?.toUpperCase() || "M"}
                            </div>
                          )}

                          <span className="font-medium text-gray-900">
                            {siswa.nama}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">{siswa.email}</td>

                      <td className="px-5 py-4">
                        {item.bergabung_pada
                          ? new Date(item.bergabung_pada).toLocaleDateString(
                              "id-ID"
                            )
                          : "-"}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          {/* Tombol Detail Profil */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/DashBoardGuru/DetailPenggunaHalamanGuru/${siswa.id_pengguna}`
                              )
                            }
                            title="Lihat profil murid"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <svg
                              className="h-5 w-5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                            >
                              <circle cx="12" cy="12" r="9" />
                              <circle cx="12" cy="9" r="2.5" />
                              <path d="M7.5 18c.8-2.1 2.3-3.2 4.5-3.2s3.7 1.1 4.5 3.2" />
                            </svg>
                          </button>

                          {/* Tombol Hapus Murid */}
                          <button
                            type="button"
                            onClick={() => {
                              setPesanSukses("");
                              setPesanError("");
                              setMuridDihapus(item);
                            }}
                            title="Hapus murid dari kelas"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <svg
                              className="h-5 w-5"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Murid */}
      {muridDihapus && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => !isDeleting && setMuridDihapus(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900">
              Hapus Murid dari Kelas?
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Apakah kamu yakin ingin menghapus{" "}
              <span className="font-semibold text-gray-900">
                {muridDihapus.pengguna?.nama || "murid ini"}
              </span>{" "}
              dari kelas{" "}
              <span className="font-semibold text-gray-900">
                {kelas.nama_kelas}
              </span>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setMuridDihapus(null)}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleKonfirmasiHapus}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MuridKelas;
