"use client";

import { useMemo, useState } from "react";
import { JACKPOT_COPY, JACKPOTS, type Jackpot, type ReelSymbol } from "@/lib/campaign";
import { ReelIcon } from "./ReelSymbols";

const FILLERS: ReelSymbol[] = ["lemon", "bell", "star", "bolt", "coin", "cherries"];
const REEL_IDLE: ReelSymbol[] = ["cherries", "cherries", "star"];

export function SlotMachine({
  onJackpot,
}: {
  onJackpot: (jackpot: Jackpot) => void;
}) {
  const [spinning, setSpinning] = useState(false);
  const [pulled, setPulled] = useState(false);
  const [stopped, setStopped] = useState([true, true, true]);
  const [reels, setReels] = useState<ReelSymbol[]>(REEL_IDLE);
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
    setPulled(true);
    window.setTimeout(() => setPulled(false), 480);
    setResult(null);
    setSpinning(true);
    setStopped([false, false, false]);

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

      <div className="machine" data-spinning={spinning ? "true" : "false"}>
        <div className="machine-top">
          <span>Kersen</span>
          <strong>2027</strong>
          <span>Jackpot</span>
        </div>
        <div className="reel-bay">
          <div className="reels">
            {reels.map((symbol, index) => (
              <div className="reel" key={index} data-spinning={stopped[index] ? "false" : "true"}>
                <div className="reel-strip">
                  {(stopped[index] ? [symbol] : strips[index]).map((item, itemIndex) => (
                    <span key={`${index}-${itemIndex}`}>
                      <ReelIcon symbol={item} />
                    </span>
                  ))}
                </div>
                <i className="reel-glass" aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>
        <div className="machine-deck">
          <span />
          <span />
          <span />
          <span />
          <i />
        </div>
        <button className="spin-btn" type="button" onClick={spin} disabled={spinning}>
          {spinning ? "De rollen draaien…" : "Draai voor 2027"}
        </button>
        <button
          className="lever"
          type="button"
          onClick={spin}
          disabled={spinning}
          data-pulled={pulled ? "true" : "false"}
          aria-label="Haal de hendel over"
        >
          <span className="lever-arm">
            <span className="lever-knob" />
          </span>
          <span className="lever-base" />
        </button>
      </div>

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
            background: bit % 3 === 0 ? "#d4a84f" : bit % 3 === 1 ? "#c81d25" : "#f1d287",
          }}
        />
      ))}
    </div>
  );
}
