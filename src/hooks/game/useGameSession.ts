import { useState, useEffect, useCallback, useRef } from 'react';
import {
  createGameSession,
  updateGameStatus,
  updateGameState,
  setCurrentQuestion,
  subscribeToGameSession,
  joinGameSession,
  leaveGameSession,
  submitAnswer as rtSubmitAnswer,
  subscribeToParticipants,
  subscribeToScores,
  subscribeToLeaderboard,
  updateScore,
  updateLeaderboard,
  cleanupGameSession,
  setRoomCode,
  type GameSession,
  type RealtimeParticipant,
  type RealtimeScore,
  type LeaderboardEntry,
} from '@/services/firebase/realtime';
import { getQuestions } from '@/services/firebase/firestore';
import type { Question } from '@/types';

interface UseGameSessionOptions {
  roomId: string;
  roomCode: string;
  isHost: boolean;
  odId: string;
  userName: string;
}

interface GameState {
  session: GameSession | null;
  participants: Record<string, RealtimeParticipant>;
  scores: Record<string, RealtimeScore>;
  leaderboard: LeaderboardEntry[];
  currentAnswers: Record<string, { answer: number; timestamp: number }>;
  questions: Question[];
  isLoading: boolean;
  error: string | null;
}

export const useGameSession = (options: UseGameSessionOptions) => {
  const { roomId, roomCode, isHost, odId, userName } = options;

  const [state, setState] = useState<GameState>({
    session: null,
    participants: {},
    scores: {},
    leaderboard: [],
    currentAnswers: {},
    questions: [],
    isLoading: true,
    error: null,
  });

  const unsubscribersRef = useRef<(() => void)[]>([]);
  const questionsRef = useRef<Question[]>([]);

  // 세션 초기화
  const initializeSession = useCallback(async () => {
    try {
      if (isHost) {
        // 호스트: 새 세션 생성
        await createGameSession(roomId, odId, roomId);
        await setRoomCode(roomCode, roomId, odId);

        // 문제 로드
        const questions = await getQuestions(roomId);
        questionsRef.current = questions;
        setState(prev => ({ ...prev, questions }));
      }

      // 참가자로 입장
      await joinGameSession(roomId, {
        odId: odId,
        name: userName,
        avatarIndex: Math.floor(Math.random() * 10),
      });

      // 세션 구독
      const unsubSession = subscribeToGameSession(roomId, (session) => {
        setState(prev => ({ ...prev, session }));
      });
      unsubscribersRef.current.push(unsubSession);

      // 참가자 구독
      const unsubParticipants = subscribeToParticipants(roomId, {
        onValue: (participants) => {
          setState(prev => ({ ...prev, participants }));
        },
      });
      unsubscribersRef.current.push(unsubParticipants);

      // 점수 구독
      const unsubScores = subscribeToScores(roomId, (scores) => {
        setState(prev => ({ ...prev, scores }));
      });
      unsubscribersRef.current.push(unsubScores);

      // 리더보드 구독
      const unsubLeaderboard = subscribeToLeaderboard(roomId, (leaderboard) => {
        setState(prev => ({ ...prev, leaderboard }));
      });
      unsubscribersRef.current.push(unsubLeaderboard);

      setState(prev => ({ ...prev, isLoading: false }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: '게임 세션 초기화에 실패했습니다.',
      }));
    }
  }, [roomId, roomCode, isHost, odId, userName]);

  // 정리
  const cleanup = useCallback(async () => {
    unsubscribersRef.current.forEach(unsub => unsub());
    unsubscribersRef.current = [];

    await leaveGameSession(roomId, odId);

    if (isHost) {
      await cleanupGameSession(roomId, roomCode);
    }
  }, [roomId, roomCode, isHost, odId]);

  useEffect(() => {
    initializeSession();
    return () => {
      cleanup();
    };
  }, [initializeSession, cleanup]);

  // 게임 시작 (호스트만)
  const startGame = useCallback(async () => {
    if (!isHost || questionsRef.current.length === 0) return;

    await updateGameStatus(roomId, 'countdown');

    // 카운트다운 후 첫 문제
    setTimeout(async () => {
      await updateGameStatus(roomId, 'question');
      await showQuestion(0);
    }, 3000);
  }, [isHost, roomId]);

  // 문제 표시
  const showQuestion = useCallback(async (index: number) => {
    const question = questionsRef.current[index];
    if (!question) return;

    await setCurrentQuestion(roomId, {
      question: question.question,
      options: question.options || [],
      timeLimit: question.timeLimit || 30,
      points: question.points,
    });

    await updateGameState(roomId, {
      currentQuestionIndex: index,
      showingResults: false,
    });
  }, [roomId]);

  // 답변 제출
  const submitAnswer = useCallback(async (answer: number) => {
    const currentIndex = state.session?.state.currentQuestionIndex || 0;
    await rtSubmitAnswer(roomId, currentIndex, odId, answer);
  }, [roomId, odId, state.session?.state.currentQuestionIndex]);

  // 결과 표시 (호스트만)
  const showResults = useCallback(async () => {
    if (!isHost) return;

    await updateGameState(roomId, { showingResults: true });

    // 점수 계산
    const currentIndex = state.session?.state.currentQuestionIndex || 0;
    const question = questionsRef.current[currentIndex];
    const answers = state.currentAnswers;

    for (const [odId, answerData] of Object.entries(answers)) {
      const correctAnswer = typeof question.correctAnswer === 'number' ? question.correctAnswer : 0;
      const isCorrect = answerData.answer === correctAnswer;
      const currentScore = state.scores[odId]?.score || 0;
      const currentStreak = state.scores[odId]?.streak || 0;

      let points = 0;
      if (isCorrect) {
        const timeLimit = question.timeLimit || 30;
        const timeBonus = Math.floor((timeLimit * 1000 - (Date.now() - answerData.timestamp)) / 1000 * 5);
        const streakBonus = currentStreak * 10;
        points = question.points + Math.max(0, timeBonus) + streakBonus;
      }

      await updateScore(roomId, odId, {
        score: currentScore + points,
        correctAnswers: (state.scores[odId]?.correctAnswers || 0) + (isCorrect ? 1 : 0),
        streak: isCorrect ? currentStreak + 1 : 0,
        lastAnswerTime: answerData.timestamp,
      });
    }

    // 리더보드 업데이트
    const newLeaderboard = Object.entries(state.scores)
      .map(([odId, score]) => ({
        odId,
        name: state.participants[odId]?.name || '알 수 없음',
        score: score.score,
        rank: 0,
      }))
      .sort((a, b) => b.score - a.score)
      .map((entry, index) => ({ ...entry, rank: index + 1 }));

    await updateLeaderboard(roomId, newLeaderboard);
  }, [isHost, roomId, state]);

  // 다음 문제 (호스트만)
  const nextQuestion = useCallback(async () => {
    if (!isHost) return;

    const currentIndex = state.session?.state.currentQuestionIndex || 0;
    const nextIndex = currentIndex + 1;

    if (nextIndex >= questionsRef.current.length) {
      // 게임 종료
      await updateGameStatus(roomId, 'finished');
    } else {
      await showQuestion(nextIndex);
    }
  }, [isHost, roomId, state.session?.state.currentQuestionIndex, showQuestion]);

  // 게임 종료 (호스트만)
  const endGame = useCallback(async () => {
    if (!isHost) return;
    await updateGameStatus(roomId, 'finished');
  }, [isHost, roomId]);

  return {
    ...state,
    startGame,
    submitAnswer,
    showResults,
    nextQuestion,
    endGame,
  };
};
