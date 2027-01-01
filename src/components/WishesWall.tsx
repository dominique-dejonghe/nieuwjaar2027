"use client";

import { useEffect, useState } from "react";

type PublicWish = {
  id: string;
  naam: string;
  wens: string;
  created_at: string;
};

export function WishesWall({ refreshKey }: { refreshKey: number }) {
  const [wishes, setWishes] = useState<PublicWish[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/wishes")
      .then((response) => response.json())
      .then((data: { wishes?: PublicWish[] }) => {
        if (!cancelled) setWishes(data.wishes ?? []);
      })
      .catch(() => {
        if (!cancelled) setWishes([]);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <section className="wishes-wall" aria-labelledby="wishes-title">
      <p className="kicker">Wensenmuur</p>
      <h2 id="wishes-title">Wensen die gedeeld mogen worden</h2>
      <p className="lede">Alleen wensen waarvan de schrijver het vinkje zette, hangen hier. De rest blijft bij mij.</p>
      {wishes.length === 0 ? (
        <p className="fine">Nog geen publieke wensen. De eerste mag van jou zijn.</p>
      ) : (
        <div className="wish-cards">
          {wishes.map((wish) => (
            <article className="wish-card" key={wish.id}>
              <p className="wish-name">{wish.naam}</p>
              <p>{wish.wens}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
