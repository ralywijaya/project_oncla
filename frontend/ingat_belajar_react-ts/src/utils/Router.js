// import HomePage from "../HomePage/HomePage.jsx";
import { createBrowserRouter } from "react-router-dom";
import Menu from "../Dashboard/Menu/Menu.jsx";
import LoginPage from "../pages/LoginPage.jsx"; 
import Daftar from "../components/Daftar.jsx";
import KelasGuru from "../pages/pagesGuru/KelasGuru.jsx";
import SidebarGuru from "../components/SidebarGuru.jsx";
import ProfileGuru from "../pages/pagesGuru/ProfilGuru.jsx";
import MenuGuru from "../pages/pagesGuru/MenuGuru.jsx";
// import TugasGuru from "../pages/pagesGuru/TugasGuru.jsx";
import MateriGuru from "../pages/pagesGuru/MateriGuru.jsx";
import PenilaianGuru from "../pages/pagesGuru/PenilaianGuru.jsx";
import MenuKelas from "../pages/pagesGuru/PageInfoKelas/MenuKelas.jsx";
import PageDaftarMurid from "../pages/pagesGuru/PageInfoKelas/PageDaftarMurid.jsx";
import GantiEmail from "../pages/GantiEmail.jsx";
import GantiPassword from "../pages/GantiPassword.jsx";
import TugasGuru from "../pages/pagesGuru/PageInfoKelas/PageTugasKelas.jsx";
import LupaPassword from "../pages/LupaPassword.jsx";



//import untuk murid 


import SidebarMurid from "../components/SidebarMurid.jsx";
import MenuMurid from "../pages/PageMurid/MenuMurid.jsx";
import KelasMurid from "../pages/PageMurid/KelasMurid.jsx";
export const Router = createBrowserRouter([
  {
    path: "/DashboardGuru",
    Component: SidebarGuru,
    children: [
      {
        path: "KelasGuru",
        Component: KelasGuru,
      },
      {
        path: "ProfileGuru",
      Component: ProfileGuru,
      },
      {
        path: "MenuGuru",
        Component: MenuGuru,
      },
    
   
      {
   
        path: "PenilaianGuru",
        Component: PenilaianGuru,
      },
       {
    path: "MenuKelas/:id_kelas",
    Component: MenuKelas,
    children:[
        {
   
        path: "PageDaftarMurid",
        Component: PageDaftarMurid,
      },
        {
   
        path: "PageTugasKelas",
        Component: TugasGuru,
      },
        {
   
        path: "PageMateriKelas",
        Component: MateriGuru,
      },

    ]
  },
     

    

    ],
  },
  {
    path: "/DashboardMurid",
    Component: SidebarMurid,
    children: [
      {
        path: "KelasMurid",
        Component: KelasMurid,
      },
      {
        path: "ProfileMurid",
      Component: ProfileGuru,
      },
      {
        path: "MenuMurid",
        Component: MenuMurid,
      },
    
   
      {
   
        path: "PenilaianGuru",
        Component: PenilaianGuru,
      },
       {
    path: "MenuKelas/:id_kelas",
    Component: MenuKelas,
    children:[
        {
   
        path: "PageDaftarMurid",
        Component: PageDaftarMurid,
      },
        {
   
        path: "PageTugasKelas",
        Component: TugasGuru,
      },
        {
   
        path: "PageMateriKelas",
        Component: MateriGuru,
      },

    ]
  },
     

    

    ],
  },



  
  {
    path: "/",
    Component: LoginPage,
  },
 
  // {
  //   path: "/KelasGuru",
  //   Component: KelasGuru,
  // },
  {
    path: "/Login",
    Component: LoginPage,
  },
  // {
  //   path: "/ProfileGuru",
  //   Component: ProfileGuru,
  // },
  {
    path: "/Daftar",
    Component: Daftar,
  },
  {
    path: "/GantiEmail",
    Component: GantiEmail,
  },
  {
    path: "/GantiPassword",
    Component: GantiPassword,
  },
  {
    path: "/LupaPassword",
    Component: LupaPassword,
  },
  // {
  //   path: "/Menu",
  //   Component: Masuk,
  // },
  // {
  //   path: "/Register",
  //   Component: Register,
  // },
  // {
  //   path: "/LupaPassword",
  //   Component: LupaPassword,
  // },
]);
