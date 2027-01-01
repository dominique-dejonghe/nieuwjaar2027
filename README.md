# Nieuwjaarskaart 2027

Persoonlijke nieuwjaarspagina van Dominique Dejonghe voor vrienden en kennissen.

Bezoekers openen een link zoals `/?naam=Jan&groep=vrienden&email=jan@voorbeeld.be`. Oude links met `?id=` blijven werken als naam. De pagina groet hen bij naam, laat een gesproken boodschap horen, draait de 2027-kersenautomaat, toont een Madame Soleil-voorspelling en laat een nieuwjaarswens achter.

## Lokaal

```bash
npm install
npm run dev
```

Zonder `ELEVENLABS_API_KEY` en `ELEVENLABS_VOICE_ID` toont de site de persoonlijke tekst en een browservoorbeeld. Wensen blijven in Postgres, of lokaal in PGlite.

## Geheimen

- `ELEVENLABS_API_KEY`
- `ELEVENLABS_VOICE_ID`
- `WENSEN_ADMIN_KEY` (sleutel voor de privé-inbox op `/wensen`)
- `XAI_API_KEY` of `OPENAI_API_KEY` (optionele verrijking van de voorspelling)

Wensen zijn standaard privé. Alleen wie `mag op de wensenmuur` aanvinkt, komt op de publieke muur. De inbox toont alle wensen, nieuwste eerst.
