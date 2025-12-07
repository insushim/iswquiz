import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();
const rtdb = admin.database();

// ============ 사용자 관련 함수 ============

// 사용자 생성 시 초기 통계 설정
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  const userData = {
    email: user.email,
    displayName: user.displayName || '익명',
    role: 'student',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    stats: {
      level: 1,
      exp: 0,
      expToNextLevel: 100,
      totalGames: 0,
      totalScore: 0,
      totalCorrect: 0,
      totalQuestions: 0,
      winCount: 0,
      currentStreak: 0,
      bestStreak: 0,
      badges: [],
    },
  };

  await db.collection('users').doc(user.uid).set(userData);
  functions.logger.info(`New user created: ${user.uid}`);
});

// 사용자 삭제 시 데이터 정리
export const onUserDeleted = functions.auth.user().onDelete(async (user) => {
  const batch = db.batch();

  // 사용자 문서 삭제
  batch.delete(db.collection('users').doc(user.uid));

  // 사용자의 퀴즈 삭제
  const quizzes = await db.collection('quizzes')
    .where('createdBy', '==', user.uid)
    .get();

  quizzes.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  functions.logger.info(`User data cleaned up: ${user.uid}`);
});

// ============ 게임 관련 함수 ============

// 게임 종료 시 통계 업데이트
export const onGameFinished = functions.firestore
  .document('rooms/{roomId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // 상태가 'finished'로 변경되었을 때만 실행
    if (before.status !== 'finished' && after.status === 'finished') {
      const roomId = context.params.roomId;

      // 참가자 정보 가져오기
      const participantsSnapshot = await db
        .collection('rooms')
        .doc(roomId)
        .collection('participants')
        .orderBy('score', 'desc')
        .get();

      const participants = participantsSnapshot.docs.map((doc, index) => ({
        ...doc.data(),
        rank: index + 1,
      }));

      // 각 참가자의 통계 업데이트
      const batch = db.batch();

      for (const participant of participants) {
        if (participant.userId) {
          const userRef = db.collection('users').doc(participant.userId);
          const userDoc = await userRef.get();

          if (userDoc.exists) {
            const userData = userDoc.data();
            const stats = userData?.stats || {};

            // 경험치 계산
            const expGain = Math.floor(participant.score / 10) + (participant.rank === 1 ? 50 : 0);
            const newExp = (stats.exp || 0) + expGain;
            const expToNextLevel = stats.expToNextLevel || 100;

            // 레벨업 체크
            let newLevel = stats.level || 1;
            let remainingExp = newExp;
            let newExpToNextLevel = expToNextLevel;

            while (remainingExp >= newExpToNextLevel) {
              remainingExp -= newExpToNextLevel;
              newLevel++;
              newExpToNextLevel = Math.floor(newExpToNextLevel * 1.5);
            }

            batch.update(userRef, {
              'stats.totalGames': admin.firestore.FieldValue.increment(1),
              'stats.totalScore': admin.firestore.FieldValue.increment(participant.score),
              'stats.totalCorrect': admin.firestore.FieldValue.increment(participant.correctAnswers),
              'stats.totalQuestions': admin.firestore.FieldValue.increment(after.questionCount || 0),
              'stats.winCount': admin.firestore.FieldValue.increment(participant.rank === 1 ? 1 : 0),
              'stats.level': newLevel,
              'stats.exp': remainingExp,
              'stats.expToNextLevel': newExpToNextLevel,
            });

            // 게임 기록 추가
            const historyRef = db
              .collection('users')
              .doc(participant.userId)
              .collection('gameHistory')
              .doc(roomId);

            batch.set(historyRef, {
              roomId,
              quizId: after.quizId,
              score: participant.score,
              rank: participant.rank,
              totalParticipants: participants.length,
              correctAnswers: participant.correctAnswers,
              playedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
          }
        }
      }

      // 퀴즈 플레이 카운트 증가
      const quizRef = db.collection('quizzes').doc(after.quizId);
      batch.update(quizRef, {
        playCount: admin.firestore.FieldValue.increment(1),
      });

      await batch.commit();

      // 업적 체크
      for (const participant of participants) {
        if (participant.userId) {
          await checkAchievements(participant.userId);
        }
      }

      functions.logger.info(`Game finished: ${roomId}`);
    }
  });

// ============ 업적 관련 함수 ============

async function checkAchievements(userId: string) {
  const userDoc = await db.collection('users').doc(userId).get();
  if (!userDoc.exists) return;

  const userData = userDoc.data();
  const stats = userData?.stats || {};
  const currentBadges = stats.badges || [];
  const newBadges: string[] = [];

  // 업적 정의
  const achievements = [
    { id: 'first_game', condition: stats.totalGames >= 1, name: '첫 게임' },
    { id: 'games_10', condition: stats.totalGames >= 10, name: '10게임 달성' },
    { id: 'games_50', condition: stats.totalGames >= 50, name: '50게임 달성' },
    { id: 'games_100', condition: stats.totalGames >= 100, name: '100게임 달성' },
    { id: 'first_win', condition: stats.winCount >= 1, name: '첫 우승' },
    { id: 'wins_10', condition: stats.winCount >= 10, name: '10회 우승' },
    { id: 'streak_5', condition: stats.bestStreak >= 5, name: '5연속 정답' },
    { id: 'streak_10', condition: stats.bestStreak >= 10, name: '10연속 정답' },
    { id: 'level_5', condition: stats.level >= 5, name: '레벨 5 달성' },
    { id: 'level_10', condition: stats.level >= 10, name: '레벨 10 달성' },
    { id: 'accuracy_90', condition: stats.totalQuestions > 10 && (stats.totalCorrect / stats.totalQuestions) >= 0.9, name: '정답률 90%' },
  ];

  for (const achievement of achievements) {
    if (achievement.condition && !currentBadges.includes(achievement.id)) {
      newBadges.push(achievement.id);

      // 업적 획득 기록
      await db.collection('userAchievements').add({
        userId,
        achievementId: achievement.id,
        achievementName: achievement.name,
        unlockedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
  }

  if (newBadges.length > 0) {
    await db.collection('users').doc(userId).update({
      'stats.badges': admin.firestore.FieldValue.arrayUnion(...newBadges),
    });

    // 알림 전송
    for (const badge of newBadges) {
      const achievement = achievements.find(a => a.id === badge);
      await rtdb.ref(`notifications/${userId}`).push({
        type: 'achievement',
        message: `🏆 새로운 업적 달성: ${achievement?.name}`,
        createdAt: admin.database.ServerValue.TIMESTAMP,
        read: false,
      });
    }
  }
}

// ============ 리더보드 관련 함수 ============

// 일일 리더보드 업데이트 (스케줄러)
export const updateDailyLeaderboard = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 오늘의 게임 기록 집계
    const snapshot = await db.collectionGroup('gameHistory')
      .where('playedAt', '>=', today)
      .get();

    const scores: Record<string, { userId: string; name: string; score: number }> = {};

    for (const doc of snapshot.docs) {
      const data = doc.data();
      const userId = data.userId;

      if (!scores[userId]) {
        const userDoc = await db.collection('users').doc(userId).get();
        scores[userId] = {
          userId,
          name: userDoc.data()?.displayName || '익명',
          score: 0,
        };
      }

      scores[userId].score += data.score;
    }

    // 상위 100명 저장
    const rankings = Object.values(scores)
      .sort((a, b) => b.score - a.score)
      .slice(0, 100)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1,
      }));

    const dateStr = today.toISOString().split('T')[0];
    await db.collection('leaderboards').doc(`daily_${dateStr}`).set({
      type: 'daily',
      date: dateStr,
      rankings,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    functions.logger.info('Daily leaderboard updated');
  });

// ============ 정리 관련 함수 ============

// 오래된 게임 방 정리 (일주일 이상 된 방)
export const cleanupOldRooms = functions.pubsub
  .schedule('every 24 hours')
  .onRun(async () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const oldRooms = await db.collection('rooms')
      .where('status', '==', 'finished')
      .where('endedAt', '<', weekAgo)
      .get();

    const batch = db.batch();
    oldRooms.forEach((doc) => {
      batch.delete(doc.ref);
    });

    await batch.commit();
    functions.logger.info(`Cleaned up ${oldRooms.size} old rooms`);
  });

// ============ AI 문제 생성 함수 ============

export const generateQuestions = functions.https.onCall(async (data, context) => {
  // 인증 확인
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', '로그인이 필요합니다.');
  }

  // 교사 권한 확인
  const userDoc = await db.collection('users').doc(context.auth.uid).get();
  const userData = userDoc.data();

  if (!userData || !['teacher', 'super_admin'].includes(userData.role)) {
    throw new functions.https.HttpsError('permission-denied', '교사 권한이 필요합니다.');
  }

  const { subject, grade, chapter, questionType, difficulty, count } = data;

  // 입력 검증
  if (!subject || !grade || !questionType || !difficulty || !count) {
    throw new functions.https.HttpsError('invalid-argument', '필수 파라미터가 누락되었습니다.');
  }

  if (count < 1 || count > 30) {
    throw new functions.https.HttpsError('invalid-argument', '문제 수는 1-30 사이여야 합니다.');
  }

  try {
    // Gemini API 호출 (실제 구현은 별도 모듈로)
    // 여기서는 샘플 문제 반환
    const questions = generateSampleQuestions(subject, grade, difficulty, count);

    return { questions };
  } catch (error) {
    functions.logger.error('Error generating questions:', error);
    throw new functions.https.HttpsError('internal', '문제 생성에 실패했습니다.');
  }
});

function generateSampleQuestions(
  subject: string,
  grade: number,
  difficulty: string,
  count: number
) {
  const questions = [];
  const basePoints = difficulty === 'easy' ? 100 : difficulty === 'medium' ? 200 : 300;

  for (let i = 0; i < count; i++) {
    questions.push({
      id: `q_${Date.now()}_${i}`,
      question: `${subject} ${grade}학년 샘플 문제 ${i + 1}`,
      type: 'multiple_choice_4',
      options: ['보기 1', '보기 2', '보기 3', '보기 4'],
      correctAnswer: Math.floor(Math.random() * 4),
      explanation: '정답 해설입니다.',
      points: basePoints,
      timeLimit: 30,
      difficulty,
      subject,
      grade,
    });
  }

  return questions;
}
