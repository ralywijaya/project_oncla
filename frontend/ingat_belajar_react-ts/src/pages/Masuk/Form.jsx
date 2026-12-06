import { Link } from "react-router-dom";
import { useState } from "react";
export default function Form({
  Nama,
  setMasukNama,
  Password,
  setMasukPassword,
  ErrorBE,
  Error,
}) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
      <div className="box-username">
        <label className="label-daftar" htmlFor="username">
          Masukan Nama
        </label>
        <input
          className="input-username"
          style={Error.nama ? { border: "1px solid red" } : {}}
          value={Nama}
          onChange={(e) => {
            setMasukNama(e.target.value);
          }}
          id="username"
          type="text"
          name="username"
          placeholder="Masukan Username"
        />
        {Error.nama && <span style={{ color: "red" }}>nama wajib diisi</span>}
      </div>

      <div className="box-konfirmasi-password">
        <label className="label-daftar" htmlFor="confirm-password">
          Konfirmasi kata sandi
        </label>
        <div className="input-konfirmasi-password">
          <input
            className="input-userpassword"
            style={Error.confirmPassword ? { border: "1px solid red" } : {}}
            value={Password}
            onChange={(e) => {
              setMasukPassword(e.target.value);
            }}
            type={showPassword ? "text" : "password"}
            id="confirm-password"

            name="confirm-password"
            placeholder="Masukan Kata Sandi"
          />

          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
          />
        </div>
        <div>
          {Error.password && (
            <span style={{ color: "red" }}>paswword wajib diisi</span>
          )}
        </div>

        <div className="list-masuk">
          <div>
            <p>
              Belum Punya Akun?
              <Link to={"/Register"}>Daftar</Link>
            </p>
          </div>

          <div>
            <Link to={"/LupaPassword"}>Lupa Sandi</Link>
          </div>
        </div>
      </div>
      <div>{ErrorBE && <p style={{ color: "red" }}>{ErrorBE}</p>}</div>
    </>
  );
}
