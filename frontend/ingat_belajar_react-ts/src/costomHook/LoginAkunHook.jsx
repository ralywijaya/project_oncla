import api from "../api";

export async function LoginUser(data) {
  const response = await api.post("/Login", data);

  return response.data;
}
