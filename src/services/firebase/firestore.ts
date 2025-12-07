import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  increment,
  arrayUnion,
  arrayRemove,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './config';
import type { Quiz, Question } from '@/types';

// Simplified room interface for this service
interface SimpleRoom {
  id: string;
  code: string;
  hostId: string;
  quizId: string;
  status: 'waiting' | 'playing' | 'finished';
  settings: {
    timePerQuestion: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showCorrectAnswer: boolean;
    showExplanation: boolean;
    allowLateJoin: boolean;
    maxParticipants: number;
  };
  currentQuestionIndex: number;
  participants: string[];
  createdAt: Date;
  startedAt: Date | null;
  endedAt: Date | null;
}

interface SimpleParticipant {
  odId: string;
  displayName: string;
  score: number;
  correctAnswers: number;
  streak: number;
  rank: number;
  answers: unknown[];
  joinedAt?: Date;
}

// Export types with different names to avoid conflicts
export type FirestoreRoom = SimpleRoom;
export type FirestoreParticipant = SimpleParticipant;

// Use local types for this module
type QuizRoom = SimpleRoom;
type GameParticipant = SimpleParticipant;

// ============ 퀴즈 관련 ============

export const createQuiz = async (quiz: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const quizRef = doc(collection(db, 'quizzes'));
  const quizData = {
    ...quiz,
    id: quizRef.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(quizRef, quizData);
  return quizRef.id;
};

export const getQuiz = async (quizId: string): Promise<Quiz | null> => {
  const quizDoc = await getDoc(doc(db, 'quizzes', quizId));
  if (!quizDoc.exists()) return null;
  return quizDoc.data() as Quiz;
};

export const updateQuiz = async (quizId: string, data: Partial<Quiz>): Promise<void> => {
  await updateDoc(doc(db, 'quizzes', quizId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const deleteQuiz = async (quizId: string): Promise<void> => {
  await deleteDoc(doc(db, 'quizzes', quizId));
};

export const getQuizzesByTeacher = async (
  teacherId: string,
  pageSize: number = 10,
  lastDoc?: any
): Promise<Quiz[]> => {
  const constraints: QueryConstraint[] = [
    where('createdBy', '==', teacherId),
    orderBy('createdAt', 'desc'),
    limit(pageSize),
  ];

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, 'quizzes'), ...constraints);
  const snapshot = await getDocs(q);

  return snapshot.docs.map(doc => doc.data() as Quiz);
};

// ============ 문제 관련 ============

export const addQuestions = async (quizId: string, questions: Partial<Question>[]): Promise<void> => {
  const batch = writeBatch(db);

  questions.forEach((question, index) => {
    const questionRef = doc(collection(db, 'quizzes', quizId, 'questions'));
    batch.set(questionRef, {
      ...question,
      id: questionRef.id,
      order: index,
    });
  });

  await batch.commit();
};

export const getQuestions = async (quizId: string): Promise<Question[]> => {
  const q = query(
    collection(db, 'quizzes', quizId, 'questions'),
    orderBy('order', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data() as Question);
};

// ============ 퀴즈 방 관련 ============

const generateRoomCode = (): string => {
  const chars = '0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const createRoom = async (
  hostId: string,
  quizId: string,
  settings: QuizRoom['settings']
): Promise<QuizRoom> => {
  const roomRef = doc(collection(db, 'rooms'));
  const roomCode = generateRoomCode();

  const roomData: QuizRoom = {
    id: roomRef.id,
    code: roomCode,
    hostId,
    quizId,
    status: 'waiting',
    settings,
    currentQuestionIndex: 0,
    participants: [],
    createdAt: new Date(),
    startedAt: null,
    endedAt: null,
  };

  await setDoc(roomRef, {
    ...roomData,
    createdAt: serverTimestamp(),
  });

  return roomData;
};

export const getRoom = async (roomId: string): Promise<QuizRoom | null> => {
  const roomDoc = await getDoc(doc(db, 'rooms', roomId));
  if (!roomDoc.exists()) return null;
  return roomDoc.data() as QuizRoom;
};

export const getRoomByCode = async (code: string): Promise<QuizRoom | null> => {
  const q = query(
    collection(db, 'rooms'),
    where('code', '==', code),
    where('status', 'in', ['waiting', 'playing']),
    limit(1)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) return null;
  return snapshot.docs[0].data() as QuizRoom;
};

export const updateRoomStatus = async (
  roomId: string,
  status: QuizRoom['status']
): Promise<void> => {
  const updateData: any = { status };

  if (status === 'playing') {
    updateData.startedAt = serverTimestamp();
  } else if (status === 'finished') {
    updateData.endedAt = serverTimestamp();
  }

  await updateDoc(doc(db, 'rooms', roomId), updateData);
};

export const subscribeToRoom = (
  roomId: string,
  callback: (room: QuizRoom | null) => void
): (() => void) => {
  return onSnapshot(doc(db, 'rooms', roomId), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as QuizRoom);
    } else {
      callback(null);
    }
  });
};

// ============ 참가자 관련 ============

export const joinRoom = async (
  roomId: string,
  participant: Omit<GameParticipant, 'joinedAt'>
): Promise<void> => {
  const participantRef = doc(db, 'rooms', roomId, 'participants', participant.odId);

  await setDoc(participantRef, {
    ...participant,
    joinedAt: serverTimestamp(),
  });

  await updateDoc(doc(db, 'rooms', roomId), {
    participants: arrayUnion(participant.odId),
  });
};

export const leaveRoom = async (roomId: string, odId: string): Promise<void> => {
  const participantRef = doc(db, 'rooms', roomId, 'participants', odId);
  await deleteDoc(participantRef);

  await updateDoc(doc(db, 'rooms', roomId), {
    participants: arrayRemove(odId),
  });
};

export const getParticipants = async (roomId: string): Promise<GameParticipant[]> => {
  const snapshot = await getDocs(collection(db, 'rooms', roomId, 'participants'));
  return snapshot.docs.map(doc => doc.data() as GameParticipant);
};

export const subscribeToParticipants = (
  roomId: string,
  callback: (participants: GameParticipant[]) => void
): (() => void) => {
  return onSnapshot(
    collection(db, 'rooms', roomId, 'participants'),
    (snapshot) => {
      const participants = snapshot.docs.map(doc => doc.data() as GameParticipant);
      callback(participants);
    }
  );
};

// ============ 답변 기록 ============

export const submitAnswer = async (
  roomId: string,
  odId: string,
  questionIndex: number,
  answer: number,
  timeSpent: number
): Promise<void> => {
  const answerRef = doc(collection(db, 'rooms', roomId, 'answers'));

  await setDoc(answerRef, {
    odId,
    odIndex: questionIndex,
    answer,
    timeSpent,
    submittedAt: serverTimestamp(),
  });
};

// ============ 점수 업데이트 ============

export const updateParticipantScore = async (
  roomId: string,
  odId: string,
  scoreToAdd: number,
  isCorrect: boolean
): Promise<void> => {
  const participantRef = doc(db, 'rooms', roomId, 'participants', odId);

  await updateDoc(participantRef, {
    score: increment(scoreToAdd),
    correctAnswers: increment(isCorrect ? 1 : 0),
    streak: isCorrect ? increment(1) : 0,
  });
};

// ============ 사용자 통계 ============

export const updateUserStats = async (
  userId: string,
  gameResult: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    rank: number;
    totalParticipants: number;
  }
): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const isWin = gameResult.rank === 1;

  await updateDoc(userRef, {
    'stats.totalGames': increment(1),
    'stats.totalScore': increment(gameResult.score),
    'stats.totalCorrect': increment(gameResult.correctAnswers),
    'stats.totalQuestions': increment(gameResult.totalQuestions),
    'stats.winCount': increment(isWin ? 1 : 0),
    'stats.exp': increment(Math.floor(gameResult.score / 10)),
  });
};

// ============ 학급 관련 ============

export const createClass = async (
  teacherId: string,
  name: string,
  grade: number
): Promise<string> => {
  const classRef = doc(collection(db, 'classes'));

  await setDoc(classRef, {
    id: classRef.id,
    name,
    grade,
    teacherId,
    studentIds: [],
    createdAt: serverTimestamp(),
  });

  return classRef.id;
};

export const addStudentToClass = async (
  classId: string,
  studentId: string
): Promise<void> => {
  await updateDoc(doc(db, 'classes', classId), {
    studentIds: arrayUnion(studentId),
  });
};

export const removeStudentFromClass = async (
  classId: string,
  studentId: string
): Promise<void> => {
  await updateDoc(doc(db, 'classes', classId), {
    studentIds: arrayRemove(studentId),
  });
};

export const getTeacherClasses = async (teacherId: string): Promise<any[]> => {
  const q = query(
    collection(db, 'classes'),
    where('teacherId', '==', teacherId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => doc.data());
};
