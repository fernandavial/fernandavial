import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(222 47% 11%)",
        foreground: "hsl(210 40% 98%)",
        card: "hsl(222 47% 13%)",
        "card-foreground": "hsl(210 40% 98%)",
        border: "hsl(217 33% 17%)",
        muted: "hsl(217 33% 18%)",
        "muted-foreground": "hsl(215 20% 65%)",
        primary: "hsl(217 91% 60%)",
        "primary-foreground": "hsl(210 40% 98%)",
        secondary: "hsl(217 33% 17%)",
        "secondary-foreground": "hsl(210 40% 98%)",
        accent: "hsl(217 33% 17%)",
        "accent-foreground": "hsl(210 40% 98%)",
        destructive: "hsl(0 84% 60%)",
        "destructive-foreground": "hsl(210 40% 98%)",
        ring: "hsl(217 91% 60%)"
      },
      boxShadow: {
        soft: "0 8px 24px rgba(15, 23, 42, 0.35)"
      },
      borderRadius: {
        lg: "0.85rem",
        md: "0.65rem",
        sm: "0.5rem"
      }
    }
  },
  plugins: []
};

export default config;
