// src/users-dashbord.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './supabaseClient';


interface Property {
  id: number;
  title: string;
  description: string;
  price: number;
  image_url: string;
}

type Theme = 'dark' | 'light';

/* ------------------------------------------------------------------ */
/* Order / payment configuration                                      */
/* Fill these in with your real values before going live.             */
/* ------------------------------------------------------------------ */

// Telegram bot that will receive orders. Create a bot with @BotFather,
// then message it once and hit https://api.telegram.org/bot<TOKEN>/getUpdates
// to find your chat_id.
const TELEGRAM_BOT_TOKEN = '8851202808:AAHx5aAQvsg8nhmb2FyqOkSe8d12cAt1-kQ';
const TELEGRAM_CHAT_ID = '7969552579';

// Payment details shown to the buyer on step 2.
const PAYMENT_ACCOUNT_NAME = "Ananiya Kelelaw Bogale";
const PAYMENT_ACCOUNT_NUMBER = '1000304523755';
const PAYMENT_TELEBIRR_PHONE = '095 406 1152';

/*
  NOTE: calling the Telegram API directly from the browser means the bot
  token ships in your client bundle, which is fine for a low-stakes personal
  project but not ideal for anything public-facing. If this matters to you,
  move the fetch() calls in `sendOrderToTelegram` into a small serverless
  function (Supabase Edge Function, Vercel/Netlify function, etc.) and call
  that endpoint from here instead, keeping the token server-side only.
*/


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
    .cu-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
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

    /* order modal */
    .cu-modal-overlay {
      position: fixed; inset: 0; z-index: 100;
      background: rgba(11,11,12,0.72); backdrop-filter: blur(3px);
      display: flex; align-items: center; justify-content: center;
      padding: 20px;
    }
    .cu-modal {
      width: 100%; max-width: 440px; max-height: 90vh; overflow-y: auto;
      background: var(--surface); border: 1px solid var(--line);
      padding: 28px clamp(20px, 5vw, 32px) 32px;
      position: relative;
    }
    .cu-modal-close {
      position: absolute; top: 18px; right: 18px; width: 32px; height: 32px;
      display: flex; align-items: center; justify-content: center;
      background: transparent; border: 1px solid var(--line); color: var(--fg); cursor: pointer;
    }
    .cu-modal-close:hover { border-color: var(--fg); }
    .cu-modal-eyebrow {
      font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.15em;
      color: var(--gold); margin: 0 0 6px; text-transform: uppercase;
    }
    .cu-modal h3 { font-size: 24px; margin: 0 0 4px; padding-right: 40px; }
    .cu-modal-lot { font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--muted); margin: 0 0 22px; }

    .cu-modal-steps { display: flex; align-items: center; gap: 8px; margin-bottom: 24px; }
    .cu-modal-step-dot {
      width: 24px; height: 3px; background: var(--line);
    }
    .cu-modal-step-dot.cu-active { background: var(--gold); }

    .cu-field { margin-bottom: 16px; }
    .cu-field label {
      display: block; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.08em;
      text-transform: uppercase; color: var(--muted); margin-bottom: 7px;
    }
    .cu-field input[type="text"],
    .cu-field input[type="tel"] {
      width: 100%; background: var(--surface-2); border: 1px solid var(--line); color: var(--fg);
      font-family: 'Archivo', sans-serif; font-size: 15px; padding: 12px 13px; outline: none;
      transition: border-color 0.15s ease;
    }
    .cu-field input:focus { border-color: var(--gold); }

    .cu-qty-row { display: flex; align-items: center; gap: 14px; }
    .cu-qty-stepper {
      display: flex; align-items: center; border: 1px solid var(--line); background: var(--surface-2);
    }
    .cu-qty-btn {
      width: 38px; height: 38px; background: transparent; border: none; color: var(--fg);
      font-size: 18px; cursor: pointer; font-family: 'JetBrains Mono', monospace;
    }
    .cu-qty-btn:hover { background: var(--line); }
    .cu-qty-btn:disabled { opacity: 0.35; cursor: not-allowed; }
    .cu-qty-value {
      width: 42px; text-align: center; font-family: 'JetBrains Mono', monospace; font-size: 15px; font-weight: 600;
    }
    .cu-qty-total { font-family: 'JetBrains Mono', monospace; font-size: 13px; color: var(--muted); }
    .cu-qty-total b { color: var(--gold); }

    .cu-modal-error {
      font-family: 'JetBrains Mono', monospace; font-size: 12px; color: var(--blood);
      margin: -6px 0 16px;
    }

    .cu-modal-actions { display: flex; gap: 12px; margin-top: 22px; }
    .cu-modal-actions .cu-btn-primary,
    .cu-modal-actions .cu-btn-secondary { flex: 1; text-align: center; }
    .cu-btn-secondary {
      font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; letter-spacing: 0.06em;
      color: var(--fg); background: transparent; border: 1px solid var(--line); padding: 15px 20px;
      cursor: pointer; text-transform: uppercase;
    }
    .cu-btn-secondary:hover { border-color: var(--fg); }
.cu-payment-instruction {
  margin: 20px 0;
  padding: 16px;
  background: #fff8e6;
  border: 1px solid #f2c94c;
  border-radius: 8px;
}

.cu-payment-instruction h4 {
  margin: 0 0 10px;
  font-size: 16px;
  color: #333;
}

.cu-payment-instruction ol {
  margin: 0;
  padding-left: 20px;
}

.cu-payment-instruction li {
  margin-bottom: 6px;
  color: #555;
  line-height: 1.5;
}
    .cu-pay-box {
      background: var(--surface-2); border: 1px solid var(--line); padding: 16px; margin-bottom: 20px;
    }
    .cu-pay-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid var(--line); }
    .cu-pay-row:last-child { border-bottom: none; }
    .cu-pay-label { font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
    .cu-pay-value { font-family: 'JetBrains Mono', monospace; font-size: 14px; font-weight: 600; color: var(--fg); }

    .cu-upload-box {
      border: 1px dashed var(--line); padding: 18px; text-align: center; cursor: pointer;
      transition: border-color 0.15s ease; background: var(--surface-2);
    }
    .cu-upload-box:hover { border-color: var(--gold); }
    .cu-upload-box input { display: none; }
    .cu-upload-hint { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--muted); letter-spacing: 0.04em; }
    .cu-upload-preview { width: 100%; max-height: 200px; object-fit: contain; margin-bottom: 10px; display: block; }

    .cu-modal-success { text-align: center; padding: 20px 0 6px; }
    .cu-modal-success-mark {
      width: 52px; height: 52px; border-radius: 50%; border: 2px solid var(--gold); color: var(--gold);
      display: flex; align-items: center; justify-content: center; margin: 0 auto 18px; font-size: 24px;
    }
    .cu-modal-success h3 { padding-right: 0; }
    .cu-modal-success p { color: var(--muted); font-size: 14px; line-height: 1.6; margin: 6px 0 0; }
  `}</style>
);

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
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
function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Order modal                                                        */
/* ------------------------------------------------------------------ */

interface OrderFormState {
  name: string;
  phone: string;
  quantity: number;
}

async function sendOrderToTelegram(opts: {
  property: Property;
  form: OrderFormState;
  screenshot: File | null;
}) {
  const { property, form, screenshot } = opts;
  const total = property.price * form.quantity;

  const caption =
    `🛒 NEW ORDER — Anu's Collection\n\n` +
    `Item: ${property.title}\n` +
    `Lot: #${String(property.id).padStart(4, '0')}\n` +
    `Quantity: ${form.quantity}\n` +
    `Total: ${formatPrice(total)}\n\n` +
    `Customer: ${form.name}\n` +
    `Phone: ${form.phone}`;

  const base = `https://api.telegram.org/bot8851202808:AAHx5aAQvsg8nhmb2FyqOkSe8d12cAt1-kQ`;

  if (screenshot) {
    const fd = new FormData();
    fd.append('chat_id', TELEGRAM_CHAT_ID);
    fd.append('caption', caption);
    fd.append('photo', screenshot);
    const res = await fetch(`${base}/sendPhoto`, { method: 'POST', body: fd });
    const json = await res.json();
    if (!json.ok) throw new Error(json.description || 'Telegram sendPhoto failed');
  } else {
    const res = await fetch(`${base}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: caption }),
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.description || 'Telegram sendMessage failed');
  }
}

function OrderModal({
  property,
  onClose,
}: {
  property: Property;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<OrderFormState>({ name: '', phone: '', quantity: 1 });
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const total = property.price * form.quantity;

  useEffect(() => {
    return () => {
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    };
  }, [screenshotPreview]);

  const handleFile = (file: File | null) => {
    if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    setScreenshot(file);
    setScreenshotPreview(file ? URL.createObjectURL(file) : null);
  };

  const goNext = () => {
    if (!form.name.trim()) {
      setFieldError('Please enter your name.');
      return;
    }
    if (!form.phone.trim() || form.phone.trim().length < 9) {
      setFieldError('Please enter a valid phone number.');
      return;
    }
    setFieldError(null);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!screenshot) {
      setSubmitError('Please upload a screenshot of your payment.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await sendOrderToTelegram({ property, form, screenshot });
      setStep(3);
    } catch (err: any) {
      setSubmitError(err?.message || 'Something went wrong sending your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cu-modal-overlay" onClick={onClose}>
      <div className="cu-modal" onClick={(e) => e.stopPropagation()}>
        <button className="cu-modal-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>

        {step !== 3 && (
          <>
            <p className="cu-modal-eyebrow">Order</p>
            <h3 className="cu-display">{property.title}</h3>
            <p className="cu-modal-lot">LOT #{String(property.id).padStart(4, '0')} · {formatPrice(property.price)} each</p>

            <div className="cu-modal-steps">
              <span className={`cu-modal-step-dot${step >= 1 ? ' cu-active' : ''}`} />
              <span className={`cu-modal-step-dot${step >= 2 ? ' cu-active' : ''}`} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="cu-field">
              <label htmlFor="cu-order-name">Full name</label>
              <input
                id="cu-order-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Bethlehem Tadesse"
              />
            </div>
            <div className="cu-field">
              <label htmlFor="cu-order-phone">Phone number</label>
              <input
                id="cu-order-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="09xx xxx xxx"
              />
            </div>
            <div className="cu-field">
              <label>Quantity</label>
              <div className="cu-qty-row">
                <div className="cu-qty-stepper">
                  <button
                    type="button"
                    className="cu-qty-btn"
                    onClick={() => setForm((f) => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}
                    disabled={form.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="cu-qty-value cu-mono">{form.quantity}</span>
                  <button
                    type="button"
                    className="cu-qty-btn"
                    onClick={() => setForm((f) => ({ ...f, quantity: f.quantity + 1 }))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <span className="cu-qty-total">Total: <b>{formatPrice(total)}</b></span>
              </div>
            </div>

            {fieldError && <p className="cu-modal-error">{fieldError}</p>}

            <div className="cu-modal-actions">
              <button className="cu-btn-primary" onClick={goNext} style={{ flex: 1 }}>
                Next
              </button>
            </div>
          </>
        )}

       {step === 2 && (
  <>
    <div className="cu-pay-box">
      <div className="cu-pay-row">
        <span className="cu-pay-label">Account name</span>
        <span className="cu-pay-value">{PAYMENT_ACCOUNT_NAME}</span>
      </div>
      <div className="cu-pay-row">
        <span className="cu-pay-label"> CBE Account</span>
        <span className="cu-pay-value">{PAYMENT_ACCOUNT_NUMBER}</span>
      </div>
      <div className="cu-pay-row">
        <span className="cu-pay-label">Telebirr</span>
        <span className="cu-pay-value">{PAYMENT_TELEBIRR_PHONE}</span>
      </div>
      <div className="cu-pay-row">
        <span className="cu-pay-label">Amount to pay</span>
        <span className="cu-pay-value">{formatPrice(total)}</span>
      </div>
    </div>

    {/* Payment Instructions */}
    <div className="cu-payment-instruction">
      <h4>Payment Instructions</h4>
      <ol>
       
      <li> የክፍያ ማረጋገጫ ግልጽ የስክሪን ምስል (screenshot) ያንሱ፤ እና
የስክሪን ምስሉን (screenshot) ከታች Upload ያርጉ።</li>
        
      </ol>
    </div>

    <div className="cu-field">
      <label>Payment Screenshot</label>
      <div
        className="cu-upload-box"
        onClick={() => fileInputRef.current?.click()}
      >
        {screenshotPreview ? (
          <img
            className="cu-upload-preview"
            src={screenshotPreview}
            alt="Payment screenshot preview"
          />
        ) : null}
        <span className="cu-upload-hint cu-mono">
          {screenshot
            ? screenshot.name
            : "Tap to upload a screenshot of your payment"}
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
      </div>
    </div>
  </>
)}

            {submitError && <p className="cu-modal-error">{submitError}</p>}

            <div className="cu-modal-actions">
              <button className="cu-btn-secondary" onClick={() => setStep(1)} disabled={submitting}>
                Back
              </button>
              <button className="cu-btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Sending…' : 'Submit'}
              </button>
            </div>
        
       

        {step === 3 && (
          <div className="cu-modal-success">
            <div className="cu-modal-success-mark">✓</div>
            <h3 className="cu-display">Order sent</h3>
            <p>
              Thanks, {form.name.split(' ')[0] || 'there'}. Your order for {property.title} has been sent
              to us — we'll reach out on {form.phone} to confirm.
            </p>
            <div className="cu-modal-actions">
              <button className="cu-btn-primary" onClick={onClose} style={{ flex: 1 }}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PropertyCard({ property, onOrder }: { property: Property; onOrder: (p: Property) => void }) {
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
          <button className="cu-card-link" onClick={() => onOrder(property)}>Order Now</button>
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
  const [orderProperty, setOrderProperty] = useState<Property | null>(null);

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
      letterSpacing: '0.02em', 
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
          <a className="cu-nav-link" href="#listings" onClick={() => setMenuOpen(false)}>Listings</a>
          <a className="cu-nav-link" href="/about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="cu-nav-link" href="/contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
        <div className="cu-nav-right">
          <button
            className="cu-theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
<button 
  className="cu-nav-cta"
  onClick={() => {
    if (window.location.pathname === '/about') {
      // If already on the about page, smoothly scroll down to the map
      document.getElementById('map-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      // If on any other page, navigate to the about page with the hash
      window.location.href = '/about#map-section';
    }
  }}
>
  LOCATION
</button>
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
    <p className="cu-hero-eyebrow">ANU'S COLLECTION</p>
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
   
   
  </div>
</header>

     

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
              <PropertyCard property={property} key={property.id} onOrder={setOrderProperty} />
            ))}
          </div>
        )}
      </section>

      {orderProperty && (
        <OrderModal property={orderProperty} onClose={() => setOrderProperty(null)} />
      )}
    </div>
  );
}