import {
  cleanName,
  firstSentences,
  isFocus,
  isGroep,
  isHouding,
  isJackpot,
  type Focus,
  type Groep,
  type Houding,
  type Jackpot,
  wordCount,
} from "./campaign";

const JACKPOT_OPEN: Record<Jackpot, string> = {
  grote:
    "De glazen bol ziet drie kersen op een rij. 2027 begint voor jou met een volle bak geluk, als je zelf de hendel durft over te halen.",
  versneller:
    "De glazen bol ziet twee kersen en een ster die blijft hangen. Er komt een licht jaar aan, op voorwaarde dat je de mooie momenten ook echt vastpakt.",
  doorbraak:
    "De glazen bol ziet twee kersen en een vonk. Eén klein voornemen kan heel 2027 in beweging zetten, stiller dan je denkt en dichterbij dan je vreest.",
};

const FOCUS_BODY: Record<Focus, Record<Houding, string>> = {
  tijd: {
    nieuw:
      "Jij wilt tijd voor wat telt, en het jaar voelt nog open. Dat is geen achterstand. Het is ruimte. In 2027 win je geen magie, wel avonden die weer van jou zijn. Kies één ding dat je te lang hebt uitgesteld, en geef het een vaste plek.",
    geprobeerd:
      "Je hebt al wat tijd teruggepakt, en je wilt dat het blijft. In 2027 maakt het verschil wie van losse goede voornemens een gewoonte maakt. Niet alles tegelijk. Wel één moment in de week dat je bewust vrijhoudt voor wat je graag doet.",
    dagelijks:
      "Je bent al goed bezig, en toch lekt er nog tijd weg naar dingen die niet tellen. In 2027 win je uren door vaker nee te zeggen tegen wat je leegmaakt. Jij kiest wat blijft. De rest mag wachten.",
  },
  job: {
    nieuw:
      "Je wilt werk met goesting, en dat gevoel is nog zoek. In 2027 wordt het verschil zichtbaar tussen blijven doen wat moet en opnieuw kiezen wat je energie geeft. Een klein gesprek of een nieuwe taak kan al genoeg zijn om het jaar anders te laten smaken.",
    geprobeerd:
      "Je hebt al eens gevoeld hoe werk lichter wordt als het klopt, en daarna gleed het weer weg. In 2027 loont het om één ding vast te houden: een project, een ritme, of een collega met wie het goed werken is.",
    dagelijks:
      "Je werkt al met goesting, dus de volgende stap is niet harder. Het is bewaren wat goed zit, en op tijd stoppen voor het jaar je opbrandt. Jij blijft de maat van je eigen dagen.",
  },
  project: {
    nieuw:
      "Je hebt iets eigens in gedachten, en het voelt nog als iets voor later. In 2027 is later een slechte schuilplaats. Schrijf op wat het moet worden, kies één eerste stap, en doe die terwijl het nog klein is.",
    geprobeerd:
      "Je eigen ding heeft al eens een begin gekregen, en daarna bleef het liggen. In 2027 win je door het weer op tafel te leggen. Niet perfect. Wel opnieuw. Een uur per week is al een project.",
    dagelijks:
      "Je bent al bezig met iets van jezelf, en dat verdient meer dan losse avonden. In 2027 maakt een vast moment het verschil. Jij houdt de smaak. Het ritme houdt het levend.",
  },
  rust: {
    nieuw:
      "Je zoekt rust, en het nieuwe jaar klinkt misschien alweer als drukte. In 2027 kan het omgekeerd. Als je één zorg eerder neerlegt, blijft er ruimte over voor wat je zelf wilt. Geen extra lawaai. Wel minder open eindjes.",
    geprobeerd:
      "Je hebt rust al eens geprobeerd, en het voelde soms als nog een taak. In 2027 wordt rust het resultaat van minder vasthouden. Een avond zonder plannen is geen luiheid. Het is onderhoud.",
    dagelijks:
      "Je bewaakt je rust al, en toch blijft je hoofd soms vol. In 2027 helpt het om de dag vroeger af te sluiten. Jij houdt de koers. De avond mag van jou blijven.",
  },
};

const WEEK_ONE: Record<Focus, Record<Houding, string>> = {
  tijd: {
    nieuw: "Kies één avond deze week zonder verplichtingen, en hou die vrij alsof het een afspraak is.",
    geprobeerd: "Zet één vast moment in je agenda voor iets dat je graag doet, en laat het niet wegduwen.",
    dagelijks: "Schrap één ding dat je uit gewoonte blijft doen, en kijk vrijdag of de week lichter werd.",
  },
  job: {
    nieuw: "Schrijf op wat je werk dit jaar aangenamer zou maken, en deel één zin daarvan met iemand die je vertrouwt.",
    geprobeerd: "Kies één taak die je energie geeft, en geef die deze week voorrang.",
    dagelijks: "Stop één keer op tijd, ook als er nog iets blijft liggen.",
  },
  project: {
    nieuw: "Schrijf in vijf zinnen wat je eigen ding moet worden, en doe deze week de kleinste eerste stap.",
    geprobeerd: "Leg je project deze week opnieuw op tafel, en werk alleen aan de eerste open stap.",
    dagelijks: "Geef je project een vast uur, en hou je aan dat uur.",
  },
  rust: {
    nieuw: "Kies één zorg die je 's avonds meedraagt, schrijf ze op, en laat de rest tot morgen.",
    geprobeerd: "Plan één leeg moment deze week, zonder telefoon en zonder inhaalwerk.",
    dagelijks: "Spreek met jezelf af dat de avond na een bepaald uur van jou is.",
  },
};

const GROEP_CLOSE: Record<Groep, string> = {
  vrienden: "Ik zeg dit als iemand die je graag ziet: begin klein, maar begin.",
  kennissen: "Geen grote belofte. Wel een warme wens om het jaar zacht te beginnen.",
  zakelijk: "We kennen elkaar van het werk, en toch wens ik je vooral een jaar met goesting.",
};

export type PredictionInput = {
  naam?: string;
  groep?: string;
  jackpot?: string;
  focus?: string;
  houding?: string;
};

export type PredictionText = {
  teaser: string;
  body: string;
  blocks: { title: string; text: string }[];
};

const BLOCK_TITLES = [
  "Wat de glazen bol ziet",
  "Waar 2027 voor jou over kan gaan",
  "Een kleine stap in de eerste week",
] as const;

export function composePrediction(input: PredictionInput): PredictionText {
  const naam = cleanName(input.naam) || "vriend";
  const groep = input.groep && isGroep(input.groep) ? input.groep : "kennissen";
  const jackpot = input.jackpot && isJackpot(input.jackpot) ? input.jackpot : "grote";
  const focus = input.focus && isFocus(input.focus) ? input.focus : "tijd";
  const houding = input.houding && isHouding(input.houding) ? input.houding : "nieuw";

  const blocks = [
    {
      title: BLOCK_TITLES[0],
      text: `${naam}, ${JACKPOT_OPEN[jackpot].charAt(0).toLowerCase()}${JACKPOT_OPEN[jackpot].slice(1)}`,
    },
    {
      title: BLOCK_TITLES[1],
      text: FOCUS_BODY[focus][houding],
    },
    {
      title: BLOCK_TITLES[2],
      text: `${WEEK_ONE[focus][houding]} ${GROEP_CLOSE[groep]}`,
    },
  ];

  let body = blocks.map((block) => `${block.title}\n${block.text}`).join("\n\n");
  if (wordCount(blocks.map((block) => block.text).join(" ")) < 120) {
    blocks[1] = {
      ...blocks[1],
      text: `${blocks[1].text} Een goed jaar begint zelden met een groot plan. Het begint met één ding dat je echt wilt doen, en met mensen die je daarin graag ziet.`,
    };
    body = blocks.map((block) => `${block.title}\n${block.text}`).join("\n\n");
  }

  return {
    teaser: firstSentences(blocks[0].text, 2),
    body,
    blocks,
  };
}

export async function enrichPrediction(
  base: PredictionText,
  input: PredictionInput,
): Promise<PredictionText> {
  const xai = process.env.XAI_API_KEY?.trim() ?? "";
  const openai = process.env.OPENAI_API_KEY?.trim() ?? "";
  if (!xai && !openai) return base;

  const naam = cleanName(input.naam) || "vriend";
  const prompt = `Herschrijf deze Vlaamse 2027-voorspelling. Houd dezelfde drie bloktitels. Tussen 120 en 150 woorden in de lopende tekst. Warm, vriendschappelijk, geen verkooptaal. Gebruik de naam ${naam}. Behoud de inhoud.
${base.body}`;

  try {
    const endpoint = xai ? "https://api.x.ai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
    const key = xai || openai;
    const model = xai ? "grok-3-mini" : "gpt-4o-mini";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content:
              "Je schrijft in natuurlijk Vlaams Nederlands. Geen emoji. Geen uitroeptekens-spam. Lever alleen de drie blokken.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!response.ok) return base;
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content?.trim() ?? "";
    if (!content) return base;
    const parsed = parseBlocks(content);
    if (!parsed) return base;
    const words = wordCount(parsed.map((block) => block.text).join(" "));
    if (words < 100 || words > 180) return base;
    return {
      teaser: firstSentences(parsed[0].text, 2),
      body: parsed.map((block) => `${block.title}\n${block.text}`).join("\n\n"),
      blocks: parsed,
    };
  } catch {
    return base;
  }
}

function parseBlocks(content: string): { title: string; text: string }[] | null {
  const blocks: { title: string; text: string }[] = [];
  for (let i = 0; i < BLOCK_TITLES.length; i += 1) {
    const start = content.indexOf(BLOCK_TITLES[i]);
    if (start < 0) return null;
    const from = start + BLOCK_TITLES[i].length;
    const next = i < BLOCK_TITLES.length - 1 ? content.indexOf(BLOCK_TITLES[i + 1], from) : content.length;
    const text = content.slice(from, next < 0 ? content.length : next).replace(/^[:\s]+/, "").trim();
    if (!text) return null;
    blocks.push({ title: BLOCK_TITLES[i], text });
  }
  return blocks;
}
