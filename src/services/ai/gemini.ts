import type { Question, Subject, Difficulty, QuestionType } from '@/types';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

interface GenerateQuestionsParams {
  subject: Subject;
  grade: number;
  chapter?: string;
  questionType: QuestionType;
  difficulty: Difficulty;
  count: number;
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

const SUBJECT_NAMES: Record<string, string> = {
  math: '수학',
  korean: '국어',
  english: '영어',
  science: '과학',
  social: '사회',
  history: '역사',
  ethics: '윤리',
  moral: '도덕',
  art: '미술',
  music: '음악',
  pe: '체육',
  practical: '실과',
  programming: '코딩',
  info: '정보',
  general: '상식',
};

const DIFFICULTY_DESCRIPTIONS: Record<string, string> = {
  easy: '쉬운 난이도 (기초 개념 확인)',
  medium: '보통 난이도 (개념 응용)',
  hard: '어려운 난이도 (심화 문제)',
  expert: '최상위 난이도 (창의적 문제 해결)',
  mixed: '혼합 난이도',
};

const QUESTION_TYPE_INSTRUCTIONS: Record<string, string> = {
  multiple_choice_4: '4지선다형 문제를 생성해주세요. 각 문제는 4개의 선택지를 가지며, 정답은 하나입니다.',
  multiple_choice_5: '5지선다형 문제를 생성해주세요. 각 문제는 5개의 선택지를 가지며, 정답은 하나입니다.',
  true_false: 'O/X (참/거짓) 문제를 생성해주세요. 선택지는 "O"와 "X" 두 개입니다.',
  ox: 'O/X 문제를 생성해주세요. 선택지는 "O"와 "X" 두 개입니다.',
  short_answer: '단답형 문제를 생성해주세요. 정답은 간단한 단어나 숫자입니다.',
  fill_blank: '빈칸 채우기 문제를 생성해주세요. 문장에서 핵심 단어를 ( )로 표시합니다.',
  sequence: '순서 맞추기 문제를 생성해주세요.',
  matching: '연결하기 문제를 생성해주세요.',
  image: '이미지 관련 문제를 생성해주세요.',
  drag_drop: '드래그 앤 드롭 문제를 생성해주세요.',
};

const buildPrompt = (params: GenerateQuestionsParams): string => {
  const subjectName = SUBJECT_NAMES[params.subject] || params.subject;
  const difficultyDesc = DIFFICULTY_DESCRIPTIONS[params.difficulty] || params.difficulty;
  const typeInstruction = QUESTION_TYPE_INSTRUCTIONS[params.questionType] || '문제를 생성해주세요.';

  return `당신은 한국 초등학교 ${params.grade}학년 ${subjectName} 교과 전문가입니다.
다음 조건에 맞는 퀴즈 문제 ${params.count}개를 생성해주세요.

## 조건
- 과목: ${subjectName}
- 학년: ${params.grade}학년
- 단원: ${params.chapter || '전체 범위'}
- 난이도: ${difficultyDesc}
- 문제 유형: ${typeInstruction}

## 출력 형식
반드시 아래 JSON 형식으로만 응답해주세요. 다른 텍스트는 포함하지 마세요.

{
  "questions": [
    {
      "question": "문제 내용",
      "options": ["선택지1", "선택지2", "선택지3", "선택지4"],
      "correctAnswer": 0,
      "explanation": "정답 해설",
      "hint": "힌트 (선택사항)"
    }
  ]
}

## 주의사항
1. 문제는 ${params.grade}학년 교육과정 수준에 맞게 작성
2. 선택지는 학생들이 흔히 하는 실수를 유도하는 오답 포함
3. correctAnswer는 정답의 인덱스 (0부터 시작)
4. 모든 문제는 교육적이고 긍정적인 내용으로 작성
5. 문화적으로 민감하거나 부적절한 내용 제외
6. 해설은 학생이 이해하기 쉽게 작성`;
};

export const generateQuestions = async (
  params: GenerateQuestionsParams
): Promise<Partial<Question>[]> => {
  if (!GEMINI_API_KEY) {
    console.warn('Gemini API key not configured, returning sample questions');
    return generateSampleQuestions(params);
  }

  try {
    const prompt = buildPrompt(params);

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data: GeminiResponse = await response.json();
    const text = data.candidates[0]?.content?.parts[0]?.text;

    if (!text) {
      throw new Error('Empty response from Gemini');
    }

    // JSON 파싱
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid JSON response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const questions: Partial<Question>[] = parsed.questions.map((q: Record<string, unknown>, index: number) => ({
      id: `q_${Date.now()}_${index}`,
      question: q.question as string,
      type: params.questionType,
      options: q.options as string[],
      correctAnswer: q.correctAnswer as number,
      explanation: q.explanation as string,
      points: getPointsForDifficulty(params.difficulty),
      timeLimit: getTimeLimitForDifficulty(params.difficulty),
      difficulty: params.difficulty,
      subject: params.subject,
      grade: params.grade,
      chapter: params.chapter,
    }));

    return questions;
  } catch (error) {
    console.error('Error generating questions:', error);
    // 폴백: 샘플 문제 반환
    return generateSampleQuestions(params);
  }
};

const getPointsForDifficulty = (difficulty: Difficulty): number => {
  const points: Record<string, number> = {
    easy: 100,
    medium: 200,
    hard: 300,
    expert: 500,
    mixed: 200,
  };
  return points[difficulty] || 200;
};

const getTimeLimitForDifficulty = (difficulty: Difficulty): number => {
  const times: Record<string, number> = {
    easy: 20,
    medium: 30,
    hard: 45,
    expert: 60,
    mixed: 30,
  };
  return times[difficulty] || 30;
};

// 샘플 문제 생성 (API 실패시 폴백)
const generateSampleQuestions = (params: GenerateQuestionsParams): Partial<Question>[] => {
  const sampleQuestions: Partial<Question>[] = [];

  const mathQuestions = [
    {
      question: '다음 중 12의 약수가 아닌 것은?',
      options: ['1', '3', '5', '6'],
      correctAnswer: 2,
      explanation: '12의 약수는 1, 2, 3, 4, 6, 12입니다. 5는 12의 약수가 아닙니다.',
    },
    {
      question: '3/4 + 1/2의 값은?',
      options: ['1/4', '5/4', '4/6', '2/3'],
      correctAnswer: 1,
      explanation: '1/2를 2/4로 바꾸면 3/4 + 2/4 = 5/4입니다.',
    },
    {
      question: '다음 중 소수는?',
      options: ['9', '15', '17', '21'],
      correctAnswer: 2,
      explanation: '소수는 1과 자기 자신만을 약수로 가지는 수입니다. 17은 소수입니다.',
    },
    {
      question: '24 ÷ 6 × 2의 값은?',
      options: ['2', '8', '12', '24'],
      correctAnswer: 1,
      explanation: '왼쪽부터 순서대로 계산: 24 ÷ 6 = 4, 4 × 2 = 8',
    },
    {
      question: '삼각형의 내각의 합은?',
      options: ['90°', '180°', '270°', '360°'],
      correctAnswer: 1,
      explanation: '삼각형의 세 내각의 합은 항상 180°입니다.',
    },
  ];

  const koreanQuestions = [
    {
      question: '다음 중 맞춤법이 올바른 것은?',
      options: ['됬다', '됐다', '됫다', '되였다'],
      correctAnswer: 1,
      explanation: '"되었다"의 준말은 "됐다"가 올바른 표기입니다.',
    },
    {
      question: '"배가 떠났다"에서 "배"의 의미는?',
      options: ['과일', '신체 부위', '교통수단', '배수'],
      correctAnswer: 2,
      explanation: '문맥상 "떠났다"와 함께 쓰여 교통수단인 배를 의미합니다.',
    },
    {
      question: '다음 중 높임 표현이 아닌 것은?',
      options: ['계시다', '드시다', '먹다', '주무시다'],
      correctAnswer: 2,
      explanation: '"먹다"는 일반 표현이고, 높임 표현은 "드시다"입니다.',
    },
  ];

  const scienceQuestions = [
    {
      question: '물이 끓는 온도는?',
      options: ['50°C', '80°C', '100°C', '120°C'],
      correctAnswer: 2,
      explanation: '물은 1기압에서 100°C에서 끓습니다.',
    },
    {
      question: '광합성에 필요하지 않은 것은?',
      options: ['빛', '이산화탄소', '물', '산소'],
      correctAnswer: 3,
      explanation: '광합성은 빛, 이산화탄소, 물을 이용하여 산소를 만들어냅니다.',
    },
  ];

  let sourceQuestions = mathQuestions;
  if (params.subject === 'korean') sourceQuestions = koreanQuestions;
  if (params.subject === 'science') sourceQuestions = scienceQuestions;

  for (let i = 0; i < params.count; i++) {
    const q = sourceQuestions[i % sourceQuestions.length];
    sampleQuestions.push({
      id: `sample_${Date.now()}_${i}`,
      question: q.question,
      type: params.questionType,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      points: getPointsForDifficulty(params.difficulty),
      timeLimit: getTimeLimitForDifficulty(params.difficulty),
      difficulty: params.difficulty,
      subject: params.subject,
      grade: params.grade,
      chapter: params.chapter,
    });
  }

  return sampleQuestions;
};

// 문제 검증
export const validateQuestion = (question: Partial<Question>): string[] => {
  const errors: string[] = [];

  if (!question.question || question.question.length < 10) {
    errors.push('문제 내용이 너무 짧습니다.');
  }

  if (!question.options || question.options.length < 2) {
    errors.push('선택지가 2개 이상 필요합니다.');
  }

  if (question.correctAnswer === undefined) {
    errors.push('정답이 설정되지 않았습니다.');
  }

  const correctAnswerNum = typeof question.correctAnswer === 'number' ? question.correctAnswer : -1;
  if (correctAnswerNum < 0) {
    errors.push('정답 인덱스가 유효하지 않습니다.');
  }

  if (question.options && correctAnswerNum >= 0) {
    if (correctAnswerNum >= question.options.length) {
      errors.push('정답 인덱스가 선택지 범위를 벗어났습니다.');
    }
  }

  return errors;
};
