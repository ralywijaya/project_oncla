import "./css/button.css";
import "./css/main.css";
import { AunthLogin } from "../CostomHook/CostomHook";
import { useNavigate } from "react-router-dom";
import AppError from "../../utils/AppError";
import { useState } from "react";
import logo from "../assets/masuk/Logo.png";
import Form from "./Form";
import Button from "./Button";
import api from "../../api";

export default function CardMasuk() {
  const Navigate = useNavigate();

  const [Nama, setMasukNama] = useState("");
  const [Password, setMasukPassword] = useState("");
  const [Error, setError] = useState({});
  const [ErrorBE, setErrorBE] = useState("");

  const handleClick = async (e) => {
    e.preventDefault();

    const ErrorInput = {
      nama: Nama.trim() === "",
      password: Password.trim() === "",
    };

    setError(ErrorInput);
    if (ErrorInput.nama || ErrorInput.password) {
      return;
    }

    try {
      const data = await AunthLogin({
        nama: Nama,
        password: Password,
      });
      // console.log("ini adalah data:", data);
      localStorage.setItem("token", data.token);
      const profile = await api.get("/Profile");
      Navigate(
        profile.data?.data?.peran === "GURU"
          ? "/DashboardGuru"
          : "/DashboardMurid"
      );
    } catch (error) {
      if (error instanceof AppError) {
        console.error(error.message);
        setErrorBE(error.message);
      } else {
        console.error("Terjadi kesalahan yang tidak diketahui");
        setErrorBE("Terjadi kesalahan yang tidak diketahui");
      }
    }
  };

  return (
    <section className="section-daftar">
      <main className="main-daftar">
        <header className="header-daftar">
          {/* image logo */}
          <div className="logo">
            <img src={logo} alt="" />
          </div>

          <div className="sub-halaman">
            <h1>Masuk</h1>
            <p>selamat datang Kembali !</p>
          </div>
        </header>

        <form className="form-daftar">
          <Form
            Nama={Nama}
            setMasukNama={setMasukNama}
            Password={Password}
            setMasukPassword={setMasukPassword}
            Error={Error}
            ErrorBE={ErrorBE}
          />

          <Button Handleclick={handleClick} />
        </form>
      </main>
    </section>
  );
}
