# Lernweg

Lernweg is a focused German-learning workspace built with React, HeroUI and a
small Node.js server. It combines a guided lesson path, linked listening
transcripts, handwriting-friendly exercises, FSRS flashcards, a Berlin practice
story, and shareable activity views.

The public repository contains the application code and original interface
assets only. Course PDFs, private study datasets, recovery material, credentials
and production operations are deliberately kept outside Git and mounted at
runtime.

## Run locally

Use Node.js 22 or newer:

```sh
npm ci
npm run dev
```

The development server expects a trusted course source as described in
`.env.example`. Build and validate the application with:

```sh
npm run build
npm run lint
```

Production requires the SayedStack OAuth issuer, an isolated PostgreSQL URL,
and read-only course and study release paths. See `compose.production.yml` for
the container boundary.

## Audio attribution

The Berlin practice scenes use locally synthesized speech except for two
Tatoeba recordings. “Einen Kaffee, bitte.” by Yeti is CC BY 4.0, and “Kann ich
Ihnen helfen?” by gretelen is CC BY-NC 4.0. Their source and license links are
also displayed beside the corresponding lines in the app.

Copyright © SayedStack. All rights reserved. No open-source license is granted
for the application code or original assets unless a file states otherwise.
