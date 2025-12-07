import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Users, Gamepad2, BarChart3, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/auth/useAuth';

export const TeacherDashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">안녕하세요, {user?.displayName} 선생님! 👋</h1>
          <p className="text-muted-foreground mt-1">오늘도 즐거운 수업 되세요!</p>
        </div>
        <Link to="/teacher/quiz/create">
          <Button size="lg" variant="game">
            <Plus className="mr-2 h-5 w-5" />
            새 퀴즈 만들기
          </Button>
        </Link>
      </motion.div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '총 학생', value: 0, icon: Users, color: 'text-blue-500' },
          { label: '진행한 게임', value: 0, icon: Gamepad2, color: 'text-green-500' },
          { label: '생성한 퀴즈', value: 0, icon: BookOpen, color: 'text-purple-500' },
          { label: '평균 참여율', value: '0%', icon: BarChart3, color: 'text-amber-500' },
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.1 }}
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900 flex items-center justify-center mb-2">
                <Plus className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle>새 퀴즈 만들기</CardTitle>
              <CardDescription>AI가 교과 과정에 맞는 문제를 자동 생성합니다</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/teacher/quiz/create">
                <Button className="w-full">시작하기</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900 flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle>학급 관리</CardTitle>
              <CardDescription>학생들을 관리하고 성적을 확인하세요</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/teacher/classes">
                <Button variant="outline" className="w-full">관리하기</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900 flex items-center justify-center mb-2">
                <BarChart3 className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>결과 분석</CardTitle>
              <CardDescription>학생들의 학습 현황을 분석해보세요</CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/teacher/analytics">
                <Button variant="outline" className="w-full">분석하기</Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Games */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>최근 진행한 게임</CardTitle>
            <CardDescription>최근에 진행한 퀴즈 게임 목록입니다</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Gamepad2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>아직 진행한 게임이 없습니다</p>
              <p className="text-sm">새 퀴즈를 만들어 게임을 시작해보세요!</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
