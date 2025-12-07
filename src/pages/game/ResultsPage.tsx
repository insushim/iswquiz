import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, Home, RotateCcw, Share2, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// Simple confetti effect without external library
const fireConfetti = () => {
  const colors = ['#FFD700', '#FFA500', '#FF6347', '#00FF00', '#1E90FF'];
  const confettiCount = 50;

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
      position: fixed;
      width: 10px;
      height: 10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}vw;
      top: -10px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
      pointer-events: none;
      z-index: 9999;
      animation: confetti-fall ${2 + Math.random() * 2}s linear forwards;
    `;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 4000);
  }
};

// Add keyframes for confetti animation
const style = document.createElement('style');
style.textContent = `
  @keyframes confetti-fall {
    to {
      transform: translateY(100vh) rotate(720deg);
      opacity: 0;
    }
  }
`;
if (!document.querySelector('style[data-confetti]')) {
  style.setAttribute('data-confetti', 'true');
  document.head.appendChild(style);
}

interface PlayerResult {
  id: string;
  name: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  rank: number;
}

const SAMPLE_RESULTS: PlayerResult[] = [
  { id: '1', name: '김철수', score: 2450, correctAnswers: 3, totalQuestions: 3, rank: 1 },
  { id: '2', name: '이영희', score: 2100, correctAnswers: 3, totalQuestions: 3, rank: 2 },
  { id: '3', name: '박민수', score: 1800, correctAnswers: 2, totalQuestions: 3, rank: 3 },
  { id: '4', name: '정수진', score: 1500, correctAnswers: 2, totalQuestions: 3, rank: 4 },
  { id: '5', name: '최지훈', score: 1200, correctAnswers: 2, totalQuestions: 3, rank: 5 },
];

export const ResultsPage: React.FC = () => {
  const { roomId: _roomId } = useParams(); // eslint-disable-line @typescript-eslint/no-unused-vars
  const location = useLocation();
  const navigate = useNavigate();
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const myScore = location.state?.score || 0;
  const totalQuestions = location.state?.totalQuestions || 3;

  // Find my rank (simulate)
  const myResult: PlayerResult = {
    id: 'me',
    name: '나',
    score: myScore,
    correctAnswers: Math.round((myScore / 2450) * totalQuestions),
    totalQuestions,
    rank: SAMPLE_RESULTS.filter(r => r.score > myScore).length + 1,
  };

  const allResults = [...SAMPLE_RESULTS, myResult]
    .sort((a, b) => b.score - a.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  useEffect(() => {
    // Confetti effect for top 3
    if (myResult.rank <= 3) {
      fireConfetti();
      // Fire again after a short delay
      const confettiTimer = setTimeout(fireConfetti, 1000);
      return () => clearTimeout(confettiTimer);
    }
  }, [myResult.rank]);

  useEffect(() => {
    // Show leaderboard after delay
    const timer = setTimeout(() => setShowLeaderboard(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-muted-foreground">{rank}</span>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-amber-500';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-400';
      case 3:
        return 'bg-gradient-to-r from-amber-500 to-orange-500';
      default:
        return 'bg-muted';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* My Result */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center text-white"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
            className="inline-block"
          >
            {myResult.rank === 1 ? (
              <Trophy className="h-24 w-24 text-yellow-400 mx-auto mb-4" />
            ) : myResult.rank <= 3 ? (
              <Medal className="h-24 w-24 text-amber-400 mx-auto mb-4" />
            ) : (
              <Star className="h-24 w-24 text-blue-300 mx-auto mb-4" />
            )}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-4xl md:text-5xl font-bold mb-2"
          >
            {myResult.rank === 1 ? '🏆 우승!' : `${myResult.rank}등!`}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-6xl font-bold mb-4"
          >
            {myScore.toLocaleString()}
            <span className="text-2xl font-normal opacity-80 ml-2">점</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-xl opacity-90"
          >
            {myResult.correctAnswers}/{totalQuestions} 문제 정답
          </motion.p>
        </motion.div>

        {/* Leaderboard */}
        {showLeaderboard && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-white/95 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  순위표
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {allResults.slice(0, 10).map((result, index) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-3 p-3 rounded-xl ${
                      result.id === 'me' ? 'bg-primary/10 border-2 border-primary' : 'bg-muted/50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getRankColor(result.rank)}`}>
                      {getRankIcon(result.rank)}
                    </div>
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{result.name.slice(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold">
                        {result.name}
                        {result.id === 'me' && <span className="text-primary ml-2">(나)</span>}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {result.correctAnswers}/{result.totalQuestions} 정답
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{result.score.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">점</p>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <Button
            variant="outline"
            className="flex-1 bg-white/90 hover:bg-white"
            onClick={() => navigate('/')}
          >
            <Home className="mr-2 h-4 w-4" />
            홈으로
          </Button>
          <Button
            variant="outline"
            className="flex-1 bg-white/90 hover:bg-white"
            onClick={() => navigate('/join')}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            다시 참가
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              navigator.share?.({
                title: 'EduQuiz Live 결과',
                text: `나는 ${myScore}점으로 ${myResult.rank}등을 했어요!`,
              });
            }}
          >
            <Share2 className="mr-2 h-4 w-4" />
            공유하기
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
