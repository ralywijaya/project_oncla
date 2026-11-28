import api from "../api";


// Request


export async function LoginGoogle(
  data
) {
 
    const response = await api.post(
      "/login/google",
      data
    );
  return response.data;
}