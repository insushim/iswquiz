import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trophy, Flame, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
  timeLimit: number;
}

const SAMPLE_QUESTIONS: Question[] = [
  {
    id: '1',
    question: '다음 중 12의 약수가 아닌 것은?',
    options: ['1', '3', '5', '6'],
    correctAnswer: 2,
    points: 200,
    timeLimit: 30,
  },
  {
    id: '2',
    question: '3/4 + 1/2의 값은?',
    options: ['1/4', '5/4', '4/6', '2/3'],
    correctAnswer: 1,
    points: 200,
    timeLimit: 30,
  },
  {
    id: '3',
    question: '다음 중 소수는?',
    options: ['9', '15', '17', '21'],
    correctAnswer: 2,
    points: 200,
    timeLimit: 30,
  },
];

export const PlayingPage: React.FC = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentQuestion = SAMPLE_QUESTIONS[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === SAMPLE_QUESTIONS.length - 1;
  const isCorrect = selectedAnswer === currentQuestion?.correctAnswer;

  // Timer
  useEffect(() => {
    if (hasAnswered || !currentQuestion) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [hasAnswered, currentQuestionIndex]);

  const handleTimeout = useCallback(() => {
    if (!hasAnswered) {
      setHasAnswered(true);
      setShowFeedback(true);
      setStreak(0);
    }
  }, [hasAnswered]);

  const handleSelectAnswer = (index: number) => {
    if (hasAnswered) return;

    setSelectedAnswer(index);
    setHasAnswered(true);
    setShowFeedback(true);

    const correct = index === currentQuestion.correctAnswer;
    if (correct) {
      const timeBonus = Math.floor((timeLeft / currentQuestion.timeLimit) * 50);
      const streakBonus = streak > 0 ? Math.floor(currentQuestion.points * 0.1 * streak) : 0;
      setScore((prev) => prev + currentQuestion.points + timeBonus + streakBonus);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      navigate(`/game/results/${roomId}`, { state: { score, totalQuestions: SAMPLE_QUESTIONS.length } });
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setHasAnswered(false);
      setShowFeedback(false);
      setTimeLeft(SAMPLE_QUESTIONS[currentQuestionIndex + 1].timeLimit);
    }
  };

  const timerPercentage = (timeLeft / (currentQuestion?.timeLimit || 30)) * 100;
  const isUrgent = timerPercentage < 30;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">문제</span>
              <span className="text-xl font-bold">
                {currentQuestionIndex + 1}
                <span className="text-muted-foreground">/{SAMPLE_QUESTIONS.length}</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <span className="text-xl font-bold">{score.toLocaleString()}</span>
              </div>
              {streak > 0 && (
                <Badge variant="streak">
                  <Flame className="h-4 w-4 mr-1" />
                  {streak}
                </Badge>
              )}
            </div>
          </div>

          {/* Timer Bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1 text-sm">
                <Clock className={cn("h-4 w-4", isUrgent && "animate-pulse text-red-500")} />
                <span className={cn("font-mono font-bold", isUrgent && "text-red-500")}>
                  {timeLeft}
                </span>
                <span className="text-muted-foreground">초</span>
              </div>
            </div>
            <Progress
              value={timerPercentage}
              className="h-2"
              indicatorClassName={cn(
                isUrgent ? "bg-red-500" : "bg-primary"
              )}
            />
          </div>
        </div>
      </header>

      {/* Question */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Question Text */}
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold leading-relaxed">
                {currentQuestion?.question}
              </h2>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion?.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrectOption = index === currentQuestion.correctAnswer;
                const showResult = hasAnswered;

                return (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleSelectAnswer(index)}
                    disabled={hasAnswered}
                    className={cn(
                      "relative p-6 rounded-2xl border-2 text-left transition-all",
                      "hover:scale-[1.02] active:scale-[0.98]",
                      !showResult && "border-border bg-card hover:border-primary",
                      !showResult && isSelected && "border-primary bg-primary/10",
                      showResult && isCorrectOption && "border-green-500 bg-green-500/10",
                      showResult && isSelected && !isCorrectOption && "border-red-500 bg-red-500/10 animate-shake"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg",
                        !showResult && "bg-muted",
                        !showResult && isSelected && "bg-primary text-primary-foreground",
                        showResult && isCorrectOption && "bg-green-500 text-white",
                        showResult && isSelected && !isCorrectOption && "bg-red-500 text-white"
                      )}>
                        {showResult && isCorrectOption ? (
                          <Check className="h-6 w-6" />
                        ) : showResult && isSelected && !isCorrectOption ? (
                          <X className="h-6 w-6" />
                        ) : (
                          ['A', 'B', 'C', 'D'][index]
                        )}
                      </span>
                      <span className="text-lg">{option}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {showFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-8 text-center"
                >
                  {selectedAnswer !== null ? (
                    <div className={cn(
                      "inline-flex items-center gap-2 px-6 py-3 rounded-full text-lg font-semibold",
                      isCorrect ? "bg-green-500/20 text-green-600" : "bg-red-500/20 text-red-600"
                    )}>
                      {isCorrect ? (
                        <>
                          <Check className="h-5 w-5" />
                          정답입니다!
                          {streak > 1 && <span className="ml-2">🔥 {streak}연속!</span>}
                        </>
                      ) : (
                        <>
                          <X className="h-5 w-5" />
                          오답입니다
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500/20 text-amber-600 text-lg font-semibold">
                      <Clock className="h-5 w-5" />
                      시간 초과!
                    </div>
                  )}

                  <div className="mt-6">
                    <Button size="lg" onClick={handleNextQuestion}>
                      {isLastQuestion ? '결과 보기' : '다음 문제'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
