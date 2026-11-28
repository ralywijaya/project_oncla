import  AkunSlice from "../sliceRedux/AkunSlice"
import { configureStore } from "@reduxjs/toolkit";

const StoreRedux = configureStore({
  reducer: {
   
    Akun: AkunSlice,
  },
});

export default StoreRedux;