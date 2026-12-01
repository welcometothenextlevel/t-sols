# T-Sols Sàrl — site preview

Pitch rebuild of https://www.t-sols.ch/ (Lausanne, pose et rénovation de sols). One page + mentions légales, French.

- Edit `_src/index.tpl.html`, then `python3 _src/build.py` (writes `index.html`, inlines the laying-pattern drawings). Bump `V` in build.py after CSS/JS changes.
- CSS `assets/css/site.css`, JS `assets/js/main.js` (GSAP + ScrollTrigger vendored).
- Images: `python3 _src/images.py` rebuilds `assets/img/*.webp` from the raw photos (not committed).
- Logo: vectorised from the client's own PNG (`logo-tsols*.svg`).
- Page is `noindex` while it is a preview.

## Sources
- Old site t-sols.ch (Duda / localsearch): wording, services, hours, address, phone, email.
- local.ch listing: WhatsApp on 076 428 51 01, review "Bon travail" (5/5, 19.05.2025), gallery photos.
- Instagram @t_sols_sarl: 6 posts (2020), captions reused as photo captions; before/after crops come from his own collages.
- Moneyhouse / FOSC: IDE CHE-145.904.795, seat Lausanne since 02.2025.
- No stock photos: the Adobe Stock, Unsplash and Canva images on the old site and local.ch were left out.

## TODO-CONFIRM before going live
- Photo captions are descriptive guesses (e.g. "parquet à panneaux, chêne", "sol aspect bois"): confirm materials and places.
- Zone: "de Genève à Lausanne" / "Arc lémanique" comes from his old site; confirm the towns he really covers.
- "Escaliers" as a service is inferred from his photos (oak stairs, sisal stair carpet).
- Form has no backend: it opens WhatsApp or the mail client with the request pre-filled.
