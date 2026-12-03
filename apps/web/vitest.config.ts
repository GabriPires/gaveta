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
      },
    }),
  ),
);
