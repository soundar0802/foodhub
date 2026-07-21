/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.js',
    './index.web.js',
    './App.tsx',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#CA3F3A',
        'primary-dark': '#A2322E',
        'primary-light': '#DA7975',

        background: '#F8F5F1',
        'background-alt': '#F1EAE1',
        card: '#FFFFFF',

        'text-primary': '#241A12',
        'text-secondary': '#6B5F54',
        'text-muted': '#A89A8C',
        'text-on-primary': '#FFFFFF',

        success: '#2FBF71',
        'success-bg': '#E6F9EF',
        danger: '#E4483B',
        'danger-bg': '#FDECEA',
        'veg-green': '#2FBF71',
        'non-veg-red': '#E4483B',

        border: '#F0D9BE',
        divider: '#F1EAE1',

        'dark-surface': '#241A12',
        'feature-icon-bg': 'rgba(255, 255, 255, 0.12)',
        'feature-subtext': '#D4D4D4',

        'card-dark': '#241A12',
        'card-gold': '#CA3F3A',
        'card-gold-soft': '#DA7975',
        'card-cream': '#FBF3E9',
        'card-status-bg': '#FBF3E9',
        'card-icon-bg': '#F1EAE1',
        'card-line': '#F0D9BE',
        'card-leaf-muted': '#E3C9A6',
      },
      borderRadius: {
        sm: '10px',
        md: '16px',
        lg: '22px',
        xl: '28px',
        pill: '999px',
      },
      fontSize: {
        xs: '12px',
        sm: '13px',
        base: '15px',
        lg: '17px',
        xl: '20px',
        '2xl': '26px',
        '3xl': '34px',
      },
    },
  },
  plugins: [],
};
