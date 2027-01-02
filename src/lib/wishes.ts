export const NEW_YEAR_WISHES = [
  "Ik wens je een jaar vol goesting. Laat AI gerust het saaie werk doen, dan hou jij tijd over voor de leuke dingen.",
  "Ik wens je dagen die niet vollopen met gedoe. Als AI een eerste versie kan schrijven, mag jij kiezen wat er echt toe doet.",
  "Ik wens je een rustig hoofd. Een goede vraag aan AI kan al helpen om orde te scheppen in wat blijft liggen.",
  "Ik wens je goeie gesprekken. AI mag gerust samenvatten, maar het warme woord blijft van jou.",
  "Ik wens je nieuwsgierigheid zonder haast. Probeer AI eens op iets kleins, en lach gerust als het de eerste keer raar uitkomt.",
  "Ik wens je een jaar waarin je minder moet zoeken. Laat AI de lijstjes maken, dan kan jij beslissen.",
  "Ik wens je tijd voor de mensen rondom jou. Als AI de opvolging even overneemt, blijft er ruimte voor een echt gesprek.",
  "Ik wens je moed om iets nieuws te proberen. AI is geen examen, het is een helper die je mag bijsturen.",
  "Ik wens je werk dat lichter aanvoelt. Geef AI het herhaalwerk, en hou zelf de goesting vast.",
  "Ik wens je een inbox die niet meer wint. Laat AI een eerste schifting doen, dan lees jij wat er echt toe doet.",
  "Ik wens je plannen die niet blijven liggen. AI kan een eerste stap uitschrijven, jij zet ze in gang wanneer het past.",
  "Ik wens je avonden die van jou blijven. Als AI overdag het saaie stuk doet, mag de rest van de dag gerust trager.",
  "Ik wens je goeie vragen. AI antwoordt graag, maar de richting kies jij, met een knipoog en zonder stress.",
  "Ik wens je een jaar waarin fouten mogen. AI zit er ook wel eens naast, en dat is geen ramp als jij blijft kijken.",
  "Ik wens je hulp zonder gedoe. Gebruik AI voor het uitzoekwerk, en hou je energie voor wat je graag doet.",
  "Ik wens je kleine overwinningen. Eén saaie taak minder door AI is al een mooie start van 2027.",
  "Ik wens je vertrouwen in je eigen smaak. AI kan voorstellen doen, maar wat goed voelt, beslis jij.",
  "Ik wens je een jaar met minder uitstel. Laat AI een eerste aanzet geven, dan is beginnen al half gedaan.",
  "Ik wens je gezelschap en goesting. AI mag meedenken, maar vieren doe je met de mensen die je graag ziet.",
  "Ik wens je een luchtig jaar. Als AI het saaie werk pakt, blijft er meer over voor een koffie, een wandeling of een goed gesprek.",
] as const;

export function wishFor(naam: string, wish: string): string {
  if (!naam) return wish;
  return `${naam}, ${wish.charAt(0).toLowerCase()}${wish.slice(1)}`;
}
