import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0B1F3A",
        action: "#C81E1E",
        done: "#157A3A",
        warn: "#B45309",
        late: "#9F1239",
      },
    },
  },
  plugins: [],
};

export default config;
