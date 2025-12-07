import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  GraduationCap,
  School,
  Gamepad2,
  TrendingUp,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/auth/useAuth';
import { TeacherApprovalList } from '@/components/dashboard/super-admin/TeacherApprovalList';
import { UserManagement } from '@/components/dashboard/super-admin/UserManagement';
import { ClassManagement } from '@/components/dashboard/super-admin/ClassManagement';
import { SystemOverview } from '@/components/dashboard/super-admin/SystemOverview';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/services/firebase/config';

interface DashboardStats {
  totalUsers: number;
  totalTeachers: number;
  pendingTeachers: number;
  approvedTeachers: number;
  totalStudents: number;
  totalClasses: number;
  totalGames: number;
  activeToday: number;
}

export const SuperAdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalTeachers: 0,
    pendingTeachers: 0,
    approvedTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    totalGames: 0,
    activeToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const users = usersSnapshot.docs.map(doc => doc.data());

      const teachers = users.filter(u => u.role === 'teacher');
      const students = users.filter(u => u.role === 'student');
      const pendingTeachers = teachers.filter(t => !t.approved);
      const approvedTeachers = teachers.filter(t => t.approved);

      // Fetch classes
      const classesSnapshot = await getDocs(collection(db, 'classes'));

      // Fetch rooms (games)
      const roomsSnapshot = await getDocs(collection(db, 'rooms'));

      // Calculate active today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const activeToday = users.filter(u => {
        if (!u.lastLoginAt) return false;
        const lastLogin = u.lastLoginAt.toDate ? u.lastLoginAt.toDate() : new Date(u.lastLoginAt);
        return lastLogin >= today;
      }).length;

      setStats({
        totalUsers: users.length,
        totalTeachers: teachers.length,
        pendingTeachers: pendingTeachers.length,
        approvedTeachers: approvedTeachers.length,
        totalStudents: students.length,
        totalClasses: classesSnapshot.size,
        totalGames: roomsSnapshot.size,
        activeToday,
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: '전체 사용자',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-100 dark:bg-blue-900'
    },
    {
      label: '승인 대기 선생님',
      value: stats.pendingTeachers,
      icon: Clock,
      color: 'text-amber-500',
      bgColor: 'bg-amber-100 dark:bg-amber-900',
      highlight: stats.pendingTeachers > 0
    },
    {
      label: '승인된 선생님',
      value: stats.approvedTeachers,
      icon: UserCheck,
      color: 'text-green-500',
      bgColor: 'bg-green-100 dark:bg-green-900'
    },
    {
      label: '전체 학생',
      value: stats.totalStudents,
      icon: GraduationCap,
      color: 'text-purple-500',
      bgColor: 'bg-purple-100 dark:bg-purple-900'
    },
    {
      label: '전체 학급',
      value: stats.totalClasses,
      icon: School,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900'
    },
    {
      label: '진행된 게임',
      value: stats.totalGames,
      icon: Gamepad2,
      color: 'text-pink-500',
      bgColor: 'bg-pink-100 dark:bg-pink-900'
    },
    {
      label: '오늘 활성 사용자',
      value: stats.activeToday,
      icon: TrendingUp,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-100 dark:bg-cyan-900'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">관리자 대시보드</h1>
          <p className="text-muted-foreground mt-1">
            안녕하세요, {user?.displayName}님. 시스템 현황을 확인하세요.
          </p>
        </div>
        {stats.pendingTeachers > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300 rounded-lg">
            <AlertCircle className="h-5 w-5" />
            <span className="font-medium">{stats.pendingTeachers}명의 선생님이 승인 대기 중</span>
          </div>
        )}
      </motion.div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
          >
            <Card className={stat.highlight ? 'ring-2 ring-amber-500' : ''}>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center mb-2`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <p className="text-2xl font-bold">{loading ? '-' : stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending" className="relative">
              선생님 승인
              {stats.pendingTeachers > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {stats.pendingTeachers}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="users">사용자 관리</TabsTrigger>
            <TabsTrigger value="classes">학급 관리</TabsTrigger>
            <TabsTrigger value="system">시스템 현황</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <TeacherApprovalList onApprovalChange={fetchStats} />
          </TabsContent>

          <TabsContent value="users">
            <UserManagement onUserChange={fetchStats} />
          </TabsContent>

          <TabsContent value="classes">
            <ClassManagement />
          </TabsContent>

          <TabsContent value="system">
            <SystemOverview stats={stats} />
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
};
