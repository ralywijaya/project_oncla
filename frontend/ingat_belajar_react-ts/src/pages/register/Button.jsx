import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import "./css/button.css";
import { useState } from "react";
import { LoginGoogle } from "../../costomHook/LoginGoogle";
import AppError from "../../utils/AppError";
import api from "../../api";
export default function Button({ Handleclick }) {
  const Navigate = useNavigate();
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [ErrorGoogle, SetErrorGoogle] = useState(null);

  const handleGoogleLogin = async (response) => {
    setLoadingGoogle(true);

    try {
      const googleToken = response.credential;

      if (!googleToken) {
        throw new AppError("Google credential tidak ditemukan", 400);
      }

      const result = await LoginGoogle({
        token: googleToken,
      });

      localStorage.setItem("token", result.token);
      const profile = await api.get("/Profile");
      Navigate(
        profile.data?.data?.peran === "GURU"
          ? "/DashboardGuru"
          : "/DashboardMurid"
      );
    } catch (error) {
      if (error instanceof AppError) {
        console.error(error.message);
        SetErrorGoogle(error.message);
      } else {
        console.error("Terjadi kesalahan yang tidak diketahui");
        SetErrorGoogle("Terjadi kesalahan yang tidak diketahui");
      }
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <div className="box-button">
      <div className="button-masuk">
        <button onClick={Handleclick} className="button-masuk">
          Masuk
        </button>
      </div>
      <div className="atau">
        <p className="atau">Atau</p>
      </div>
      <div className="button-google">
        {loadingGoogle ? (
          <div className="google-loading">
            <span className="spinner"></span>
            <span>Sedang masuk...</span>
          </div>
        ) : (
          <GoogleLogin
            onSuccess={handleGoogleLogin}
            onError={() => {
              alert("Login Google gagal");
            }}
          />
        )}
      </div>
      {ErrorGoogle ? (
        <div>
          <P>{ErrorGoogle}</P>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}
