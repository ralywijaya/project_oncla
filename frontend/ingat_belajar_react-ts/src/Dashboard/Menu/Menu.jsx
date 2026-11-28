import { jwtDecode } from "jwt-decode";
import SidebarGuru from "../../components/SidebarGuru";

export default function Menu(){
      const token = localStorage.getItem("token");

  const decoded = token ? jwtDecode(token) : null;

    return(<div>
        <h2>Hallo,</h2>
        <SidebarGuru/>              
    </div>)
}