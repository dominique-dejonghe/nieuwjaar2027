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
    "De glazen bol ziet drie kersen op een rij, en daarna geen toeval meer. 2027 wordt het jaar waarin jij het verschil maakt, als je zelf de hendel overhaalt.",
  versneller:
    "De glazen bol ziet twee kersen en een ster die blijft hangen. Met AI win je elke week uren terug, op voorwaarde dat je die uren ook echt terugpakt.",
  doorbraak:
    "De glazen bol ziet twee kersen en een vonk. Eén slimme gewoonte met Grok Bot zet heel 2027 in beweging, stiller dan je denkt en sneller dan je vreest.",
};

const FOCUS_BODY: Record<Focus, Record<Houding, string>> = {
  tijd: {
    nieuw:
      "Jij wilt tijd winnen, en je bent nog niet echt met AI bezig. Dat is geen achterstand, dat is een schone lei. Grok Bot kan in 2027 het saaie voorwerk doen: mails ordenen, een eerste versie schrijven, een lijst uitzoeken. Jij houdt de richting, de bot doet het herhaalwerk. Wie dat leert, wint geen magie. Die wint dinsdagnamiddagen terug.",
    geprobeerd:
      "Je hebt al wat met AI gespeeld, en je wilt vooral tijd winnen. In 2027 maakt het verschil wie van losse probeersels een vaste ploeg maakt. Grok Bot is daarvoor gemaakt: jij geeft de opdracht, de bots zoeken, schrijven en volgen op. Niet één slim antwoord, wel werk dat blijft liggen tot het klaar is.",
    dagelijks:
      "Je gebruikt AI al dagelijks, en toch lekt er nog tijd weg. In 2027 win je uren door werk uit te besteden aan een ploeg, in plaats van zelf elke vraag te blijven stellen. Grok Bot laat bots doorwerken terwijl jij iets anders doet. Jij kiest wat telt. Zij houden de rest in beweging.",
  },
  job: {
    nieuw:
      "Je wilt sterker staan in je job, en AI is nog geen gewoonte. In 2027 wordt dat verschil zichtbaar tussen wie meekijkt en wie het werk leert uitbesteden. Grok Bot is geen extra scherm om bij te houden. Het is een collega die voorbereidt, samenvat en opvolgt, zodat jij scherper in gesprekken zit.",
    geprobeerd:
      "Je hebt AI al eens laten meedenken over je job, en het bleef bij losse hulp. In 2027 wordt je voorsprong groter als je vaste opdrachten geeft: weekvoorbereiding, klantnota's, opvolging. Grok Bot kan die ploeg zijn. Jij blijft de vakman. De bots nemen het sleurwerk.",
    dagelijks:
      "Je gebruikt AI al elke dag in je job, dus de volgende stap is niet nog een tool. Het is leren delegeren. In 2027 maakt Grok Bot het verschil door werk zelf af te ronden: uitzoeken, schrijven, mailen, opvolgen. Jij blijft verantwoordelijk voor de richting en het oordeel.",
  },
  project: {
    nieuw:
      "Je hebt een eigen project in gedachten, en AI voelt nog als iets voor anderen. In 2027 is dat net het moment om te beginnen. Grok Bot kan een klein team zijn rond jouw idee: uitwerken, teksten, planning, opvolging. Jij hoeft geen techneut te worden. Je moet wel de eerste opdracht durven geven.",
    geprobeerd:
      "Je project heeft al eens een AI-antwoord gekregen, en daarna bleef het stilliggen. In 2027 win je door het werk te laten doorlopen. Grok Bot kan onderzoeken, schrijven en herinneren, ook als jij even weg bent. Jij kiest de volgende stap. De bots houden het project warm.",
    dagelijks:
      "Je gebruikt AI al dagelijks, en je eigen project verdient meer dan losse chats. In 2027 maakt Grok Bot het verschil door een ploeg te laten werken aan jouw idee. Jij bewaakt smaak, ritme en keuzes. De bots doen het uitzoekwerk en de opvolging die anders blijft liggen.",
  },
  rust: {
    nieuw:
      "Je zoekt rust en balans, en AI klinkt misschien als nog meer drukte. In 2027 kan het net omgekeerd werken. Als Grok Bot het herhaalwerk overneemt, blijft er ruimte over voor wat jij zelf wilt doen. Geen extra lawaai. Wel minder open eindjes in je hoofd.",
    geprobeerd:
      "Je hebt AI geprobeerd, en het voelde soms als nog een taak erbij. In 2027 wordt rust het resultaat van beter uitbesteden. Grok Bot kan terugkerend werk opnemen, zodat jij niet alles zelf blijft dragen. Balans komt niet van harder lopen. Die komt van minder zelf moeten vasthouden.",
    dagelijks:
      "Je gebruikt AI al dagelijks, en toch blijft je hoofd vol. In 2027 maakt Grok Bot het verschil als je bots laat afronden in plaats van jou te laten bijsturen bij elke zin. Jij houdt de koers. Zij houden de lijst. Dat is rust met een ruggengraat.",
  },
};

const WEEK_ONE: Record<Focus, Record<Houding, string>> = {
  tijd: {
    nieuw: "Kies één terugkerende taak van deze week, bijvoorbeeld je inbox van maandagochtend, en laat Grok Bot daar een eerste opruimvoorstel voor maken. Jij keurt goed of bij.",
    geprobeerd: "Zet één vaste opdracht klaar voor volgende week: elke maandag een kort overzicht van wat blijft liggen. Laat Grok Bot dat overzicht maken, en gebruik het echt.",
    dagelijks: "Schrap één taak die je nog zelf doet uit gewoonte, en geef die deze week volledig aan een bot. Kijk vrijdag wat het je opleverde.",
  },
  job: {
    nieuw: "Neem één werkstuk van volgende week, een mail of een voorbereiding, en laat Grok Bot een eerste versie maken. Jij maakt er jouw versie van.",
    geprobeerd: "Kies één overleg van volgende week en laat Grok Bot de voorbereiding doen: context, open vragen, een kort voorstel. Jij gaat scherper de meeting in.",
    dagelijks: "Geef één lopend dossier deze week uit handen: opvolging, samenvatting en volgende stap. Jij beslist alleen waar het knelt.",
  },
  project: {
    nieuw: "Schrijf in vijf zinnen wat je project moet worden, en vraag Grok Bot om drie concrete stappen voor de komende zeven dagen. Kies er één en doe die.",
    geprobeerd: "Laat Grok Bot deze week een eenvoudig projectbord maken: wat klaar is, wat vastzit, wat maandag eerst komt. Werk alleen aan die eerste stap.",
    dagelijks: "Geef je project deze week een vaste bot-opdracht: elke woensdag een stand van zaken en één voorstel. Jij houdt de smaak, de bot houdt het ritme.",
  },
  rust: {
    nieuw: "Kies één ding dat je 's avonds nog in je hoofd meedraagt, en laat Grok Bot daar een korte afsluitnota van maken. Lees ze, en laat de rest liggen.",
    geprobeerd: "Zet deze week één terugkerende zorgtaak bij Grok Bot, zoals herinneringen of een weekafsluiter. Kijk of je hoofd 's avonds iets lichter is.",
    dagelijks: "Spreek met jezelf af dat je na 19 uur geen losse AI-vragen meer stelt. Laat Grok Bot overdag afronden, en hou de avond vrij.",
  },
};

const GROEP_CLOSE: Record<Groep, string> = {
  vrienden: "Ik zeg dit als iemand die je kent: begin klein, maar begin.",
  kennissen: "Geen grote belofte. Wel een eerlijke uitnodiging om het zelf te proberen.",
  zakelijk: "Zakelijk blijft het eenvoudig: wie werk leert uitbesteden, houdt voorsprong.",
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

export function composePrediction(input: PredictionInput): PredictionText {
  const naam = cleanName(input.naam) || "vriend";
  const groep = input.groep && isGroep(input.groep) ? input.groep : "kennissen";
  const jackpot = input.jackpot && isJackpot(input.jackpot) ? input.jackpot : "grote";
  const focus = input.focus && isFocus(input.focus) ? input.focus : "tijd";
  const houding = input.houding && isHouding(input.houding) ? input.houding : "nieuw";

  const blocks = [
    {
      title: "Wat de glazen bol ziet",
      text: `${naam}, ${JACKPOT_OPEN[jackpot].charAt(0).toLowerCase()}${JACKPOT_OPEN[jackpot].slice(1)}`,
    },
    {
      title: "Waar AI & Grok Bot in 2027 jouw verschil maken",
      text: FOCUS_BODY[focus][houding],
    },
    {
      title: "Jouw eerste stap in week 1",
      text: `${WEEK_ONE[focus][houding]} ${GROEP_CLOSE[groep]}`,
    },
  ];

  let body = blocks.map((block) => `${block.title}\n${block.text}`).join("\n\n");
  if (wordCount(blocks.map((block) => block.text).join(" ")) < 120) {
    blocks[1] = {
      ...blocks[1],
      text: `${blocks[1].text} Iedereen die met AI aan de slag gaat, wint. Niet omdat de machine het werk overneemt, wel omdat jij leert kiezen wat je uit handen geeft.`,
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
  const prompt = `Herschrijf deze Vlaamse 2027-voorspelling. Houd dezelfde drie bloktitels. Tussen 120 en 150 woorden in de lopende tekst. Warm, licht ondeugend, geen marketingtaal. Gebruik de naam ${naam}. Behoud de inhoud.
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
  const titles = [
    "Wat de glazen bol ziet",
    "Waar AI & Grok Bot in 2027 jouw verschil maken",
    "Jouw eerste stap in week 1",
  ];
  const blocks: { title: string; text: string }[] = [];
  for (let i = 0; i < titles.length; i += 1) {
    const start = content.indexOf(titles[i]);
    if (start < 0) return null;
    const from = start + titles[i].length;
    const next = i < titles.length - 1 ? content.indexOf(titles[i + 1], from) : content.length;
    const text = content.slice(from, next < 0 ? content.length : next).replace(/^[:\s]+/, "").trim();
    if (!text) return null;
    blocks.push({ title: titles[i], text });
  }
  return blocks;
}
