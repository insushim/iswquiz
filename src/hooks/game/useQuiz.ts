import { useState, useCallback } from 'react';
import { createQuiz, addQuestions, createRoom, getQuiz, deleteQuiz } from '@/services/firebase/firestore';
import { generateQuestions } from '@/services/ai/gemini';
import { useAuth } from '@/hooks/auth/useAuth';
import type { Quiz, Question, Subject, Difficulty, QuestionType, GameMode } from '@/types';

interface CreateQuizParams {
  title: string;
  description?: string;
  subject: Subject;
  grade: number;
  chapter?: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  questionCount: number;
  timePerQuestion: number;
  gameMode: GameMode;
}

interface UseQuizReturn {
  isCreating: boolean;
  isGenerating: boolean;
  error: string | null;
  createQuizWithAI: (params: CreateQuizParams) => Promise<string | null>;
  createQuizWithQuestions: (quiz: Partial<Quiz>, questions: Question[]) => Promise<string | null>;
  startQuizGame: (quizId: string) => Promise<{ roomId: string; code: string } | null>;
  loadQuiz: (quizId: string) => Promise<Quiz | null>;
  removeQuiz: (quizId: string) => Promise<boolean>;
}

export const useQuiz = (): UseQuizReturn => {
  const { user } = useAuth();

  const [isCreating, setIsCreating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // AI로 문제 생성하여 퀴즈 만들기
  const createQuizWithAI = useCallback(async (params: CreateQuizParams): Promise<string | null> => {
    if (!user) {
      setError('로그인이 필요합니다.');
      return null;
    }

    setIsCreating(true);
    setIsGenerating(true);
    setError(null);

    try {
      // AI로 문제 생성
      const questions = await generateQuestions({
        subject: params.subject,
        grade: params.grade,
        chapter: params.chapter,
        questionType: params.questionType,
        difficulty: params.difficulty,
        count: params.questionCount,
      });

      setIsGenerating(false);

      // 퀴즈 생성
      const quizId = await createQuiz({
        title: params.title,
        description: params.description || '',
        subject: params.subject,
        grade: params.grade,
        chapter: params.chapter,
        createdBy: user.uid,
        questionCount: questions.length,
        settings: {
          timePerQuestion: params.timePerQuestion,
          shuffleQuestions: true,
          shuffleOptions: true,
          showCorrectAnswer: true,
          showExplanation: true,
          allowLatejoin: true,
          maxParticipants: 40,
        },
        isPublished: false,
        playCount: 0,
        averageScore: 0,
        tags: [params.subject, `${params.grade}학년`, params.difficulty],
      });

      // 문제 추가
      await addQuestions(quizId, questions);

      return quizId;
    } catch (err) {
      console.error('Error creating quiz:', err);
      setError('퀴즈 생성에 실패했습니다.');
      return null;
    } finally {
      setIsCreating(false);
      setIsGenerating(false);
    }
  }, [user]);

  // 직접 문제를 입력하여 퀴즈 만들기
  const createQuizWithQuestions = useCallback(async (
    quizData: Partial<Quiz>,
    questions: Question[]
  ): Promise<string | null> => {
    if (!user) {
      setError('로그인이 필요합니다.');
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const quizId = await createQuiz({
        title: quizData.title || '제목 없음',
        description: quizData.description || '',
        subject: quizData.subject || 'math',
        grade: quizData.grade || 6,
        chapter: quizData.chapter,
        createdBy: user.uid,
        questionCount: questions.length,
        settings: quizData.settings || {
          timePerQuestion: 30,
          shuffleQuestions: true,
          shuffleOptions: true,
          showCorrectAnswer: true,
          showExplanation: true,
          allowLatejoin: true,
          maxParticipants: 40,
        },
        isPublished: false,
        playCount: 0,
        averageScore: 0,
        tags: quizData.tags || [],
      });

      await addQuestions(quizId, questions);

      return quizId;
    } catch (err) {
      console.error('Error creating quiz:', err);
      setError('퀴즈 생성에 실패했습니다.');
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [user]);

  // 퀴즈 게임 시작 (방 생성)
  const startQuizGame = useCallback(async (
    quizId: string
  ): Promise<{ roomId: string; code: string } | null> => {
    if (!user) {
      setError('로그인이 필요합니다.');
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const quiz = await getQuiz(quizId);
      if (!quiz) {
        setError('퀴즈를 찾을 수 없습니다.');
        return null;
      }

      const room = await createRoom(user.uid, quizId, {
        timePerQuestion: quiz.settings?.timePerQuestion || 30,
        shuffleQuestions: quiz.settings?.shuffleQuestions ?? true,
        shuffleOptions: quiz.settings?.shuffleOptions ?? true,
        showCorrectAnswer: quiz.settings?.showCorrectAnswer ?? true,
        showExplanation: quiz.settings?.showExplanation ?? true,
        allowLateJoin: quiz.settings?.allowLatejoin ?? true,
        maxParticipants: quiz.settings?.maxParticipants || 40,
      });

      return { roomId: room.id, code: room.code };
    } catch (err) {
      console.error('Error starting quiz game:', err);
      setError('게임 시작에 실패했습니다.');
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [user]);

  // 퀴즈 로드
  const loadQuiz = useCallback(async (quizId: string): Promise<Quiz | null> => {
    try {
      return await getQuiz(quizId);
    } catch (err) {
      console.error('Error loading quiz:', err);
      setError('퀴즈를 불러오는데 실패했습니다.');
      return null;
    }
  }, []);

  // 퀴즈 삭제
  const removeQuiz = useCallback(async (quizId: string): Promise<boolean> => {
    try {
      await deleteQuiz(quizId);
      return true;
    } catch (err) {
      console.error('Error deleting quiz:', err);
      setError('퀴즈 삭제에 실패했습니다.');
      return false;
    }
  }, []);

  return {
    isCreating,
    isGenerating,
    error,
    createQuizWithAI,
    createQuizWithQuestions,
    startQuizGame,
    loadQuiz,
    removeQuiz,
  };
};
