import { useOutletContext, useParams, useNavigate } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import { useMuridKelasDataMurid } from "../../../costomHook/CostomhookMurid/KelasDataMurid";

import LoadingData from "../../../components/Loading";
import EmptyData from "../../../components/DataKosong";
import ErrorData from "../../../components/Error";

const MuridKelasMurid = () => {
  const { id_kelas } = useParams();
  const { kelas } = useOutletContext();
  const navigate = useNavigate();
  const { murid, isLoading, isError, error, refetch } =
    useMuridKelasDataMurid(id_kelas);

  if (isLoading) return <LoadingData />;
  if (isError) return <ErrorData error={error} onRetry={refetch} />;

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Daftar Murid</h2>
          <p className="mt-1 text-sm text-gray-500">
            Murid yang tergabung dalam {kelas?.nama_kelas || "kelas ini"}.
          </p>
        </div>

        <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
          {murid.length} Murid
        </span>
      </div>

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
                  <th className="px-5 py-4 text-right">Bergabung</th>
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

                      <td className="px-5 py-4 text-right">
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
                                `/DashBoardMurid/DetailPenggunaHalamanMurid/${siswa.id_pengguna}`
                              )
                            }
                            title="Lihat profil murid"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <FiUser aria-hidden="true" className="h-5 w-5" />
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
    </section>
  );
};

export default MuridKelasMurid;
