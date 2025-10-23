/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./src/styles/main.css"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'primary': '#007A5E',
        'primary-dark': '#005C45',
        'secondary': '#FFD700',
        // Light theme colors
        'background': '#F9FAFB',
        'surface': '#FFFFFF',
        'text-primary': '#111827',
        'text-secondary': '#6B7280',
        'border': '#E5E7EB',
        // Dark theme colors
        'dark': {
          'background': '#121212',
          'surface': '#1E1E1E',
          'text-primary': '#E0E0E0',
          'text-secondary': '#A0A0A0',
          'border': '#333333'
        }
      }
    }
  },
  plugins: []
}
