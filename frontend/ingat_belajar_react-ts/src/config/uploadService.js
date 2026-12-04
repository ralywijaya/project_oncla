import api from "../api";

export const simpanTugasService = async (
  url,
  method,
  payloadTeks = {},
  files = []
) => {
  const formData = new FormData();

  Object.entries(payloadTeks).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, value);
    }
  });

  // Mendukung FileList (e.target.files), Array<File>, maupun single File
  const daftarFile =
    files instanceof File ? [files] : Array.from(files || []);

  daftarFile.forEach((file) => {
    if (file instanceof File) {
      formData.append("file_tugas", file);
    }
  });

  const response = await api({
    url,
    method,
    data: formData,
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data;
};