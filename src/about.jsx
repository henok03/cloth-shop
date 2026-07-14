// src/about.jsx
import React, { useEffect, useState } from 'react';

const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    .cu-root {
      --blood: #E4002B;
      --gold: #C9A227;
      --tag-ink: #0B0B0C;
      font-family: 'Archivo', sans-serif;
      min-height: 100vh;
      width: 100%;
      background: var(--bg);
      color: var(--fg);
      transition: background 0.2s ease, color 0.2s ease;
    }
    .cu-theme-dark {
      --bg: #0B0B0C; --fg: #F3EFE6; --muted: #8A8A87;
      --surface: #1C1C1E; --surface-2: #17171a;
      --line: rgba(243,239,230,0.12);
    }
    .cu-theme-light {
      --bg: #F5F2E9; --fg: #14130F; --muted: #6E6A5E;
      --surface: #EAE5D6; --surface-2: #E0DAC7;
      --line: rgba(20,19,15,0.12);
    }
    .cu-root * { box-sizing: border-box; }
    .cu-display { font-family: 'Anton', sans-serif; text-transform: uppercase; letter-spacing: 0.01em; }
    .cu-mono { font-family: 'JetBrains Mono', monospace; }

    .cu-nav {
      position: sticky; top: 0; z-index: 40;
      display: flex; align-items: center; justify-content: space-between;
      padding: 18px clamp(16px, 5vw, 64px);
      background: color-mix(in srgb, var(--bg) 85%, transparent);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--line);
    }
    .cu-logo { display: flex; align-items: baseline; gap: 8px; }
    .cu-logo-mark { font-size: clamp(19px, 3vw, 24px); color: var(--fg); letter-spacing: 0.02em; }
    .cu-logo-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--blood); display: inline-block; margin-left: 2px; }
    .cu-nav-links { display: flex; align-items: center; gap: 32px; }
    .cu-nav-link { color: var(--muted); text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; transition: color 0.2s ease; }
    .cu-nav-link:hover, .cu-nav-link.cu-active { color: var(--fg); }
    .cu-nav-right { display: flex; align-items: center; gap: 14px; }
    .cu-nav-cta {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 11px 18px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      white-space: nowrap; text-decoration: none; display: inline-block;
    }
    .cu-nav-cta:hover { background: #E0BC3E; transform: translateY(-1px); }
    .cu-theme-toggle {
      width: 38px; height: 38px; flex-shrink: 0; border: 1px solid var(--line); background: transparent;
      color: var(--fg); cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: border-color 0.2s ease;
    }
    .cu-theme-toggle:hover { border-color: var(--fg); }
    .cu-burger { display: none; width: 38px; height: 38px; border: 1px solid var(--line); background: transparent; color: var(--fg); cursor: pointer; }
    @media (max-width: 760px) {
      .cu-nav-links { display: none; }
      .cu-burger { display: block; }
      .cu-nav-links.cu-open {
        display: flex; flex-direction: column; align-items: flex-start; gap: 4px;
        position: absolute; top: 100%; left: 0; right: 0; background: var(--bg);
        border-bottom: 1px solid var(--line); padding: 12px clamp(16px, 5vw, 64px) 20px;
      }
      .cu-nav-links.cu-open .cu-nav-link { padding: 10px 0; width: 100%; }
    }

    .cu-page-head {
      padding: clamp(48px, 9vw, 88px) clamp(16px, 5vw, 64px) clamp(32px, 5vw, 48px);
      max-width: 720px;
    }
    .cu-eyebrow {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.18em;
      color: var(--gold); margin: 0 0 14px; display: flex; align-items: center; gap: 10px;
    }
    .cu-eyebrow::before { content: ''; width: 24px; height: 1px; background: var(--gold); }
    .cu-page-head h1 { font-size: clamp(32px, 5.5vw, 56px); margin: 0 0 14px; line-height: 1; }
    .cu-page-head h1 .cu-accent { color: var(--blood); }
    .cu-page-lede { font-size: 15px; color: var(--muted); line-height: 1.6; margin: 0; max-width: 52ch; }

    .cu-map-section { padding: 0 clamp(16px, 5vw, 64px) clamp(56px, 9vw, 96px); }
    .cu-map-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
    .cu-map-head h2 { font-size: clamp(20px, 2.6vw, 26px); margin: 0; }
    .cu-map-head span { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--muted); }
    .cu-map-frame {
      position: relative; width: 100%; aspect-ratio: 16 / 7;
      border: 1px solid var(--line); background: var(--surface); overflow: hidden;
    }
    .cu-map-frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; filter: grayscale(0.15) contrast(1.05); }
    @media (max-width: 620px) { .cu-map-frame { aspect-ratio: 4 / 5; } }

    .cu-cta-band {
      display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;
      padding: 28px clamp(20px, 5vw, 36px); background: var(--surface); border: 1px solid var(--line);
      margin: 0 clamp(16px, 5vw, 64px) clamp(56px, 9vw, 96px);
    }
    .cu-cta-band p { font-size: 14px; color: var(--fg); margin: 0; }
    .cu-btn-primary {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 13px 24px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      text-decoration: none; display: inline-block; white-space: nowrap;
    }
    .cu-btn-primary:hover { background: #E0BC3E; transform: translateY(-2px); }
  `}</style>
);

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}
function BurgerIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

export default function About() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem('cu-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
React.useEffect(() => {
  if (window.location.hash === '#map-section') {
    // Wait a brief moment for the page elements to render, then scroll
    setTimeout(() => {
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }
}, []);
  useEffect(() => {
    window.localStorage.setItem('cu-theme', theme);
  }, [theme]);

  return (
    <div className={`cu-root cu-theme-${theme}`}>
      <GlobalStyle />

      <nav className="cu-nav">
      <div 
  className="cu-logo" 
  style={{ 
    display: 'block', // Allows the text to break into two lines naturally on mobile
    lineHeight: '1.1'
  }}
>
  <span 
    className="cu-logo-mark cu-display" 
    style={{ 
      fontSize: 'clamp(0.95rem, 4vw, 1.5rem)', 
      fontWeight: 800, 
      letterSpacing: '-0.02em', 
      textTransform: 'uppercase',
    }}
  >
    ANU'S{' '}
    {/* This wrapper keeps COLLECTION and the red dot glued together on the same line */}
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
      COLLECTION
      <span 
        className="cu-logo-dot" 
        style={{ 
          display: 'inline-block', 
          width: '6px', 
          height: '6px', 
          backgroundColor: '#ff0000', 
          borderRadius: '50%',
          flexShrink: 0
        }} 
      />
    </span>
  </span>
</div>
        <div className={`cu-nav-links${menuOpen ? ' cu-open' : ''}`}>
          <a className="cu-nav-link" href="/">Shop</a>
          <a className="cu-nav-link cu-active" href="/about">About</a>
          <a className="cu-nav-link" href="/contact">Contact</a>
        </div>
        <div className="cu-nav-right">
          <button
            className="cu-theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <a className="cu-nav-cta" href="/">Shop now</a>
          <button className="cu-burger" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
            <BurgerIcon />
          </button>
        </div>
      </nav>

      <header className="cu-page-head">
        <p className="cu-eyebrow">ABOUT</p>
        <h1 className="cu-display">
          Made on the block, <span className="cu-accent">worn everywhere</span>
        </h1>
        <p className="cu-page-lede">
          Come Up is an independent clothing label — small-batch drops, real
          fabric, made by people who wear it themselves.
        </p>
      </header>

      <section className="cu-map-section" id="map-section">
        <div className="cu-map-head">
          <h2 className="cu-display">Visit the studio</h2>
          <span>123 Block Avenue, Los Angeles, CA</span>
        </div>
        <div className="cu-map-frame">
          {/*
            Replace the src below with your own Google Maps embed link:
            Google Maps → search your address → Share → Embed a map → copy the src URL.
            The URL below works without an API key as a placeholder.
          */}
          <iframe
            title="Studio location"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d443.5166017004658!2d39.53724412633948!3d9.680133880174578!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1649bda55a917a41%3A0x55dd16172260eb60!2sMGJP%2B3X4%2C%20Debre%20Birhan%200000!5e1!3m2!1sen!2set!4v1784019919094!5m2!1sen!2set"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </section>
      


      <div className="cu-cta-band">
        <p>Questions about a drop, sizing, or a collab?</p>
        <a className="cu-btn-primary" href="/contact">Get in touch</a>
      </div>
    </div>
  );
}