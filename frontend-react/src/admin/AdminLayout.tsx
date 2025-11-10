import { NavLink, Outlet } from "react-router-dom";

interface Props {
  onLogout: () => void;
}

const links = [
  { to: ".", label: "Overview" },
  { to: "menu", label: "Menu" },
  { to: "categories", label: "Categories" },
  { to: "tags", label: "Dietary Tags" },
  { to: "settings", label: "Site Settings" },
];

export default function AdminLayout({ onLogout }: Props) {
  return (
    <div className="min-h-screen bg-[#0b0b0b] text-[#f7f6f1]">
      <header className="border-b border-[#1f1f1f] bg-[#131313]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.4em] text-[#c0b49d]">Team A</p>
            <h1 className="text-lg font-semibold">Operations Console</h1>
          </div>
          <button
            onClick={onLogout}
            className="rounded-full border border-[#2f2f2f] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#e4d3b2] transition hover:border-[#3f3f3f]"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-6 py-10">
        <nav className="w-56 space-y-2 text-sm">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "."}
              className={({ isActive }) =>
                `block rounded-xl border px-4 py-3 transition ${
                  isActive
                    ? "border-[#24402e] bg-[#162518] text-[#f0e2d0]"
                    : "border-[#1f1f1f] bg-[#121212] hover:border-[#24402e]"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 space-y-6 rounded-3xl border border-[#1c1c1c] bg-[#111] p-8 shadow-xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
