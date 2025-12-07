import type { Timestamp } from 'firebase/firestore';

// User Types
export type UserRole = 'super_admin' | 'teacher' | 'student';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  schoolId?: string;
  schoolName?: string;
  grade?: number;
  classId?: string;
  className?: string;
  studentNumber?: number;
  teacherId?: string;
  approved: boolean;
  approvedAt?: Timestamp;
  approvedBy?: string;
  stats: UserStats;
  subjectStats: Record<string, SubjectStat>;
  settings: UserSettings;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLoginAt: Timestamp;
  loginCount: number;
  deviceTokens: string[];
}

export interface UserStats {
  totalGames: number;
  totalCorrect: number;
  totalQuestions: number;
  totalScore: number;
  winCount: number;
  topThreeCount: number;
  currentStreak: number;
  bestStreak: number;
  level: number;
  exp: number;
  expToNextLevel: number;
  badges: string[];
  lastPlayedAt?: Timestamp;
}

export interface SubjectStat {
  correct: number;
  total: number;
  accuracy: number;
  averageTime: number;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  soundEnabled: boolean;
  soundVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  language: 'ko' | 'en';
  fontSize: 'small' | 'medium' | 'large';
  highContrast: boolean;
  reducedMotion: boolean;
}

// Subject Types
export type Subject =
  | 'korean'
  | 'math'
  | 'science'
  | 'social'
  | 'english'
  | 'moral'
  | 'music'
  | 'art'
  | 'pe'
  | 'practical'
  | 'info'
  | 'history'
  | 'ethics'
  | 'programming'
  | 'general';

// Question Types
export type QuestionType =
  | 'multiple_choice_4'
  | 'multiple_choice_5'
  | 'ox'
  | 'true_false'
  | 'short_answer'
  | 'sequence'
  | 'matching'
  | 'image'
  | 'drag_drop'
  | 'fill_blank';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'mixed';

export interface Question {
  id: string;
  question: string;
  questionHtml?: string;
  questionImage?: string;
  questionAudio?: string;
  questionVideo?: string;
  type: QuestionType;
  options?: string[];
  optionImages?: string[];
  correctAnswer: number | number[] | string | string[];
  sequenceItems?: string[];
  correctSequence?: number[];
  matchingPairs?: {
    left: string[];
    right: string[];
    correctPairs: [number, number][];
  };
  blanks?: {
    text: string;
    answers: string[][];
  };
  explanation: string;
  explanationImage?: string;
  explanationVideo?: string;
  relatedConcepts?: string[];
  referenceUrl?: string;
  subject: Subject;
  grade: number;
  chapter?: string;
  unit?: string;
  difficulty: Difficulty;
  points: number;
  timeLimit?: number;
  generatedBy: 'ai' | 'manual';
  aiModel?: string;
  generatedAt?: Timestamp;
  verified: boolean;
  verifiedBy?: string;
  stats: QuestionStats;
  tags: string[];
}

export interface QuestionStats {
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;
  averageTime: number;
  difficultyRating: number;
}

// Game Types
export type GameMode =
  | 'classic'
  | 'team'
  | 'survival'
  | 'speed'
  | 'relay'
  | 'tournament'
  | 'practice';

export type PowerUpType =
  | 'freeze'
  | 'fifty_fifty'
  | 'hint'
  | 'double_points'
  | 'shield'
  | 'skip'
  | 'reveal';

export type RoomStatus = 'draft' | 'waiting' | 'countdown' | 'playing' | 'paused' | 'reviewing' | 'ended' | 'finished';

export interface QuizRoom {
  id: string;
  code: string;
  title: string;
  description?: string;
  coverImage?: string;
  createdBy: string;
  teacherName: string;
  schoolId?: string;
  classId?: string;
  subject: Subject;
  grade: number;
  chapter?: string;
  unit?: string;
  topic?: string;
  questionType: QuestionType;
  questionTypes?: QuestionType[];
  difficulty: Difficulty;
  questionCount: number;
  timePerQuestion: number;
  totalTimeLimit?: number;
  gameMode: GameMode;
  teamSettings?: TeamSettings;
  questions: Question[];
  settings: GameSettings;
  status: RoomStatus;
  currentQuestion: number;
  participants: string[];
  participantCount: number;
  maxParticipants: number;
  scheduledAt?: Timestamp;
  startedAt?: Timestamp;
  endedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isPublic: boolean;
  tags: string[];
  usageCount: number;
}

export interface TeamSettings {
  teamCount: number;
  teamNames: string[];
  autoAssign: boolean;
}

export interface GameSettings {
  showLeaderboard: boolean;
  showLeaderboardDuringGame: boolean;
  allowLateJoin: boolean;
  lateJoinUntilQuestion: number;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showExplanations: boolean;
  showExplanationsAfter: 'each' | 'end' | 'never';
  enablePowerUps: boolean;
  availablePowerUps: PowerUpType[];
  powerUpPerGame: number;
  allowReplay: boolean;
  instantFeedback: boolean;
  showCorrectAnswer: boolean;
  pointsDecayEnabled: boolean;
  negativePoints: boolean;
  bonusForSpeed: boolean;
  bonusForStreak: boolean;
  streakMultiplierMax: number;
  musicEnabled: boolean;
  countdownSound: boolean;
}

// Game Session Types (Realtime)
export interface GameState {
  status: RoomStatus;
  currentQuestion: number;
  totalQuestions: number;
  startTime: number | null;
  questionStartTime: number | null;
  pausedAt: number | null;
  pauseDuration: number;
}

export interface Participant {
  uid: string;
  displayName: string;
  photoURL?: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  bestStreak: number;
  rank: number;
  previousRank: number;
  answers: Record<string, AnswerRecord>;
  powerUps: Record<PowerUpType, number>;
  powerUpsUsed: string[];
  teamId?: string;
  online: boolean;
  lastSeen: number;
  joinedAt: number;
}

export interface AnswerRecord {
  answer: number | string | number[] | string[];
  correct: boolean;
  time: number;
  points: number;
  basePoints: number;
  timeBonus: number;
  streakBonus: number;
}

export interface LeaderboardEntry {
  uid: string;
  name: string;
  score: number;
  rank: number;
  rankChange: number;
  streak: number;
  correctCount: number;
  photoURL?: string;
  teamId?: string;
}

// Result Types
export interface GameResult {
  id: string;
  roomId: string;
  roomCode: string;
  roomTitle: string;
  studentId: string;
  studentName: string;
  classId?: string;
  teamId?: string;
  teamName?: string;
  answers: ResultAnswer[];
  totalScore: number;
  baseScore: number;
  bonusScore: number;
  rank: number;
  totalParticipants: number;
  percentile: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  averageTime: number;
  fastestAnswer: number;
  slowestAnswer: number;
  longestStreak: number;
  powerUpsUsed: { type: PowerUpType; usedAt: number }[];
  expGained: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  badgesEarned: string[];
  gameMode: GameMode;
  subject: Subject;
  difficulty: string;
  startedAt: Timestamp;
  endedAt: Timestamp;
  duration: number;
  createdAt: Timestamp;
}

export interface ResultAnswer {
  questionId: string;
  questionNumber: number;
  userAnswer: number | number[] | string | string[];
  correctAnswer: number | number[] | string | string[];
  isCorrect: boolean;
  timeSpent: number;
  points: number;
}

// Achievement Types
export type AchievementCategory = 'game' | 'learning' | 'social' | 'special' | 'seasonal';
export type AchievementRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Achievement {
  id: string;
  name: string;
  nameKo: string;
  description: string;
  descriptionKo: string;
  icon: string;
  iconUrl?: string;
  color: string;
  animation?: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  condition: AchievementCondition;
  rewards: AchievementRewards;
  order: number;
  isHidden: boolean;
  isLimited: boolean;
  availableFrom?: Timestamp;
  availableUntil?: Timestamp;
  createdAt: Timestamp;
}

export interface AchievementCondition {
  type: string;
  target: number;
  subject?: Subject;
  gameMode?: GameMode;
  timeFrame?: 'day' | 'week' | 'month' | 'all';
}

export interface AchievementRewards {
  exp: number;
  title?: string;
  avatar?: string;
  powerUp?: PowerUpType;
}

// School & Class Types
export interface School {
  id: string;
  name: string;
  type: 'elementary' | 'middle' | 'high';
  region: string;
  city: string;
  address?: string;
  teacherCount: number;
  studentCount: number;
  activeTeachers: number;
  totalGames: number;
  settings: SchoolSettings;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isActive: boolean;
}

export interface SchoolSettings {
  maxClassSize: number;
  defaultGameMode: string;
  allowedGameModes: string[];
}

export interface Class {
  id: string;
  teacherId: string;
  teacherName: string;
  schoolId: string;
  schoolName: string;
  grade: number;
  classNumber: number;
  className: string;
  studentIds: string[];
  studentCount: number;
  stats: ClassStats;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  academicYear: number;
  semester: 1 | 2;
  isActive: boolean;
}

export interface ClassStats {
  totalGames: number;
  averageScore: number;
  averageAccuracy: number;
  topStudent?: {
    uid: string;
    displayName: string;
    score: number;
  };
}

// Quiz Type (for stored quizzes, separate from live rooms)
export interface Quiz {
  id: string;
  title: string;
  description: string;
  subject: Subject;
  grade: number;
  chapter?: string;
  createdBy: string;
  questionCount: number;
  settings?: {
    timePerQuestion: number;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    showCorrectAnswer: boolean;
    showExplanation: boolean;
    allowLatejoin: boolean;
    maxParticipants: number;
  };
  isPublished: boolean;
  playCount: number;
  averageScore: number;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// Alias for backward compatibility
export type GameParticipant = Participant;
