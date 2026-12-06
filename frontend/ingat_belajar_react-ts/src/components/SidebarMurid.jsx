import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  FiBookOpen,
  FiFileText,
  FiGrid,
  FiLifeBuoy,
  FiMenu,
  FiPlayCircle,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import OnclaLogo from "./OnclaLogo";

// ==========================================
// MENU NAVIGASI MURID
// ==========================================

const MENU_MURID = [
  { name: "Dashboard", icon: FiGrid, path: "/DashboardMurid/MenuMurid" },
  { name: "Kelas", icon: FiUsers, path: "/DashboardMurid/KelasMurid" },
  {
    name: "Materi Murid",
    icon: FiBookOpen,
    path: "/DashboardMurid/MateriMurid",
  },
  { name: "Tugas Murid", icon: FiFileText, path: "/DashboardMurid/TugasMurid" },
  { name: "Profile", icon: FiUser, path: "/DashboardMurid/ProfileMurid" },
  {
    name: "Tutorial",
    icon: FiPlayCircle,
    path: "/DashboardMurid/TutorialMurid",
  },
  { name: "Bantuan", icon: FiLifeBuoy, path: "/DashboardMurid/PusatBantuan" },
];

// ==========================================
// COMPONENT
// ==========================================

function SidebarMurid() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isMenuActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <>
      {/* Tombol buka/tutup sidebar mobile */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        aria-expanded={isOpen}
        className="fixed top-3 left-3 z-50 rounded-lg border border-gray-200 bg-white p-2 text-gray-700 shadow-sm hover:bg-gray-100 sm:hidden"
      >
        {isOpen ? (
          <FiX aria-hidden="true" className="h-5 w-5" />
        ) : (
          <FiMenu aria-hidden="true" className="h-5 w-5" />
        )}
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
        className={`fixed top-0 left-0 z-40 h-screen w-64 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } sm:translate-x-0`}
      >
        <div className="h-full overflow-y-auto border-r border-gray-200 bg-white px-3 py-4">
          {/* Brand Logo & Nama */}
          <div className="mb-5 border-b border-gray-100 px-2 pb-4">
            <Link
              to="/DashboardMurid/MenuMurid"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <OnclaLogo className="h-9 w-10" />

              <div className="flex flex-col">
                <span className="text-2xl font-bold leading-none tracking-[-0.03em] text-[#23284A]">
                  oncla
                </span>
                <span className="mt-1 text-[11px] font-medium text-gray-500">
                  Panel Murid
                </span>
              </div>
            </Link>
          </div>

          <ul className="space-y-1.5 font-medium">
            {MENU_MURID.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item.path);

              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition ${
                      active
                        ? "bg-blue-50 text-blue-600"
                        : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                    }`}
                  >
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Content */}
      <main className="p-4 pt-16 sm:ml-64 sm:pt-4">
        <Outlet />
      </main>
    </>
  );
}

export default SidebarMurid;
