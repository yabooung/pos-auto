# 📋 POS Auto 기능 체크리스트

> 개발 진행 상황을 체크하면서 기능을 하나씩 추가해나가는 체크리스트입니다.

## 진행 상황 요약

- [ ] **Phase 1: MVP (기본 기능)** - 0/31
- [ ] **Phase 2: 핵심 기능** - 0/18
- [ ] **Phase 3: 고급 기능** - 0/12
- [ ] **Phase 4: 최적화** - 0/15

---

## 🚀 Phase 1: MVP (기본 기능)

### 1️⃣ 환경 설정 및 인증 시스템

#### 데이터베이스 설정
- [ ] Supabase 프로젝트 생성
- [ ] .env.local 환경 변수 설정
- [ ] Drizzle 마이그레이션 실행 (`npm run db:push`)
- [ ] Drizzle Studio로 테이블 확인 (`npm run db:studio`)

#### Kakao OAuth 인증
- [ ] Kakao Developers 앱 등록
- [ ] Kakao Client ID/Secret 환경 변수 설정
- [ ] `app/api/auth/kakao/route.ts` - 로그인 리다이렉트 API
- [ ] `app/api/auth/callback/route.ts` - 카카오 콜백 처리 API
- [ ] `app/api/auth/logout/route.ts` - 로그아웃 API
- [ ] `app/api/auth/me/route.ts` - 현재 사용자 정보 API

#### 인증 미들웨어
- [ ] `middleware.ts` - 인증 체크 미들웨어
- [ ] `lib/auth/session.ts` - 세션 관리 유틸리티
- [ ] 보호된 라우트 설정 (/api/*, /dashboard/*)

#### UI 컴포넌트 및 레이아웃
- [ ] shadcn/ui 컴포넌트 설치 (button, card, input, form, table 등)
- [ ] `components/ui/*` - shadcn/ui 기본 컴포넌트
- [ ] `components/shared/Header.tsx` - 공통 헤더
- [ ] `components/shared/Navigation.tsx` - 네비게이션 메뉴
- [ ] `components/shared/Footer.tsx` - 공통 푸터
- [ ] `app/(auth)/login/page.tsx` - 로그인 페이지
- [ ] `app/(dashboard)/layout.tsx` - 대시보드 레이아웃
- [ ] `app/(dashboard)/page.tsx` - 대시보드 홈

---

### 2️⃣ 회원 관리

#### 회원 API
- [ ] `app/api/members/route.ts` - GET (목록 조회) / POST (회원 생성)
- [ ] `app/api/members/[id]/route.ts` - GET (상세) / PUT (수정) / DELETE (삭제)
- [ ] `types/member.ts` - Member 타입 정의
- [ ] 회원 검색 기능 (이름, 이메일)
- [ ] 회원 필터링 (포지션, 활성 상태)
- [ ] 페이지네이션 구현

#### 회원 페이지
- [ ] `app/(dashboard)/members/page.tsx` - 회원 목록 페이지
- [ ] `app/(dashboard)/members/[id]/page.tsx` - 회원 상세 페이지
- [ ] `components/members/MemberList.tsx` - 회원 목록 컴포넌트
- [ ] `components/members/MemberCard.tsx` - 회원 카드
- [ ] `components/members/MemberForm.tsx` - 회원 정보 입력/수정 폼
- [ ] `components/members/MemberStats.tsx` - 회원 통계 카드
- [ ] 프로필 이미지 업로드 기능

---

### 3️⃣ 경기 일정 및 참석 관리

#### 경기 일정 API
- [ ] `app/api/events/route.ts` - GET (목록) / POST (생성)
- [ ] `app/api/events/[id]/route.ts` - GET (상세) / PUT (수정) / DELETE (삭제)
- [ ] `types/event.ts` - Event 타입 정의
- [ ] 날짜 범위 필터링
- [ ] 경기 이미지 업로드 (Supabase Storage)

#### 참석 관리 API
- [ ] `app/api/events/[id]/attendance/route.ts` - GET (참석 현황) / PUT (상태 변경)
- [ ] 참석 상태 관리 (attending, absent, maybe, pending)
- [ ] 최대 인원 초과 체크

#### 경기 일정 페이지
- [ ] `app/(dashboard)/events/page.tsx` - 경기 목록 페이지
- [ ] `app/(dashboard)/events/new/page.tsx` - 경기 생성 페이지
- [ ] `app/(dashboard)/events/[id]/page.tsx` - 경기 상세 페이지
- [ ] `components/events/EventList.tsx` - 경기 목록 컴포넌트
- [ ] `components/events/EventCard.tsx` - 경기 카드
- [ ] `components/events/EventForm.tsx` - 경기 생성/수정 폼
- [ ] `components/events/AttendanceToggle.tsx` - 참석 버튼
- [ ] `components/events/AttendanceList.tsx` - 참석자 목록
- [ ] 달력 뷰 또는 리스트 뷰

---

### 4️⃣ 회비 관리

#### 회비 청구 API
- [ ] `app/api/fees/dues/route.ts` - GET (목록) / POST (생성)
- [ ] `app/api/fees/dues/[id]/route.ts` - GET (상세) / PUT (수정) / DELETE (삭제)
- [ ] 회비 청구 생성 시 모든 활성 회원에게 자동 생성
- [ ] 기간별 필터링 (월간, 분기별, 연간)

#### 납부 내역 API
- [ ] `app/api/fees/payments/route.ts` - GET (납부 내역 조회)
- [ ] `app/api/fees/payments/[id]/route.ts` - GET (상세) / PUT (상태 변경)
- [ ] `types/fee.ts` - Dues, FeePayment 타입 정의
- [ ] 회원별, 기간별 필터링

#### 회비 관리 페이지
- [ ] `app/(dashboard)/fees/page.tsx` - 회비 대시보드
- [ ] `app/(dashboard)/fees/dues/page.tsx` - 회비 청구 목록
- [ ] `app/(dashboard)/fees/payments/page.tsx` - 납부 내역
- [ ] `components/fees/DueForm.tsx` - 회비 청구 생성 폼
- [ ] `components/fees/PaymentTable.tsx` - 납부 내역 테이블
- [ ] `components/fees/PaymentDashboard.tsx` - 납부 현황 대시보드
  - [ ] 총 청구액 표시
  - [ ] 납부 완료액 표시
  - [ ] 미납액 표시
  - [ ] 납부율 계산 및 표시
- [ ] 납부 상태 변경 기능 (관리자)
- [ ] 엑셀 다운로드 기능

---

## 💡 Phase 2: 핵심 기능

### 5️⃣ 경기 기록 시스템

#### 경기 기록 API
- [ ] `app/api/events/[id]/records/route.ts` - GET / POST (일괄 입력)
- [ ] `app/api/records/[id]/route.ts` - GET / PUT (개별 수정)
- [ ] `types/record.ts` - Record 타입 정의
- [ ] 기록 검증 로직 (골, 어시스트, 슈팅 등)

#### 경기 기록 페이지
- [ ] `app/(dashboard)/events/[id]/records/page.tsx` - 경기 기록 입력 페이지
- [ ] `app/(dashboard)/members/[id]/records/page.tsx` - 개인 기록 페이지
- [ ] `components/records/RecordForm.tsx` - 기록 입력 폼
- [ ] `components/records/RecordTable.tsx` - 기록 테이블
- [ ] `components/members/RecordHistory.tsx` - 개인 기록 히스토리
- [ ] 실시간 통계 계산 기능

---

### 6️⃣ 통계 및 대시보드

#### 통계 API
- [ ] `app/api/stats/members/[id]/route.ts` - 회원별 통계
- [ ] `app/api/stats/events/[id]/route.ts` - 경기별 통계
- [ ] `app/api/stats/season/route.ts` - 시즌 통계
- [ ] 랭킹 시스템 (득점, 어시스트, 평점)

#### 통계 페이지
- [ ] `app/(dashboard)/stats/page.tsx` - 통계 메인 페이지
- [ ] `components/stats/StatCard.tsx` - 통계 카드
- [ ] `components/stats/RankingTable.tsx` - 랭킹 테이블
- [ ] `components/stats/PerformanceChart.tsx` - 성적 차트
- [ ] 득점 랭킹 TOP 10
- [ ] 어시스트 랭킹 TOP 10
- [ ] 평점 랭킹 TOP 10
- [ ] 월별 참석률 차트
- [ ] 포지션별 통계
- [ ] 기간 필터링 기능

---

### 7️⃣ 알림 시스템

- [ ] `app/api/notifications/route.ts` - 알림 API
- [ ] `components/shared/NotificationBell.tsx` - 알림 벨 컴포넌트
- [ ] 경기 생성 시 알림
- [ ] 회비 청구 시 알림
- [ ] 경기 전날 리마인더
- [ ] 실시간 알림 (Supabase Realtime)

---

## 🎯 Phase 3: 고급 기능

### 8️⃣ 이미지 및 파일 관리

- [ ] `lib/storage/upload.ts` - 파일 업로드 유틸리티
- [ ] `components/shared/ImageUpload.tsx` - 이미지 업로드 컴포넌트
- [ ] Supabase Storage 버킷 생성 (events, profiles)
- [ ] 경기 이미지 업로드
- [ ] 프로필 이미지 업로드
- [ ] 이미지 리사이징
- [ ] CDN 설정

---

### 9️⃣ 검색 및 필터링

- [ ] `components/shared/GlobalSearch.tsx` - 전역 검색
- [ ] 고급 필터링 UI
- [ ] 정렬 기능 (이름, 날짜, 평점 등)
- [ ] URL 쿼리 파라미터 동기화
- [ ] 검색 결과 하이라이팅

---

### 🔟 데이터 내보내기

- [ ] 회원 목록 엑셀 다운로드
- [ ] 경기 기록 엑셀 다운로드
- [ ] 회비 내역 엑셀 다운로드
- [ ] 통계 PDF 리포트 생성
- [ ] CSV 형식 지원

---

## ⚡ Phase 4: 최적화 및 배포

### 1️⃣1️⃣ 반응형 디자인

- [ ] 모바일 UI 최적화 (< 768px)
- [ ] 태블릿 UI 최적화 (768px ~ 1024px)
- [ ] 터치 제스처 지원
- [ ] 다크 모드 지원
- [ ] 접근성 개선 (ARIA 레이블)

---

### 1️⃣2️⃣ 성능 최적화

- [ ] React Query 캐싱 구현
- [ ] Next.js Image 컴포넌트 사용
- [ ] 동적 임포트 (Code Splitting)
- [ ] API 응답 시간 최적화
- [ ] 데이터베이스 인덱스 추가
- [ ] 페이지 로딩 속도 개선 (< 3초)

---

### 1️⃣3️⃣ 보안 강화

- [ ] Supabase RLS (Row Level Security) 정책 설정
- [ ] CSRF 보호
- [ ] Rate Limiting 구현
- [ ] 입력 데이터 검증 강화 (Zod)
- [ ] XSS 방지
- [ ] SQL Injection 방지
- [ ] 민감 정보 암호화

---

### 1️⃣4️⃣ 테스트

- [ ] API 엔드포인트 단위 테스트
- [ ] 컴포넌트 테스트 (React Testing Library)
- [ ] E2E 테스트 (Playwright)
- [ ] 테스트 커버리지 80% 이상
- [ ] CI/CD 파이프라인 설정

---

### 1️⃣5️⃣ 배포

- [ ] Vercel 프로젝트 생성
- [ ] 환경 변수 설정 (Production)
- [ ] 도메인 연결
- [ ] SSL 인증서 설정
- [ ] GitHub Actions CI/CD 설정
- [ ] Sentry 에러 트래킹 설정
- [ ] Vercel Analytics 설정
- [ ] 배포 성공 확인

---

## 📊 선택적 고급 기능 (Phase 5+)

### 결제 시스템 연동
- [ ] 카카오페이 API 연동
- [ ] 토스페이먼츠 API 연동
- [ ] 자동 결제 내역 반영

### AI 기능
- [ ] AI 경기 영상 분석
- [ ] 자동 기록 입력
- [ ] 선수 평가 AI

### 모바일 앱
- [ ] Flutter 프로젝트 초기화
- [ ] 모바일 UI 설계
- [ ] API 연동
- [ ] 푸시 알림
- [ ] 앱스토어 배포

---

## 💻 개발 팁

### 개발 순서 권장사항
1. **Phase 1을 완전히 완료**한 후 Phase 2로 이동
2. 각 기능은 **API → 컴포넌트 → 페이지** 순서로 개발
3. 기능 완료 시마다 **git commit** 생성
4. 매일 작업 종료 시 **진행 상황 업데이트**

### 커밋 메시지 컨벤션
```
feat: 새로운 기능 추가
fix: 버그 수정
docs: 문서 수정
style: 코드 포맷팅
refactor: 코드 리팩토링
test: 테스트 추가
chore: 빌드/설정 변경
```

### 브랜치 전략
```
main - 프로덕션 브랜치
develop - 개발 브랜치
feature/기능명 - 기능 개발 브랜치
```

---

## 📅 예상 일정

| Phase | 기간 | 주요 기능 |
|-------|------|-----------|
| Phase 1 | 4주 | 인증, 회원, 경기, 회비 |
| Phase 2 | 4주 | 기록, 통계, 알림 |
| Phase 3 | 2주 | 고급 기능 |
| Phase 4 | 2주 | 최적화, 배포 |
| **총계** | **12주** | **MVP → 완성** |

---

## ✅ 현재 완료된 항목

- [x] Next.js 15 프로젝트 초기 설정
- [x] Drizzle ORM 설정
- [x] 데이터베이스 스키마 정의
- [x] Supabase 클라이언트 설정
- [x] 랜딩 페이지 생성
- [x] TypeScript 설정
- [x] Tailwind CSS 설정
- [x] 개발 가이드 문서 작성

---

**마지막 업데이트:** 2025-10-28
