import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Biru merek: aksi utama, tautan, status aktif.
        brand: {
          50: "#eff5ff", 100: "#dbe8fe", 200: "#bfd6fe", 300: "#93bbfd", 400: "#6097fa",
          500: "#3b74f6", 600: "#2557eb", 700: "#1d44d8", 800: "#1e39af", 900: "#1e358a", 950: "#172254",
        },
        // Nama lama dipertahankan agar kelas yang sudah ada tetap jalan: tinta = galat/di bawah ambang, stabilo = sorotan/ragu.
        tinta: { DEFAULT: "#dc2626", soft: "#fee2e2" },
        stabilo: "#fcd34d",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        hand: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
