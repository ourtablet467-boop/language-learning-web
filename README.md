# VocaSprout — Flagship Mobile-First Language Learning Platform

VocaSprout is an interactive CEFR language mastery web application built with **React, TypeScript, Tailwind CSS, Framer Motion (`motion/react`), Lucide Icons, Web Speech API, Web Audio API, and Firebase (Auth + Cloud Firestore)**.

## Key Features
- **3-Step Bilingual Onboarding (`English` / `বাংলা`)**: Choose instruction language, pick from 8 uniform language tracks (`English Mastery`, `Spoken English`, `Spanish`, `Arabic`, `Japanese`, `Korean`, `German`, `French`), and set a daily XP habit goal.
- **Multi-Unit CEFR Winding Path**: Two structured units per course (CEFR A1 & A1+) with 5 tactile circular progress nodes, SVG completion rings, Unit Guidebooks, and an interactive bottom Challenge Drawer.
- **4-Mode Exercise Engine + Dual-Speed Audio**:
  - `sentence_builder`: Tactile word bank with animated tile placement.
  - `listening_challenge`: Normal (`1.0x`) and Slow Clear (`0.65x`) Web Speech synthesis.
  - `match_pairs`: Two-column tap-to-match pairs with instant visual and audio feedback.
  - `contextual_quiz`: Fill-in-the-blank dialogue cards.
- **5-Heart Economy & Mistake Review Loop**: Wrong answers enter an end-of-lesson spaced repetition review loop and save to a persistent Mistake Practice deck. Hearts refill passively every 30 minutes or via the Out-of-Hearts modal.
- **7-Tier Weekly Merit Leagues**: Iron, Bronze, Silver, Gold, Diamond, Platinum, and Infinity with animated shields, Promotion & Safe Zone thresholds, and live season countdown.
- **Anti-Bot Shield & Hardened Firestore Rules**: Dynamic option shuffling, 1.2s check cooldown, 45s minimum lesson duration for XP, 15-lesson/day XP cap, invisible honeypot, and server-side `+50 XP` per-update delta caps in `firestore.rules`.

## Local Development & Firebase Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Firebase configuration is loaded from `firebase-applet-config.json` (and can optionally be overridden via `VITE_FIREBASE_*` environment variables in `.env`).
3. Start the development server on port 3000:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
