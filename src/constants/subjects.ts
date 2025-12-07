import type { Subject } from '@/types';

export const SUBJECT_INFO: Record<Subject, { name: string; icon: string; color: string }> = {
  korean: { name: '국어', icon: '📚', color: '#E11D48' },
  math: { name: '수학', icon: '🔢', color: '#2563EB' },
  science: { name: '과학', icon: '🔬', color: '#059669' },
  social: { name: '사회', icon: '🌍', color: '#D97706' },
  english: { name: '영어', icon: '🔤', color: '#7C3AED' },
  moral: { name: '도덕', icon: '💭', color: '#EC4899' },
  music: { name: '음악', icon: '🎵', color: '#F472B6' },
  art: { name: '미술', icon: '🎨', color: '#F97316' },
  pe: { name: '체육', icon: '⚽', color: '#22C55E' },
  practical: { name: '실과', icon: '🔧', color: '#6366F1' },
  info: { name: '정보', icon: '💻', color: '#14B8A6' },
  history: { name: '역사', icon: '📜', color: '#92400E' },
  ethics: { name: '윤리', icon: '⚖️', color: '#4338CA' },
  programming: { name: '코딩', icon: '🖥️', color: '#0891B2' },
  general: { name: '상식', icon: '💡', color: '#6B7280' },
};

export const SUBJECTS = Object.keys(SUBJECT_INFO) as Subject[];

export const GRADES = [1, 2, 3, 4, 5, 6] as const;

export const QUESTION_TYPES = {
  multiple_choice_4: { name: '4지선다', icon: '🔘' },
  multiple_choice_5: { name: '5지선다', icon: '🔘' },
  ox: { name: 'OX 퀴즈', icon: '⭕' },
  true_false: { name: '참/거짓', icon: '✅' },
  short_answer: { name: '주관식', icon: '✏️' },
  sequence: { name: '순서맞추기', icon: '🔢' },
  matching: { name: '연결하기', icon: '🔗' },
  image: { name: '이미지 퀴즈', icon: '🖼️' },
  drag_drop: { name: '드래그앤드롭', icon: '👆' },
  fill_blank: { name: '빈칸채우기', icon: '📝' },
};

export const GAME_MODES = {
  classic: { name: '클래식', description: '개인전 순차 풀이', icon: '🎮' },
  team: { name: '팀전', description: '팀별 점수 경쟁', icon: '👥' },
  survival: { name: '서바이벌', description: '오답 시 탈락', icon: '💀' },
  speed: { name: '스피드', description: '속도 보너스 강화', icon: '⚡' },
  relay: { name: '릴레이', description: '문제 이어풀기', icon: '🏃' },
  tournament: { name: '토너먼트', description: '대진표 형식', icon: '🏆' },
  practice: { name: '연습', description: '혼자 연습하기', icon: '📖' },
};

export const DIFFICULTY_INFO = {
  easy: { name: '쉬움', color: '#10B981', points: 100 },
  medium: { name: '보통', color: '#F59E0B', points: 200 },
  hard: { name: '어려움', color: '#EF4444', points: 300 },
  expert: { name: '전문가', color: '#7C3AED', points: 500 },
  mixed: { name: '혼합', color: '#8B5CF6', points: 200 },
};
