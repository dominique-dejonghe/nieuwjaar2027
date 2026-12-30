# Nieuwjaarscampagne 2027

Gepersonaliseerde eindejaars- en nieuwjaarspagina van Dominique Dejonghe.

Bezoekers openen een link zoals `/?naam=Jan&groep=zakelijk&email=jan@voorbeeld.be`. De pagina groet hen bij naam, laat een gesproken boodschap horen, draait de 2027-kersenautomaat en toont een Madame Soleil-voorspelling na een e-mailinschrijving.

## Lokaal

```bash
npm install
npm run dev
```

Zonder `ELEVENLABS_API_KEY` en `ELEVENLABS_VOICE_ID` toont de site de persoonlijke tekst en een browservoorbeeld. Leads blijven in Postgres, of lokaal in PGlite.

## Geheimen

- `ELEVENLABS_API_KEY`
- `ELEVENLABS_VOICE_ID`
- `SYSTEME_WEBHOOK_URL` (optioneel)
- `XAI_API_KEY` of `OPENAI_API_KEY` (optionele verrijking van de voorspelling)
