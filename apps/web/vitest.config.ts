import { defineProject, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default defineProject((env) =>
  mergeConfig(
    viteConfig(env),
    defineProject({
      test: {
        name: "web",
        environment: "jsdom",
        setupFiles: ["./src/test/setup.ts"],
        // Os instantes aparecem no fuso de quem vê (ADR 0013): os testes veem de São Paulo, em
        // qualquer máquina, para a hora mostrada não depender de onde rodam.
        env: { TZ: "America/Sao_Paulo" },
      },
    }),
  ),
);
