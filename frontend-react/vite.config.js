var _a;
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
var base = ((_a = process.env.VITE_BASE_PATH) === null || _a === void 0 ? void 0 : _a.length)
    ? process.env.VITE_BASE_PATH
    : process.env.NODE_ENV === "development"
        ? "/"
        : "/static/frontend/";
export default defineConfig({
    base: base,
    plugins: [react()],
    server: {
        port: 5173,
        host: true,
    },
});
