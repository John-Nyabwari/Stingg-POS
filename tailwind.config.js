/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stingg: {
          teal: '#6bc4ca',
          white: '#ffffff',
          black: '#000000',
          gold: '#ffd000',
          green: '#54e98d',
          dark: '#0a0a0a',
          gray: {
            DEFAULT: '#1a1a1a',
            light: '#2a2a2a',
            muted: '#3a3a3a',
          },
        },
        surface: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
        },
        txt: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
