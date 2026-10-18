# MinPromille – lokal PWA (MVP)

Mobilvenlig SPA, der fungerer uden backend. Alle registreringer gemmes i IndexedDB på enheden. Appen bruges til én aften ad gangen; nulstil inden næste brug.

## Start

Kræver Node.js 20.19+ eller 22.12+.

```bash
npm install
npm run dev
```

Åbn den adresse, Vite viser. For at åbne på telefonen på samme Wi-Fi: brug computerens lokale IP-adresse og port 5173. PWA-installation kræver normalt HTTPS eller localhost.

```bash
npm test
npm run build
npm run preview
```

## Registrering

- Nulstil indtag: Knappen nederst i overblikket sletter alle indtag efter bekræftelse. Profil, drikkekatalog og fastgjorte favoritter bevares.

- Tilpasning: Hold en drik nede i et halvt sekund for at justere cl og alkoholprocent for det enkelte indtag. Kataloget ændres ikke.
- Normal: Et tryk på en drik afslutter den aktive og starter den nye.
- "Drukket nu": Registrerer øjeblikkeligt indtag uden at påvirke den aktive drik.
- Afslut nu: Afslutter den aktive drik uden at starte en ny.
- Historik: Redigér tidspunkt, mængde og alkoholprocent; slet fejlindtastninger.
- Favoritter: Fastgjorte øverst, ellers historikbaseret efter hyppighed.

## Vigtigt om promilleberegningen

Modellen er en **grov illustration**, ikke en medicinsk valideret model: uniformt indtag, uniform forsinket optagelse, Watson-baseret fordelingsfaktor ved tilstrækkelige profiloplysninger, ellers standard-Widmark-faktor og lineær elimination. Ingen kalibrering er implementeret. **Brug aldrig appen til at afgøre, om du kan køre.**

## Privatliv

Ingen server eller analytics. Data bliver i browserens IndexedDB. Browserdata kan forsvinde, og inkognito er ikke egnet til langtidslagring.

## Kendte begrænsninger

- Aktive drikke regnes som fuldt indtaget i totalen og i promilleestimatet frem til nu, når de endnu ikke er afsluttet. Resultatet er derfor særligt usikkert under aktivt indtag.
- Kurveberegningen er simpel og kan være langsom ved meget lang historik; senere versioner bør opdele historikken i sessioner og optimere integrationen.
- Profilhistorik og automatisk kalibrering er endnu ikke implementeret.

## Personligt fordelingsestimat

Valgfri højde og fødselsår bruges til Watson-formlen for voksne. Den mandlige formel kræver begge oplysninger; den kvindelige kræver højde, men bruger ikke alder. Manglende eller ugyldige oplysninger giver standardfaktoren 0,68/0,55. Eksisterende profiler virker uden en databasemigrering. En eksisterende brugerdefineret faktor har fortsat forrang.

Watson estimerer kropsvand i liter. Faktoren beregnes som kropsvand / (0,84 × vægt) × 1,055, hvor 1,055 kg/L er den antagne blodmassefylde. Dermed giver gram alkohol / (kg kropsvægt × faktor) g/kg blod (‰). Elimination angives i ‰ pr. time.

Kilder: [Watson-formler og volumenbaseret faktor, Maskell m.fl.](https://doi.org/10.1016/j.forsciint.2018.10.033), [blodmassefylde og enhedsomregning](https://pmc.ncbi.nlm.nih.gov/articles/PMC12334942/). Beregningen er et startestimat, ikke en personlig kalibrering.
