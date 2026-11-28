
import api from "../api"


export async function PostUser(data) {
  const response = await api.post("/tambahUser", data);

  return response.data;
}