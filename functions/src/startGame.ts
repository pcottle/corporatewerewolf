import { HttpsError } from "firebase-functions/v2/https";
import { Timestamp } from "firebase-admin/firestore";
import { GoogleGenAI } from "@google/genai";
import {
  MIN_PLAYERS,
  MIN_PLAYERS_DEV,
  MAX_PLAYERS,
  PERSONAS,
  PHASE_DURATIONS,
  SABOTEUR_COUNT,
  Persona,
} from "../../shared/gameData";

const BAD_IDEA_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function generateBadIdea(
  ai: GoogleGenAI,
  scenarioPrompt: string,
  persona: Persona
): Promise<string> {
  const response = await ai.models.generateContent({
    model: BAD_IDEA_MODEL,
    contents: `You are generating a secret objective for a corporate party game.
The team is collaborating on this prompt: "${scenarioPrompt}"

One hidden saboteur plays "${persona.name}": ${persona.description}

Write ONE specific, plausible-sounding but clearly counterproductive requirement this saboteur must
smuggle into the team's final 3-bullet strategy. It should sound almost reasonable in a corporate
setting but would burden or derail the program (in the spirit of: "${persona.fallbackBadIdea}").
Respond with just the requirement, one or two sentences, no preamble.`,
  });
  const text = (response.text || "").trim();
  if (!text) throw new Error("empty bad idea");
  return text;
}

export async function handleStartGame(opts: {
  db: FirebaseFirestore.Firestore;
  ai: GoogleGenAI | null;
  code: string;
  gameRef: FirebaseFirestore.DocumentReference;
  game: FirebaseFirestore.DocumentData;
  devMode: boolean;
}): Promise<{ ok: true }> {
  const { db, ai, code, gameRef, game, devMode } = opts;

  if (game.phase !== "lobby") {
    throw new HttpsError("failed-precondition", "The game has already started.");
  }

  const playersSnap = await db.collection(`games/${code}/players`).get();
  const players = playersSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));

  const minPlayers = devMode ? MIN_PLAYERS_DEV : MIN_PLAYERS;
  if (players.length < minPlayers || players.length > MAX_PLAYERS) {
    throw new HttpsError(
      "failed-precondition",
      `Need between ${minPlayers} and ${MAX_PLAYERS} players (have ${players.length}).`
    );
  }

  const shuffledPlayers = shuffle(players);
  const saboteurs = shuffledPlayers.slice(0, SABOTEUR_COUNT);
  const cleanPlayers = shuffledPlayers.slice(SABOTEUR_COUNT);
  const personas = shuffle(PERSONAS).slice(0, SABOTEUR_COUNT);

  const badIdeas = await Promise.all(
    personas.map(async (persona) => {
      if (!ai) return persona.fallbackBadIdea;
      try {
        return await generateBadIdea(ai, game.scenario.prompt, persona);
      } catch (err) {
        console.error(`Gemini bad-idea generation failed for ${persona.id}`, err);
        return persona.fallbackBadIdea;
      }
    })
  );

  const batch = db.batch();
  saboteurs.forEach((player, i) => {
    const persona = personas[i];
    batch.set(db.doc(`games/${code}/private/${player.uid}`), {
      role: "saboteur",
      personaId: persona.id,
      personaName: persona.name,
      behaviors: persona.behaviors,
      badIdea: badIdeas[i],
    });
  });
  for (const player of cleanPlayers) {
    batch.set(db.doc(`games/${code}/private/${player.uid}`), { role: "clean" });
  }
  batch.update(gameRef, {
    phase: "brainstorm",
    phaseEndsAt: Timestamp.fromMillis(Date.now() + PHASE_DURATIONS.brainstorm * 1000),
  });
  await batch.commit();

  console.log(
    `Game ${code} started with ${players.length} players; saboteurs: ${saboteurs
      .map((s, i) => `${s.uid}=${personas[i].id}`)
      .join(", ")}`
  );
  return { ok: true };
}
