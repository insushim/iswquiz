import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Mail,
  Calendar,
  User as UserIcon,
  Clock,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db } from '@/services/firebase/config';
import { useAuth } from '@/hooks/auth/useAuth';
import type { User } from '@/types';

interface TeacherApprovalListProps {
  onApprovalChange: () => void;
}

export const TeacherApprovalList: React.FC<TeacherApprovalListProps> = ({ onApprovalChange }) => {
  const { user: currentUser } = useAuth();
  const [pendingTeachers, setPendingTeachers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: 'approve' | 'reject';
    teacher: User | null;
  }>({ open: false, type: 'approve', teacher: null });

  useEffect(() => {
    fetchPendingTeachers();
  }, []);

  const fetchPendingTeachers = async () => {
    try {
      const q = query(
        collection(db, 'users'),
        where('role', '==', 'teacher'),
        where('approved', '==', false)
      );
      const snapshot = await getDocs(q);
      const teachers = snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as User));
      setPendingTeachers(teachers);
    } catch (error) {
      console.error('Failed to fetch pending teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (teacher: User) => {
    setActionLoading(teacher.uid);
    try {
      await updateDoc(doc(db, 'users', teacher.uid), {
        approved: true,
        approvedAt: serverTimestamp(),
        approvedBy: currentUser?.uid,
      });
      setPendingTeachers(prev => prev.filter(t => t.uid !== teacher.uid));
      onApprovalChange();
    } catch (error) {
      console.error('Failed to approve teacher:', error);
    } finally {
      setActionLoading(null);
      setConfirmDialog({ open: false, type: 'approve', teacher: null });
    }
  };

  const handleReject = async (teacher: User) => {
    setActionLoading(teacher.uid);
    try {
      // Delete the user document (they can re-register if needed)
      await deleteDoc(doc(db, 'users', teacher.uid));
      setPendingTeachers(prev => prev.filter(t => t.uid !== teacher.uid));
      onApprovalChange();
    } catch (error) {
      console.error('Failed to reject teacher:', error);
    } finally {
      setActionLoading(null);
      setConfirmDialog({ open: false, type: 'reject', teacher: null });
    }
  };

  const filteredTeachers = pendingTeachers.filter(teacher =>
    teacher.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
                <Clock className="h-5 w-5" />
                승인 대기 중인 선생님
              </CardTitle>
              <CardDescription>
                새로 가입한 선생님들의 계정을 승인하거나 거절할 수 있습니다.
              </CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="이름 또는 이메일 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTeachers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">승인 대기 중인 선생님이 없습니다</p>
              <p className="text-sm">모든 선생님 계정이 처리되었습니다.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {filteredTeachers.map((teacher, index) => (
                  <motion.div
                    key={teacher.uid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted/50 rounded-lg gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <UserIcon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{teacher.displayName}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          {teacher.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <Calendar className="h-3 w-3" />
                          가입일: {formatDate(teacher.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDialog({ open: true, type: 'reject', teacher })}
                        disabled={actionLoading === teacher.uid}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        거절
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setConfirmDialog({ open: true, type: 'approve', teacher })}
                        disabled={actionLoading === teacher.uid}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {actionLoading === teacher.uid ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-1"></div>
                        ) : (
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                        )}
                        승인
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ ...confirmDialog, open: false })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.type === 'approve' ? '선생님 승인' : '선생님 거절'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.type === 'approve' ? (
                <>
                  <strong>{confirmDialog.teacher?.displayName}</strong> 선생님을 승인하시겠습니까?
                  <br />
                  승인 후 해당 선생님은 퀴즈 생성 및 학급 관리 기능을 사용할 수 있습니다.
                </>
              ) : (
                <>
                  <strong>{confirmDialog.teacher?.displayName}</strong> 선생님의 가입을 거절하시겠습니까?
                  <br />
                  거절 시 해당 계정 정보가 삭제되며, 다시 가입해야 합니다.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmDialog.teacher) {
                  if (confirmDialog.type === 'approve') {
                    handleApprove(confirmDialog.teacher);
                  } else {
                    handleReject(confirmDialog.teacher);
                  }
                }
              }}
              className={confirmDialog.type === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
            >
              {confirmDialog.type === 'approve' ? '승인' : '거절'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
