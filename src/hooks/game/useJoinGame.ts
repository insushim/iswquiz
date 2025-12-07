import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRoomByCode, joinRoom } from '@/services/firebase/firestore';
import { joinGameSession } from '@/services/firebase/realtime';
import { useAuth } from '@/hooks/auth/useAuth';

interface UseJoinGameReturn {
  isJoining: boolean;
  error: string | null;
  joinWithCode: (code: string, nickname: string) => Promise<boolean>;
  validateCode: (code: string) => Promise<boolean>;
}

export const useJoinGame = (): UseJoinGameReturn => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 코드 유효성 검사
  const validateCode = useCallback(async (code: string): Promise<boolean> => {
    if (!code || code.length !== 6) {
      setError('6자리 코드를 입력해주세요.');
      return false;
    }

    try {
      const room = await getRoomByCode(code);
      if (!room) {
        setError('유효하지 않은 코드입니다.');
        return false;
      }

      if (room.status === 'finished') {
        setError('이미 종료된 게임입니다.');
        return false;
      }

      if (room.status === 'playing' && !room.settings.allowLateJoin) {
        setError('이미 시작된 게임입니다.');
        return false;
      }

      if (room.participants.length >= room.settings.maxParticipants) {
        setError('인원이 가득 찼습니다.');
        return false;
      }

      setError(null);
      return true;
    } catch (err) {
      console.error('Error validating code:', err);
      setError('코드 확인에 실패했습니다.');
      return false;
    }
  }, []);

  // 게임 참가
  const joinWithCode = useCallback(async (code: string, nickname: string): Promise<boolean> => {
    if (!nickname || nickname.trim().length < 2) {
      setError('닉네임을 2자 이상 입력해주세요.');
      return false;
    }

    setIsJoining(true);
    setError(null);

    try {
      // 코드로 방 찾기
      const room = await getRoomByCode(code);
      if (!room) {
        setError('유효하지 않은 코드입니다.');
        setIsJoining(false);
        return false;
      }

      // 참가자 ID 생성 (로그인 사용자면 uid, 아니면 랜덤)
      const odId = user?.uid || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Firestore에 참가자 추가
      await joinRoom(room.id, {
        odId,
        displayName: nickname.trim(),
        score: 0,
        correctAnswers: 0,
        streak: 0,
        rank: 0,
        answers: [],
      });

      // Realtime Database에도 참가자 추가
      await joinGameSession(room.id, {
        odId,
        name: nickname.trim(),
        avatarIndex: Math.floor(Math.random() * 10),
      });

      // 대기 페이지로 이동
      navigate(`/game/waiting/${room.code}?nickname=${encodeURIComponent(nickname.trim())}&odId=${odId}`);

      return true;
    } catch (err) {
      console.error('Error joining game:', err);
      setError('게임 참가에 실패했습니다.');
      return false;
    } finally {
      setIsJoining(false);
    }
  }, [user, navigate]);

  return {
    isJoining,
    error,
    joinWithCode,
    validateCode,
  };
};
