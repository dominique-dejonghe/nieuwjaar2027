"use client";

import { useId } from "react";
import type { ReelSymbol } from "@/lib/campaign";

const LABEL: Record<ReelSymbol, string> = {
  cherries: "Kersen",
  star: "Ster",
  bolt: "Bliksem",
  lemon: "Citroen",
  bell: "Bel",
  coin: "Munt",
};

export function ReelIcon({ symbol }: { symbol: ReelSymbol }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg className="reel-icon" viewBox="0 0 80 80" role="img" aria-label={LABEL[symbol]}>
      {symbol === "cherries" ? <Cherries uid={uid} /> : null}
      {symbol === "star" ? <Star uid={uid} /> : null}
      {symbol === "bolt" ? <Bolt uid={uid} /> : null}
      {symbol === "lemon" ? <Lemon uid={uid} /> : null}
      {symbol === "bell" ? <Bell uid={uid} /> : null}
      {symbol === "coin" ? <Coin uid={uid} /> : null}
    </svg>
  );
}

function Cherries({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-cherry`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ff6b73" />
          <stop offset="42%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#8f1018" />
        </radialGradient>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1d287" />
          <stop offset="100%" stopColor="#9a7228" />
        </linearGradient>
      </defs>
      <path
        d="M40 18c2 10 8 16 16 20"
        fill="none"
        stroke={`url(#${uid}-stem)`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M40 18c-3 11-10 17-18 21"
        fill="none"
        stroke={`url(#${uid}-stem)`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M40 16c6-8 16-8 20-2-8 1-14 4-20 8z" fill="#d4a84f" />
      <circle cx="27" cy="50" r="15" fill={`url(#${uid}-cherry)`} />
      <circle cx="51" cy="52" r="15.5" fill={`url(#${uid}-cherry)`} />
      <ellipse cx="22" cy="45" rx="4.2" ry="2.6" fill="#fff" opacity="0.55" transform="rotate(-28 22 45)" />
      <ellipse cx="46" cy="46" rx="4.4" ry="2.7" fill="#fff" opacity="0.5" transform="rotate(-28 46 46)" />
    </>
  );
}

function Star({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-star`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff4cc" />
          <stop offset="45%" stopColor="#f1d287" />
          <stop offset="100%" stopColor="#9a7228" />
        </linearGradient>
      </defs>
      <path
        d="M40 10l7.4 18.2L67 30.2 52.2 43.4 56.6 64 40 53.6 23.4 64l4.4-20.6L13 30.2l19.6-2z"
        fill={`url(#${uid}-star)`}
        stroke="#9a7228"
        strokeWidth="1.4"
      />
      <path d="M40 18l4.2 10.4 11.2 1.1-8.4 7.4 2.5 11.2L40 42.4 30.5 48.1l2.5-11.2-8.4-7.4 11.2-1.1z" fill="#fff6d8" opacity="0.35" />
    </>
  );
}

function Bolt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bolt`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1b8" />
          <stop offset="55%" stopColor="#d4a84f" />
          <stop offset="100%" stopColor="#9a7228" />
        </linearGradient>
      </defs>
      <path d="M46 8L22 44h16l-4 28 26-40H44z" fill={`url(#${uid}-bolt)`} stroke="#9a7228" strokeWidth="1.3" />
      <path d="M43 16L28 40h12" fill="none" stroke="#fff6d8" strokeWidth="2" opacity="0.55" />
    </>
  );
}

function Lemon({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-lemon`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="100%" stopColor="#d4a017" />
        </radialGradient>
      </defs>
      <ellipse cx="40" cy="42" rx="22" ry="16" fill={`url(#${uid}-lemon)`} transform="rotate(-18 40 42)" />
      <ellipse cx="33" cy="36" rx="6" ry="3" fill="#fff" opacity="0.45" transform="rotate(-18 33 36)" />
    </>
  );
}

function Bell({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f1d287" />
          <stop offset="100%" stopColor="#9a7228" />
        </linearGradient>
      </defs>
      <path d="M40 16c-10 0-16 8-16 18v10l-6 8h44l-6-8V34c0-10-6-18-16-18z" fill={`url(#${uid}-bell)`} />
      <circle cx="40" cy="58" r="4" fill="#c81d25" />
      <rect x="36" y="12" width="8" height="6" rx="2" fill="#f1d287" />
    </>
  );
}

function Coin({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-coin`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff4cc" />
          <stop offset="55%" stopColor="#d4a84f" />
          <stop offset="100%" stopColor="#9a7228" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="22" fill={`url(#${uid}-coin)`} stroke="#9a7228" strokeWidth="2" />
      <circle cx="40" cy="40" r="15" fill="none" stroke="#f1d287" strokeWidth="1.6" />
      <path d="M40 28v24M33 34h10a5 5 0 0 1 0 10H33" fill="none" stroke="#6f5018" strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}
