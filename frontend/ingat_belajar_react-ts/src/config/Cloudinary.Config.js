
import axios from "axios";
import api from "../api";

export const uploadFileCloudinary = async (file) => {
  // 1. Meminta signature ke backend
  const signatureResponse = await api.get(
    "/api/cloudinary/signature"
  );

  const {
    signature,
    timestamp,
    api_key,
    cloud_name,
    upload_preset,
  } = signatureResponse.data.data;

  // 2. FormData
  const formData = new FormData();

  formData.append("file", file);
  formData.append("api_key", api_key);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("upload_preset", upload_preset);

//   console.log("CLOUD NAME:", cloud_name);
// console.log("API KEY:", api_key);
// console.log("TIMESTAMP:", timestamp);
// console.log("UPLOAD PRESET:", upload_preset);
// console.log("SIGNATURE:", signature);
  // 3. Upload ke Cloudinary
  const response = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloud_name}/auto/upload`,
    formData
  );

  // 4. Return metadata
  return {
    nama_file: file.name,
    public_id: response.data.public_id,
    resource_type: response.data.resource_type,
    secure_url: response.data.secure_url,
  };
};
