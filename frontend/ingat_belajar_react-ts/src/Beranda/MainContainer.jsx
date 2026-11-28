import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import SectionHero from "./SectionHero";
import SectionTopRating from "./SectionTopRating";
import SectionFilmRilis from "./SectionFilmRilis";
import SectionFilmTranding from "./SectionFilmTranding";

import "./css/Main.css";

import {
  AmbilGenreMovie,
} from "../SliceRedux/SliceFilm";

import {
  AmbilGenreSerial,
} from "../SliceRedux/sliceSerial";

import {
  AmbilDaftarSaya,
} from "../SliceRedux/SliceAkun";

import {
  GetGenre,
} from "../CostomHook/CostomHook.user";

import {
  GetGenreSerial,
} from "../CostomHook/CostomHook.serial";

import {
  GetDaftarSaya,
} from "../CostomHook/CostomHook.daftarsaya";

export default function MainContainer() {
  const token = localStorage.getItem("token");
 const { DaftarVersion } = useSelector((state) => state.Akun);
  const { GenreFilm } = useSelector(
    (state) => state.DaftarFilm
  );

  const dispatch = useDispatch();

  // =========================================
  // GET GENRE
  // =========================================

  useEffect(() => {
    const getGenre = async () => {
      try {
        const dataMovie = await GetGenre();

        dispatch(
          AmbilGenreMovie(dataMovie)
        );

        const dataSerial = await GetGenreSerial();

        dispatch(
          AmbilGenreSerial(dataSerial)
        );

      } catch (err) {
        console.log(
          "Error mengambil genre:",
          err
        );
      }
    };

    getGenre();
  }, [dispatch]);


  // =========================================
  // GET DAFTAR SAYA
  // =========================================

  useEffect(() => {
    if (!token) return;

    const getDaftarSaya = async () => {
      try {
        const data = await GetDaftarSaya();

        dispatch(
          AmbilDaftarSaya(data)
        );

      } catch (err) {
        console.log(
          "Error Daftar Saya:",
          err
        );

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
        }
      }
    };

    getDaftarSaya();
  }, [dispatch, token,DaftarVersion]);


  // =========================================
  // RENDER
  // =========================================

  return (
    <main>
      <SectionHero />

      <SectionTopRating
        GenreFilm={GenreFilm}
        subJudul="Top Rating Film"
      />

      <SectionFilmRilis
        GenreFilm={GenreFilm}
        subJudul="Rilis Baru"
      />

      <SectionFilmTranding
        GenreFilm={GenreFilm}
        subJudul="Film Trending"
      />
    </main>
  );
}