/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        action: {
          bg: '#09090B',
          border: '#27272A',
          borderActive: '#3F3F46',
          text: '#FFFFFF',
          textSecondary: '#F4F4F5',
          accent: '#EF4444',
        },
        ambient: {
          bg: '#09090B',
          indigoBg: '#1E1B4B',
          violetBg: '#311042',
          cardBg: 'rgba(24, 24, 27, 0.65)',
          cardBorder: 'rgba(255, 255, 255, 0.08)',
          text: '#FAFAFA',
          textSecondary: '#A1A1AA',
          accent: '#6366F1',
          accentSecondary: '#EC4899',
        },
        sleep: {
          bg: '#000000',
          text: '#661A00',
          textAlt: '#8B1A10',
          amber: '#78350F',
        }
      }
    },
  },
  plugins: [],
}
