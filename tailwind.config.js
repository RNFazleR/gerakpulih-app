// Token warna & huruf dari ekspor Google Stitch.
// App pasien dan dashboard punya skala huruf beda dengan nama sama di Stitch,
// jadi skala dashboard diberi awalan "d-" (misal text-d-headline-lg).
const colors = {
  primary: '#005c55',
  'primary-container': '#0f766e',
  'primary-fixed': '#9cf2e8',
  'primary-fixed-dim': '#80d5cb',
  'on-primary': '#ffffff',
  'on-primary-fixed': '#00201d',
  secondary: '#555f6d',
  'secondary-container': '#d6e0f1',
  surface: '#f8f9ff',
  background: '#f8f9ff',
  'surface-container-lowest': '#ffffff',
  'surface-container-low': '#eff4ff',
  'surface-container': '#e6eeff',
  'surface-container-high': '#dee9fc',
  'surface-container-highest': '#d9e3f6',
  'surface-variant': '#d9e3f6',
  'on-surface': '#121c2a',
  'on-surface-variant': '#3e4947',
  muted: '#4b5563',
  outline: '#6e7977',
  'outline-variant': '#bdc9c6',
  error: '#ba1a1a',
  'on-error': '#ffffff',
  'error-container': '#ffdad6',
  'on-error-container': '#93000a',
  // warna status (design.md)
  'st-red': '#b91c1c', 'st-red-bg': '#fbeaea', 'st-red-line': '#fca5a5',
  'st-amber': '#b45309', 'st-amber-bg': '#fdf3e1', 'st-amber-line': '#fcd34d',
  'st-blue': '#1d4ed8', 'st-blue-bg': '#eaf0fd', 'st-blue-line': '#bfdbfe',
  'st-green': '#166534', 'st-green-bg': '#e7f5ec', 'st-green-line': '#bbf7d0',
};

const f = (size, lh, weight, ls) => [size, { lineHeight: lh, fontWeight: weight, ...(ls ? { letterSpacing: ls } : {}) }];

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './pasien/**/*.html', './dashboard/**/*.html', './src/**/*.js'],
  theme: {
    extend: {
      colors,
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '0.25rem', lg: '0.5rem', xl: '0.75rem' },
      spacing: { margin: '1.25rem' },
      fontSize: {
        // app pasien
        'headline-lg': f('26px', '34px', '700', '-0.01em'),
        'headline-md': f('20px', '28px', '700', '-0.005em'),
        'body-lg': f('18px', '28px', '400'),
        'body-lg-bold': f('18px', '28px', '600'),
        'body-md': f('16px', '24px', '400'),
        'body-md-bold': f('16px', '24px', '600'),
        'label-md': f('16px', '20px', '600', '0.01em'),
        'button-primary': f('20px', '24px', '700'),
        'button-secondary': f('18px', '24px', '600'),
        // dashboard
        'd-headline-lg': f('30px', '38px', '700', '-0.02em'),
        'd-headline-md': f('24px', '32px', '700', '-0.015em'),
        'd-headline-sm': f('19px', '26px', '700', '-0.01em'),
        'd-title-md': f('16px', '24px', '600'),
        'd-body-lg': f('16px', '24px', '400'),
        'd-body-md': f('15px', '22px', '400'),
        'd-label-lg': f('15px', '20px', '500'),
        'd-label-md': f('14px', '20px', '500'),
        'd-caption': f('14px', '20px', '400'),
      },
    },
  },
  plugins: [],
};
