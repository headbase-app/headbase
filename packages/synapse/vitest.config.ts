import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
		globals: true,
		root: './',
		projects: [
			{
				test: {
					name: "unit",
					include: ["./src/**/*.unit.test.ts"],
				}
			},
			{
				test: {
					name: "e2e",
					include: ["./src/**/*.e2e.test.ts"],
					fileParallelism: false,
				}
			}
		],
  },
});
