# ILIKEPINK – Aventuri & Distracții
Site static React + Vite + PDF.js, pregătit pentru GitHub Pages. O singură pagină vizibilă pe orice dispozitiv, animație CSS 3D, swipe, navigare cu tastele, ecran complet, timer, teaser și secțiune BAM BAM.

## Local
Node.js 22+ recomandat.
```bash
npm ci
npm run dev
```
Pentru producție: `npm run build` (rezultatul în dist), iar `npm run preview` servește build-ul.

## Înlocuirea conținutului
- Pune PDF-ul propriu în `public/dusmanii-actualizat.pdf` sau schimbă proprietatea `pdf` din `src/config.js`.
- Schimbă titlul, textele, data timerului (ISO cu fus orar) și imaginile în `src/config.js`.
- Înlocuiește imaginile din `public/images/`. Înlocuiește public/images/logo.png și public/images/banner.png pentru identitate.
- Pentru ca vizitatorii să vadă cartea actualizată, înlocuiește PDF-ul în repository.
- Data setată prin interfață este locală browserului. Pentru data comună tuturor, editează config.js și publică o versiune nouă.
- Cartea Dușmanii și imaginile sunt materialele furnizate de utilizator.

## GitHub Pages (gratuit pentru repo public)
1. Creează un repository public pe GitHub, de exemplu `povesti-de-rasfoit`.
2. Încarcă toate fișierele din arhivă, inclusiv directorul ascuns `.github`, în branch-ul main.
3. În Settings → Pages → Build and deployment → Source, selectează GitHub Actions.
4. În tabul Actions, rulează workflow-ul Deploy to GitHub Pages dacă nu a pornit automat.
5. După succes, URL-ul va fi https://USERNAME.github.io/REPOSITORY/ .
Nu sunt necesare backend sau bază de date. Nu încărca materiale confidențiale într-un repo public.
