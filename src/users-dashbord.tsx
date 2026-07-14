// src/users-dashbord.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabaseClient';


interface Property {
  id: number;
  title: string;
  description: string;
  price: number;
  image_url: string;
}

type Theme = 'dark' | 'light';

const TICKER_ITEMS = [
  'NEW DROP',
  'LIMITED STOCK',
  'PREMIUM FABRICS',
  'OVERSIZED FIT',
  'MADE FOR EVERYDAY',
  'DESIGNED TO LAST',
  'WEAR THE CULTURE',
];
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    .cu-root {
      --blood: #E4002B;
      --gold: #C9A227;
      --hero-fg: #F3EFE6;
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

    /* nav */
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
    .cu-nav-link:hover { color: var(--fg); }
    .cu-nav-right { display: flex; align-items: center; gap: 14px; }
    .cu-nav-cta {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 11px 18px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      white-space: nowrap;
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

    /* hero */
    .cu-hero {
      position: relative; overflow: hidden;
      padding: clamp(56px, 12vw, 120px) clamp(16px, 5vw, 64px) 0;
      color: var(--hero-fg);
      min-height: clamp(420px, 68vh, 720px);
      display: flex; flex-direction: column; justify-content: center;
      background: #0B0B0C;
    }
    .cu-hero-img {
      position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      opacity: 0; transition: opacity 0.6s ease; z-index: 0;
    }
    .cu-hero-img.cu-loaded { opacity: 7; }
    .cu-hero-pattern {
      position: absolute; inset: 0; z-index: 0;
      background: repeating-linear-gradient(115deg, rgba(243,239,230,0.05) 0px, rgba(243,239,230,0.05) 1px, transparent 1px, transparent 68px);
    }
    .cu-hero-scrim {
      position: absolute; inset: 0; z-index: 1;
      background: linear-gradient(180deg, rgba(11,11,12,0.55) 0%, rgba(11,11,12,0.75) 55%, #0B0B0C 100%);
    }
    .cu-hero-content { position: relative; z-index: 2; }
    .cu-hero-eyebrow {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; letter-spacing: 0.18em;
      color: var(--gold); margin: 0 0 18px; display: flex; align-items: center; gap: 10px;
    }
    .cu-hero-eyebrow::before { content: ''; width: 24px; height: 1px; background: var(--gold); }
    .cu-hero h1 {
      font-size: clamp(40px, 8.5vw, 116px); line-height: 0.92; margin: 0 0 24px; max-width: 15ch;
    }
    .cu-hero h1 .cu-accent { color: var(--blood); }
    .cu-hero-sub {
      font-size: clamp(15px, 2vw, 19px); color: rgba(243,239,230,0.72); max-width: 46ch; line-height: 1.6; margin: 0 0 36px;
    }
    .cu-hero-actions { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-bottom: 48px; }
    .cu-btn-primary {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--hero-fg); border: none; padding: 15px 28px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      text-decoration: none; display: inline-block;
    }
    .cu-btn-primary:hover { background: var(--gold); transform: translateY(-2px); }
    .cu-btn-ghost {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--hero-fg); background: transparent; border: 1px solid rgba(243,239,230,0.3); padding: 15px 28px;
      cursor: pointer; text-transform: uppercase; transition: border-color 0.15s ease;
    }
    .cu-btn-ghost:hover { border-color: var(--hero-fg); }
    .cu-hero-featured {
      position: relative; z-index: 2; font-family: 'JetBrains Mono', monospace; font-size: 12px;
      color: rgba(243,239,230,0.6); letter-spacing: 0.05em; margin: 0 0 4px;
    }
    .cu-hero-featured b { color: var(--gold); font-weight: 600; }

    /* ticker */
    .cu-ticker {
      border-bottom: 1px solid var(--line);
      background: var(--surface);
      overflow: hidden; white-space: nowrap; padding: 14px 0;
    }
    .cu-ticker-track { display: inline-flex; animation: cu-scroll 32s linear infinite; }
    .cu-ticker-item {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; letter-spacing: 0.1em;
      color: var(--muted); padding: 0 24px; display: inline-flex; align-items: center; gap: 24px;
    }
    .cu-ticker-item span.cu-tick-star { color: var(--blood); }
    @keyframes cu-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
    @media (prefers-reduced-motion: reduce) { .cu-ticker-track { animation: none; } }

    /* listings */
    .cu-listings { padding: clamp(48px, 8vw, 96px) clamp(16px, 5vw, 64px) clamp(64px, 10vw, 120px); }
    .cu-listings-head {
      display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 16px;
      margin-bottom: 36px; border-bottom: 1px solid var(--line); padding-bottom: 22px;
    }
    .cu-listings-head h2 { font-size: clamp(28px, 4vw, 48px); margin: 0; }
    .cu-listings-count { font-family: 'JetBrains Mono', monospace; font-size: 13px; color: var(--muted); }
    .cu-listings-count b { color: var(--gold); font-weight: 600; }

    .cu-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 24px;
    }

    .cu-card {
      position: relative; background: var(--surface); border: 1px solid var(--line);
      transition: transform 0.25s ease, border-color 0.25s ease; display: flex; flex-direction: column;
    }
    .cu-card:hover { transform: translateY(-6px); border-color: rgba(201,162,39,0.4); }

    .cu-card-media { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--surface-2); }
    .cu-card-media img { width: 100%; height: 100%; object-fit: cover; display: block; filter: saturate(0.9) contrast(1.05); transition: transform 0.4s ease; }
    .cu-card:hover .cu-card-media img { transform: scale(1.05); }
    .cu-card-media-fallback {
      width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
      background: repeating-linear-gradient(45deg, var(--surface-2) 0px, var(--surface-2) 10px, var(--surface) 10px, var(--surface) 20px);
    }
    .cu-card-media-fallback span {
      font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.15em; color: var(--muted);
    }

    .cu-price-tag {
      position: absolute; top: 14px; right: -6px; background: var(--gold); color: var(--tag-ink);
      font-family: 'JetBrains Mono', monospace; font-weight: 600; font-size: 14px;
      padding: 7px 14px 7px 12px; transform: rotate(3deg);
      box-shadow: -2px 3px 0 rgba(0,0,0,0.3);
    }
    .cu-price-tag::before {
      content: ''; position: absolute; left: -5px; top: 50%; transform: translateY(-50%);
      width: 10px; height: 10px; background: var(--tag-ink); border-radius: 50%;
    }

    .cu-status {
      position: absolute; bottom: 14px; left: 14px; display: flex; align-items: center; gap: 7px;
      background: rgba(11,11,12,0.75); backdrop-filter: blur(4px); padding: 6px 10px;
    }
    .cu-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #4ADE80; box-shadow: 0 0 0 0 rgba(74,222,128,0.6); animation: cu-pulse 1.8s ease-out infinite; }
    .cu-status span { font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.1em; color: #F3EFE6; text-transform: uppercase; }
    @keyframes cu-pulse { 0% { box-shadow: 0 0 0 0 rgba(74,222,128,0.5); } 70% { box-shadow: 0 0 0 6px rgba(74,222,128,0); } 100% { box-shadow: 0 0 0 0 rgba(74,222,128,0); } }

    .cu-card-body { padding: 18px 18px 20px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
    .cu-card-body h3 { font-size: 21px; margin: 0; line-height: 1.05; }
    .cu-card-body p { font-size: 14px; line-height: 1.55; color: var(--muted); margin: 0; flex: 1; }
    .cu-card-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid var(--line); }
    .cu-card-id { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--muted); letter-spacing: 0.08em; }
    .cu-card-link { font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 600; color: var(--fg); background: none; border: none; cursor: pointer; letter-spacing: 0.05em; padding: 0; }
    .cu-card-link:hover { color: var(--gold); }

    /* skeleton */
    .cu-skel { background: var(--surface); border: 1px solid var(--line); aspect-ratio: 4/3; position: relative; overflow: hidden; }
    .cu-skel::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--fg) 6%, transparent), transparent);
      animation: cu-shimmer 1.4s infinite;
    }
    @keyframes cu-shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }

    .cu-empty { padding: 56px 20px; text-align: center; border: 1px dashed var(--line); }
    .cu-empty h3 { font-size: 22px; margin: 0 0 8px; }
    .cu-empty p { color: var(--muted); margin: 0; }
  `}</style>
);

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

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

function PropertyCard({ property }: { property: Property }) {
  const idTag = String(property.id).padStart(4, '0');
  return (
    <div className="cu-card">
      <div className="cu-card-media">
        {property.image_url ? (
          <img src={property.image_url} alt={property.title} loading="lazy" />
        ) : (
          <div className="cu-card-media-fallback">
            <span>NO IMAGE ON FILE</span>
          </div>
        )}
        <div className="cu-price-tag">{formatPrice(property.price)}</div>
        <div className="cu-status">
          <span className="cu-status-dot" />
          <span>Available</span>
        </div>
      </div>
      <div className="cu-card-body">
        <h3 className="cu-display">{property.title}</h3>
        <p>{property.description}</p>
        <div className="cu-card-footer">
          <span className="cu-card-id">LOT #{idTag}</span>
          <button className="cu-card-link">Order Now</button>
        </div>
      </div>
    </div>
  );
}

export default function UsersDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroImgLoaded, setHeroImgLoaded] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem('cu-theme') as Theme | null;
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
const HERO_IMAGE_URL = 'hero.png'; // set your hero photo here

  useEffect(() => {
    window.localStorage.setItem('cu-theme', theme);
  }, [theme]);

  const fetchProperties = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching properties:', error.message);
    } else if (data) {
      setProperties(data as Property[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Feature the highest-priced listing as the hero backdrop — ties the
  // hero to real inventory instead of a generic stock banner.
  const featured = useMemo(() => {
    if (!properties.length) return null;
    return [...properties].sort((a, b) => b.price - a.price)[0];
  }, [properties]);

const showHeroImg = !!HERO_IMAGE_URL && !heroImgFailed;


  return (
    <div className={`cu-root cu-theme-${theme}`}>
      <GlobalStyle />

      <nav className="cu-nav">
        <div className="cu-logo">
          <span className="cu-logo-mark cu-display">COME UP</span>
          <span className="cu-logo-dot" />
        </div>
        <div className={`cu-nav-links${menuOpen ? ' cu-open' : ''}`}>
          <a className="cu-nav-link" href="#listings" onClick={() => setMenuOpen(false)}>Listings</a>
          <a className="cu-nav-link" href="#" onClick={() => setMenuOpen(false)}>About</a>
          <a className="cu-nav-link" href="#" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
        <div className="cu-nav-right">
          <button
            className="cu-theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button className="cu-nav-cta">Book a viewing</button>
          <button className="cu-burger" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
            <BurgerIcon />
          </button>
        </div>
      </nav>

     <header className="cu-hero">
  {HERO_IMAGE_URL && (
    <img
      className={`cu-hero-img${heroImgLoaded ? ' cu-loaded' : ''}`}
      src={HERO_IMAGE_URL}
      alt=""
      onLoad={() => setHeroImgLoaded(true)}
      onError={() => setHeroImgFailed(true)}
    />
  )}
  {!showHeroImg && <div className="cu-hero-pattern" />}
  <div className="cu-hero-scrim" />
  <div className="cu-hero-content">
    <p className="cu-hero-eyebrow">NEW COLLECTION</p>
    <h1 className="cu-display">
      Style that <br />
      <span className="cu-accent">speaks</span>
    </h1>
    <p className="cu-hero-sub">
      Premium fabrics, sharp silhouettes, made for people who stand out
      without saying a word.
    </p>
    <div className="cu-hero-actions">
      <a href="#listings" className="cu-btn-primary">Shop now</a>
      
    </div>
    {featured && (
      <p className="cu-hero-featured">
        Just in: <b>{featured.title}</b> · {formatPrice(featured.price)}
      </p>
    )}
  </div>
</header>

      <div className="cu-ticker" aria-hidden="true">
        <div className="cu-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span className="cu-ticker-item" key={i}>
              <span className="cu-tick-star">✦</span>{item}
            </span>
          ))}
        </div>
      </div>

      <section className="cu-listings" id="listings">
        <div className="cu-listings-head">
          <h2 className="cu-display">Current listings</h2>
          <span className="cu-listings-count">
            <b>{loading ? '—' : properties.length}</b> properties on the books
          </span>
        </div>

        {loading ? (
          <div className="cu-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div className="cu-skel" key={i} />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="cu-empty">
            <h3 className="cu-display">Nothing listed yet</h3>
            <p>New properties get added here as soon as they're on the books.</p>
          </div>
        ) : (
          <div className="cu-grid">
            {properties.map((property) => (
              <PropertyCard property={property} key={property.id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}