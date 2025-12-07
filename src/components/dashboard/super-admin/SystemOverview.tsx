import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  School,
  Gamepad2,
  Activity,
  BarChart3,
  PieChart,
  Calendar
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '@/services/firebase/config';

interface SystemOverviewProps {
  stats: {
    totalUsers: number;
    totalTeachers: number;
    pendingTeachers: number;
    approvedTeachers: number;
    totalStudents: number;
    totalClasses: number;
    totalGames: number;
    activeToday: number;
  };
}

export const SystemOverview: React.FC<SystemOverviewProps> = ({ stats }) => {
  const [recentGames, setRecentGames] = useState<any[]>([]);
  const [topTeachers, setTopTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdditionalData();
  }, []);

  const fetchAdditionalData = async () => {
    try {
      // Fetch recent games
      const gamesQuery = query(
        collection(db, 'rooms'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const gamesSnapshot = await getDocs(gamesQuery);
      setRecentGames(gamesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      // Fetch top teachers by game count
      const teachersQuery = query(
        collection(db, 'users'),
        where('role', '==', 'teacher'),
        where('approved', '==', true)
      );
      const teachersSnapshot = await getDocs(teachersQuery);
      const teachers = teachersSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => (b.stats?.totalGames || 0) - (a.stats?.totalGames || 0))
        .slice(0, 5);
      setTopTeachers(teachers);
    } catch (error) {
      console.error('Failed to fetch additional data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calculate percentages for the pie chart visual
  const totalRoleUsers = stats.approvedTeachers + stats.totalStudents;
  const teacherPercent = totalRoleUsers > 0 ? Math.round((stats.approvedTeachers / totalRoleUsers) * 100) : 0;
  const studentPercent = 100 - teacherPercent;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                일일 활성 사용자
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">{stats.activeToday}</div>
                <Activity className="h-8 w-8 text-cyan-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                오늘 로그인한 사용자 수
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                전체 게임 수
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">{stats.totalGames}</div>
                <Gamepad2 className="h-8 w-8 text-pink-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                지금까지 진행된 총 게임 수
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                선생님당 평균 학생 수
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">
                  {stats.approvedTeachers > 0
                    ? Math.round(stats.totalStudents / stats.approvedTeachers)
                    : 0}
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                승인된 선생님 기준
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                학급당 평균 학생 수
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl font-bold">
                  {stats.totalClasses > 0
                    ? Math.round(stats.totalStudents / stats.totalClasses)
                    : 0}
                </div>
                <School className="h-8 w-8 text-indigo-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                등록된 학급 기준
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                사용자 구성
              </CardTitle>
              <CardDescription>역할별 사용자 분포</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center gap-8">
                {/* Simple visual representation */}
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="20"
                      className="text-muted"
                    />
                    {/* Student portion */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeDasharray={`${studentPercent * 2.51} 251`}
                      className="text-blue-500"
                    />
                    {/* Teacher portion */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeDasharray={`${teacherPercent * 2.51} 251`}
                      strokeDashoffset={`${-studentPercent * 2.51}`}
                      className="text-green-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold">{stats.totalUsers}</span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                    <div>
                      <p className="font-medium">학생</p>
                      <p className="text-sm text-muted-foreground">{stats.totalStudents}명 ({studentPercent}%)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-green-500"></div>
                    <div>
                      <p className="font-medium">선생님</p>
                      <p className="text-sm text-muted-foreground">{stats.approvedTeachers}명 ({teacherPercent}%)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                    <div>
                      <p className="font-medium">승인 대기</p>
                      <p className="text-sm text-muted-foreground">{stats.pendingTeachers}명</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Teachers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                활발한 선생님
              </CardTitle>
              <CardDescription>게임 진행 횟수 기준</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : topTeachers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <UserCheck className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">아직 활동 데이터가 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {topTeachers.map((teacher: any, index) => (
                    <div key={teacher.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-sm font-bold text-green-600">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{teacher.displayName}</p>
                        <p className="text-xs text-muted-foreground">
                          {teacher.stats?.totalGames || 0}회 진행
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{
                              width: `${Math.min(100, ((teacher.stats?.totalGames || 0) / (topTeachers[0]?.stats?.totalGames || 1)) * 100)}%`
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              최근 게임
            </CardTitle>
            <CardDescription>최근에 생성된 게임 목록</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              </div>
            ) : recentGames.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Gamepad2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">아직 진행된 게임이 없습니다.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-3 font-medium text-sm">게임 코드</th>
                      <th className="text-left py-2 px-3 font-medium text-sm">제목</th>
                      <th className="text-left py-2 px-3 font-medium text-sm hidden md:table-cell">선생님</th>
                      <th className="text-left py-2 px-3 font-medium text-sm hidden md:table-cell">참가자</th>
                      <th className="text-left py-2 px-3 font-medium text-sm">상태</th>
                      <th className="text-left py-2 px-3 font-medium text-sm">생성일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentGames.map((game: any) => (
                      <tr key={game.id} className="border-b hover:bg-muted/50">
                        <td className="py-2 px-3 font-mono text-sm">{game.code}</td>
                        <td className="py-2 px-3 text-sm">{game.title || '-'}</td>
                        <td className="py-2 px-3 text-sm hidden md:table-cell">{game.teacherName || '-'}</td>
                        <td className="py-2 px-3 text-sm hidden md:table-cell">{game.participantCount || 0}명</td>
                        <td className="py-2 px-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            game.status === 'waiting' ? 'bg-amber-100 text-amber-700' :
                            game.status === 'playing' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {game.status === 'waiting' ? '대기 중' :
                             game.status === 'playing' ? '진행 중' :
                             game.status === 'ended' || game.status === 'finished' ? '종료' : game.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-sm text-muted-foreground">
                          {formatDate(game.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
