import { defineConfig } from "vite";
import { resolve } from "path";

const pageRewrites = {
  "/about": "/about.html",
  "/work": "/work.html",
  "/project": "/project.html",
  "/contact": "/contact.html",
  "/ventures": "/ventures.html",
};

export default defineConfig({
  plugins: [
    {
      name: "html-page-rewrites",
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          const path = req.url?.split("?")[0];
          if (path && pageRewrites[path]) {
            const query = req.url.includes("?")
              ? "?" + req.url.split("?")[1]
              : "";
            req.url = pageRewrites[path] + query;
          }
          next();
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "about.html"),
        work: resolve(__dirname, "work.html"),
        project: resolve(__dirname, "project.html"),
        contact: resolve(__dirname, "contact.html"),
        ventures: resolve(__dirname, "ventures.html"),
      },
    },
    assetsInclude: [
      "**/*.jpeg",
      "**/*.jpg",
      "**/*.png",
      "**/*.svg",
      "**/*.gif",
    ],
    copyPublicDir: true,
  },
});
