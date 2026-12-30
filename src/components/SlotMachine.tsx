"use client";

import { useMemo, useState } from "react";
import { JACKPOT_COPY, JACKPOTS, type Jackpot } from "@/lib/campaign";

const FILLERS = ["🍋", "🔔", "⭐", "⚡", "🍇", "🍒"];

export function SlotMachine({
  onJackpot,
}: {
  onJackpot: (jackpot: Jackpot) => void;
}) {
  const [spinning, setSpinning] = useState(false);
  const [stopped, setStopped] = useState([true, true, true]);
  const [reels, setReels] = useState(["🍒", "🍋", "⭐"]);
  const [result, setResult] = useState<Jackpot | null>(null);
  const [burst, setBurst] = useState(0);

  const strips = useMemo(
    () =>
      [0, 1, 2].map((reel) =>
        Array.from({ length: 24 }, (_, index) => FILLERS[(index + reel * 2) % FILLERS.length]),
      ),
    [],
  );

  function spin() {
    if (spinning) return;
    const jackpot = JACKPOTS[Math.floor(Math.random() * JACKPOTS.length)];
    const symbols = JACKPOT_COPY[jackpot].symbols;
    setResult(null);
    setSpinning(true);
    setStopped([false, false, false]);
    setReels(["·", "·", "·"]);

    symbols.forEach((symbol, index) => {
      window.setTimeout(() => {
        setReels((current) => {
          const next = [...current];
          next[index] = symbol;
          return next;
        });
        setStopped((current) => {
          const next = [...current];
          next[index] = true;
          return next;
        });
        if (index === 2) {
          setSpinning(false);
          setResult(jackpot);
          setBurst((value) => value + 1);
          onJackpot(jackpot);
        }
      }, 900 + index * 550);
    });
  }

  return (
    <section className="machine-wrap" aria-labelledby="machine-title">
      <p className="kicker">De 2027-kersenautomaat</p>
      <h2 id="machine-title">Draai voor 2027</h2>
      <p className="lede">Iedereen die met AI aan de slag gaat, wint. Deze automaat liegt daar niet over.</p>

      <div className="machine">
        <div className="machine-top">
          <span>KERSEN</span>
          <strong>2027</strong>
          <span>JACKPOT</span>
        </div>
        <div className="reels">
          {reels.map((symbol, index) => (
            <div className="reel" key={index} data-spinning={stopped[index] ? "false" : "true"}>
              <div className="reel-strip">
                {(stopped[index] ? [symbol] : strips[index]).map((item, itemIndex) => (
                  <span key={`${index}-${itemIndex}`}>{item}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <button className="spin-btn" type="button" onClick={spin} disabled={spinning}>
          {spinning ? "De rollen draaien…" : "Draai voor 2027"}
        </button>
        <button className="lever" type="button" onClick={spin} disabled={spinning} aria-label="Haal de hendel over">
          <span />
        </button>
      </div>

      {result ? (
        <div className="win-banner" role="status">
          <p className="kicker">{JACKPOT_COPY[result].symbols.join(" ")}</p>
          <h3>{JACKPOT_COPY[result].title}</h3>
          <p>{JACKPOT_COPY[result].line}</p>
        </div>
      ) : null}

      {result ? (
        <p className="bridge">
          Leuk om 2027 meteen met een jackpot te beginnen — maar echte winst komt niet uit een fruitautomaat.
          Wil je het verschil maken, dan ga je aan de slag moeten met AI.
        </p>
      ) : null}

      {burst > 0 ? <Confetti key={burst} /> : null}
    </section>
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
            background: bit % 3 === 0 ? "#c6a15b" : bit % 3 === 1 ? "#b4233a" : "#f3e6c4",
          }}
        />
      ))}
    </div>
  );
}
