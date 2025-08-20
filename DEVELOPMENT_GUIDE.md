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
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **UI Components**: shadcn/ui

### Backend
- **API**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Kakao OAuth + Supabase Auth
- **Storage**: Supabase Storage
- **ORM**: Prisma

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
pos-manager/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # 인증 관련 페이지
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/        # 대시보드 레이아웃
│   │   │   ├── events/         # 경기 일정
│   │   │   ├── members/        # 회원 관리
│   │   │   ├── records/        # 경기 기록
│   │   │   ├── fees/           # 회비 관리
│   │   │   └── stats/          # 통계
│   │   ├── api/                # API Routes
│   │   │   ├── auth/
│   │   │   ├── events/
│   │   │   ├── members/
│   │   │   ├── records/
│   │   │   └── fees/
│   │   └── layout.tsx
│   ├── components/             # 재사용 컴포넌트
│   │   ├── ui/                # shadcn/ui 컴포넌트
│   │   ├── events/
│   │   ├── members/
│   │   └── shared/
│   ├── lib/                    # 유틸리티
│   │   ├── supabase/          # Supabase 클라이언트
│   │   ├── auth/              # 인증 헬퍼
│   │   └── utils/
│   ├── hooks/                  # Custom Hooks
│   ├── types/                  # TypeScript 타입
│   └── styles/                 # 글로벌 스타일
├── prisma/
│   └── schema.prisma           # 데이터베이스 스키마
├── public/                     # 정적 파일
└── tests/                      # 테스트 파일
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
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
npm install prisma @prisma/client
npm install zustand axios
npm install @tanstack/react-query
npm install react-hook-form zod
npm install date-fns
npm install recharts # 차트 라이브러리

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

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Kakao Developers](https://developers.kakao.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Prisma Documentation](https://www.prisma.io/docs)

## 문의 및 지원

프로젝트 관련 문의사항은 GitHub Issues를 통해 등록해주세요.