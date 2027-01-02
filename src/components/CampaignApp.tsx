"use client";

import { useState } from "react";
import { cleanName, type Groep, type Jackpot } from "@/lib/campaign";
import { SlotMachine } from "./SlotMachine";

const GROEP_LINE: Record<Groep | "", string> = {
  "": "Ik wilde je dit jaar iets persoonlijkers sturen dan een standaardkaart.",
  vrienden: "Je kent me: ik stuur zelden iets dat klinkt als een nieuwsbrief.",
  kennissen: "We kennen elkaar, en ik wilde je dit jaar iets persoonlijkers sturen.",
  zakelijk: "We kennen elkaar van het werk, en ik wilde je toch iets persoonlijkers sturen.",
};

export function CampaignApp({
  initialName,
  initialGroep,
}: {
  initialName: string;
  initialGroep: Groep | "";
}) {
  const [naam, setNaam] = useState(initialName);
  const [draftName, setDraftName] = useState(initialName);
  const [, setJackpot] = useState<Jackpot | "">("");

  const greeting = naam ? `Geen standaard nieuwjaarskaart dit jaar, ${naam}` : "Geen standaard nieuwjaarskaart dit jaar";

  return (
    <main className="page">
      <header className="hero">
        <div className="hero-copy">
          <p className="kicker">Eindejaar 2026 · Nieuwjaar 2027</p>
          <h1>{greeting}</h1>
          <p className="lede">
            {GROEP_LINE[initialGroep]} Draai de kersenautomaat. Iedereen wint, en daarna lees je mijn wens
            voor jou.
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

      <SlotMachine naam={naam} onJackpot={setJackpot} />

      <footer className="footer">
        <p>Dominique Dejonghe · nieuwjaar 2027</p>
      </footer>
    </main>
  );
}
