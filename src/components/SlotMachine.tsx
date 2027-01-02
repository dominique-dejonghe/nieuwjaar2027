"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { JACKPOT_COPY, JACKPOTS, type Jackpot, type ReelSymbol } from "@/lib/campaign";
import { NEW_YEAR_WISHES } from "@/lib/wishes";
import {
  easeRatchet,
  playJackpot,
  playLeverClunk,
  playLockedNudge,
  playReelStop,
  setSlotMuted,
  slotAudioAvailable,
  startRatchet,
  stopRatchet,
  unlockSlotAudio,
} from "@/lib/slotSounds";
import { ReelIcon } from "./ReelSymbols";

const FILLERS: ReelSymbol[] = ["cherries", "star", "bolt", "cherries", "star", "cherries"];
const REEL_IDLE: ReelSymbol[] = ["cherries", "cherries", "star"];
const REEL_BAYS = [
  { left: "27.3%", top: "17.5%", width: "13.5%", height: "50.5%" },
  { left: "42.6%", top: "17.5%", width: "13.9%", height: "50.5%" },
  { left: "58.3%", top: "17.5%", width: "13.7%", height: "50.5%" },
] as const;
const STRIP_STEPS = 16;
const SPIN_MS = [1180, 1580, 2040];
const SPIN_KEY = "nieuwjaar2027-spin";
const LOCKED_LINES = [
  "Eén keer per jaar, hé. Anders wordt het gokken.",
  "Probeer maar, de hendel is op vakantie tot 2028.",
  "Je hebt je geluk al binnen. Laat nog iets over voor de anderen!",
  "Zelfs AI kan deze hendel geen tweede keer overhalen.",
  "Volhouden is goed, maar niet bij deze jackpot.",
];

type SavedSpin = {
  jackpot: Jackpot;
  wish: string;
};

function readSavedSpin(): SavedSpin | null {
  try {
    const raw = window.localStorage.getItem(SPIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSpin;
    if (!JACKPOTS.includes(parsed.jackpot) || typeof parsed.wish !== "string" || !parsed.wish) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeSavedSpin(spin: SavedSpin) {
  try {
    window.localStorage.setItem(SPIN_KEY, JSON.stringify(spin));
  } catch {
    // De draai blijft zichtbaar, ook als de browser niets wil bewaren.
  }
}

export function SlotMachine({
  naam,
  resetSpin = false,
  onJackpot,
}: {
  naam: string;
  resetSpin?: boolean;
  onJackpot: (jackpot: Jackpot) => void;
}) {
  const [spinning, setSpinning] = useState(false);
  const [pulled, setPulled] = useState(false);
  const [reelState, setReelState] = useState<Array<"idle" | "spinning" | "stopped">>([
    "idle",
    "idle",
    "idle",
  ]);
  const [reels, setReels] = useState<ReelSymbol[]>(REEL_IDLE);
  const [strips, setStrips] = useState<ReelSymbol[][]>([[], [], []]);
  const [result, setResult] = useState<Jackpot | null>(null);
  const [wish, setWish] = useState("");
  const wishBag = useRef<number[]>([]);
  const lockedLine = useRef(0);
  const wishNote = useRef<HTMLDivElement>(null);
  const scrollToWish = useRef(false);
  const [burst, setBurst] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioReady, setAudioReady] = useState(true);
  const [lockedNote, setLockedNote] = useState("");
  const [shake, setShake] = useState(false);
  const [ready, setReady] = useState(false);

  const idleReady = useMemo(() => reelState.every((state) => state !== "spinning"), [reelState]);

  useEffect(() => {
    setAudioReady(slotAudioAvailable());
    if (resetSpin) {
      try {
        window.localStorage.removeItem(SPIN_KEY);
      } catch {
        // Zonder opslag kan er sowieso opnieuw gedraaid worden.
      }
      setReady(true);
      return () => stopRatchet();
    }
    const saved = readSavedSpin();
    if (saved) {
      setResult(saved.jackpot);
      setWish(saved.wish);
      setReels([...JACKPOT_COPY[saved.jackpot].symbols]);
      setReelState(["stopped", "stopped", "stopped"]);
      onJackpot(saved.jackpot);
    }
    setReady(true);
    return () => stopRatchet();
  }, [onJackpot, resetSpin]);

  useEffect(() => {
    if (!result || !scrollToWish.current) return;
    scrollToWish.current = false;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    wishNote.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [result, wish]);

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    setSlotMuted(next);
    if (!next) unlockSlotAudio();
  }

  function nextWish(): string {
    if (wishBag.current.length === 0) {
      wishBag.current = NEW_YEAR_WISHES.map((_, index) => index);
    }
    const pick = Math.floor(Math.random() * wishBag.current.length);
    const [index] = wishBag.current.splice(pick, 1);
    return NEW_YEAR_WISHES[index] ?? NEW_YEAR_WISHES[0];
  }

  function refuseSecondSpin() {
    unlockSlotAudio();
    playLockedNudge();
    const line = LOCKED_LINES[lockedLine.current % LOCKED_LINES.length] ?? LOCKED_LINES[0];
    lockedLine.current += 1;
    setLockedNote(line);
    setShake(true);
    window.setTimeout(() => setShake(false), 460);
  }

  function spin() {
    if (spinning || !idleReady) return;
    if (result) {
      refuseSecondSpin();
      return;
    }
    if (!ready) return;
    unlockSlotAudio();
    playLeverClunk();
    startRatchet();
    const jackpot = JACKPOTS[Math.floor(Math.random() * JACKPOTS.length)];
    const symbols = JACKPOT_COPY[jackpot].symbols;
    const nextStrips = symbols.map((symbol, reel) => {
      const strip = Array.from({ length: STRIP_STEPS - 1 }, (_, index) => FILLERS[(index + reel * 2) % FILLERS.length]);
      strip.push(symbol);
      return strip;
    });

    setPulled(true);
    window.setTimeout(() => setPulled(false), 520);
    setResult(null);
    setSpinning(true);
    setStrips(nextStrips);
    setReelState(["spinning", "spinning", "spinning"]);

    symbols.forEach((symbol, index) => {
      window.setTimeout(() => {
        setReels((current) => {
          const next = [...current];
          next[index] = symbol;
          return next;
        });
        setReelState((current) => {
          const next = [...current] as Array<"idle" | "spinning" | "stopped">;
          next[index] = "stopped";
          return next;
        });
        playReelStop(index);
        easeRatchet(index + 1);
        if (index === 2) {
          stopRatchet();
          playJackpot(jackpot === "grote");
          setSpinning(false);
          scrollToWish.current = true;
          setResult(jackpot);
          const chosenWish = nextWish();
          setWish(chosenWish);
          writeSavedSpin({ jackpot, wish: chosenWish });
          setBurst((value) => value + 1);
          onJackpot(jackpot);
        }
      }, SPIN_MS[index]);
    });
  }

  return (
    <section className="machine-wrap" aria-labelledby="machine-title">
      <p className="kicker" id="machine-title">De 2027-jackpot</p>

      <div className="cabinet-stage" data-pulled={pulled ? "true" : "false"} data-shake={shake ? "true" : "false"}>
        <img
          className="cabinet-photo"
          src="/slot-cabinet.jpg"
          alt="Goud-zwarte 2027-jackpot"
          width={1280}
          height={720}
        />
        {REEL_BAYS.map((bay, index) => {
          const state = reelState[index];
          const items = state === "spinning" ? strips[index] : [reels[index]];
          return (
            <div
              className="cabinet-reel"
              key={index}
              data-state={state}
              style={{
                left: bay.left,
                top: bay.top,
                width: bay.width,
                height: bay.height,
                ["--spin-ms" as string]: `${SPIN_MS[index]}ms`,
                ["--steps" as string]: String(STRIP_STEPS),
              }}
            >
              <div className="cabinet-strip">
                {items.map((symbol, itemIndex) => (
                  <span key={`${index}-${itemIndex}-${symbol}`}>
                    <ReelIcon symbol={symbol} />
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        <button
          className="cabinet-hotspot cabinet-spin"
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-label="Draai voor 2027"
        />
        <button
          className="cabinet-hotspot cabinet-lever"
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-label="Trek aan de hendel"
          title="Trek aan de hendel"
        />
      </div>

      <div className="machine-actions">
        <button className="spin-btn" type="button" onClick={spin} disabled={spinning}>
          {spinning ? "De rollen draaien…" : "Draai voor 2027"}
        </button>
        <button
          className="sound-toggle"
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          aria-label={muted ? "Geluid aan" : "Geluid uit"}
          title={audioReady ? (muted ? "Geluid aan" : "Geluid uit") : "Geluid is niet beschikbaar in deze browser"}
          disabled={!audioReady}
        >
          <SpeakerIcon muted={muted || !audioReady} />
        </button>
      </div>

      {lockedNote ? (
        <p className="locked-note" role="status">
          {lockedNote}
        </p>
      ) : null}

      {result ? (
        <div className="win-banner" role="status">
          <div className="win-symbols" aria-hidden="true">
            {JACKPOT_COPY[result].symbols.map((symbol, index) => (
              <ReelIcon key={`${result}-${index}`} symbol={symbol} />
            ))}
          </div>
          <h3>{JACKPOT_COPY[result].title}</h3>
          <p>{JACKPOT_COPY[result].line}</p>
        </div>
      ) : null}

      {result ? (
        <div className="wish-note" role="status" ref={wishNote}>
          <p className="kicker">Mijn wens voor jou</p>
          {naam ? <p className="wish-to">Voor jou, {naam}</p> : null}
          <p className="wish-text">{wish}</p>
          <p className="wish-invite">Zit je ergens vast met AI? Stuur me gerust iets, ik help je graag op weg.</p>
          <a className="primary" href="mailto:dominique@pensato.org?subject=Hulp%20met%20AI">
            Stuur me iets
          </a>
          <p className="wish-mail">dominique@pensato.org</p>
        </div>
      ) : null}

      {burst > 0 ? <Confetti key={burst} /> : null}
    </section>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path d="M16.5 8.5a5 5 0 0 1 0 7M18.8 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </svg>
  );
}

function Confetti() {
  const bits = Array.from({ length: 28 }, (_, index) => index);
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((bit) => (
        <i
          key={bit}
          style={{
            left: `${(bit * 17) % 100}%`,
            animationDelay: `${(bit % 8) * 40}ms`,
            background: bit % 3 === 0 ? "#d4a84f" : bit % 3 === 1 ? "#c81d25" : "#f1d287",
          }}
        />
      ))}
    </div>
  );
}
