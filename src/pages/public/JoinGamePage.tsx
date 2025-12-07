import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/auth/useAuth';

export const JoinGamePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuth();

  const [code, setCode] = useState(searchParams.get('code') || '');
  const [nickname, setNickname] = useState(user?.displayName || '');
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  const handleJoin = async () => {
    if (!code || code.length !== 6) {
      setError('6자리 입장 코드를 입력해주세요.');
      return;
    }
    if (!nickname || nickname.length < 2) {
      setError('닉네임은 2자 이상이어야 합니다.');
      return;
    }

    setIsJoining(true);
    setError('');

    try {
      // TODO: Verify room exists and join
      navigate(`/game/waiting/${code}?nickname=${encodeURIComponent(nickname)}`);
    } catch {
      setError('퀴즈방을 찾을 수 없습니다. 코드를 확인해주세요.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mx-auto mb-4 w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center"
            >
              <Gamepad2 className="h-10 w-10 text-white" />
            </motion.div>
            <CardTitle className="text-2xl">퀴즈 참가하기</CardTitle>
            <CardDescription>
              선생님이 알려준 6자리 코드를 입력하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="code">입장 코드</Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="text-center text-3xl font-mono tracking-widest h-16"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nickname">닉네임</Label>
              <Input
                id="nickname"
                type="text"
                maxLength={20}
                placeholder="닉네임을 입력하세요"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                disabled={isAuthenticated}
              />
              {isAuthenticated && (
                <p className="text-xs text-muted-foreground">
                  로그인된 계정의 이름을 사용합니다
                </p>
              )}
            </div>

            <Button
              onClick={handleJoin}
              className="w-full"
              size="lg"
              isLoading={isJoining}
              disabled={code.length !== 6 || nickname.length < 2}
            >
              입장하기
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            {!isAuthenticated && (
              <p className="text-center text-sm text-muted-foreground">
                계정이 있다면{' '}
                <a href="/login" className="text-primary hover:underline">
                  로그인
                </a>
                하여 기록을 저장하세요
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
