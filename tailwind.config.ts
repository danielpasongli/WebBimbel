import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Tinta LJK: warna cetak lembar jawaban komputer.
        brand: {
          50: "#fdf2f5", 100: "#fbe4ea", 200: "#f7c9d6", 300: "#efa0b6", 400: "#e26b8e",
          500: "#d0446f", 600: "#b8285a", 700: "#9a1f4b", 800: "#7f1c40", 900: "#6b1a39", 950: "#3d0a1e",
        },
        // Grafit 2B menggantikan slate di seluruh aplikasi.
        slate: {
          50: "#f2f3f5", 100: "#e8eaed", 200: "#d8dbe0", 300: "#bfc3ca", 400: "#8f949d",
          500: "#686d76", 600: "#4f535b", 700: "#3c3f45", 800: "#2d3035", 900: "#26292e", 950: "#16181b",
        },
      },
      fontFamily: { sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
