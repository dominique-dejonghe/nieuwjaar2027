"use client";

import { useMemo, useState } from "react";
import {
  FOCUS_LABEL,
  FOCUSSEN,
  HOUDING_LABEL,
  HOUDINGEN,
  cleanName,
  type Focus,
  type Groep,
  type Houding,
  type Jackpot,
} from "@/lib/campaign";
import { SlotMachine } from "./SlotMachine";
import { VoiceCard } from "./VoiceCard";
import { WishForm } from "./WishForm";
import { WishesWall } from "./WishesWall";

const GROEP_LINE: Record<Groep | "", string> = {
  "": "Ik wilde je dit jaar iets persoonlijkers sturen dan een standaardkaart.",
  vrienden: "Je kent me: ik stuur zelden iets dat klinkt als een nieuwsbrief.",
  kennissen: "We kennen elkaar, en ik wilde je dit jaar iets persoonlijkers sturen.",
  zakelijk: "We kennen elkaar van het werk, en ik wilde je toch iets persoonlijkers sturen.",
};

export function CampaignApp({
  initialName,
  initialGroep,
  initialEmail,
}: {
  initialName: string;
  initialGroep: Groep | "";
  initialEmail: string;
}) {
  const [naam, setNaam] = useState(initialName);
  const [draftName, setDraftName] = useState(initialName);
  const [jackpot, setJackpot] = useState<Jackpot | "">("");
  const [focus, setFocus] = useState<Focus | "">("");
  const [houding, setHouding] = useState<Houding | "">("");
  const [full, setFull] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [coinDrop, setCoinDrop] = useState(false);
  const [wallKey, setWallKey] = useState(0);

  const displayName = naam || "daar";
  const greeting = naam ? `Geen standaard nieuwjaarskaart dit jaar, ${naam}` : "Geen standaard nieuwjaarskaart dit jaar";
  const blocks = useMemo(() => parseBody(full), [full]);

  async function askPrediction() {
    if (!jackpot || !focus || !houding) {
      setError("Kies eerst je jackpot, je focus en hoe je het jaar ingaat.");
      return;
    }
    setBusy("prediction");
    setError("");
    try {
      const response = await fetch("/api/prediction", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ naam, groep: initialGroep, jackpot, focus, houding }),
      });
      const data = (await response.json()) as { body?: string; error?: string };
      if (!response.ok || !data.body) throw new Error(data.error || "De voorspelling lukte niet.");
      setFull(data.body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "De voorspelling lukte niet.");
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="page">
      <header className="hero">
        <div className="hero-copy">
          <p className="kicker">Eindejaar 2026 · Nieuwjaar 2027</p>
          <h1>{greeting}</h1>
          <p className="lede">
            {GROEP_LINE[initialGroep]} Ik wens je een jaar met goesting, goeie mensen en een beetje geluk.
            Draai gerust de automaat, en laat daarna een wens achter als je wilt.
          </p>
          {!initialName ? (
            <form
              className="name-form"
              onSubmit={(event) => {
                event.preventDefault();
                setNaam(cleanName(draftName));
              }}
            >
              <label htmlFor="naam">Hoe mag ik je aanspreken?</label>
              <div className="name-row">
                <input
                  id="naam"
                  value={draftName}
                  onChange={(event) => setDraftName(event.target.value)}
                  maxLength={40}
                  autoComplete="given-name"
                />
                <button type="submit">Zo aanspreken</button>
              </div>
            </form>
          ) : null}
        </div>
        <figure className="portrait">
          <span className="portrait-ring">
            <img src="/dominique.png" alt="Dominique Dejonghe" width={280} height={280} />
          </span>
          <figcaption>Dominique Dejonghe</figcaption>
        </figure>
      </header>

      <VoiceCard naam={naam} groep={initialGroep} jackpot={jackpot} />

      <SlotMachine onJackpot={setJackpot} coinDrop={coinDrop} />

      {jackpot ? (
        <WishForm
          initialName={naam}
          initialEmail={initialEmail}
          onCoin={() => {
            setCoinDrop(false);
            window.setTimeout(() => setCoinDrop(true), 20);
          }}
          onSaved={() => setWallKey((value) => value + 1)}
        />
      ) : null}

      <section className="soleil" aria-labelledby="soleil-title">
        <div className="soleil-head">
          <img className="soleil-portrait" src="/dominique.png" alt="" width={64} height={64} />
          <div>
            <p className="kicker">Madame Soleil 2.0</p>
            <h2 id="soleil-title">Jouw persoonlijke 2027-voorspelling</h2>
          </div>
        </div>
        <p className="lede">
          {displayName === "daar" ? "Kies" : `${displayName}, kies`} waar jij in 2027 zin in hebt, en hoe je
          het jaar nu al ingaat.
        </p>

        <fieldset>
          <legend>Waar wil je naartoe in 2027?</legend>
          <div className="choices">
            {FOCUSSEN.map((item) => (
              <button
                key={item}
                type="button"
                className={focus === item ? "choice selected" : "choice"}
                onClick={() => setFocus(item)}
              >
                {FOCUS_LABEL[item]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Hoe sta je er nu voor?</legend>
          <div className="choices">
            {HOUDINGEN.map((item) => (
              <button
                key={item}
                type="button"
                className={houding === item ? "choice selected" : "choice"}
                onClick={() => setHouding(item)}
              >
                {HOUDING_LABEL[item]}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          className="primary"
          type="button"
          onClick={askPrediction}
          disabled={!jackpot || !focus || !houding || busy === "prediction"}
        >
          {busy === "prediction" ? "De bol wordt warm…" : "Toon mijn voorspelling"}
        </button>
        {!jackpot ? <p className="fine">Draai eerst de kersenautomaat. De bol kijkt mee naar je jackpot.</p> : null}

        {blocks.length > 0 ? (
          <div className="prediction">
            {blocks.map((block) => (
              <article key={block.title}>
                <h3>{block.title}</h3>
                <p>{block.text}</p>
              </article>
            ))}
          </div>
        ) : null}

        {error ? <p className="fine error">{error}</p> : null}
      </section>

      <WishesWall refreshKey={wallKey} />

      <footer className="footer">
        <p>Dominique Dejonghe · nieuwjaar 2027</p>
      </footer>
    </main>
  );
}

function parseBody(body: string): { title: string; text: string }[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((chunk) => {
      const [title, ...rest] = chunk.split("\n");
      return { title: title.trim(), text: rest.join(" ").trim() };
    })
    .filter((block) => block.title && block.text);
}
