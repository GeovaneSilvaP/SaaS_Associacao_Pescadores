import { NavLink, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";

const links = [
  { para: "/dashboard", rotulo: "Dashboard" },
  { para: "/associados", rotulo: "Associados" },
  { para: "/mensalidades", rotulo: "Mensalidades" },
];

export function Layout() {
  const { usuario, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <aside className="flex w-56 shrink-0 flex-col bg-slate-900 p-4 text-slate-100">
        <h1 className="mb-6 text-lg font-semibold">Associação de Pescadores</h1>

        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.para}
              to={link.para}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm ${
                  isActive ? "bg-slate-700 font-medium" : "hover:bg-slate-800"
                }`
              }
            >
              {link.rotulo}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-end gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <span className="text-sm text-slate-600">{usuario?.nome}</span>
          <button
            onClick={logout}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
          >
            Sair
          </button>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
