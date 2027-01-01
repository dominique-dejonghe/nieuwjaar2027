"use client";

import { useState } from "react";
import { cleanName } from "@/lib/campaign";
import { playCoinDrop, unlockSlotAudio } from "@/lib/slotSounds";

export function WishForm({
  initialName,
  initialEmail,
  onCoin,
  onSaved,
}: {
  initialName: string;
  initialEmail: string;
  onCoin: () => void;
  onSaved: () => void;
}) {
  const [naam, setNaam] = useState(initialName);
  const [wens, setWens] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [voorspelling, setVoorspelling] = useState("");
  const [publiek, setPubliek] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    unlockSlotAudio();
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          naam: cleanName(naam),
          wens,
          email,
          voorspelling,
          publiek,
          website,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) throw new Error(data.error || "De wens geraakte niet binnen.");
      playCoinDrop();
      onCoin();
      window.setTimeout(() => {
        setThanks(true);
        onSaved();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "De wens geraakte niet binnen.");
    } finally {
      setBusy(false);
    }
  }

  if (thanks) {
    return (
      <section className="wish-thanks" aria-live="polite">
        <p className="kicker">Wens ontvangen</p>
        <h2>Dank je. Ik lees ze zelf.</h2>
        <p className="lede">Je muntje zit in de automaat. Als je het vinkje zette, hangt je wens ook op de muur.</p>
      </section>
    );
  }

  return (
    <section className="wish-form-wrap" aria-labelledby="wish-title">
      <p className="kicker">Wens terug</p>
      <h2 id="wish-title">Schrijf een nieuwjaarswens voor mij</h2>
      <p className="lede">Na je jackpot mag je iets terugzeggen. Standaard blijft je wens privé. Alleen ik lees ze.</p>
      <form className="wish-form" onSubmit={submit}>
        <label htmlFor="wish-name">Je naam</label>
        <input
          id="wish-name"
          value={naam}
          onChange={(event) => setNaam(event.target.value)}
          maxLength={40}
          autoComplete="given-name"
          required
        />
        <label htmlFor="wish-text">Je wens</label>
        <textarea
          id="wish-text"
          value={wens}
          onChange={(event) => setWens(event.target.value)}
          maxLength={500}
          rows={5}
          required
        />
        <p className="fine">{wens.length}/500</p>
        <label htmlFor="wish-email">E-mail, als je wilt dat ik kan antwoorden</label>
        <input
          id="wish-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <label htmlFor="wish-prediction">Een korte voorspelling voor mijn 2027, als je zin hebt</label>
        <textarea
          id="wish-prediction"
          value={voorspelling}
          onChange={(event) => setVoorspelling(event.target.value)}
          maxLength={280}
          rows={3}
        />
        <label className="check">
          <input type="checkbox" checked={publiek} onChange={(event) => setPubliek(event.target.checked)} />
          <span>Mijn wens mag op de wensenmuur. Anders blijft ze privé.</span>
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
        <button className="primary" type="submit" disabled={busy}>
          {busy ? "Het muntje valt…" : "Steek mijn wens in de automaat"}
        </button>
        {error ? <p className="fine error">{error}</p> : null}
      </form>
    </section>
  );
}
