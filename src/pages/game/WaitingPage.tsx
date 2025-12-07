import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Copy, Check, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface Participant {
  id: string;
  name: string;
  isHost?: boolean;
}

export const WaitingPage: React.FC = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nickname = searchParams.get('nickname') || '익명';

  const [copied, setCopied] = useState(false);
  const [participants] = useState<Participant[]>([
    { id: '1', name: nickname, isHost: false },
  ]);
  const [isHost] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(roomCode || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = () => {
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      navigate(`/game/play/${roomCode}`);
    }
  }, [countdown, navigate, roomCode]);

  if (countdown !== null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600">
        <motion.div
          key={countdown}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          className="text-center text-white"
        >
          <div className="text-[200px] font-bold leading-none">
            {countdown === 0 ? '🚀' : countdown}
          </div>
          <p className="text-2xl mt-4">
            {countdown === 0 ? '게임 시작!' : '준비하세요!'}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Room Code */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">입장 코드</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-5xl font-mono font-bold tracking-widest">
                    {roomCode}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleCopy}
                    className="ml-2"
                  >
                    {copied ? (
                      <Check className="h-5 w-5 text-green-500" />
                    ) : (
                      <Copy className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Participants */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                참가자 ({participants.length}명)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {participants.map((participant, index) => (
                  <motion.div
                    key={participant.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-muted"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{participant.name.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium truncate">{participant.name}</span>
                    {participant.isHost && (
                      <span className="text-xs bg-primary text-primary-foreground px-1.5 py-0.5 rounded">
                        호스트
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>

              {participants.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>참가자를 기다리는 중...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Waiting Message or Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center"
        >
          {isHost ? (
            <Button
              size="xl"
              variant="game"
              onClick={handleStartGame}
              disabled={participants.length < 1}
            >
              <Play className="mr-2 h-5 w-5" />
              게임 시작하기
            </Button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-lg">호스트가 게임을 시작할 때까지 기다려주세요</span>
              </div>
              <p className="text-sm text-muted-foreground">
                곧 게임이 시작됩니다!
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
