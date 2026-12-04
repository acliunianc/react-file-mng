import resolve from "@rollup/plugin-node-resolve";
import babel from "@rollup/plugin-babel";
import typescript from "rollup-plugin-typescript2";
import commonjs from "@rollup/plugin-commonjs";
import postcss from "rollup-plugin-postcss";
import clear from "rollup-plugin-clear";
import terser from "@rollup/plugin-terser";

export default [
  {
    input: "src/index.ts",
    output: {
      file: "dist/index.js",
      format: "esm",
      sourcemap: true,
    },
    // 必须用正则把 react/jsx-runtime 一起 external，
    // 否则 React 的开发版 jsx runtime 会被整段打进产物
    external: [/^react($|\/)/, /^react-dom($|\/)/],
    plugins: [
      clear({
        targets: ["dist"],
      }),
      postcss({
        extract: true,
        minimize: true,
        inject: false,
        sourceMap: true,
        modules: false,
        config: {
          path: "./postcss.config.cjs",
          ctx: {},
        },
      }),
      resolve(),
      commonjs(),
      typescript({
        useTsconfigDeclarationDir: true,
        clean: true,
        tsconfigOverride: {
          compilerOptions: {
            declaration: true,
            declarationDir: "./dist",
          },
          exclude: ["**/*.test.*", "**/*.spec.*", "**/__tests__/**"],
        },
      }),
      babel({
        exclude: "node_modules/**",
        babelHelpers: "bundled",
        presets: ["@babel/preset-react"],
      }),
      terser(),
    ],
  },
];
