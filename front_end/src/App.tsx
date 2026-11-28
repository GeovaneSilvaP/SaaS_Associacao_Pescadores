import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./contexts/AuthContext";
import { Associados } from "./pages/Associados";
import { Login } from "./pages/Login";
import { Mensalidades } from "./pages/Mensalidades";
import { PrivateRoute } from "./routes/PrivateRoute";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route index element={<Navigate to="/associados" replace />} />
              <Route path="/associados" element={<Associados />} />
              <Route path="/mensalidades" element={<Mensalidades />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
