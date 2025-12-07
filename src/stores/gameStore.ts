import { create } from 'zustand';
import type { Question, Participant } from '@/types';

interface GameState {
  // 현재 게임 상태
  roomId: string | null;
  roomCode: string | null;
  isHost: boolean;
  status: 'idle' | 'waiting' | 'countdown' | 'playing' | 'showing_results' | 'finished';

  // 문제 관련
  questions: Question[];
  currentQuestionIndex: number;
  currentQuestion: Question | null;

  // 참가자 관련
  participants: Participant[];
  myParticipantId: string | null;

  // 점수 관련
  myScore: number;
  myStreak: number;
  myCorrectAnswers: number;

  // 타이머
  timeLeft: number;
  questionStartTime: number | null;

  // UI 상태
  selectedAnswer: number | null;
  hasAnswered: boolean;
  showFeedback: boolean;
}

interface GameActions {
  // 게임 설정
  setRoom: (roomId: string, roomCode: string, isHost: boolean) => void;
  setQuestions: (questions: Question[]) => void;
  setParticipants: (participants: Participant[]) => void;
  setMyParticipantId: (id: string) => void;

  // 상태 변경
  setStatus: (status: GameState['status']) => void;
  setCurrentQuestion: (index: number) => void;
  setTimeLeft: (time: number) => void;
  decrementTime: () => void;

  // 답변 관련
  selectAnswer: (answer: number) => void;
  submitAnswer: () => void;
  addScore: (points: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;

  // 피드백
  showAnswerFeedback: () => void;
  hideAnswerFeedback: () => void;

  // 다음 문제
  nextQuestion: () => void;

  // 초기화
  resetGame: () => void;
}

const initialState: GameState = {
  roomId: null,
  roomCode: null,
  isHost: false,
  status: 'idle',
  questions: [],
  currentQuestionIndex: 0,
  currentQuestion: null,
  participants: [],
  myParticipantId: null,
  myScore: 0,
  myStreak: 0,
  myCorrectAnswers: 0,
  timeLeft: 0,
  questionStartTime: null,
  selectedAnswer: null,
  hasAnswered: false,
  showFeedback: false,
};

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  ...initialState,

  setRoom: (roomId, roomCode, isHost) =>
    set({ roomId, roomCode, isHost }),

  setQuestions: (questions) =>
    set({ questions }),

  setParticipants: (participants) =>
    set({ participants }),

  setMyParticipantId: (id) =>
    set({ myParticipantId: id }),

  setStatus: (status) =>
    set({ status }),

  setCurrentQuestion: (index) => {
    const { questions } = get();
    const question = questions[index] || null;
    set({
      currentQuestionIndex: index,
      currentQuestion: question,
      timeLeft: question?.timeLimit || 30,
      questionStartTime: Date.now(),
      selectedAnswer: null,
      hasAnswered: false,
      showFeedback: false,
    });
  },

  setTimeLeft: (time) =>
    set({ timeLeft: time }),

  decrementTime: () =>
    set((state) => ({ timeLeft: Math.max(0, state.timeLeft - 1) })),

  selectAnswer: (answer) => {
    const { hasAnswered } = get();
    if (!hasAnswered) {
      set({ selectedAnswer: answer });
    }
  },

  submitAnswer: () => {
    const { hasAnswered } = get();
    if (!hasAnswered) {
      set({ hasAnswered: true });
    }
  },

  addScore: (points) =>
    set((state) => ({ myScore: state.myScore + points })),

  incrementStreak: () =>
    set((state) => ({
      myStreak: state.myStreak + 1,
      myCorrectAnswers: state.myCorrectAnswers + 1,
    })),

  resetStreak: () =>
    set({ myStreak: 0 }),

  showAnswerFeedback: () =>
    set({ showFeedback: true }),

  hideAnswerFeedback: () =>
    set({ showFeedback: false }),

  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    const nextIndex = currentQuestionIndex + 1;

    if (nextIndex < questions.length) {
      get().setCurrentQuestion(nextIndex);
    } else {
      set({ status: 'finished' });
    }
  },

  resetGame: () =>
    set(initialState),
}));
