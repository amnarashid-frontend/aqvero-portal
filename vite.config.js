import { defineConfig } from "vite";
import { fileURLToPath } from "url";

const page = (f) => fileURLToPath(new URL(f, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: page("index.html"),
        admin: page("admin/dashboard.html"),
        adminInterns: page("admin/interns.html"),
        adminUsers: page("admin/users.html"),
        hr: page("hr/dashboard.html"),
        hrInterns: page("hr/interns.html"),
        mentor: page("mentor/dashboard.html"),
        mentorInterns: page("mentor/my-interns.html"),
        intern: page("intern/dashboard.html"),
      },
    },
  },
});
