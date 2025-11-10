import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { tokenStore } from "../api/client";
import Login from "./Login";
import AdminLayout from "./AdminLayout";
import Dashboard from "./Dashboard";
import MenuManager from "./MenuManager";
import CategoryManager from "./CategoryManager";
import TagManager from "./TagManager";
import SiteSettingsManager from "./SiteSettingsManager";

interface Props {
  baseUrl: string;
}

export default function AdminApp({ baseUrl }: Props) {
  const [access, setAccess] = useState<string | null>(() => tokenStore.access);

  useEffect(() => {
    const listener = (event: StorageEvent) => {
      if (event.key === "cafe_admin_access" && !event.newValue) {
        setAccess(null);
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);

  const handleLogin = (accessToken: string, refreshToken?: string) => {
    tokenStore.access = accessToken;
    if (refreshToken) {
      tokenStore.refresh = refreshToken;
    }
    setAccess(accessToken);
  };

  const handleLogout = () => {
    tokenStore.clear();
    setAccess(null);
  };

  if (!access) {
    return <Login baseUrl={baseUrl} onSuccess={handleLogin} />;
  }

  return (
    <Routes>
      <Route element={<AdminLayout onLogout={handleLogout} />}>
        <Route index element={<Dashboard baseUrl={baseUrl} />} />
        <Route path="menu" element={<MenuManager />} />
        <Route path="categories" element={<CategoryManager />} />
        <Route path="tags" element={<TagManager />} />
        <Route path="settings" element={<SiteSettingsManager />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}
