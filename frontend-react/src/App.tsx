import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import CustomerHome from "./CustomerHome";
import AdminApp from "./admin/AdminApp";

export default function App() {
    const envBaseUrl = import.meta.env.VITE_API_BASE as string | undefined;
  const inferredBaseUrl = envBaseUrl?.length
    ? envBaseUrl
    : `${window.location.protocol}//${window.location.hostname}:8030/api`;

  const baseUrl = localStorage.getItem("cafe_menu_base") ?? inferredBaseUrl;

  if (!localStorage.getItem("cafe_menu_base")) {
    localStorage.setItem("cafe_menu_base", baseUrl);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CustomerHome baseUrl={baseUrl} />} />
        <Route path="/admin/*" element={<AdminApp baseUrl={baseUrl} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
