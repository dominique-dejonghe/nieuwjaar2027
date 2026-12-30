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

const GROEP_LINE: Record<Groep | "", string> = {
  "": "Ik wilde je dit jaar iets persoonlijkers sturen dan een standaardkaart.",
  vrienden: "Je kent me: ik stuur zelden iets dat klinkt als een nieuwsbrief.",
  kennissen: "We kennen elkaar, en ik wilde je dit jaar iets persoonlijkers sturen.",
  zakelijk: "Geen standaard eindejaarsmail. Wel een oprechte wens, en een uitnodiging.",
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
  const [predictionId, setPredictionId] = useState("");
  const [teaser, setTeaser] = useState("");
  const [full, setFull] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [optIn, setOptIn] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [website, setWebsite] = useState("");

  const displayName = naam || "daar";
  const greeting = naam ? `Geen standaard nieuwjaarskaart dit jaar, ${naam}` : "Geen standaard nieuwjaarskaart dit jaar";

  const blocks = useMemo(() => parseBody(full), [full]);

  async function askPrediction() {
    if (!jackpot || !focus || !houding) {
      setError("Kies eerst je jackpot, je focus en je AI-houding.");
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
      const data = (await response.json()) as { id?: string; teaser?: string; error?: string };
      if (!response.ok || !data.id || !data.teaser) throw new Error(data.error || "De voorspelling lukte niet.");
      setPredictionId(data.id);
      setTeaser(data.teaser);
      setFull("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "De voorspelling lukte niet.");
    } finally {
      setBusy("");
    }
  }

  async function unlock(event: React.FormEvent) {
    event.preventDefault();
    setBusy("lead");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          optIn,
          predictionId,
          naam,
          groep: initialGroep,
          jackpot,
          focus,
          houding,
          website,
        }),
      });
      const data = (await response.json()) as { body?: string; error?: string };
      if (!response.ok || !data.body) throw new Error(data.error || "Inschrijven lukte niet.");
      setFull(data.body);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Inschrijven lukte niet.");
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
            {GROEP_LINE[initialGroep]} Iedereen die met AI aan de slag gaat, wint. In 2027 wil ik zoveel
            mogelijk mensen leren werken met AI, want dit maakt het verschil — en Grok Bot is daar de ideale
            partner voor.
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

      <SlotMachine onJackpot={setJackpot} />

      <section className="soleil" aria-labelledby="soleil-title">
        <div className="soleil-head">
          <img className="soleil-portrait" src="/dominique.png" alt="" width={64} height={64} />
          <div>
            <p className="kicker">Madame Soleil 2.0</p>
            <h2 id="soleil-title">Jouw persoonlijke 2027-voorspelling</h2>
          </div>
        </div>
        <p className="lede">
          {displayName === "daar" ? "Kies" : `${displayName}, kies`} waar jij in 2027 het verschil wilt maken,
          en hoe dicht je vandaag al bij AI staat.
        </p>

        <fieldset>
          <legend>Focus voor 2027</legend>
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
          <legend>Huidige AI-houding</legend>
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

        {teaser && !full ? (
          <div className="teaser">
            <p>{teaser}</p>
            {!full ? (
              <form className="lead-form" onSubmit={unlock}>
                <label htmlFor="email">Je e-mailadres opent de rest van de voorspelling</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
                <label className="check">
                  <input
                    type="checkbox"
                    checked={optIn}
                    required
                    onChange={(event) => setOptIn(event.target.checked)}
                  />
                  <span>
                    Ja, Dominique mag me deze voorspelling en een nuchtere nieuwjaarsopvolging mailen. Ik kan me
                    altijd uitschrijven.
                  </span>
                </label>
                <input
                  className="hp"
                  tabIndex={-1}
                  autoComplete="off"
                  name="website"
                  aria-hidden="true"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
                <button className="primary" type="submit" disabled={busy === "lead"}>
                  {busy === "lead" ? "Even openen…" : "Open de volledige voorspelling"}
                </button>
              </form>
            ) : null}
          </div>
        ) : null}

        {blocks.length > 0 ? (
          <div className="prediction">
            {blocks.map((block) => (
              <article key={block.title}>
                <h3>{block.title}</h3>
                <p>{block.text}</p>
              </article>
            ))}
            <aside className="bridge-card">
              <p className="kicker">Het echte werk achter de magie</p>
              <h3>Werk leren uitbesteden aan een AI-ploeg met Grok Bot — jij kiest de richting, je bots doen het werk.</h3>
              <a className="primary" href="https://ikgeloofinjou.be/">
                Doe de scan van 1 minuut
              </a>
              <p className="fine">
                Opstartpakket tijdelijk € 499 excl. btw tot en met 31 januari 2027 (daarna € 999 excl. btw).
              </p>
            </aside>
          </div>
        ) : null}

        {error ? <p className="fine error">{error}</p> : null}
      </section>

      <footer className="footer">
        <p>Dominique Dejonghe · ikgeloofinjou.be</p>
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
