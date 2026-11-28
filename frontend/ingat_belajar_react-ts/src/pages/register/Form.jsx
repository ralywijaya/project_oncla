
import { useState } from "react";
import "./css/form.css";
import { Link } from "react-router-dom";

export default function Form({
  Nama,
  setNama,
  Password,
  setPassword,
  ConfirmPassword,
  setConfirmPassword,
  Error,
  ErrorBE,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <>
      {/* USERNAME */}
      <div className="box-username">
        <label className="label-daftar" htmlFor="username">
          Masukan Nama
        </label>

        <input
          className="input-username"
          style={Error.nama ? { border: "1px solid red" } : {}}
          value={Nama}
          onChange={(e) => setNama(e.target.value)}
          id="username"
          type="text"
          name="username"
          placeholder="Masukan Username"
        />

        {Error.nama && <span style={{ color: "red" }}>Nama wajib diisi</span>}
      </div>

      {/* PASSWORD */}
      <div className="box-konfirmasi-password">
         <label className="label-daftar" htmlFor="password">
            Masukan Sandi
          </label>
      
        <div className="input-konfirmasi-password">
       

          <input
            className="input-userpassword"
            style={Error.password ? { border: "1px solid red" } : {}}
            value={Password}
            onChange={(e) => setPassword(e.target.value)}
            id="password"
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Masukan Kata Sandi"
          />

         
             <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked) } />

        </div>
        <div>
           {Error.password && <span style={{ color: "red" }}>Password wajib diisi</span>}
        </div>


       
      </div>

      {/* CONFIRM PASSWORD */}
      <div className="box-konfirmasi-password">
         <label className="label-daftar" htmlFor="confirm-password">
            Konfirmasi kata sandi
          </label>
        <div className="input-konfirmasi-password">
         

          <input
            className="input-userpassword"
            style={
              Error.confirmPassword
                ? { border: "1px solid red" }
                : {}
            }
            value={ConfirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            name="confirm-password"
            placeholder="Masukan Kata Sandi"
          />
          <input type="checkbox" checked={showConfirmPassword} onChange={(e) => setShowConfirmPassword(e.target.checked) } />

        
      
        </div>
<div>   {Error.confirmPassword && (
            <span style={{color:"red"}}>Konfirmasi Password Salah</span>
          )}</div>
        

        <div className="list-masuk">
          <p>
            Sudah Punya Akun?
            <Link to="/Masuk">Masuk</Link>
          </p>
        </div>
      </div>

      {ErrorBE && (
        <p style={{ color: "red" }}>
          {ErrorBE}
        </p>
      )}
    </>
  );
}

