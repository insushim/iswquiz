import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Gamepad2, Trophy, Target, TrendingUp, Award, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/auth/useAuth';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const stats = user?.stats;

  const expProgress = stats ? (stats.exp / stats.expToNextLevel) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">안녕하세요, {user?.displayName}님! 👋</h1>
          <p className="text-muted-foreground mt-1">오늘도 즐거운 학습 되세요!</p>
        </div>
        <Link to="/join">
          <Button size="lg" variant="game">
            <Gamepad2 className="mr-2 h-5 w-5" />
            퀴즈 참가하기
          </Button>
        </Link>
      </motion.div>

      {/* Level & EXP */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                  {stats?.level || 1}
                </div>
                <div>
                  <p className="font-semibold text-lg">레벨 {stats?.level || 1}</p>
                  <p className="text-sm text-muted-foreground">
                    {stats?.exp || 0} / {stats?.expToNextLevel || 100} EXP
                  </p>
                </div>
              </div>
              {(stats?.currentStreak || 0) > 0 && (
                <Badge variant="streak" className="text-base py-1 px-3">
                  <Flame className="h-4 w-4 mr-1 animate-pulse" />
                  {stats?.currentStreak}일 연속
                </Badge>
              )}
            </div>
            <Progress value={expProgress} className="h-3" />
          </CardContent>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '총 게임', value: stats?.totalGames || 0, icon: Target, color: 'text-blue-500' },
          { label: '정답률', value: `${stats?.totalQuestions ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100) : 0}%`, icon: TrendingUp, color: 'text-green-500' },
          { label: '우승', value: stats?.winCount || 0, icon: Trophy, color: 'text-amber-500' },
          { label: '최고 연속', value: stats?.bestStreak || 0, icon: Flame, color: 'text-orange-500' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>빠른 시작</CardTitle>
            <CardDescription>원하는 활동을 선택하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link to="/join">
                <div className="p-4 rounded-xl border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-all cursor-pointer text-center">
                  <Gamepad2 className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-medium">퀴즈 참가</p>
                  <p className="text-sm text-muted-foreground">코드로 입장</p>
                </div>
              </Link>
              <Link to="/student/history">
                <div className="p-4 rounded-xl border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-all cursor-pointer text-center">
                  <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-medium">게임 기록</p>
                  <p className="text-sm text-muted-foreground">지난 결과 보기</p>
                </div>
              </Link>
              <Link to="/student/badges">
                <div className="p-4 rounded-xl border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-all cursor-pointer text-center">
                  <Award className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="font-medium">내 배지</p>
                  <p className="text-sm text-muted-foreground">{stats?.badges?.length || 0}개 획득</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
