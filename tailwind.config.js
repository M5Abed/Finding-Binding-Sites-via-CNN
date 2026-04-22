/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-bg': '#0B1120',
        'card-bg': '#1E293B',
        'panel-bg': '#0F172A',
        'border-dim': '#334155',
        'neon-cyan': '#38BDF8', // Kept key name for component compat, changed to sleek Sky Blue
        'neon-green': '#10B981', // Changed to Emerald Green
        'neon-pink': '#F43F5E', // Changed to Rose
        'neon-purple': '#8B5CF6', // Changed to Violet
        'neon-amber': '#F59E0B', // Standard Amber
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow': '0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
      },
    },
  },
  plugins: [],
}
