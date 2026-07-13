import * as admin from "firebase-admin";
import { setGlobalOptions } from "firebase-functions/v2";
import { onCall, HttpsError, CallableRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { GoogleGenAI } from "@google/genai";
import { handleStartGame } from "./startGame";
import { handleJudgeStrategy } from "./judge";

admin.initializeApp();
setGlobalOptions({ maxInstances: 10 });

const geminiKey = defineSecret("GEMINI_API_KEY");

const getAi = (): GoogleGenAI | null => {
  const key = geminiKey.value();
  return key ? new GoogleGenAI({ apiKey: key }) : null;
};

const db = () => admin.firestore();

async function requireAdmin(
  request: CallableRequest<{ code?: string }>
): Promise<{ code: string; gameRef: FirebaseFirestore.DocumentReference; game: FirebaseFirestore.DocumentData }> {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError("unauthenticated", "Sign-in required.");
  }
  const code = (request.data?.code ?? "").toUpperCase();
  if (!/^[A-Z2-9]{4,8}$/.test(code)) {
    throw new HttpsError("invalid-argument", "Invalid game code.");
  }
  const gameRef = db().doc(`games/${code}`);
  const snap = await gameRef.get();
  if (!snap.exists) {
    throw new HttpsError("not-found", `No game at ${code}.`);
  }
  const game = snap.data()!;
  if (game.adminUid !== uid) {
    throw new HttpsError("permission-denied", "Only the facilitator can do that.");
  }
  return { code, gameRef, game };
}

export const startGame = onCall(
  { cors: true, secrets: [geminiKey], timeoutSeconds: 120 },
  async (request: CallableRequest<{ code: string; devMode?: boolean }>) => {
    const { code, gameRef, game } = await requireAdmin(request);
    return handleStartGame({
      db: db(),
      ai: getAi(),
      code,
      gameRef,
      game,
      devMode: request.data?.devMode === true,
    });
  }
);

export const judgeStrategy = onCall(
  { cors: true, secrets: [geminiKey], timeoutSeconds: 120 },
  async (request: CallableRequest<{ code: string }>) => {
    const { code, gameRef, game } = await requireAdmin(request);
    return handleJudgeStrategy({ db: db(), ai: getAi(), code, gameRef, game });
  }
);
