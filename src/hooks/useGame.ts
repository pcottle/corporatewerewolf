import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { authReady, db } from "../firebase";
import type { Game, Player, PrivateRole, Vote } from "../types";

export interface GameState {
  loading: boolean;
  notFound: boolean;
  user: User | null;
  game: Game | null;
  players: Player[];
  myRole: PrivateRole | null;
  votes: Vote[];
  isAdmin: boolean;
  hasJoined: boolean;
}

export function useGame(code: string | undefined): GameState {
  const [user, setUser] = useState<User | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [players, setPlayers] = useState<Player[]>([]);
  const [myRole, setMyRole] = useState<PrivateRole | null>(null);
  const [votes, setVotes] = useState<Vote[]>([]);

  useEffect(() => {
    let cancelled = false;
    authReady.then((u) => {
      if (!cancelled) setUser(u);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!code || !user) return;

    const unsubGame = onSnapshot(
      doc(db, "games", code),
      (snap) => {
        setLoading(false);
        if (!snap.exists()) {
          setNotFound(true);
          setGame(null);
        } else {
          setNotFound(false);
          setGame(snap.data() as Game);
        }
      },
      () => {
        setLoading(false);
        setNotFound(true);
      }
    );

    const unsubPlayers = onSnapshot(
      query(collection(db, "games", code, "players"), orderBy("joinedAt")),
      (snap) => {
        setPlayers(
          snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as Player)
        );
      },
      () => setPlayers([])
    );

    const unsubRole = onSnapshot(
      doc(db, "games", code, "private", user.uid),
      (snap) => {
        setMyRole(snap.exists() ? (snap.data() as PrivateRole) : null);
      },
      () => setMyRole(null)
    );

    const unsubVotes = onSnapshot(
      collection(db, "games", code, "votes"),
      (snap) => {
        setVotes(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Vote));
      },
      () => setVotes([])
    );

    return () => {
      unsubGame();
      unsubPlayers();
      unsubRole();
      unsubVotes();
    };
  }, [code, user]);

  return {
    loading,
    notFound,
    user,
    game,
    players,
    myRole,
    votes,
    isAdmin: !!user && !!game && game.adminUid === user.uid,
    hasJoined: !!user && players.some((p) => p.uid === user.uid),
  };
}
