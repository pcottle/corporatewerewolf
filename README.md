# Corporate Werewolf 🐺

A 6-minute hidden-role feedback game for virtual offsites. Seven colleagues
collaborate on a strategic prompt while two secret saboteurs try to smuggle
bad ideas into the final plan.

**Live:** https://pcottle.github.io/corporatewerewolf/

## Stack

- **Frontend:** Vite + React 18 + TypeScript + Tailwind, deployed as a static
  build to GitHub Pages (`.github/workflows/pages.yml`, HashRouter, `base: './'`).
- **Backend:** Firebase project `corporatewerewolf` — Firestore (games, players,
  private roles, votes) + two Gen2 Cloud Functions:
  - `startGame` — deals 2 secret saboteur personas server-side, generates
    scenario-specific "bad ideas" with Gemini (static fallback), flips to phase 1.
  - `judgeStrategy` — Gemini grades the 3-bullet strategy (creativity /
    feasibility / impact), detects landed bad ideas, computes the /7 score.
- **Shared data:** `shared/gameData.ts` (9 personas, seed scenarios, phase
  durations) compiled into both the web app and functions.

## One-time Firebase setup (console)

1. **Enable Authentication:** [console → Authentication](https://console.firebase.google.com/project/corporatewerewolf/authentication)
   → Get started → Sign-in method → **Anonymous** → enable.
2. **Upgrade to the Blaze plan** (required for Gen2 Cloud Functions):
   console → ⚙️ → Usage and billing → Modify plan.
3. Set the Gemini key and deploy the backend:
   ```sh
   firebase functions:secrets:set GEMINI_API_KEY   # paste a key from https://aistudio.google.com/apikey
   firebase deploy --only functions
   ```

Firestore database + security rules are already deployed
(`firebase deploy --only firestore` to update rules).

## Development

```sh
npm install && npm run dev          # frontend on :3000
cd functions && npm install && npm run build   # compile functions
```

The lobby allows starting with 3 players (devMode) so the full loop is
testable with three browser tabs; real games want 4–12.

## Game flow

```
lobby ─startGame fn→ brainstorm(2:00) → vote1(1:00) → discussion(2:00)
      → vote2(1:00) → finalPush(2:00) ─judgeStrategy fn→ judging → reveal
```

The facilitator advances phases (writes gated by Firestore rules); secret
roles live in `games/{code}/private/{uid}`, readable only by their owner and
written only by the Cloud Function. Scoring: strategy grade (1–5, AI with
facilitator override) +1 per saboteur caught at a checkpoint vote (≥3
accusers), −1 per saboteur who escapes. Max 7.
