import {
  Timestamp,
  doc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { authReady, db, functions } from "../firebase";
import {
  PHASE_DURATIONS,
  PHASE_ORDER,
  SHORTCODE_ALPHABET,
  SHORTCODE_LENGTH,
  type Phase,
} from "@shared/gameData";
import type { Scenario } from "../types";

function randomShortcode(): string {
  let code = "";
  const bytes = new Uint8Array(SHORTCODE_LENGTH);
  crypto.getRandomValues(bytes);
  for (const b of bytes) {
    code += SHORTCODE_ALPHABET[b % SHORTCODE_ALPHABET.length];
  }
  return code;
}

export async function createGame(
  adminName: string,
  scenario: Scenario
): Promise<string> {
  const user = await authReady;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = randomShortcode();
    const gameRef = doc(db, "games", code);
    try {
      await runTransaction(db, async (txn) => {
        const existing = await txn.get(gameRef);
        if (existing.exists()) {
          throw new Error("shortcode-collision");
        }
        txn.set(gameRef, {
          adminUid: user.uid,
          createdAt: serverTimestamp(),
          phase: "lobby",
          phaseEndsAt: null,
          scenario,
          finalStrategy: {
            bullets: ["", "", ""],
            updatedAt: null,
            updatedBy: "",
          },
        });
        txn.set(doc(db, "games", code, "players", user.uid), {
          name: adminName,
          joinedAt: serverTimestamp(),
          isAdmin: true,
        });
      });
      return code;
    } catch (err) {
      if (err instanceof Error && err.message === "shortcode-collision") {
        continue;
      }
      throw err;
    }
  }
  throw new Error("Could not allocate a game code. Try again.");
}

export async function joinGame(code: string, name: string): Promise<void> {
  const user = await authReady;
  await setDoc(doc(db, "games", code, "players", user.uid), {
    name,
    joinedAt: serverTimestamp(),
    isAdmin: false,
  });
}

/** Admin-only: advance to the next phase in the fixed order. */
export async function advancePhase(code: string, current: Phase): Promise<void> {
  const idx = PHASE_ORDER.indexOf(current);
  const next = PHASE_ORDER[idx + 1];
  if (!next || next === "judging") {
    throw new Error(`Cannot advance from ${current} client-side`);
  }
  const duration = PHASE_DURATIONS[next];
  await updateDoc(doc(db, "games", code), {
    phase: next,
    phaseEndsAt: duration
      ? Timestamp.fromMillis(Date.now() + duration * 1000)
      : null,
  });
}

export async function submitVote(
  code: string,
  checkpoint: 1 | 2,
  accusations: { suspectUid: string; personaId?: string }[]
): Promise<void> {
  const user = await authReady;
  await setDoc(doc(db, "games", code, "votes", `${checkpoint}-${user.uid}`), {
    checkpoint,
    voterUid: user.uid,
    accusations,
  });
}

export async function updateFinalStrategy(
  code: string,
  bullets: [string, string, string]
): Promise<void> {
  const user = await authReady;
  await updateDoc(doc(db, "games", code), {
    finalStrategy: {
      bullets,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    },
  });
}

export async function setOverrideGrade(
  code: string,
  grade: number
): Promise<void> {
  await updateDoc(doc(db, "games", code), {
    "judge.overrideGrade": grade,
  });
}

const startGameFn = httpsCallable<{ code: string; devMode?: boolean }, void>(
  functions,
  "startGame",
  { timeout: 120_000 }
);
const judgeStrategyFn = httpsCallable<{ code: string }, void>(
  functions,
  "judgeStrategy",
  { timeout: 120_000 }
);

export async function startGame(code: string, devMode = false): Promise<void> {
  await authReady;
  await startGameFn({ code, devMode });
}

export async function judgeStrategy(code: string): Promise<void> {
  await authReady;
  await judgeStrategyFn({ code });
}
