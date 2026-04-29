/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      borderRadius: {
        xl2: '1.25rem'
      },
      colors: {
        role: {
          student: {
            from: '#67E8F9',
            to: '#C4B5FD'
          },
          parent: {
            from: '#86EFAC',
            to: '#A7F3D0'
          },
          teacher: {
            from: '#FCD34D',
            to: '#FDBA74'
          },
          admin: {
            from: '#0F172A',
            to: '#312E81'
          }
        }
      }
    }
  },
  plugins: []
};

