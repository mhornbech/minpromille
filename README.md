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

- Nulstil aftenen: Knappen nederst i overblikket sletter alle indtag og målinger efter bekræftelse. Profil, drikkekatalog og fastgjorte favoritter bevares.

- Tilpasning: Hold en drik nede i et halvt sekund for at justere cl og alkoholprocent for det enkelte indtag. Kataloget ændres ikke.
- Normal: Et tryk på en drik afslutter den aktive og starter den nye.
- "Drukket nu": Registrerer øjeblikkeligt indtag uden at påvirke den aktive drik.
- Afslut nu: Afslutter den aktive drik uden at starte en ny.
- Historik: Redigér tidspunkt, mængde og alkoholprocent; slet fejlindtastninger.
- Favoritter: Fastgjorte øverst, ellers historikbaseret efter hyppighed.
- Målinger: Målinger under indtag eller inden for 20 minutter efter afsluttet indtag kan ikke gemmes. Eksisterende målinger bevares, men udelukkes fra senere kalibrering, hvis historikken ændres.

## Vigtigt om promilleberegningen

Modellen er en **grov illustration**, ikke en medicinsk valideret model: uniformt indtag, uniform forsinket optagelse, standard-Widmark-faktor og lineær elimination. Ingen kalibrering er implementeret. **Brug aldrig appen til at afgøre, om du kan køre.** Målinger i mg/L udåndingsluft gemmes råt og vises ikke som promillepunkter (ingen automatisk konvertering).

## Privatliv

Ingen server eller analytics. Data bliver i browserens IndexedDB. Browserdata kan forsvinde, og inkognito er ikke egnet til langtidslagring.

## Kendte begrænsninger

- Aktive drikke regnes som fuldt indtaget i totalen og i promilleestimatet frem til nu, når de endnu ikke er afsluttet. Resultatet er derfor særligt usikkert under aktivt indtag.
- Kurveberegningen er simpel og kan være langsom ved meget lang historik; senere versioner bør opdele historikken i sessioner og optimere integrationen.
- Målinger kan oprettes og slettes, men ikke redigeres direkte (slet og opret igen).
- Profilhistorik og automatisk kalibrering er endnu ikke implementeret.
