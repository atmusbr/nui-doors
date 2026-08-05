import { fileURLToPath, URL } from "node:url";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// Mesmo padrão de garages/crafting/chest/lscustoms: se `../web` já existe (repo
// completo do FiveM), o build vai direto pra lá; senão cai em `dist` (ambiente
// isolado, ex.: só o web-src fora do repo).
const isFiveM = existsSync(fileURLToPath(new URL("../web", import.meta.url)));

function cssParity() {
  const normalize = (source) => {
    let css = source;
    css = css.replace(
      /(\*,:before,:after)\{([^}]*)\}::backdrop\{\2\}/,
      "$1,::backdrop{$2}",
    );
    css = css.replace(
      /button\{([^}]*)\}input:where\(\[type=button\]\)\{\1\}input:where\(\[type=reset\]\)\{\1\}input:where\(\[type=submit\]\)\{\1\}/,
      "button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){$1}",
    );
    css = css.replace("-moz-tab-size:4;tab-size:4;", "tab-size:4;");
    css = css.replace(
      "system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Noto Sans,Ubuntu,Cantarell,Helvetica Neue,sans-serif",
      "system-ui,sans-serif",
    );
    css = css
      .replaceAll("(max-width:800px)", "(width<=800px)")
      .replaceAll("(max-height:600px)", "(height<=600px)")
      .replaceAll("(min-width:", "(width>=")
      .replaceAll("(min-height:", "(height>=");
    return `${css}/*$vite$:1*/`;
  };

  return {
    name: "doors-css-parity",
    writeBundle(options) {
      const root = fileURLToPath(new URL(".", import.meta.url));
      const outputDirectory = resolve(root, options.dir || "dist");
      const cssPath = resolve(outputDirectory, "style.css");
      writeFileSync(cssPath, normalize(readFileSync(cssPath, "utf8")));

      const htmlPath = resolve(outputDirectory, "index.html");
      const html = readFileSync(htmlPath, "utf8").replace(
        /^ {6}(<(?:script|link))/gm,
        "        $1",
      );
      writeFileSync(htmlPath, html);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), cssParity()],
  base: "./",
  resolve: {
    extensions: [".mjs", ".js", ".mts", ".ts", ".jsx", ".tsx", ".json", ".vue"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@components": fileURLToPath(
        new URL("./src/components", import.meta.url),
      ),
      "@composables": fileURLToPath(
        new URL("./src/composables", import.meta.url),
      ),
      "@directives": fileURLToPath(
        new URL("./src/directives", import.meta.url),
      ),
      "@icons": fileURLToPath(new URL("./src/icons", import.meta.url)),
      "@router": fileURLToPath(new URL("./src/router", import.meta.url)),
      "@stores": fileURLToPath(new URL("./src/stores", import.meta.url)),
      "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
      "@views": fileURLToPath(new URL("./src/views", import.meta.url)),
    },
  },
  build: {
    outDir: isFiveM ? "../web" : "dist",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    cssMinify: "lightningcss",
    minify: "terser",
    terserOptions: {
      format: { comments: false },
    },
    rollupOptions: {
      output: {
        format: "iife",
        inlineDynamicImports: true,
        entryFileNames: "script.js",
        chunkFileNames: "[name].js",
        assetFileNames: (assetInfo) =>
          assetInfo.name && assetInfo.name.endsWith(".css")
            ? "style.css"
            : "[name].[ext]",
      },
    },
  },
});
