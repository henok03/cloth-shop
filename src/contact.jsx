// src/contact.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

// Update these with your real contact details.
const CONTACT_CHANNELS = [
  {
    label: 'Phone',
    value: '+1 (000) 000-0000',
    href: 'tel:+10000000000',
    key: 'phone',
  },
  {
    label: 'Email',
    value: 'hello@comeup.shop',
    href: 'mailto:hello@comeup.shop',
    key: 'email',
  },
  {
    label: 'Instagram',
    value: '@comeup.shop',
    href: 'https://instagram.com/comeup.shop',
    key: 'instagram',
  },
  {
    label: 'Telegram',
    value: '@comeupshop',
    href: 'https://t.me/comeupshop',
    key: 'telegram',
  },
];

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
      padding: clamp(48px, 9vw, 88px) clamp(16px, 5vw, 64px) clamp(28px, 5vw, 40px);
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

    .cu-channels {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
      gap: 1px; background: var(--line); border: 1px solid var(--line);
      margin: 0 clamp(16px, 5vw, 64px) clamp(48px, 8vw, 72px);
    }
    .cu-channel {
      background: var(--surface); padding: 22px 22px; display: flex; align-items: center; gap: 14px;
      text-decoration: none; color: var(--fg); transition: background 0.15s ease;
    }
    .cu-channel:hover { background: var(--surface-2); }
    .cu-channel-icon {
      width: 42px; height: 42px; flex-shrink: 0; border: 1px solid var(--line);
      display: flex; align-items: center; justify-content: center; color: var(--gold);
    }
    .cu-channel-text span { display: block; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.1em; color: var(--muted); text-transform: uppercase; margin-bottom: 4px; }
    .cu-channel-text b { font-size: 15px; font-weight: 500; }

    .cu-contact-wrap {
      padding: 0 clamp(16px, 5vw, 64px) clamp(56px, 9vw, 96px);
      display: grid; grid-template-columns: 0.9fr 1.1fr; gap: clamp(24px, 5vw, 48px); align-items: start;
    }
    @media (max-width: 860px) { .cu-contact-wrap { grid-template-columns: 1fr; } }

    .cu-hours { border: 1px dashed var(--line); padding: 20px 22px; }
    .cu-hours span { display: block; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.1em; color: var(--muted); text-transform: uppercase; margin-bottom: 10px; }
    .cu-hours-row { display: flex; justify-content: space-between; font-size: 13px; color: var(--muted); padding: 4px 0; }
    .cu-hours-row b { color: var(--fg); font-weight: 500; }

    .cu-form { background: var(--surface); border: 1px solid var(--line); padding: clamp(20px, 4vw, 32px); }
    .cu-field { margin-bottom: 18px; }
    .cu-field label {
      display: block; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.1em;
      color: var(--muted); text-transform: uppercase; margin-bottom: 8px;
    }
    .cu-field input, .cu-field textarea {
      width: 100%; background: var(--bg); border: 1px solid var(--line); color: var(--fg);
      font-family: 'Archivo', sans-serif; font-size: 15px; padding: 12px 14px; outline: none;
      transition: border-color 0.15s ease;
    }
    .cu-field input:focus, .cu-field textarea:focus { border-color: var(--gold); }
    .cu-field textarea { resize: vertical; min-height: 100px; }
    .cu-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    @media (max-width: 520px) { .cu-row-2 { grid-template-columns: 1fr; } }

    .cu-submit {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--tag-ink); background: var(--gold); border: none; padding: 14px 26px;
      cursor: pointer; text-transform: uppercase; transition: transform 0.15s ease, background 0.15s ease;
      width: 100%;
    }
    .cu-submit:hover { background: #E0BC3E; transform: translateY(-2px); }
    .cu-submit:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    .cu-success { padding: 20px 22px; border: 1px solid var(--line); background: var(--surface); }
    .cu-success h3 { font-size: 18px; margin: 0 0 6px; }
    .cu-success p { font-size: 14px; color: var(--muted); margin: 0; }
    .cu-error { font-size: 13px; color: var(--blood); margin: 0 0 14px; }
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
function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function EmailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 10 6 10-6" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function TelegramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M22 2 11 13" />
      <path d="M22 2 15 22l-4-9-9-4 20-7z" />
    </svg>
  );
}

const ICONS = {
  phone: PhoneIcon,
  email: EmailIcon,
  instagram: InstagramIcon,
  telegram: TelegramIcon,
};

export default function Contact() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem('cu-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    window.localStorage.setItem('cu-theme', theme);
  }, [theme]);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    // Expects a `messages` table with columns: name, email, message.
    const { error } = await supabase.from('messages').insert([form]);

    setSubmitting(false);
    if (error) {
      setErrorMsg("Couldn't send your message. Try again in a moment.");
      console.error('Error sending message:', error.message);
      return;
    }
    setSubmitted(true);
  };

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
          <a className="cu-nav-link" href="/about">About</a>
          <a className="cu-nav-link cu-active" href="/contact">Contact</a>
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
        <p className="cu-eyebrow">CONTACT</p>
        <h1 className="cu-display">
          Reach us <span className="cu-accent">directly</span>
        </h1>
        <p className="cu-page-lede">
          Fastest replies come through Instagram or Telegram. Pick whatever's easiest.
        </p>
      </header>

      <div className="cu-channels">
        {CONTACT_CHANNELS.map((c) => {
          const Icon = ICONS[c.key];
          return (
            <a
              className="cu-channel"
              href={c.href}
              key={c.key}
              target={c.href.startsWith('http') ? '_blank' : undefined}
              rel={c.href.startsWith('http') ? 'noreferrer' : undefined}
            >
              <span className="cu-channel-icon"><Icon /></span>
              <span className="cu-channel-text">
                <span>{c.label}</span>
                <b>{c.value}</b>
              </span>
            </a>
          );
        })}
      </div>

      <div className="cu-contact-wrap">
        <div className="cu-hours">
          <span>Studio hours</span>
          <div className="cu-hours-row"><span>Mon – Fri</span><b>10am – 6pm</b></div>
          <div className="cu-hours-row"><span>Saturday</span><b>11am – 4pm</b></div>
          <div className="cu-hours-row"><span>Sunday</span><b>Closed</b></div>
        </div>

        <div>
          {submitted ? (
            <div className="cu-success">
              <h3 className="cu-display">Message sent</h3>
              <p>Thanks for reaching out — we'll get back to you soon.</p>
            </div>
          ) : (
            <form className="cu-form" onSubmit={handleSubmit}>
              {errorMsg && <p className="cu-error">{errorMsg}</p>}
              <div className="cu-row-2">
                <div className="cu-field">
                  <label htmlFor="name">Name</label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Your name"
                  />
                </div>
                <div className="cu-field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@email.com"
                  />
                </div>
              </div>
              <div className="cu-field">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  required
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="What's on your mind?"
                />
              </div>
              <button className="cu-submit" type="submit" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}