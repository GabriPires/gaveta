import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// O .env da raiz, o mesmo da API: o proxy segue a porta em que ela escuta.
const envDir = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig(({ mode }) => {
  const { PORT = "3000" } = loadEnv(mode, envDir, "");

  return {
    plugins: [
      // Gera o src/routeTree.gen.ts a partir de src/routes/. Vem antes do plugin do React.
      tanstackRouter({
        target: "react",
        autoCodeSplitting: true,
        // Os testes ficam ao lado das rotas, sem virar rota.
        routeFileIgnorePattern: "\\.test\\.tsx?$",
      }),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      // No desenvolvimento, o Vite serve o web e repassa /api para a API (ADR 0006).
      proxy: { "/api": `http://localhost:${PORT}` },
    },
  };
});
