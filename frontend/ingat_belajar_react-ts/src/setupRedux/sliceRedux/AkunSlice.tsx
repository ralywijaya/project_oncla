
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Akun {
  id_pengguna: number;
  nama: string;
  email: string;
  id_google: string | null;
  alamat: string | null;
  umur: number | null;
  nomor_telepon: string | null;
}

export interface AkunState {
  AkunData: Akun[];
}
const initialState: AkunState = {
  AkunData: [],
};

const AkunSlice = createSlice({
  name: "Akun",
  initialState,
  reducers: {
    TambahAkun: (state, action: PayloadAction<Akun>) => {
      state.AkunData.push(action.payload);
    },
  },
});

export const { TambahAkun } = AkunSlice.actions;

export default AkunSlice.reducer;
