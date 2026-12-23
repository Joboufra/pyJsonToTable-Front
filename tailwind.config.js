/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        desk: { DEFAULT: '#12305c', deep: '#0b2144', line: '#7d9cc8', text: '#e6eefa', soft: '#b3c6e2' },
        paper: { DEFAULT: '#fbfdff', band: '#e0ebf9', rule: '#b0c7e6' },
        ink: { DEFAULT: '#12203a', soft: '#475873' },
        ribbon: { DEFAULT: '#1553b5', deep: '#0f3f8c' },
        alert: '#ffd2c4',
      },
      fontFamily: {
        sans: ['var(--font-ui)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-code)', 'ui-monospace', 'monospace'],
      },
    },
  },
}
