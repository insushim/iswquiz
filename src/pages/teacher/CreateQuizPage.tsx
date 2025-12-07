import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SUBJECT_INFO, SUBJECTS, GRADES, QUESTION_TYPES, GAME_MODES, DIFFICULTY_INFO } from '@/constants/subjects';
import type { Subject, QuestionType, GameMode, Difficulty } from '@/types';

const STEPS = ['기본 정보', '과목 선택', '문제 설정', '게임 모드', '완료'];

export const CreateQuizPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '' as Subject,
    grade: 6,
    chapter: '',
    questionType: 'multiple_choice_4' as QuestionType,
    difficulty: 'medium' as Difficulty,
    questionCount: 10,
    timePerQuestion: 30,
    gameMode: 'classic' as GameMode,
  });

  const updateForm = (key: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const handleCreateQuiz = async () => {
    setIsGenerating(true);
    try {
      // TODO: Generate questions and create quiz room
      await new Promise((resolve) => setTimeout(resolve, 2000));
      navigate('/teacher/dashboard');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">퀴즈 제목 *</Label>
              <Input
                id="title"
                placeholder="예: 6학년 2학기 수학 단원평가"
                value={formData.title}
                onChange={(e) => updateForm('title', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">설명 (선택)</Label>
              <Input
                id="description"
                placeholder="퀴즈에 대한 간단한 설명"
                value={formData.description}
                onChange={(e) => updateForm('description', e.target.value)}
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>과목 선택 *</Label>
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {SUBJECTS.map((subject) => {
                  const info = SUBJECT_INFO[subject];
                  return (
                    <button
                      key={subject}
                      onClick={() => updateForm('subject', subject)}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${
                        formData.subject === subject
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="text-2xl mb-1">{info.icon}</div>
                      <div className="text-sm font-medium">{info.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">학년 *</Label>
              <Select
                id="grade"
                value={formData.grade.toString()}
                onChange={(e) => updateForm('grade', parseInt(e.target.value))}
              >
                {GRADES.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}학년
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="chapter">단원 (선택)</Label>
              <Input
                id="chapter"
                placeholder="예: 분수의 나눗셈"
                value={formData.chapter}
                onChange={(e) => updateForm('chapter', e.target.value)}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>문제 유형 *</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(QUESTION_TYPES).map(([type, info]) => (
                  <button
                    key={type}
                    onClick={() => updateForm('questionType', type)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      formData.questionType === type
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="text-xl mb-1">{info.icon}</div>
                    <div className="text-sm font-medium">{info.name}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>난이도 *</Label>
              <div className="grid grid-cols-4 gap-3">
                {Object.entries(DIFFICULTY_INFO).map(([diff, info]) => (
                  <button
                    key={diff}
                    onClick={() => updateForm('difficulty', diff)}
                    className={`p-3 rounded-xl border-2 transition-all text-center ${
                      formData.difficulty === diff
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="text-sm font-medium">{info.name}</div>
                    <div className="text-xs text-muted-foreground">{info.points}점</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="questionCount">문제 수</Label>
                <Select
                  id="questionCount"
                  value={formData.questionCount.toString()}
                  onChange={(e) => updateForm('questionCount', parseInt(e.target.value))}
                >
                  {[5, 10, 15, 20, 25, 30].map((count) => (
                    <option key={count} value={count}>
                      {count}문제
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timePerQuestion">문제당 시간</Label>
                <Select
                  id="timePerQuestion"
                  value={formData.timePerQuestion.toString()}
                  onChange={(e) => updateForm('timePerQuestion', parseInt(e.target.value))}
                >
                  {[10, 15, 20, 30, 45, 60].map((time) => (
                    <option key={time} value={time}>
                      {time}초
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <Label>게임 모드 *</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(GAME_MODES).map(([mode, info]) => (
                <button
                  key={mode}
                  onClick={() => updateForm('gameMode', mode)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    formData.gameMode === mode
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{info.icon}</span>
                    <div>
                      <div className="font-medium">{info.name}</div>
                      <div className="text-sm text-muted-foreground">{info.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold mb-2">퀴즈 설정 완료!</h3>
              <p className="text-muted-foreground">AI가 문제를 생성할 준비가 되었습니다</p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">퀴즈 요약</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">제목</span>
                  <span className="font-medium">{formData.title || '제목 없음'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">과목</span>
                  <span className="font-medium">
                    {formData.subject ? SUBJECT_INFO[formData.subject].name : '-'} {formData.grade}학년
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">문제</span>
                  <span className="font-medium">
                    {QUESTION_TYPES[formData.questionType]?.name} {formData.questionCount}문제
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">게임 모드</span>
                  <span className="font-medium">{GAME_MODES[formData.gameMode]?.name}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.title.length >= 2;
      case 1:
        return !!formData.subject;
      case 2:
        return !!formData.questionType && !!formData.difficulty;
      case 3:
        return !!formData.gameMode;
      default:
        return true;
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex justify-between">
          {STEPS.map((step, index) => (
            <div key={step} className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold mb-2 transition-colors ${
                  index < currentStep
                    ? 'bg-primary text-primary-foreground'
                    : index === currentStep
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {index < currentStep ? <Check className="h-5 w-5" /> : index + 1}
              </div>
              <span className={`text-xs text-center hidden md:block ${
                index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step}
              </span>
            </div>
          ))}
        </div>
        <div className="relative mt-2">
          <div className="absolute top-0 left-0 right-0 h-1 bg-muted rounded-full" />
          <div
            className="absolute top-0 left-0 h-1 bg-primary rounded-full transition-all"
            style={{ width: `${(currentStep / (STEPS.length - 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep]}</CardTitle>
          <CardDescription>
            {currentStep === 0 && '퀴즈의 기본 정보를 입력해주세요'}
            {currentStep === 1 && '과목과 학년을 선택해주세요'}
            {currentStep === 2 && '문제 유형과 난이도를 설정해주세요'}
            {currentStep === 3 && '게임 진행 방식을 선택해주세요'}
            {currentStep === 4 && 'AI가 문제를 생성합니다'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        <Button
          variant="outline"
          onClick={currentStep === 0 ? () => navigate(-1) : prevStep}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {currentStep === 0 ? '취소' : '이전'}
        </Button>

        {currentStep < STEPS.length - 1 ? (
          <Button onClick={nextStep} disabled={!canProceed()}>
            다음
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleCreateQuiz} isLoading={isGenerating} variant="game">
            <Sparkles className="mr-2 h-4 w-4" />
            AI로 문제 생성하기
          </Button>
        )}
      </div>
    </div>
  );
};
