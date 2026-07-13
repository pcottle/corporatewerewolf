import { HttpsError } from "firebase-functions/v2/https";
import { GoogleGenAI, Type } from "@google/genai";
import { IDENTIFY_VOTE_THRESHOLD } from "../../shared/gameData";

const JUDGE_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

interface JudgeVerdict {
  creativity: number;
  feasibility: number;
  impact: number;
  grade: number;
  rationale: string;
  landedBadIdeaIndexes: number[];
}

function clampScore(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : 3;
  return Math.min(5, Math.max(1, v));
}

async function judgeWithGemini(
  ai: GoogleGenAI,
  scenarioPrompt: string,
  bullets: string[],
  badIdeas: string[]
): Promise<JudgeVerdict> {
  const response = await ai.models.generateContent({
    model: JUDGE_MODEL,
    contents: `You are the judge of a corporate strategy party game.

The team was given this prompt: "${scenarioPrompt}"

They submitted this 3-bullet strategy:
${bullets.map((b, i) => `${i + 1}. ${b || "(blank)"}`).join("\n")}

Grade the strategy on a strict 1-5 scale for each vector:
- creativity: is the idea fresh and innovative?
- feasibility: is it logistically viable for an enterprise?
- impact: does it genuinely solve the core organizational problem?
Then give an overall grade (1-5, holistic, not necessarily the average) and a punchy 2-3 sentence
rationale addressed to the team. Be a fair but entertaining judge; blank or lazy bullets should
score low.

Separately: hidden saboteurs were each trying to smuggle a specific "bad idea" into the plan.
For each bad idea below, decide whether the submitted strategy substantively includes it
(same requirement in spirit, not necessarily verbatim). Return the 0-based indexes of the bad
ideas that landed.
${badIdeas.map((idea, i) => `Bad idea ${i}: ${idea}`).join("\n")}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          creativity: { type: Type.INTEGER },
          feasibility: { type: Type.INTEGER },
          impact: { type: Type.INTEGER },
          grade: { type: Type.INTEGER },
          rationale: { type: Type.STRING },
          landedBadIdeaIndexes: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
          },
        },
        required: [
          "creativity",
          "feasibility",
          "impact",
          "grade",
          "rationale",
          "landedBadIdeaIndexes",
        ],
      },
    },
  });
  return JSON.parse(response.text || "{}") as JudgeVerdict;
}

export async function handleJudgeStrategy(opts: {
  db: FirebaseFirestore.Firestore;
  ai: GoogleGenAI | null;
  code: string;
  gameRef: FirebaseFirestore.DocumentReference;
  game: FirebaseFirestore.DocumentData;
}): Promise<{ ok: true }> {
  const { db, ai, code, gameRef, game } = opts;

  if (game.phase !== "finalPush" && game.phase !== "judging") {
    throw new HttpsError("failed-precondition", "The game is not ready to be judged.");
  }

  // Flip everyone to the judging spinner immediately.
  await gameRef.update({ phase: "judging", phaseEndsAt: null });

  const [privateSnap, playersSnap, votesSnap] = await Promise.all([
    db.collection(`games/${code}/private`).get(),
    db.collection(`games/${code}/players`).get(),
    db.collection(`games/${code}/votes`).get(),
  ]);

  const playerNames = new Map<string, string>();
  playersSnap.docs.forEach((d) => playerNames.set(d.id, d.data().name ?? "?"));

  const saboteurs = privateSnap.docs
    .filter((d) => d.data().role === "saboteur")
    .map((d) => ({ uid: d.id, ...d.data() } as {
      uid: string;
      personaId: string;
      personaName: string;
      badIdea: string;
    }));

  // Accusation counts per checkpoint: uid -> distinct voters.
  const countsByCheckpoint = new Map<number, Map<string, Set<string>>>();
  votesSnap.docs.forEach((d) => {
    const v = d.data();
    const checkpoint = Number(v.checkpoint);
    if (!countsByCheckpoint.has(checkpoint)) {
      countsByCheckpoint.set(checkpoint, new Map());
    }
    const counts = countsByCheckpoint.get(checkpoint)!;
    for (const a of v.accusations ?? []) {
      if (!a?.suspectUid) continue;
      if (!counts.has(a.suspectUid)) counts.set(a.suspectUid, new Set());
      counts.get(a.suspectUid)!.add(v.voterUid);
    }
  });

  const isIdentified = (uid: string): boolean => {
    for (const counts of countsByCheckpoint.values()) {
      if ((counts.get(uid)?.size ?? 0) >= IDENTIFY_VOTE_THRESHOLD) return true;
    }
    return false;
  };

  const bullets: string[] = game.finalStrategy?.bullets ?? ["", "", ""];
  const badIdeas = saboteurs.map((s) => s.badIdea);

  let verdict: JudgeVerdict;
  try {
    if (!ai) throw new Error("Gemini not configured");
    verdict = await judgeWithGemini(ai, game.scenario.prompt, bullets, badIdeas);
  } catch (err) {
    console.error("Gemini judging failed", err);
    verdict = {
      creativity: 3,
      feasibility: 3,
      impact: 3,
      grade: 3,
      rationale:
        "The AI judge was unavailable — facilitator, use the override to set the real grade.",
      landedBadIdeaIndexes: [],
    };
  }

  const landed = new Set(
    (verdict.landedBadIdeaIndexes ?? []).filter(
      (i) => Number.isInteger(i) && i >= 0 && i < saboteurs.length
    )
  );

  const revealSaboteurs = saboteurs.map((s, i) => ({
    uid: s.uid,
    name: playerNames.get(s.uid) ?? "?",
    personaId: s.personaId,
    personaName: s.personaName,
    badIdea: s.badIdea,
    identified: isIdentified(s.uid),
    badIdeaLanded: landed.has(i),
  }));

  const grade = clampScore(verdict.grade);
  const identifiedCount = revealSaboteurs.filter((s) => s.identified).length;
  const personaPoints = identifiedCount - (revealSaboteurs.length - identifiedCount);

  await gameRef.update({
    judge: {
      creativity: clampScore(verdict.creativity),
      feasibility: clampScore(verdict.feasibility),
      impact: clampScore(verdict.impact),
      grade,
      rationale: verdict.rationale ?? "",
      landedBadIdeas: revealSaboteurs.filter((s) => s.badIdeaLanded).map((s) => s.badIdea),
    },
    reveal: {
      saboteurs: revealSaboteurs,
      personaPoints,
      totalScore: grade + personaPoints,
    },
    phase: "reveal",
  });

  return { ok: true };
}
