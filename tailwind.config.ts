
import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                brand: {
                    DEFAULT: '#1e40af;', // Vibrant Clay
                    dark: '#C05621',
                    light: '#F2D3C9'
                },
                canvas: 'var(--canvas)',
                surface: 'var(--surface)',
                sidebar: 'var(--sidebar)',
                border: 'var(--border)',
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                serif: ['var(--font-merriweather)', 'serif'],
            },
            boxShadow: {
                'soft-xl': '0 20px 25px -5px rgb(0 0 0 / 0.05), 0 8px 10px -6px rgb(0 0 0 / 0.01)',
                'soft-sm': '0 1px 2px 0 rgb(0 0 0 / 0.02)',
            }
        },
    },
    plugins: [],
};
export default config;
