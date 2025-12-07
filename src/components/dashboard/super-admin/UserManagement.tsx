import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  User as UserIcon,
  Shield,
  GraduationCap,
  UserCheck,
  MoreVertical,
  Trash2,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/services/firebase/config';
import type { User as UserType, UserRole } from '@/types';

interface UserManagementProps {
  onUserChange: () => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({ onUserChange }) => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; user: UserType | null }>({
    open: false,
    user: null
  });
  const [detailDialog, setDetailDialog] = useState<{ open: boolean; user: UserType | null }>({
    open: false,
    user: null
  });
  const [_actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const usersList = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as UserType));
      setUsers(usersList);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (user: UserType) => {
    setActionLoading(user.uid);
    try {
      await deleteDoc(doc(db, 'users', user.uid));
      setUsers(prev => prev.filter(u => u.uid !== user.uid));
      onUserChange();
    } catch (error) {
      console.error('Failed to delete user:', error);
    } finally {
      setActionLoading(null);
      setDeleteDialog({ open: false, user: null });
    }
  };

  const handleChangeRole = async (user: UserType, newRole: UserRole) => {
    setActionLoading(user.uid);
    try {
      const updates: any = { role: newRole };
      if (newRole === 'student') {
        updates.approved = true;
      } else if (newRole === 'teacher') {
        updates.approved = false;
      } else if (newRole === 'super_admin') {
        updates.approved = true;
      }

      await updateDoc(doc(db, 'users', user.uid), updates);
      setUsers(prev => prev.map(u =>
        u.uid === user.uid ? { ...u, role: newRole, approved: updates.approved } : u
      ));
      onUserChange();
    } catch (error) {
      console.error('Failed to change role:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRoleBadge = (role: UserRole, approved: boolean) => {
    switch (role) {
      case 'super_admin':
        return <Badge className="bg-red-500">관리자</Badge>;
      case 'teacher':
        return approved ? (
          <Badge className="bg-green-500">선생님</Badge>
        ) : (
          <Badge variant="outline" className="text-amber-500 border-amber-500">승인 대기</Badge>
        );
      case 'student':
        return <Badge className="bg-blue-500">학생</Badge>;
      default:
        return <Badge variant="outline">알 수 없음</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                사용자 관리
              </CardTitle>
              <CardDescription>
                전체 사용자를 조회하고 관리할 수 있습니다.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="이름 또는 이메일 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="w-32">
                <option value="all">전체</option>
                <option value="super_admin">관리자</option>
                <option value="teacher">선생님</option>
                <option value="student">학생</option>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">사용자</th>
                  <th className="text-left py-3 px-4 font-medium">역할</th>
                  <th className="text-left py-3 px-4 font-medium hidden md:table-cell">가입일</th>
                  <th className="text-left py-3 px-4 font-medium hidden md:table-cell">마지막 로그인</th>
                  <th className="text-left py-3 px-4 font-medium hidden lg:table-cell">게임 수</th>
                  <th className="text-right py-3 px-4 font-medium">작업</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user, index) => (
                  <motion.tr
                    key={user.uid}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="border-b hover:bg-muted/50"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          {user.role === 'super_admin' ? (
                            <Shield className="h-5 w-5 text-red-500" />
                          ) : user.role === 'teacher' ? (
                            <UserCheck className="h-5 w-5 text-green-500" />
                          ) : (
                            <GraduationCap className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{user.displayName}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {getRoleBadge(user.role, user.approved)}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-muted-foreground">
                      {formatDate(user.lastLoginAt)}
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-muted-foreground">
                      {user.stats?.totalGames || 0}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setDetailDialog({ open: true, user })}>
                            <Eye className="h-4 w-4 mr-2" />
                            상세 보기
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleChangeRole(user, 'student')}
                            disabled={user.role === 'student'}
                          >
                            <GraduationCap className="h-4 w-4 mr-2" />
                            학생으로 변경
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleChangeRole(user, 'teacher')}
                            disabled={user.role === 'teacher'}
                          >
                            <UserCheck className="h-4 w-4 mr-2" />
                            선생님으로 변경
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleChangeRole(user, 'super_admin')}
                            disabled={user.role === 'super_admin'}
                          >
                            <Shield className="h-4 w-4 mr-2" />
                            관리자로 변경
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setDeleteDialog({ open: true, user })}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            삭제
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <UserIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>검색 결과가 없습니다.</p>
            </div>
          )}

          <div className="mt-4 text-sm text-muted-foreground">
            총 {filteredUsers.length}명의 사용자
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ ...deleteDialog, open: false })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>사용자 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteDialog.user?.displayName}</strong> 사용자를 삭제하시겠습니까?
              <br />
              이 작업은 되돌릴 수 없으며, 해당 사용자의 모든 데이터가 삭제됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.user && handleDeleteUser(deleteDialog.user)}
              className="bg-red-600 hover:bg-red-700"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Detail Dialog */}
      <Dialog open={detailDialog.open} onOpenChange={(open) => !open && setDetailDialog({ ...detailDialog, open: false })}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>사용자 상세 정보</DialogTitle>
          </DialogHeader>
          {detailDialog.user && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <UserIcon className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{detailDialog.user.displayName}</h3>
                  <p className="text-muted-foreground">{detailDialog.user.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">역할</p>
                  <p className="font-medium">{getRoleBadge(detailDialog.user.role, detailDialog.user.approved)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">가입일</p>
                  <p className="font-medium">{formatDate(detailDialog.user.createdAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">마지막 로그인</p>
                  <p className="font-medium">{formatDate(detailDialog.user.lastLoginAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">로그인 횟수</p>
                  <p className="font-medium">{detailDialog.user.loginCount || 0}회</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">총 게임 수</p>
                  <p className="font-medium">{detailDialog.user.stats?.totalGames || 0}회</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">총 점수</p>
                  <p className="font-medium">{detailDialog.user.stats?.totalScore || 0}점</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">정답률</p>
                  <p className="font-medium">
                    {detailDialog.user.stats?.totalQuestions
                      ? Math.round((detailDialog.user.stats.totalCorrect / detailDialog.user.stats.totalQuestions) * 100)
                      : 0}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">레벨</p>
                  <p className="font-medium">Lv.{detailDialog.user.stats?.level || 1}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
