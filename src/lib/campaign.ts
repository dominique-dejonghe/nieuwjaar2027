export const GROEPEN = ["vrienden", "kennissen", "zakelijk"] as const;
export const JACKPOTS = ["grote", "versneller", "doorbraak"] as const;
export const FOCUSSEN = ["tijd", "job", "project", "rust"] as const;
export const HOUDINGEN = ["nieuw", "geprobeerd", "dagelijks"] as const;

export type Groep = (typeof GROEPEN)[number];
export type Jackpot = (typeof JACKPOTS)[number];
export type Focus = (typeof FOCUSSEN)[number];
export type Houding = (typeof HOUDINGEN)[number];

export const REEL_SYMBOLS = ["cherries", "star", "bolt", "lemon", "bell", "coin"] as const;
export type ReelSymbol = (typeof REEL_SYMBOLS)[number];

export const JACKPOT_COPY: Record<
  Jackpot,
  { symbols: [ReelSymbol, ReelSymbol, ReelSymbol]; title: string; line: string }
> = {
  grote: {
    symbols: ["cherries", "cherries", "cherries"],
    title: "Grote 2027-Jackpot",
    line: "Volle bak! 2027 wordt het jaar waarin jij het verschil maakt.",
  },
  versneller: {
    symbols: ["cherries", "cherries", "star"],
    title: "AI-Versneller Jackpot",
    line: "Twee kersen en een duw in de rug: met AI win je elke week uren terug.",
  },
  doorbraak: {
    symbols: ["cherries", "cherries", "bolt"],
    title: "Doorbraak-Jackpot",
    line: "Snelle start: één slimme gewoonte met Grok Bot zet heel 2027 in beweging.",
  },
};

export const FOCUS_LABEL: Record<Focus, string> = {
  tijd: "Tijd winnen",
  job: "Sterker in mijn job",
  project: "Eigen project",
  rust: "Rust & balans",
};

export const HOUDING_LABEL: Record<Houding, string> = {
  nieuw: "Nog niet mee bezig",
  geprobeerd: "Wat geprobeerd",
  dagelijks: "Gebruik het dagelijks",
};

export function isGroep(value: string): value is Groep {
  return (GROEPEN as readonly string[]).includes(value);
}
export function isJackpot(value: string): value is Jackpot {
  return (JACKPOTS as readonly string[]).includes(value);
}
export function isFocus(value: string): value is Focus {
  return (FOCUSSEN as readonly string[]).includes(value);
}
export function isHouding(value: string): value is Houding {
  return (HOUDINGEN as readonly string[]).includes(value);
}

export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} '\-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
}

export function cleanEmail(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().slice(0, 120);
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function firstSentences(text: string, count = 2): string {
  const parts = text.match(/[^.!?]+[.!?]+/g);
  if (!parts || parts.length === 0) return text.trim();
  return parts
    .slice(0, count)
    .map((part) => part.trim())
    .join(" ");
}
