# 🏗️ Futsal Management Service 개발 가이드

## 📋 목차
1. [프로젝트 개요](#프로젝트-개요)
2. [기술 스택](#기술-스택)
3. [프로젝트 구조](#프로젝트-구조)
4. [데이터베이스 스키마](#데이터베이스-스키마)
5. [개발 환경 설정](#개발-환경-설정)
6. [주요 기능 구현 가이드](#주요-기능-구현-가이드)
7. [API 엔드포인트](#api-엔드포인트)
8. [배포 가이드](#배포-가이드)

## 프로젝트 개요

풋살 동호회 운영을 위한 통합 관리 시스템으로, 경기 일정, 멤버 참석, 경기 기록, 회비 관리를 통합적으로 처리합니다.

### 핵심 가치
- **간편한 운영**: 카카오 로그인으로 쉬운 접근
- **자동화**: 회비 납부 내역 자동 반영
- **데이터 기반**: 경기 기록 및 통계 분석
- **확장성**: AI 영상 분석, 모바일 앱 확장 가능

## 기술 스택

### Frontend
- **Framework**: Next.js 15.5.0 (App Router)
- **Language**: TypeScript 5.9.2
- **Styling**: Tailwind CSS 4.1.12
- **State Management**: Zustand (예정)
- **UI Components**: shadcn/ui
- **Data Fetching**: React Query (예정)
- **Form**: react-hook-form + Zod (예정)

### Backend
- **API**: Next.js API Routes
- **Database**: PostgreSQL via Supabase
- **ORM**: Drizzle ORM 0.44.4
- **Authentication**: Kakao OAuth + Supabase Auth
- **Storage**: Supabase Storage
- **Database Client**: postgres 3.4.7

### Mobile (Phase 2)
- **Framework**: Flutter
- **State Management**: Riverpod
- **API Client**: Dio

### DevOps
- **Hosting**: Vercel (Web)
- **Database**: Supabase
- **CI/CD**: GitHub Actions
- **Monitoring**: Vercel Analytics

## 프로젝트 구조

```
pos-auto/
├── app/                        # Next.js App Router
│   ├── (auth)/                # 인증 관련 페이지 (예정)
│   │   ├── login/
│   │   └── callback/
│   ├── (dashboard)/           # 대시보드 레이아웃 (예정)
│   │   ├── events/            # 경기 일정
│   │   ├── members/           # 회원 관리
│   │   ├── records/           # 경기 기록
│   │   ├── fees/              # 회비 관리
│   │   └── stats/             # 통계
│   ├── api/                   # API Routes (예정)
│   │   ├── auth/
│   │   ├── events/
│   │   ├── members/
│   │   ├── records/
│   │   └── fees/
│   ├── page.tsx               # 랜딩 페이지 (완료)
│   ├── layout.tsx             # 루트 레이아웃 (완료)
│   └── globals.css            # 글로벌 스타일 (완료)
├── components/                # 재사용 컴포넌트 (예정)
│   ├── ui/                   # shadcn/ui 컴포넌트
│   ├── events/
│   ├── members/
│   └── shared/
├── lib/                       # 유틸리티
│   ├── db/                   # 데이터베이스 (완료)
│   │   ├── schema.ts         # Drizzle 스키마
│   │   └── index.ts          # DB 연결
│   ├── supabase/             # Supabase 클라이언트 (완료)
│   │   ├── client.ts         # 브라우저 클라이언트
│   │   └── server.ts         # 서버 클라이언트
│   └── utils/                # 유틸리티 함수 (예정)
├── hooks/                     # Custom Hooks (예정)
├── types/                     # TypeScript 타입 (예정)
├── drizzle.config.ts         # Drizzle 설정 (완료)
├── public/                    # 정적 파일
└── tests/                     # 테스트 파일 (예정)
```

## 데이터베이스 스키마

### ERD (Entity Relationship Diagram)
```mermaid
erDiagram
    Members ||--o{ EventAttendance : attends
    Members ||--o{ Records : has
    Members ||--o{ FeePayments : pays
    Events ||--o{ EventAttendance : has
    Events ||--o{ Records : contains
    Dues ||--o{ FeePayments : collects
```

### 테이블 정의

#### Members (회원)
```sql
CREATE TABLE members (
  id SERIAL PRIMARY KEY,
  kakao_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  position TEXT, -- GK, DF, MF, FW
  jersey_number INT,
  role TEXT DEFAULT 'member', -- admin, member
  joined_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);
```

#### Events (경기 일정)
```sql
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  date TIMESTAMP NOT NULL,
  location TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  max_participants INT DEFAULT 20,
  fee_amount INT DEFAULT 0,
  created_by INT REFERENCES members(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Event Attendance (참석)
```sql
CREATE TABLE event_attendance (
  id SERIAL PRIMARY KEY,
  event_id INT REFERENCES events(id) ON DELETE CASCADE,
  member_id INT REFERENCES members(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- attending, absent, maybe, pending
  responded_at TIMESTAMP,
  UNIQUE(event_id, member_id)
);
```

#### Records (경기 기록)
```sql
CREATE TABLE records (
  id SERIAL PRIMARY KEY,
  event_id INT REFERENCES events(id) ON DELETE CASCADE,
  member_id INT REFERENCES members(id) ON DELETE CASCADE,
  goals INT DEFAULT 0,
  assists INT DEFAULT 0,
  shots INT DEFAULT 0,
  shots_on_target INT DEFAULT 0,
  passes INT DEFAULT 0,
  passes_success INT DEFAULT 0,
  tackles INT DEFAULT 0,
  interceptions INT DEFAULT 0,
  fouls INT DEFAULT 0,
  yellow_cards INT DEFAULT 0,
  red_cards INT DEFAULT 0,
  minutes_played INT DEFAULT 0,
  rating DECIMAL(3,1), -- 평점 (0.0 ~ 10.0)
  UNIQUE(event_id, member_id)
);
```

#### Dues (회비 청구)
```sql
CREATE TABLE dues (
  id SERIAL PRIMARY KEY,
  period TEXT NOT NULL, -- '2025-08', '2025-Q3', '2025'
  type TEXT NOT NULL, -- monthly, quarterly, yearly, special
  amount INT NOT NULL,
  description TEXT,
  due_date TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Fee Payments (납부 내역)
```sql
CREATE TABLE fee_payments (
  id SERIAL PRIMARY KEY,
  due_id INT REFERENCES dues(id),
  member_id INT REFERENCES members(id),
  amount INT NOT NULL,
  paid_at TIMESTAMP DEFAULT NOW(),
  status TEXT DEFAULT 'completed', -- completed, pending, failed, refunded
  method TEXT, -- bank_transfer, cash, kakaopay
  transaction_id TEXT, -- 외부 거래 ID
  notes TEXT
);
```

## 개발 환경 설정

### 1. 프로젝트 초기화
```bash
# Next.js 프로젝트 생성
npx create-next-app@latest pos-manager --typescript --tailwind --app

# 필수 패키지 설치
npm install @supabase/supabase-js @supabase/ssr
npm install drizzle-orm postgres dotenv
npm install zustand axios
npm install @tanstack/react-query
npm install react-hook-form zod @hookform/resolvers
npm install date-fns
npm install recharts # 차트 라이브러리

# 개발 도구 설치
npm install -D drizzle-kit

# shadcn/ui 설치
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card dialog form input select table
```

### 2. 환경 변수 설정
```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Kakao OAuth
KAKAO_CLIENT_ID=your_kakao_client_id
KAKAO_CLIENT_SECRET=your_kakao_client_secret
NEXT_PUBLIC_REDIRECT_URL=http://localhost:3000/auth/callback

# Database
DATABASE_URL=your_database_url
```

### 3. Supabase 설정
```typescript
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()
  
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
}
```

## 주요 기능 구현 가이드

### 1. 인증 시스템

#### Kakao OAuth 구현
```typescript
// src/app/api/auth/kakao/route.ts
export async function GET() {
  const kakaoAuthUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${process.env.KAKAO_CLIENT_ID}&redirect_uri=${process.env.NEXT_PUBLIC_REDIRECT_URL}&response_type=code`
  
  return NextResponse.redirect(kakaoAuthUrl)
}

// src/app/api/auth/callback/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  
  // 토큰 교환
  const tokenResponse = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.KAKAO_CLIENT_ID!,
      redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URL!,
      code: code!,
    }),
  })
  
  const { access_token } = await tokenResponse.json()
  
  // 사용자 정보 가져오기
  const userResponse = await fetch('https://kapi.kakao.com/v2/user/me', {
    headers: { Authorization: `Bearer ${access_token}` },
  })
  
  const kakaoUser = await userResponse.json()
  
  // Supabase에 사용자 저장
  const supabase = createClient()
  const { data: member } = await supabase
    .from('members')
    .upsert({
      kakao_id: kakaoUser.id.toString(),
      name: kakaoUser.properties.nickname,
      email: kakaoUser.kakao_account?.email,
    })
    .select()
    .single()
  
  // 세션 생성
  // ...
  
  return NextResponse.redirect('/dashboard')
}
```

### 2. 경기 일정 관리

#### 경기 생성 폼
```typescript
// src/components/events/CreateEventForm.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const eventSchema = z.object({
  title: z.string().min(1, '제목을 입력하세요'),
  date: z.string(),
  location: z.string().min(1, '장소를 입력하세요'),
  description: z.string().optional(),
  maxParticipants: z.number().min(1).max(50),
  feeAmount: z.number().min(0),
})

export function CreateEventForm() {
  const form = useForm({
    resolver: zodResolver(eventSchema),
  })
  
  const onSubmit = async (data: z.infer<typeof eventSchema>) => {
    const response = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    
    if (response.ok) {
      // 성공 처리
    }
  }
  
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* 폼 필드들 */}
    </form>
  )
}
```

### 3. 참석 관리

#### 참석 상태 업데이트
```typescript
// src/components/events/AttendanceToggle.tsx
export function AttendanceToggle({ eventId, memberId, currentStatus }) {
  const updateAttendance = async (status: string) => {
    await fetch(`/api/events/${eventId}/attendance`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, status }),
    })
  }
  
  return (
    <div className="flex gap-2">
      <Button 
        variant={currentStatus === 'attending' ? 'default' : 'outline'}
        onClick={() => updateAttendance('attending')}
      >
        참가
      </Button>
      <Button 
        variant={currentStatus === 'absent' ? 'default' : 'outline'}
        onClick={() => updateAttendance('absent')}
      >
        불참
      </Button>
    </div>
  )
}
```

### 4. 경기 기록 입력

#### 기록 입력 폼
```typescript
// src/components/records/RecordForm.tsx
export function RecordForm({ eventId, members }) {
  const [records, setRecords] = useState(
    members.map(member => ({
      memberId: member.id,
      goals: 0,
      assists: 0,
      // ... 기타 필드
    }))
  )
  
  const saveRecords = async () => {
    await fetch(`/api/events/${eventId}/records`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records }),
    })
  }
  
  return (
    <div className="space-y-4">
      {members.map((member, index) => (
        <div key={member.id} className="flex items-center gap-4">
          <span>{member.name}</span>
          <Input
            type="number"
            placeholder="골"
            value={records[index].goals}
            onChange={(e) => {
              const newRecords = [...records]
              newRecords[index].goals = parseInt(e.target.value)
              setRecords(newRecords)
            }}
          />
          {/* 기타 입력 필드들 */}
        </div>
      ))}
      <Button onClick={saveRecords}>저장</Button>
    </div>
  )
}
```

### 5. 회비 관리

#### 회비 청구 생성
```typescript
// src/app/api/fees/dues/route.ts
export async function POST(request: Request) {
  const body = await request.json()
  const { period, type, amount, dueDate } = body
  
  const supabase = createClient()
  
  // 회비 청구 생성
  const { data: due } = await supabase
    .from('dues')
    .insert({
      period,
      type,
      amount,
      due_date: dueDate,
    })
    .select()
    .single()
  
  // 모든 활성 회원에게 미납 상태로 생성
  const { data: members } = await supabase
    .from('members')
    .select('id')
    .eq('is_active', true)
  
  if (members) {
    await supabase
      .from('fee_payments')
      .insert(
        members.map(member => ({
          due_id: due.id,
          member_id: member.id,
          amount: amount,
          status: 'pending',
        }))
      )
  }
  
  return NextResponse.json(due)
}
```

#### 납부 현황 대시보드
```typescript
// src/components/fees/PaymentDashboard.tsx
export function PaymentDashboard() {
  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      const response = await fetch('/api/fees/payments')
      return response.json()
    },
  })
  
  const totalAmount = payments?.reduce((sum, p) => sum + p.amount, 0) || 0
  const paidCount = payments?.filter(p => p.status === 'completed').length || 0
  
  return (
    <div className="grid grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>총 청구액</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{totalAmount.toLocaleString()}원</p>
        </CardContent>
      </Card>
      {/* 기타 통계 카드들 */}
    </div>
  )
}
```

## API 엔드포인트

### 인증
- `POST /api/auth/login` - 카카오 로그인
- `POST /api/auth/logout` - 로그아웃
- `GET /api/auth/me` - 현재 사용자 정보

### 회원
- `GET /api/members` - 회원 목록
- `GET /api/members/:id` - 회원 상세
- `PUT /api/members/:id` - 회원 정보 수정
- `DELETE /api/members/:id` - 회원 삭제

### 경기
- `GET /api/events` - 경기 목록
- `POST /api/events` - 경기 생성
- `GET /api/events/:id` - 경기 상세
- `PUT /api/events/:id` - 경기 수정
- `DELETE /api/events/:id` - 경기 삭제

### 참석
- `GET /api/events/:id/attendance` - 참석 현황
- `PUT /api/events/:id/attendance` - 참석 상태 변경

### 기록
- `GET /api/events/:id/records` - 경기 기록 조회
- `POST /api/events/:id/records` - 경기 기록 입력
- `PUT /api/records/:id` - 기록 수정

### 회비
- `GET /api/fees/dues` - 회비 청구 목록
- `POST /api/fees/dues` - 회비 청구 생성
- `GET /api/fees/payments` - 납부 내역
- `PUT /api/fees/payments/:id` - 납부 상태 변경

### 통계
- `GET /api/stats/members/:id` - 회원별 통계
- `GET /api/stats/events/:id` - 경기별 통계
- `GET /api/stats/season` - 시즌 통계

## 배포 가이드

### Vercel 배포

1. GitHub 저장소 연결
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/pos-manager.git
git push -u origin main
```

2. Vercel 프로젝트 생성
- vercel.com 접속
- Import Git Repository
- 환경 변수 설정

3. 자동 배포 설정
```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "devCommand": "npm run dev",
  "installCommand": "npm install"
}
```

### Supabase 설정

1. 프로젝트 생성
- supabase.com에서 새 프로젝트 생성
- 데이터베이스 비밀번호 설정

2. 테이블 생성
```sql
-- Supabase SQL Editor에서 실행
-- 위의 데이터베이스 스키마 SQL 실행
```

3. RLS (Row Level Security) 설정
```sql
-- 예시: members 테이블 RLS
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON members FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON members FOR UPDATE
  USING (auth.uid() = kakao_id);
```

4. Storage 버킷 생성
```sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('events', 'events', true);
```

## 개발 로드맵

### Phase 1: MVP (4주)
- [x] 프로젝트 설정
- [ ] 카카오 OAuth 인증
- [ ] 회원 관리 CRUD
- [ ] 경기 일정 CRUD
- [ ] 참석 관리
- [ ] 기본 회비 관리

### Phase 2: 핵심 기능 (4주)
- [ ] 경기 기록 입력/조회
- [ ] 회비 자동 청구
- [ ] 통계 대시보드
- [ ] 알림 기능

### Phase 3: 고급 기능 (4주)
- [ ] 카카오뱅크 API 연동
- [ ] AI 영상 분석 연동
- [ ] 고급 통계/리포트
- [ ] 모바일 앱 개발

### Phase 4: 최적화 (2주)
- [ ] 성능 최적화
- [ ] SEO 최적화
- [ ] 접근성 개선
- [ ] 테스트 코드 작성

## 단계별 개발 순서 가이드

이 섹션은 실제 개발을 진행할 때 따라야 할 구체적인 순서와 체크리스트를 제공합니다.

### Week 1: 환경 설정 및 인증 시스템

#### 1.1 데이터베이스 마이그레이션 (1일차)
```bash
# Drizzle 마이그레이션 생성
npm run db:generate

# Supabase에 스키마 적용
npm run db:push

# Drizzle Studio로 확인
npm run db:studio
```

**체크리스트:**
- [ ] Supabase 프로젝트 생성 완료
- [ ] .env.local 파일 설정 완료
- [ ] 모든 테이블 생성 확인 (members, events, event_attendance, records, dues, fee_payments)
- [ ] 테이블 관계(FK) 확인

#### 1.2 Kakao OAuth 설정 (2일차)
1. Kakao Developers에서 애플리케이션 등록
2. 리다이렉트 URI 설정
3. 카카오 로그인 API 구현

**구현 파일:**
- `app/api/auth/kakao/route.ts` - 카카오 로그인 리다이렉트
- `app/api/auth/callback/route.ts` - 카카오 콜백 처리
- `app/api/auth/logout/route.ts` - 로그아웃
- `app/api/auth/me/route.ts` - 현재 사용자 정보

**체크리스트:**
- [ ] Kakao Developers 앱 등록
- [ ] 환경 변수 설정 (KAKAO_CLIENT_ID, KAKAO_CLIENT_SECRET)
- [ ] 로그인 플로우 테스트
- [ ] 세션 관리 구현
- [ ] 로그아웃 기능 테스트

#### 1.3 인증 미들웨어 (3일차)
**구현 파일:**
- `middleware.ts` - 인증 체크
- `lib/auth/session.ts` - 세션 관리 유틸리티

**체크리스트:**
- [ ] 인증되지 않은 사용자 리다이렉트
- [ ] 보호된 라우트 설정 (/api/*, /dashboard/*)
- [ ] 관리자 권한 체크 유틸리티

#### 1.4 기본 UI 컴포넌트 설치 (4일차)
```bash
npx shadcn-ui@latest add button card input label form select dialog
npx shadcn-ui@latest add table dropdown-menu avatar badge
```

**구현 파일:**
- `components/ui/*` - shadcn/ui 컴포넌트
- `components/shared/Header.tsx` - 공통 헤더
- `components/shared/Navigation.tsx` - 네비게이션

**체크리스트:**
- [ ] shadcn/ui 컴포넌트 설치
- [ ] 공통 레이아웃 컴포넌트 작성
- [ ] 반응형 네비게이션 구현

#### 1.5 로그인/대시보드 페이지 (5일차)
**구현 파일:**
- `app/(auth)/login/page.tsx` - 로그인 페이지
- `app/(dashboard)/layout.tsx` - 대시보드 레이아웃
- `app/(dashboard)/page.tsx` - 대시보드 홈

**체크리스트:**
- [ ] 로그인 페이지 UI
- [ ] 대시보드 레이아웃 (사이드바, 헤더)
- [ ] 네비게이션 메뉴
- [ ] 사용자 프로필 표시

---

### Week 2: 회원 관리

#### 2.1 회원 목록 API (1일차)
**구현 파일:**
- `app/api/members/route.ts` - GET, POST
- `types/member.ts` - Member 타입 정의

**기능:**
- GET: 회원 목록 조회 (페이지네이션, 검색, 필터)
- POST: 새 회원 등록

**체크리스트:**
- [ ] GET /api/members 구현
- [ ] 검색 기능 (이름, 이메일)
- [ ] 필터링 (포지션, 활성 상태)
- [ ] 페이지네이션 (limit, offset)

#### 2.2 회원 상세 API (2일차)
**구현 파일:**
- `app/api/members/[id]/route.ts` - GET, PUT, DELETE

**체크리스트:**
- [ ] GET /api/members/:id 구현
- [ ] PUT /api/members/:id 구현
- [ ] DELETE /api/members/:id 구현 (soft delete)
- [ ] 권한 체크 (본인 또는 관리자만)

#### 2.3 회원 관리 페이지 (3-4일차)
**구현 파일:**
- `app/(dashboard)/members/page.tsx` - 회원 목록
- `app/(dashboard)/members/[id]/page.tsx` - 회원 상세
- `components/members/MemberList.tsx`
- `components/members/MemberCard.tsx`
- `components/members/MemberForm.tsx`

**체크리스트:**
- [ ] 회원 목록 테이블
- [ ] 검색/필터 UI
- [ ] 회원 상세 페이지
- [ ] 회원 정보 수정 폼
- [ ] 프로필 이미지 업로드

#### 2.4 회원 통계 (5일차)
**구현 파일:**
- `components/members/MemberStats.tsx`

**체크리스트:**
- [ ] 총 회원 수
- [ ] 활성/비활성 회원 수
- [ ] 포지션별 분포 차트
- [ ] 최근 가입 회원

---

### Week 3: 경기 일정 및 참석 관리

#### 3.1 경기 일정 API (1-2일차)
**구현 파일:**
- `app/api/events/route.ts` - GET, POST
- `app/api/events/[id]/route.ts` - GET, PUT, DELETE
- `types/event.ts`

**체크리스트:**
- [ ] GET /api/events (목록, 필터링: 날짜 범위)
- [ ] POST /api/events (경기 생성)
- [ ] GET /api/events/:id (경기 상세)
- [ ] PUT /api/events/:id (경기 수정)
- [ ] DELETE /api/events/:id (경기 삭제)
- [ ] 이미지 업로드 (Supabase Storage)

#### 3.2 참석 관리 API (3일차)
**구현 파일:**
- `app/api/events/[id]/attendance/route.ts` - GET, PUT

**체크리스트:**
- [ ] GET /api/events/:id/attendance (참석 현황)
- [ ] PUT /api/events/:id/attendance (참석 상태 변경)
- [ ] 참석 상태: attending, absent, maybe, pending
- [ ] 최대 인원 초과 체크

#### 3.3 경기 일정 페이지 (4-5일차)
**구현 파일:**
- `app/(dashboard)/events/page.tsx` - 경기 목록
- `app/(dashboard)/events/[id]/page.tsx` - 경기 상세
- `app/(dashboard)/events/new/page.tsx` - 경기 생성
- `components/events/EventList.tsx`
- `components/events/EventCard.tsx`
- `components/events/EventForm.tsx`
- `components/events/AttendanceToggle.tsx`
- `components/events/AttendanceList.tsx`

**체크리스트:**
- [ ] 달력 뷰 또는 리스트 뷰
- [ ] 경기 생성 폼
- [ ] 경기 상세 페이지
- [ ] 참석 버튼 (참가/불참/미정)
- [ ] 참석자 목록 표시
- [ ] 날짜 필터링

---

### Week 4: 회비 관리

#### 4.1 회비 청구 API (1-2일차)
**구현 파일:**
- `app/api/fees/dues/route.ts` - GET, POST
- `app/api/fees/dues/[id]/route.ts` - GET, PUT, DELETE
- `types/fee.ts`

**체크리스트:**
- [ ] POST /api/fees/dues (회비 청구 생성)
- [ ] 회비 청구 시 모든 활성 회원에게 자동 생성
- [ ] GET /api/fees/dues (회비 청구 목록)
- [ ] 기간별 필터링 (monthly, quarterly, yearly)

#### 4.2 납부 내역 API (3일차)
**구현 파일:**
- `app/api/fees/payments/route.ts` - GET
- `app/api/fees/payments/[id]/route.ts` - GET, PUT

**체크리스트:**
- [ ] GET /api/fees/payments (납부 내역 조회)
- [ ] 회원별, 기간별 필터링
- [ ] PUT /api/fees/payments/:id (납부 상태 변경)
- [ ] 납부 방법 기록

#### 4.3 회비 관리 페이지 (4-5일차)
**구현 파일:**
- `app/(dashboard)/fees/page.tsx` - 회비 대시보드
- `app/(dashboard)/fees/dues/page.tsx` - 회비 청구 목록
- `app/(dashboard)/fees/payments/page.tsx` - 납부 내역
- `components/fees/DueForm.tsx`
- `components/fees/PaymentTable.tsx`
- `components/fees/PaymentDashboard.tsx`

**체크리스트:**
- [ ] 회비 청구 생성 폼
- [ ] 회비 청구 목록
- [ ] 납부 현황 대시보드
  - [ ] 총 청구액
  - [ ] 납부 완료액
  - [ ] 미납액
  - [ ] 납부율
- [ ] 회원별 납부 내역
- [ ] 납부 상태 변경 (관리자)
- [ ] 엑셀 다운로드

---

### Week 5: 경기 기록 시스템

#### 5.1 경기 기록 API (1-2일차)
**구현 파일:**
- `app/api/events/[id]/records/route.ts` - GET, POST
- `app/api/records/[id]/route.ts` - GET, PUT
- `types/record.ts`

**체크리스트:**
- [ ] POST /api/events/:id/records (경기 기록 일괄 입력)
- [ ] GET /api/events/:id/records (경기별 기록 조회)
- [ ] PUT /api/records/:id (개별 기록 수정)
- [ ] 검증 로직 (골 수, 어시스트 등)

#### 5.2 경기 기록 입력 페이지 (3-4일차)
**구현 파일:**
- `app/(dashboard)/events/[id]/records/page.tsx`
- `components/records/RecordForm.tsx`
- `components/records/RecordTable.tsx`

**체크리스트:**
- [ ] 참석자 목록 기반 기록 입력
- [ ] 각 항목별 입력 필드 (골, 어시스트, 슈팅 등)
- [ ] 평점 입력 (0.0 ~ 10.0)
- [ ] 실시간 통계 계산
- [ ] 저장 및 수정 기능

#### 5.3 개인 기록 페이지 (5일차)
**구현 파일:**
- `app/(dashboard)/members/[id]/records/page.tsx`
- `components/members/RecordHistory.tsx`

**체크리스트:**
- [ ] 개인별 경기 기록 히스토리
- [ ] 통산 기록 (총 골, 어시스트 등)
- [ ] 평균 평점
- [ ] 기록 차트 (시즌별, 월별)

---

### Week 6: 통계 및 대시보드

#### 6.1 통계 API (1-2일차)
**구현 파일:**
- `app/api/stats/members/[id]/route.ts` - 회원별 통계
- `app/api/stats/events/[id]/route.ts` - 경기별 통계
- `app/api/stats/season/route.ts` - 시즌 통계

**체크리스트:**
- [ ] 회원별 통계 (총 경기, 골, 어시스트, 평점)
- [ ] 경기별 통계 (참석률, 평균 평점, 득점왕 등)
- [ ] 시즌 통계 (전체 집계)
- [ ] 랭킹 시스템 (득점, 어시스트, 평점)

#### 6.2 통계 대시보드 페이지 (3-5일차)
**구현 파일:**
- `app/(dashboard)/stats/page.tsx` - 통계 메인
- `components/stats/StatCard.tsx`
- `components/stats/RankingTable.tsx`
- `components/stats/PerformanceChart.tsx`

**체크리스트:**
- [ ] 전체 통계 카드 (총 경기, 총 골, 평균 참석률)
- [ ] 득점 랭킹 TOP 10
- [ ] 어시스트 랭킹 TOP 10
- [ ] 평점 랭킹 TOP 10
- [ ] 월별 참석률 차트
- [ ] 포지션별 통계
- [ ] 기간 필터링

---

### Week 7-8: 추가 기능 및 최적화

#### 7.1 알림 시스템 (2일)
**구현 파일:**
- `app/api/notifications/route.ts`
- `components/shared/NotificationBell.tsx`

**체크리스트:**
- [ ] 경기 생성 시 알림
- [ ] 회비 청구 시 알림
- [ ] 경기 전날 리마인더
- [ ] 실시간 알림 (Supabase Realtime)

#### 7.2 이미지 업로드 (1일)
**구현 파일:**
- `lib/storage/upload.ts`
- `components/shared/ImageUpload.tsx`

**체크리스트:**
- [ ] 경기 이미지 업로드
- [ ] 프로필 이미지 업로드
- [ ] 이미지 리사이징
- [ ] CDN 설정

#### 7.3 검색 및 필터링 개선 (2일)
**체크리스트:**
- [ ] 전역 검색 기능
- [ ] 고급 필터링
- [ ] 정렬 기능
- [ ] URL 쿼리 파라미터 동기화

#### 7.4 반응형 디자인 개선 (2일)
**체크리스트:**
- [ ] 모바일 UI 최적화
- [ ] 태블릿 UI 최적화
- [ ] 터치 제스처 지원
- [ ] 다크 모드 지원

#### 7.5 성능 최적화 (2일)
**체크리스트:**
- [ ] React Query로 캐싱 구현
- [ ] 이미지 최적화 (Next.js Image)
- [ ] 코드 스플리팅
- [ ] API 응답 시간 최적화
- [ ] 데이터베이스 인덱스 추가

#### 7.6 보안 강화 (2일)
**체크리스트:**
- [ ] Supabase RLS 정책 설정
- [ ] CSRF 보호
- [ ] Rate Limiting 구현
- [ ] 입력 데이터 검증 강화
- [ ] XSS 방지

#### 7.7 테스트 작성 (3일)
**체크리스트:**
- [ ] API 엔드포인트 단위 테스트
- [ ] 컴포넌트 테스트
- [ ] E2E 테스트 (Playwright)
- [ ] 테스트 커버리지 80% 이상

---

## 개발 우선순위 가이드

### 최우선 (Week 1-4)
1. **인증 시스템** - 모든 기능의 기반
2. **회원 관리** - 핵심 데이터
3. **경기 일정 및 참석** - 주요 사용 케이스
4. **회비 관리** - 운영의 핵심

### 중요 (Week 5-6)
5. **경기 기록** - 데이터 수집
6. **통계 대시보드** - 가치 제공

### 선택 (Week 7-8)
7. **알림 시스템** - 사용자 경험 향상
8. **고급 기능** - 추가 가치

---

## 일일 개발 체크리스트 템플릿

### 개발 시작 전
- [ ] git pull로 최신 코드 가져오기
- [ ] 새 feature 브랜치 생성 (`git checkout -b feature/기능명`)
- [ ] 개발 서버 실행 (`npm run dev`)
- [ ] Drizzle Studio 실행 (`npm run db:studio`)

### 개발 중
- [ ] 기능 구현
- [ ] TypeScript 타입 에러 없음
- [ ] ESLint 경고 없음
- [ ] 로컬에서 기능 테스트
- [ ] 에러 핸들링 추가
- [ ] 로딩 상태 추가

### 개발 완료 후
- [ ] 코드 리뷰 (self-review)
- [ ] 불필요한 console.log 제거
- [ ] 주석 추가 (복잡한 로직)
- [ ] Git commit (`git commit -m "feat: 기능 설명"`)
- [ ] Git push (`git push origin feature/기능명`)
- [ ] PR 생성 (GitHub)

---

## 문제 해결 가이드

### 자주 발생하는 이슈

#### 1. Supabase 연결 오류
```bash
# .env.local 확인
# Supabase URL과 Anon Key가 올바른지 확인
# Supabase 프로젝트가 활성화되어 있는지 확인
```

#### 2. Drizzle 마이그레이션 오류
```bash
# 스키마 변경 후 재생성
npm run db:generate
npm run db:push

# 또는 Drizzle Studio로 확인
npm run db:studio
```

#### 3. 타입 에러
```bash
# 타입 체크
npm run build

# lib/db/schema.ts에서 타입 export 확인
```

#### 4. 인증 문제
```bash
# 쿠키 삭제
# 브라우저 개발자 도구 > Application > Cookies

# 세션 재생성
# 로그아웃 후 재로그인
```

## 테스트 전략

### 단위 테스트
```typescript
// src/__tests__/api/events.test.ts
import { createMocks } from 'node-mocks-http'
import handler from '@/app/api/events/route'

describe('/api/events', () => {
  test('GET returns events list', async () => {
    const { req, res } = createMocks({
      method: 'GET',
    })
    
    await handler(req, res)
    
    expect(res._getStatusCode()).toBe(200)
    const json = JSON.parse(res._getData())
    expect(Array.isArray(json)).toBe(true)
  })
})
```

### E2E 테스트
```typescript
// cypress/e2e/events.cy.ts
describe('Events Management', () => {
  it('creates new event', () => {
    cy.visit('/events/new')
    cy.get('input[name="title"]').type('주말 경기')
    cy.get('input[name="location"]').type('서울 풋살장')
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/events/')
  })
})
```

## 보안 고려사항

1. **인증/인가**
   - 모든 API 엔드포인트에 인증 미들웨어 적용
   - 역할 기반 접근 제어 (RBAC)

2. **데이터 검증**
   - Zod를 사용한 입력 데이터 검증
   - SQL Injection 방지 (Parameterized Queries)

3. **민감 정보 보호**
   - 환경 변수로 시크릿 관리
   - HTTPS 강제
   - XSS/CSRF 방지

4. **Rate Limiting**
   - API 요청 제한
   - DDoS 방지

## 성능 최적화

1. **프론트엔드**
   - Next.js Image 컴포넌트 사용
   - 동적 임포트 (Code Splitting)
   - React Query로 캐싱

2. **백엔드**
   - 데이터베이스 인덱싱
   - 페이지네이션
   - 캐싱 전략

3. **인프라**
   - CDN 활용
   - Edge Functions
   - 이미지 최적화

## 모니터링

1. **에러 트래킹**: Sentry
2. **분석**: Vercel Analytics
3. **성능 모니터링**: Lighthouse CI
4. **로깅**: Supabase Logs

## 참고 자료

### 공식 문서
- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Kakao Developers](https://developers.kakao.com)
- [shadcn/ui](https://ui.shadcn.com)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

### 유용한 리소스
- [Drizzle Kit CLI](https://orm.drizzle.team/kit-docs/overview)
- [Supabase Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers/nextjs)
- [React Hook Form](https://react-hook-form.com)
- [Zod Validation](https://zod.dev)
- [TanStack Query (React Query)](https://tanstack.com/query/latest)

## 문의 및 지원

프로젝트 관련 문의사항은 GitHub Issues를 통해 등록해주세요.