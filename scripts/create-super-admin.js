/**
 * Super Admin 계정 생성 스크립트
 *
 * 사용법:
 * 1. 먼저 Firebase 콘솔에서 사용자를 수동으로 생성하거나
 * 2. 일반 사용자로 가입 후 이 스크립트로 역할을 변경합니다.
 *
 * 실행: node scripts/create-super-admin.js <user-email>
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// Firebase Admin SDK 초기화 (서비스 계정 키 필요)
// 환경변수 또는 서비스 계정 키 파일 경로 설정 필요
const projectId = process.env.FIREBASE_PROJECT_ID || 'iswquiz';

console.log(`
========================================
  Super Admin 계정 생성 가이드
========================================

방법 1: Firebase Console에서 직접 수정
1. https://console.firebase.google.com 접속
2. iswquiz 프로젝트 선택
3. Firestore Database 선택
4. users 컬렉션에서 해당 사용자 문서 찾기
5. role 필드를 "super_admin"으로 변경
6. approved 필드를 true로 변경

방법 2: 웹앱에서 일반 사용자로 가입 후 수정
1. https://iswquiz.web.app 에서 선생님으로 가입
2. Firebase Console에서 위 방법으로 역할 변경

추천 관리자 정보:
- 이메일: admin@iswquiz.com (또는 원하는 이메일)
- 역할: super_admin
- approved: true

========================================
`);

console.log('Firebase Console URL:');
console.log('https://console.firebase.google.com/project/iswquiz/firestore/data/~2Fusers');
