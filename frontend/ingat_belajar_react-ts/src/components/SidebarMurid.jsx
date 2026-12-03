
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";
import { FiBookOpen, FiGrid, FiUsers, FiFileText, FiUser, FiMenu } from "react-icons/fi";
function SidebarMurid() {
  const [isOpen, setIsOpen] = useState(false);

  const menu = [
    { name: "Dashboard", icon: FiGrid,Link:"/DashboardMurid/MenuMurid" },
    { name: "Kelas", icon: FiUsers,Link:"/DashboardMurid/KelasMurid" },
  
    { name: "Materi Murid", icon: FiBookOpen,Link:"/DashboardMurid/MateriMurid"},
    { name: "Tugas Murid", icon: FiFileText ,Link:"/DashboardMurid/TugasMurid"},
    { name: "Profile", icon: FiUser,Link:"/DashboardMurid/ProfileMurid" },
  ];

  return (
    <>
      {/* Tombol buka sidebar mobile */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="fixed top-3 left-3 z-50 p-2 rounded-lg 
        bg-gray-100 sm:hidden"
      >
        <FiMenu aria-hidden="true" className="h-5 w-5" />
      </button>

      {/* Overlay mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 sm:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen
        transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        sm:translate-x-0`}
      >
        <div className="h-full px-3 py-4 overflow-y-auto
          bg-white border-r border-gray-200">

          <h2 className="px-2 mb-6 text-xl font-bold">
            Dashboard
          </h2>

          <ul className="space-y-2 font-medium">
            {menu.map((item) => (
              <li key={item.name}>
           <Link
  to={item.Link}
  onClick={() => setIsOpen(false)}
  className="flex items-center gap-3 px-3 py-2
  rounded-lg text-gray-700
  hover:bg-gray-100 hover:text-blue-600"
>
  <item.icon aria-hidden="true" className="h-5 w-5 shrink-0" />

  <span className="flex-1">
    {item.name}
  </span>
</Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Content */}
      <main className="p-4 sm:ml-64">
      
      <Outlet/>
        
      </main>
    </>
  );
}

export default SidebarMurid;
