import type { Timestamp } from "firebase/firestore";
import type { Phase } from "@shared/gameData";

export type { Phase };

export interface Scenario {
  title: string;
  prompt: string;
}

export interface FinalStrategy {
  bullets: [string, string, string];
  updatedAt: Timestamp | null;
  updatedBy: string;
}

export interface JudgeResult {
  creativity: number;
  feasibility: number;
  impact: number;
  grade: number; // 1-5
  rationale: string;
  landedBadIdeas: string[];
  overrideGrade?: number;
}

export interface RevealSaboteur {
  uid: string;
  name: string;
  personaId: string;
  personaName: string;
  badIdea: string;
  identified: boolean;
  badIdeaLanded: boolean;
}

export interface RevealResult {
  saboteurs: RevealSaboteur[];
  personaPoints: number;
  totalScore: number;
}

export interface Game {
  adminUid: string;
  createdAt: Timestamp | null;
  phase: Phase;
  phaseEndsAt: Timestamp | null;
  scenario: Scenario;
  finalStrategy: FinalStrategy;
  judge?: JudgeResult;
  reveal?: RevealResult;
}

export interface Player {
  uid: string;
  name: string;
  joinedAt: Timestamp | null;
  isAdmin: boolean;
}

export interface PrivateRole {
  role: "saboteur" | "clean";
  personaId?: string;
  personaName?: string;
  behaviors?: string[];
  badIdea?: string;
}

export interface Accusation {
  suspectUid: string;
  personaId?: string;
}

export interface Vote {
  id: string;
  checkpoint: 1 | 2;
  voterUid: string;
  accusations: Accusation[];
}
