import { useLocation, Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";

export function PrivateRoute() {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return (
      <div className="grid min-h-screen place-items-center text-slate-500">
        Carregando...
      </div>
    );
  }

  if (!usuario) {
    // Guarda de onde veio para voltar depois do login
    return <Navigate to="/login" replace state={{ de: location }} />;
  }

  return <Outlet />;
}
