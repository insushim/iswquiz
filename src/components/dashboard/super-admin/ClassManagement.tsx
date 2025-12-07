import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  School,
  Users,
  User as UserIcon,
  MoreVertical,
  Trash2,
  ChevronDown,
  ChevronUp,
  GraduationCap
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { collection, getDocs, doc, deleteDoc, query, orderBy, getDoc } from 'firebase/firestore';
import { db } from '@/services/firebase/config';
import type { Class, User as UserType } from '@/types';

interface ClassWithTeacher extends Class {
  teacher?: UserType;
  students?: UserType[];
}

export const ClassManagement: React.FC = () => {
  const [classes, setClasses] = useState<ClassWithTeacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; classData: ClassWithTeacher | null }>({
    open: false,
    classData: null
  });
  const [loadingStudents, setLoadingStudents] = useState<string | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const q = query(collection(db, 'classes'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const classesList = await Promise.all(
        snapshot.docs.map(async (docSnap) => {
          const classData = { ...docSnap.data(), id: docSnap.id } as ClassWithTeacher;

          // Fetch teacher info
          if (classData.teacherId) {
            const teacherDoc = await getDoc(doc(db, 'users', classData.teacherId));
            if (teacherDoc.exists()) {
              classData.teacher = { ...teacherDoc.data(), uid: teacherDoc.id } as UserType;
            }
          }

          return classData;
        })
      );
      setClasses(classesList);
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (classData: ClassWithTeacher) => {
    if (classData.students) return; // Already loaded

    setLoadingStudents(classData.id);
    try {
      if (classData.studentIds && classData.studentIds.length > 0) {
        const students: UserType[] = [];
        for (const studentId of classData.studentIds) {
          const studentDoc = await getDoc(doc(db, 'users', studentId));
          if (studentDoc.exists()) {
            students.push({ ...studentDoc.data(), uid: studentDoc.id } as UserType);
          }
        }
        setClasses(prev => prev.map(c =>
          c.id === classData.id ? { ...c, students } : c
        ));
      }
    } catch (error) {
      console.error('Failed to fetch students:', error);
    } finally {
      setLoadingStudents(null);
    }
  };

  const handleDeleteClass = async (classData: ClassWithTeacher) => {
    try {
      await deleteDoc(doc(db, 'classes', classData.id));
      setClasses(prev => prev.filter(c => c.id !== classData.id));
    } catch (error) {
      console.error('Failed to delete class:', error);
    } finally {
      setDeleteDialog({ open: false, classData: null });
    }
  };

  const toggleExpand = (classData: ClassWithTeacher) => {
    if (expandedClass === classData.id) {
      setExpandedClass(null);
    } else {
      setExpandedClass(classData.id);
      fetchStudents(classData);
    }
  };

  const filteredClasses = classes.filter(cls =>
    cls.className?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.teacherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.schoolName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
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
                <School className="h-5 w-5" />
                학급 관리
              </CardTitle>
              <CardDescription>
                전체 학급과 소속 학생들을 조회하고 관리할 수 있습니다.
              </CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="학급명, 선생님, 학교 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredClasses.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <School className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">등록된 학급이 없습니다.</p>
              <p className="text-sm">선생님들이 학급을 생성하면 여기에 표시됩니다.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredClasses.map((cls, index) => (
                <motion.div
                  key={cls.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Collapsible
                    open={expandedClass === cls.id}
                    onOpenChange={() => toggleExpand(cls)}
                  >
                    <div className="border rounded-lg overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center justify-between p-4 hover:bg-muted/50 cursor-pointer">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                              <School className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">{cls.className || `${cls.grade}학년 ${cls.classNumber}반`}</h4>
                                <Badge variant="outline">{cls.grade}학년</Badge>
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                                <span className="flex items-center gap-1">
                                  <UserIcon className="h-3 w-3" />
                                  {cls.teacherName || '담당 선생님 없음'}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  학생 {cls.studentCount || cls.studentIds?.length || 0}명
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground hidden md:block">
                              {formatDate(cls.createdAt)}
                            </span>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    setDeleteDialog({ open: true, classData: cls });
                                  }}
                                  className="text-red-600"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  삭제
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                            {expandedClass === cls.id ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )}
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="border-t p-4 bg-muted/30">
                          <h5 className="font-medium mb-3 flex items-center gap-2">
                            <GraduationCap className="h-4 w-4" />
                            소속 학생 목록
                          </h5>
                          {loadingStudents === cls.id ? (
                            <div className="flex items-center justify-center py-4">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                            </div>
                          ) : cls.students && cls.students.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                              {cls.students.map((student) => (
                                <div
                                  key={student.uid}
                                  className="flex items-center gap-2 p-2 bg-background rounded-md"
                                >
                                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                    <UserIcon className="h-4 w-4 text-blue-600" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">{student.displayName}</p>
                                    <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-muted-foreground text-sm py-2">소속된 학생이 없습니다.</p>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </motion.div>
              ))}
            </div>
          )}

          {filteredClasses.length > 0 && (
            <div className="mt-4 text-sm text-muted-foreground">
              총 {filteredClasses.length}개의 학급
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ ...deleteDialog, open: false })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>학급 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteDialog.classData?.className}</strong> 학급을 삭제하시겠습니까?
              <br />
              학급 정보만 삭제되며, 소속된 학생 계정은 유지됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.classData && handleDeleteClass(deleteDialog.classData)}
              className="bg-red-600 hover:bg-red-700"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
