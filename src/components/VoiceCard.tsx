"use client";

import { useEffect, useRef, useState } from "react";

type VoiceState = {
  transcript: string;
  cacheKey: string;
  audio: boolean;
  source: string;
};

export function VoiceCard({
  naam,
  groep,
  jackpot,
}: {
  naam: string;
  groep: string;
  jackpot: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voice, setVoice] = useState<VoiceState | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [openText, setOpenText] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setVoice(null);
    setPlaying(false);
    setProgress(0);
    setOpenText(false);
    audioRef.current?.pause();
  }, [naam, groep, jackpot]);

  async function loadVoice(): Promise<VoiceState> {
    if (voice) return voice;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/voice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ naam, groep, jackpot }),
      });
      const data = (await response.json()) as VoiceState & { error?: string };
      if (!response.ok) throw new Error(data.error || "De boodschap lukte niet.");
      setVoice(data);
      return data;
    } finally {
      setLoading(false);
    }
  }

  async function toggle() {
    try {
      if (playing) {
        audioRef.current?.pause();
        window.speechSynthesis?.cancel();
        setPlaying(false);
        return;
      }
      const current = await loadVoice();
      if (current.audio) {
        const audio = audioRef.current;
        if (!audio) return;
        if (!audio.src) audio.src = `/api/voice/audio?key=${current.cacheKey}`;
        await audio.play();
        setPlaying(true);
        return;
      }
      setOpenText(true);
      speak(current.transcript);
    } catch (err) {
      setError(err instanceof Error ? err.message : "De boodschap lukte niet.");
    }
  }

  async function toggleText() {
    try {
      if (!voice) await loadVoice();
      setOpenText((value) => !value);
    } catch (err) {
      setError(err instanceof Error ? err.message : "De boodschap lukte niet.");
    }
  }

  function speak(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "nl-BE";
    utterance.rate = 0.96;
    const voices = window.speechSynthesis.getVoices();
    const dutch = voices.find((item) => item.lang.toLowerCase().startsWith("nl"));
    if (dutch) utterance.voice = dutch;
    utterance.onend = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section className="voice-card" aria-labelledby="voice-title">
      <div className="voice-head">
        <img className="voice-portrait" src="/dominique.png" alt="" width={72} height={72} />
        <div>
          <p className="kicker">Persoonlijke boodschap</p>
          <h2 id="voice-title">Luister naar Dominique&apos;s persoonlijke boodschap voor jou</h2>
        </div>
      </div>
      <div className="voice-row">
        <button className="play-btn" type="button" onClick={toggle} disabled={loading} aria-pressed={playing}>
          <span className="play-icon" aria-hidden="true">
            {playing ? "❚❚" : "▶"}
          </span>
          <span>{loading ? "Even geduld" : playing ? "Pauze" : "Speel af"}</span>
        </button>
        <div className="wave" aria-hidden="true" data-playing={playing ? "true" : "false"}>
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} style={{ animationDelay: `${index * 70}ms` }} />
          ))}
        </div>
      </div>
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          if (!audio.duration) return;
          setProgress((audio.currentTime / audio.duration) * 100);
        }}
        onEnded={() => {
          setPlaying(false);
          setProgress(100);
        }}
      />
      <button className="text-toggle" type="button" onClick={toggleText} disabled={loading}>
        {openText ? "Verberg de tekst" : "Lees de tekst"}
      </button>
      {openText && voice ? <p className="voice-text">{voice.transcript}</p> : null}
      {voice && !voice.audio ? (
        <p className="fine">
          De studio-stem volgt zodra de ElevenLabs-sleutel gezet is. Tot dan lees je de tekst, of hoor je een
          browservoorbeeld.
        </p>
      ) : null}
      {error ? <p className="fine error">{error}</p> : null}
    </section>
  );
}
