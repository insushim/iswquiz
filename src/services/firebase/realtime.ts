import {
  ref,
  set,
  get,
  update,
  remove,
  onValue,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  serverTimestamp,
  off,
} from 'firebase/database';
import { rtdb } from './config';

// ============ 게임 세션 관리 ============

export interface GameSession {
  info: {
    roomId: string;
    hostId: string;
    quizId: string;
    status: 'waiting' | 'countdown' | 'question' | 'result' | 'finished';
    createdAt: number;
  };
  state: {
    currentQuestionIndex: number;
    questionStartTime: number | null;
    showingResults: boolean;
  };
  currentQuestion: {
    question: string;
    options: string[];
    timeLimit: number;
    points: number;
  } | null;
}

export const createGameSession = async (
  roomId: string,
  hostId: string,
  quizId: string
): Promise<void> => {
  const sessionRef = ref(rtdb, `gameSessions/${roomId}`);

  await set(sessionRef, {
    info: {
      roomId,
      hostId,
      quizId,
      status: 'waiting',
      createdAt: serverTimestamp(),
    },
    state: {
      currentQuestionIndex: 0,
      questionStartTime: null,
      showingResults: false,
    },
    currentQuestion: null,
    participants: {},
    answers: {},
    scores: {},
    leaderboard: [],
  });
};

export const updateGameStatus = async (
  roomId: string,
  status: GameSession['info']['status']
): Promise<void> => {
  await update(ref(rtdb, `gameSessions/${roomId}/info`), { status });
};

export const updateGameState = async (
  roomId: string,
  state: Partial<GameSession['state']>
): Promise<void> => {
  await update(ref(rtdb, `gameSessions/${roomId}/state`), state);
};

export const setCurrentQuestion = async (
  roomId: string,
  question: GameSession['currentQuestion']
): Promise<void> => {
  await set(ref(rtdb, `gameSessions/${roomId}/currentQuestion`), question);
  await update(ref(rtdb, `gameSessions/${roomId}/state`), {
    questionStartTime: serverTimestamp(),
    showingResults: false,
  });
};

export const subscribeToGameSession = (
  roomId: string,
  callback: (session: GameSession | null) => void
): (() => void) => {
  const sessionRef = ref(rtdb, `gameSessions/${roomId}`);

  onValue(sessionRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as GameSession);
    } else {
      callback(null);
    }
  });

  return () => off(sessionRef);
};

// ============ 참가자 관리 ============

export interface RealtimeParticipant {
  odId: string;
  name: string;
  avatarIndex: number;
  joinedAt: number;
  isOnline: boolean;
  lastSeen: number;
}

export const joinGameSession = async (
  roomId: string,
  participant: Omit<RealtimeParticipant, 'joinedAt' | 'isOnline' | 'lastSeen'>
): Promise<void> => {
  const participantRef = ref(rtdb, `gameSessions/${roomId}/participants/${participant.odId}`);

  await set(participantRef, {
    ...participant,
    joinedAt: serverTimestamp(),
    isOnline: true,
    lastSeen: serverTimestamp(),
  });
};

export const leaveGameSession = async (roomId: string, odId: string): Promise<void> => {
  await remove(ref(rtdb, `gameSessions/${roomId}/participants/${odId}`));
};

export const updateParticipantPresence = async (
  roomId: string,
  odId: string,
  isOnline: boolean
): Promise<void> => {
  await update(ref(rtdb, `gameSessions/${roomId}/participants/${odId}`), {
    isOnline,
    lastSeen: serverTimestamp(),
  });
};

export const subscribeToParticipants = (
  roomId: string,
  callbacks: {
    onAdd?: (participant: RealtimeParticipant) => void;
    onChange?: (participant: RealtimeParticipant) => void;
    onRemove?: (odId: string) => void;
    onValue?: (participants: Record<string, RealtimeParticipant>) => void;
  }
): (() => void) => {
  const participantsRef = ref(rtdb, `gameSessions/${roomId}/participants`);
  const unsubscribers: (() => void)[] = [];

  if (callbacks.onValue) {
    unsubscribers.push(
      onValue(participantsRef, (snapshot) => {
        callbacks.onValue?.(snapshot.val() || {});
      }) as unknown as () => void
    );
  }

  if (callbacks.onAdd) {
    onChildAdded(participantsRef, (snapshot) => {
      callbacks.onAdd?.(snapshot.val() as RealtimeParticipant);
    });
  }

  if (callbacks.onChange) {
    onChildChanged(participantsRef, (snapshot) => {
      callbacks.onChange?.(snapshot.val() as RealtimeParticipant);
    });
  }

  if (callbacks.onRemove) {
    onChildRemoved(participantsRef, (snapshot) => {
      callbacks.onRemove?.(snapshot.key!);
    });
  }

  return () => {
    off(participantsRef);
  };
};

// ============ 답변 제출 ============

export interface RealtimeAnswer {
  answer: number;
  timestamp: number;
}

export const submitAnswer = async (
  roomId: string,
  questionIndex: number,
  odId: string,
  answer: number
): Promise<void> => {
  const answerRef = ref(rtdb, `gameSessions/${roomId}/answers/${questionIndex}/${odId}`);

  await set(answerRef, {
    answer,
    timestamp: serverTimestamp(),
  });
};

export const subscribeToAnswers = (
  roomId: string,
  questionIndex: number,
  callback: (answers: Record<string, RealtimeAnswer>) => void
): (() => void) => {
  const answersRef = ref(rtdb, `gameSessions/${roomId}/answers/${questionIndex}`);

  onValue(answersRef, (snapshot) => {
    callback(snapshot.val() || {});
  });

  return () => off(answersRef);
};

export const getAnswerCount = async (roomId: string, questionIndex: number): Promise<number> => {
  const answersRef = ref(rtdb, `gameSessions/${roomId}/answers/${questionIndex}`);
  const snapshot = await get(answersRef);

  if (!snapshot.exists()) return 0;
  return Object.keys(snapshot.val()).length;
};

// ============ 점수 관리 ============

export interface RealtimeScore {
  score: number;
  correctAnswers: number;
  streak: number;
  lastAnswerTime: number;
}

export const updateScore = async (
  roomId: string,
  odId: string,
  scoreData: Partial<RealtimeScore>
): Promise<void> => {
  await update(ref(rtdb, `gameSessions/${roomId}/scores/${odId}`), scoreData);
};

export const subscribeToScores = (
  roomId: string,
  callback: (scores: Record<string, RealtimeScore>) => void
): (() => void) => {
  const scoresRef = ref(rtdb, `gameSessions/${roomId}/scores`);

  onValue(scoresRef, (snapshot) => {
    callback(snapshot.val() || {});
  });

  return () => off(scoresRef);
};

// ============ 리더보드 ============

export interface LeaderboardEntry {
  odId: string;
  name: string;
  score: number;
  rank: number;
}

export const updateLeaderboard = async (
  roomId: string,
  leaderboard: LeaderboardEntry[]
): Promise<void> => {
  await set(ref(rtdb, `gameSessions/${roomId}/leaderboard`), leaderboard);
};

export const subscribeToLeaderboard = (
  roomId: string,
  callback: (leaderboard: LeaderboardEntry[]) => void
): (() => void) => {
  const leaderboardRef = ref(rtdb, `gameSessions/${roomId}/leaderboard`);

  onValue(leaderboardRef, (snapshot) => {
    callback(snapshot.val() || []);
  });

  return () => off(leaderboardRef);
};

// ============ 사용자 프레즌스 ============

export const setupPresence = (userId: string): (() => void) => {
  const presenceRef = ref(rtdb, `presence/${userId}`);
  const connectedRef = ref(rtdb, '.info/connected');

  onValue(connectedRef, (snapshot) => {
    if (snapshot.val() === true) {
      set(presenceRef, {
        online: true,
        lastSeen: serverTimestamp(),
      });

      // 연결 끊길 때 오프라인으로 설정
      set(ref(rtdb, `presence/${userId}/online`), false);
    }
  });

  return () => {
    off(connectedRef);
    set(presenceRef, {
      online: false,
      lastSeen: serverTimestamp(),
    });
  };
};

// ============ 룸 코드 매핑 ============

export const setRoomCode = async (code: string, roomId: string, hostId: string): Promise<void> => {
  await set(ref(rtdb, `roomCodes/${code}`), {
    roomId,
    hostId,
    createdAt: serverTimestamp(),
  });
};

export const getRoomIdByCode = async (code: string): Promise<string | null> => {
  const snapshot = await get(ref(rtdb, `roomCodes/${code}`));
  if (!snapshot.exists()) return null;
  return snapshot.val().roomId;
};

export const removeRoomCode = async (code: string): Promise<void> => {
  await remove(ref(rtdb, `roomCodes/${code}`));
};

// ============ 게임 세션 정리 ============

export const cleanupGameSession = async (roomId: string, code: string): Promise<void> => {
  await Promise.all([
    remove(ref(rtdb, `gameSessions/${roomId}`)),
    remove(ref(rtdb, `roomCodes/${code}`)),
  ]);
};
