// pages/Home.tsx

import { Link, Outlet } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigasi Global */}
      <nav className="flex gap-4 p-4 bg-white shadow-sm">
        <Link to="/" className="font-semibold text-blue-600">
          Home
        </Link>
        <Link to="/about" className="font-semibold text-blue-600">
          About
        </Link>
        <Link to="/catalog" className="font-semibold text-blue-600">
          Catalog
        </Link>
      </nav>

      {/* Tempat halaman anak (Hero, About, Catalog) akan muncul secara dinamis */}
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
