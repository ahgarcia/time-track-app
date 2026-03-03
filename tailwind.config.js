/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // ── Sidebar (dark, always) ───────────────────────────
        bg: {
          base: '#07070F',
          surface: '#0D0D1A',
          card: '#131325',
          elevated: '#1A1A30',
          sidebar: '#111118',
        },
        // ── Content area (theme-aware via CSS variables) ──────
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        card: 'rgb(var(--card) / <alpha-value>)',
        'card-border': 'rgb(var(--card-border) / <alpha-value>)',
        // ── Text on content surfaces ──────────────────────────
        on: {
          canvas: 'rgb(var(--on-canvas) / <alpha-value>)',
          'canvas-mid': 'rgb(var(--on-canvas-mid) / <alpha-value>)',
          'canvas-dim': 'rgb(var(--on-canvas-dim) / <alpha-value>)',
        },
        // ── Accent ───────────────────────────────────────────
        accent: {
          DEFAULT: '#BBFF33',
          dim: '#9EC200',
          muted: 'rgba(187,255,51,0.12)',
          glow: 'rgba(187,255,51,0.25)',
        },
        // ── Dark sidebar ink ─────────────────────────────────
        ink: {
          bright: '#EEEEFF',
          mid: '#9090B8',
          dim: '#55557A',
          faint: '#2E2E50',
        },
        line: {
          DEFAULT: '#1F1F38',
          bright: '#2E2E50',
          light: '#E8E8F2',
        },
        // ── Status ───────────────────────────────────────────
        status: {
          work: '#22C55E',
          'work-glow': 'rgba(34,197,94,0.25)',
          pause: '#F59E0B',
          'pause-glow': 'rgba(245,158,11,0.2)',
          idle: '#55557A',
        },
        danger: '#EF4444',
        success: '#22C55E',
        warning: '#F59E0B',
        violet: '#7C3AED',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      fontSize: {
        'timer-xl': ['4.5rem', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'timer-lg': ['3rem', { lineHeight: '1', letterSpacing: '-0.02em' }],
        'timer-md': ['2rem', { lineHeight: '1', letterSpacing: '-0.02em' }],
      },
      animation: {
        'pulse-slow': 'pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'status-ring': 'statusRing 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        statusRing: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34,197,94,0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(34,197,94,0)' },
        },
      },
      boxShadow: {
        accent: '0 0 24px rgba(187,255,51,0.3)',
        card: '0 2px 12px rgba(13,13,36,0.07)',
        'card-md': '0 4px 20px rgba(13,13,36,0.10)',
        modal: '0 24px 64px rgba(0,0,0,0.8)',
        'inner-border': 'inset 0 0 0 1px rgba(255,255,255,0.06)',
      },
    },
  },
  plugins: [],
}
