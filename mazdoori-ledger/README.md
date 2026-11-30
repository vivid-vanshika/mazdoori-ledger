# Mazdoori Ledger

Voice-first wage tracker for daily-wage workers (India). Speak your workdays, advances and payments in Hindi/Hinglish; the app keeps your own running record and tells you what you are still owed (Baaki).

## Run (one command)
```
docker compose up
```
Open http://localhost:8080 in **Chrome** (voice recognition needs Chrome/Edge, internet, and localhost or HTTPS). No API keys needed.

## How it works
- Voice: browser Web Speech API (hi-IN). Spoken answers: speechSynthesis (hi-IN).
- Parser (`parser.js`): rule-based, handles Hindi number words ("paanch sau"), filler words, "kal" (yesterday), loose contractor names ("Sarma" = "Sharma").
- Every entry needs the worker's confirmation. Missing or unclear fields are asked for; after two failed attempts a manual form opens.
- Baaki = earned - advances - payments received, per contractor.
- Data stays in localStorage. A service worker caches the app so it opens offline (voice itself needs internet; typing works offline).

## Try saying
- "Aaj Sharma contractor ke yahan kaam kiya, 700 ki dihadi"
- "500 advance liya"  |  "Sharma ne 1000 diye" (it asks: advance or payment?)
- "Mera kitna baaki hai?"

## Tests
`node test.js`
