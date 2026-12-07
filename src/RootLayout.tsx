import { Link, NavLink, Outlet } from "react-router-dom";
import { version } from "../package.json";

const RootLayout = () => {
  const links = [
    { name: "Home", url: "/" },
    { name: "Catalog", url: "/catalog" },
    { name: "Playground", url: "/playground" },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Global Navigation */}
      <nav className="flex items-center justify-between px-4 sm:px-8 py-3.5 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800/80 sticky top-0 z-50">
        <Link
          to="/"
          className="font-bold text-base tracking-tight text-white flex items-center gap-2.5"
        >
          {/* <span className="size-2.5 animate-pulse rounded-sm bg-emerald-500 inline-block shadow-sm"></span> */}
          <span className="relative flex size-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500"></span>
          </span>
          <span>St Code</span>
          <span className="text-zinc-600 font-mono text-xs font-normal hidden md:block">
            / v{version}
          </span>
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium text-zinc-400">
          {links.map((items) => {
            return (
              <NavLink
                to={items.url}
                className={({ isActive }) =>
                  isActive
                    ? "text-zinc-100 hover:text-white transition-colors"
                    : "text-zinc-600 hover:text-white transition-colors"
                }
              >
                {items.name}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Dynamic Route Content */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default RootLayout;
