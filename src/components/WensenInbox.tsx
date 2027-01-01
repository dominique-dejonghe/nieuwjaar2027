"use client";

import { useEffect, useState } from "react";

type InboxWish = {
  id: string;
  naam: string;
  wens: string;
  email: string | null;
  voorspelling: string | null;
  publiek: boolean;
  created_at: string;
};

export function WensenInbox() {
  const [key, setKey] = useState("");
  const [wishes, setWishes] = useState<InboxWish[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadInbox() {
    const response = await fetch("/api/wensen/inbox");
    const data = (await response.json()) as { wishes?: InboxWish[]; error?: string };
    if (!response.ok) {
      setWishes(null);
      if (response.status !== 401) setError(data.error || "De inbox is niet bereikbaar.");
      return;
    }
    setError("");
    setWishes(data.wishes ?? []);
  }

  useEffect(() => {
    void loadInbox();
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/wensen/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Aanmelden lukte niet.");
      setKey("");
      await loadInbox();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Aanmelden lukte niet.");
    } finally {
      setBusy(false);
    }
  }

  async function hideWish(id: string) {
    setBusy(true);
    try {
      const response = await fetch("/api/wensen/hide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error("Van de muur halen lukte niet.");
      await loadInbox();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Van de muur halen lukte niet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page inbox-page">
      <p className="kicker">Privé</p>
      <h1>Wensen voor Dominique</h1>
      {wishes === null ? (
        <form className="wish-form" onSubmit={login}>
          <p className="lede">Deze inbox is alleen voor mij. Gewone bezoekers zien ze niet.</p>
          <label htmlFor="admin-key">Sleutel</label>
          <input
            id="admin-key"
            type="password"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            autoComplete="current-password"
            required
          />
          <button className="primary" type="submit" disabled={busy}>
            Open de inbox
          </button>
          {error ? <p className="fine error">{error}</p> : null}
        </form>
      ) : (
        <div className="inbox-list">
          <p className="lede">{wishes.length} wensen, nieuwste eerst.</p>
          {wishes.map((wish) => (
            <article className="inbox-card" key={wish.id}>
              <p className="kicker">
                {formatDate(wish.created_at)} · {wish.publiek ? "Op de muur" : "Privé"}
              </p>
              <h2>{wish.naam}</h2>
              <p>{wish.wens}</p>
              {wish.voorspelling ? <p className="fine">Voorspelling: {wish.voorspelling}</p> : null}
              {wish.email ? <p className="fine">{wish.email}</p> : null}
              {wish.publiek ? (
                <button className="text-toggle" type="button" onClick={() => hideWish(wish.id)} disabled={busy}>
                  Haal van de muur
                </button>
              ) : null}
            </article>
          ))}
          {error ? <p className="fine error">{error}</p> : null}
        </div>
      )}
    </main>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("nl-BE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
