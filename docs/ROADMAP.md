# 소규모 친목 모임 이벤트 관리 웹 MVP 개발 로드맵

## 프로젝트 개요

소규모 친목 모임(러닝, 자전거, 친구모임) 주최자의 공지·참여자 관리 부담을 줄이고, 참여자가 신청부터 승인까지 한 곳에서 처리할 수 있도록 하는 MVP 웹 서비스다.

| 항목        | 내용                                           |
| ----------- | ---------------------------------------------- |
| 타겟 사용자 | 10~30명 규모 소규모 친목 모임 주최자 및 참여자 |
| 인증 방식   | Google OAuth (F010 — 이미 구현 완료)           |
| 총 기능 수  | 11개 (F001~F008, F010~F012)                    |
| 페이지 수   | 6개 (공개 3개, 보호 3개)                       |
| 배포 목표   | Vercel + Supabase 프로덕션                     |

### 기술 스택

| 분류       | 기술                                                     |
| ---------- | -------------------------------------------------------- |
| 프레임워크 | Next.js 15 (App Router) + React 19 + TypeScript 5.6+     |
| 스타일링   | Tailwind CSS v4 + shadcn/ui + Lucide React               |
| 폼 / 검증  | React Hook Form 7.x + Zod                                |
| 백엔드     | Supabase (PostgreSQL + Auth + RLS)                       |
| 배포       | Vercel                                                   |
| 코딩 규칙  | 들여쓰기 2칸, camelCase(함수/변수), PascalCase(컴포넌트) |

### 사용자 역할 정의

| 역할              | 설명                                            |
| ----------------- | ----------------------------------------------- |
| 주최자 (Host)     | 이벤트를 생성하고 신청자를 승인/거절하는 사용자 |
| 참여자 (Attendee) | 이벤트에 참가 신청하는 사용자                   |
| 비로그인 사용자   | 이벤트 목록 및 상세 조회만 가능                 |

---

## 개발 방법론: 프로토타입 주도 개발 (Prototype-First)

UI/UX를 먼저 완성하여 화면 구조와 사용자 흐름을 검증한 뒤, 해당 UI에 최적화된 DB 스키마를 설계한다. 이 방식은 화면 변경에 따른 DB 재설계 비용을 줄이고, 목업 단계에서 빠르게 피드백을 반영할 수 있다.

```
Phase 1: 프로젝트 초기 설정 (환경 구성 · Google OAuth · 타입 정의)
    ↓
Phase 2: 공통 컴포넌트 및 레이아웃 개발 (shadcn/ui · Tailwind · Header)
    ↓
Phase 3: 목업 데이터 기반 전체 페이지 UI 완성
    ↓
Phase 4: DB 스키마 설계 및 Supabase 설정 (UI 기반 최적화 스키마)
    ↓
Phase 5: API 연동 및 비즈니스 로직 구현 + Playwright MCP E2E 테스트
    ↓
Phase 6: 테스트 및 최적화 (성능 최적화 · 접근성 · 에러 경계)
    ↓
Phase 7: 배포 (Vercel 프로덕션 배포)
```

> **핵심 원칙:** Phase 3 완료 후 UI 검토 → 수정사항 반영 → Phase 4 DB 스키마 확정. UI가 안정화된 이후에 DB를 설계하므로 스키마 재작성 위험을 최소화한다.

---

## Phase 1: 프로젝트 초기 설정 (골격 구축)

### 목표

개발팀 전원이 동일한 환경에서 작업을 시작할 수 있도록 환경 구성, 라우트 구조, 공통 타입 정의, Google OAuth 연동을 완성한다. DB 스키마 설계는 UI가 확정되는 Phase 4로 미루어 재작업을 방지한다.

### 진행 순서 및 근거

환경 변수와 라우트 구조는 모든 개발의 기반이므로 가장 먼저 완료해야 한다. Google OAuth는 이미 구현되어 있으나 `next` 파라미터 기반 리디렉션 보완이 필요하므로 이 단계에서 처리한다. 공통 타입 정의(1-4)는 Phase 2 컴포넌트 작성 시 타입 참조 기준이 되므로 반드시 Phase 2 이전에 확정해야 한다.

### 작업 항목

| #   | 작업                                | 관련 기능  | 설명                                                                               |
| --- | ----------------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| 1-1 | 환경 변수 확인 및 정리              | 전체       | `.env.local` Supabase 키 확인, `.env.example` 업데이트                             |
| 1-2 | App Router 디렉터리 구조 생성       | 전체       | 6개 페이지 스켈레톤 파일 생성 (로직 없이 JSX 골격만)                               |
| 1-3 | 네비게이션 레이아웃 스켈레톤        | F010, F011 | 루트 레이아웃 및 Header 마크업 구조 생성                                           |
| 1-4 | 공통 타입 정의 파일 작성            | 전체       | `types/index.ts` — Event, Attendance, Profile 인터페이스                           |
| 1-5 | Google OAuth 리디렉션 파라미터 보완 | F010       | `/auth/login?next=<url>` 파라미터로 로그인 후 원래 페이지 복귀 처리                |
| 1-6 | 쿼리 함수 시그니처 작성             | 전체       | `lib/queries/events.ts`, `lib/queries/attendances.ts` — 시그니처만, 구현은 Phase 5 |

### 디렉터리 구조

```
app/
├── events/
│   ├── page.tsx                    # 이벤트 목록 (F002, F008)
│   └── [id]/
│       ├── page.tsx                # 이벤트 상세 (F003, F005, F006, F008)
│       └── loading.tsx
├── protected/
│   ├── layout.tsx                  # 인증 가드 (로그인 필수)
│   ├── page.tsx                    # 대시보드 (F011, F012, F006)
│   └── events/
│       ├── new/
│       │   └── page.tsx            # 이벤트 생성 (F001)
│       └── [id]/
│           └── manage/
│               └── page.tsx        # 참여자 관리 (F004, F007)
└── auth/
    └── login/
        └── page.tsx                # 로그인 (F010 — 기존 구현 활용)

types/
└── index.ts                        # 공통 타입 정의

lib/
├── supabase/                       # 기존 클라이언트 유지
├── queries/
│   ├── events.ts                   # 이벤트 쿼리 함수 시그니처
│   └── attendances.ts              # 신청 쿼리 함수 시그니처
└── utils.ts                        # 기존 유틸리티 유지

components/
├── events/                         # 이벤트 관련 컴포넌트
├── attendances/                    # 신청 관련 컴포넌트
├── dashboard/                      # 대시보드 관련 컴포넌트
├── manage/                         # 참여자 관리 관련 컴포넌트
└── common/                         # 공통 UI 컴포넌트
```

### 핵심 타입 정의 (types/index.ts)

```typescript
// 이벤트 상태 ENUM
export type EventStatus = "open" | "closed" | "cancelled"

// 신청 상태 ENUM
export type AttendanceStatus = "pending" | "approved" | "rejected"

// 사용자 프로필
export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
  created_at: string
}

// 이벤트
export interface Event {
  id: string
  host_id: string
  title: string
  description: string | null
  location: string
  event_date: string
  capacity: number
  status: EventStatus
  created_at: string
}

// 이벤트 + 집계 정보 (목록/상세 조회용)
export interface EventWithCount extends Event {
  approved_count: number // F008: 승인된 참여자 수
  host: Pick<Profile, "display_name" | "avatar_url">
}

// 참가 신청
export interface Attendance {
  id: string
  event_id: string
  user_id: string
  status: AttendanceStatus
  message: string | null
  created_at: string
}

// 신청 + 신청자 프로필 (F007: 참여자 관리 페이지용)
export interface AttendanceWithProfile extends Attendance {
  profile: Pick<Profile, "display_name" | "avatar_url">
}

// 이벤트 생성 입력 타입 (F001)
export type CreateEventInput = Pick<
  Event,
  "title" | "description" | "location" | "event_date" | "capacity"
>
```

### 쿼리 함수 시그니처 (lib/queries/events.ts)

```typescript
import { Event, EventWithCount, EventStatus, CreateEventInput } from "@/types"

// F002: 이벤트 목록 조회 (승인 인원 집계 포함)
export async function getEvents(status?: EventStatus): Promise<EventWithCount[]>

// F003: 이벤트 단건 조회
export async function getEventById(id: string): Promise<EventWithCount | null>

// F001: 이벤트 생성
export async function createEvent(data: CreateEventInput): Promise<Event>

// F004: 이벤트 상태 변경
export async function updateEventStatus(
  id: string,
  status: EventStatus,
): Promise<void>

// F011: 내가 주최한 이벤트 목록
export async function getMyHostedEvents(
  userId: string,
): Promise<EventWithCount[]>
```

### 쿼리 함수 시그니처 (lib/queries/attendances.ts)

```typescript
import { Attendance, AttendanceWithProfile, AttendanceStatus } from "@/types"
import { Event } from "@/types"

// F007: 이벤트의 신청자 목록 조회 (주최자용)
export async function getAttendancesByEvent(
  eventId: string,
): Promise<AttendanceWithProfile[]>

// F012: 내 신청 현황 조회
export async function getMyAttendances(
  userId: string,
): Promise<(Attendance & { event: Event })[]>

// F005: 참가 신청
export async function createAttendance(
  eventId: string,
  message: string,
): Promise<Attendance>

// F006: 신청 취소
export async function cancelAttendance(attendanceId: string): Promise<void>

// F007: 신청 승인/거절
export async function updateAttendanceStatus(
  attendanceId: string,
  status: "approved" | "rejected",
): Promise<void>
```

### 완료 기준

- [ ] `.env.local` Supabase 환경 변수가 올바르게 설정되어 있다
- [ ] App Router 디렉터리 구조 6개 페이지 파일이 생성되어 있다 (빈 스켈레톤)
- [ ] `types/index.ts`에 핵심 인터페이스 6종이 정의되어 있다
- [ ] `lib/queries/events.ts`, `lib/queries/attendances.ts` 시그니처가 완성되어 있다
- [ ] `/auth/login?next=<url>` 파라미터 기반 리디렉션이 동작한다
- [ ] `npm run dev` 실행 시 빌드 오류가 없다

### 예상 소요 시간

0.5일

---

## Phase 2: 공통 컴포넌트 및 UI/UX 기반 개발

### 목표

여러 페이지에서 재사용되는 shadcn/ui 기반 컴포넌트와 레이아웃 구조를 구축한다. 이 단계를 먼저 완료해야 Phase 3에서 중복 없이 컴포넌트를 조립할 수 있다. 모든 컴포넌트는 목업 데이터로 렌더링 가능해야 한다.

### 진행 순서 및 근거

재사용 컴포넌트를 먼저 만들어야 Phase 3에서 페이지 조립 속도가 빨라진다. Header는 모든 페이지에 공통으로 사용되므로 가장 먼저 완성한다. 공통 피드백 컴포넌트(로딩, 에러, 빈 상태)는 Phase 3 목업 작업 시 즉시 사용해야 하므로 이 단계에서 함께 준비한다.

### 작업 항목

| #   | 작업                          | 관련 기능        | 설명                                                                 |
| --- | ----------------------------- | ---------------- | -------------------------------------------------------------------- |
| 2-1 | `Header` 컴포넌트 (로직 포함) | F010, F011       | 로그인 상태별 메뉴 분기 (대시보드, 이벤트 만들기, 로그아웃 버튼)     |
| 2-2 | `StatusBadge` 컴포넌트        | F002, F004, F008 | 이벤트 상태별 색상 배지 (open=green, closed=gray, cancelled=red)     |
| 2-3 | `AttendanceBadge` 컴포넌트    | F008             | "승인 인원 / 정원" 형식 배지 (정원 초과 시 색상 변경)                |
| 2-4 | `EventCard` 컴포넌트          | F002, F008       | 이벤트 카드 (제목, 날짜, 장소, 상태 배지, 참여 현황 배지)            |
| 2-5 | 공통 피드백 컴포넌트          | 전체             | `ErrorMessage`, `LoadingSpinner`, `EmptyState` 컴포넌트              |
| 2-6 | 인증 리디렉션 유틸리티        | F001, F005, F010 | 비로그인 상태에서 로그인 후 원래 페이지 복귀 처리 (`next` 파라미터)  |
| 2-7 | 반응형 레이아웃 기준 설정     | 전체             | 모바일(375px) / 태블릿(768px) / 데스크톱(1280px) 브레이크포인트 정의 |

### 컴포넌트 명세

```typescript
// components/events/EventCard.tsx — F002, F008
interface EventCardProps {
  event: EventWithCount
}

// components/events/StatusBadge.tsx — F002, F004, F008
interface StatusBadgeProps {
  status: EventStatus
}
// 색상 매핑: open → green, closed → gray, cancelled → red

// components/events/AttendanceBadge.tsx — F008
interface AttendanceBadgeProps {
  approvedCount: number
  capacity: number
}
// 정원 초과(approvedCount >= capacity) 시 red 색상으로 변경

// components/common/ErrorMessage.tsx
interface ErrorMessageProps {
  message: string
}

// components/common/LoadingSpinner.tsx
// props 없음, 전체 화면 또는 인라인 로딩 표시

// components/common/EmptyState.tsx
interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
}
```

### 완료 기준

- [ ] `Header` 컴포넌트가 로그인/비로그인 상태에 따라 메뉴를 올바르게 분기한다
- [ ] `EventCard`, `StatusBadge`, `AttendanceBadge` 컴포넌트가 목업 데이터로 렌더링된다
- [ ] `ErrorMessage`, `LoadingSpinner`, `EmptyState`가 Storybook 없이 페이지에서 확인 가능하다
- [ ] 모든 컴포넌트가 TypeScript 타입 오류 없이 빌드된다 (`npm run build`)
- [ ] 모바일(375px) ~ 데스크톱(1280px) 전 구간에서 컴포넌트 레이아웃이 깨지지 않는다

### 예상 소요 시간

1일

---

## Phase 3: 목업 데이터 기반 전체 페이지 UI 완성

### 목표

6개 페이지의 전체 UI를 목업 데이터로 완성하고, 라우팅 및 상태 분기 로직을 구현한다. 이 단계에서 실제 DB 연동은 하지 않는다. Phase 3 완료 후 UI 검토를 통해 수정사항을 반영하고, 안정화된 UI를 기반으로 Phase 4에서 DB 스키마를 확정한다.

### 진행 순서 및 근거

사용자 플로우 순서(이벤트 목록 → 상세 → 신청 → 대시보드 → 참여자 관리)대로 구현하면 앞 화면의 컴포넌트를 뒤 화면에서 재사용할 수 있어 개발 효율이 높다. 이벤트 생성 폼(3-4)은 플로우와 독립적이므로 3-1~3-3과 병렬 진행 가능하다.

### 작업 항목

| #   | 작업                       | 관련 기능              | 설명                                                                                    |
| --- | -------------------------- | ---------------------- | --------------------------------------------------------------------------------------- |
| 3-1 | 이벤트 목록 페이지 UI      | F002, F008             | 카드 그리드, 상태 필터 탭(open/closed/cancelled), 빈 목록 처리, 목업 데이터             |
| 3-2 | 이벤트 상세 페이지 UI      | F003, F005, F006, F008 | 이벤트 정보 섹션, 신청/취소 버튼 상태 분기, 목업 데이터                                 |
| 3-3 | 참가 신청 UI               | F005                   | 신청 메시지 입력 폼 (인라인 또는 모달) + Zod 클라이언트 검증                            |
| 3-4 | 이벤트 생성 페이지 UI      | F001                   | React Hook Form + Zod 폼, 날짜/시간 입력 처리                                           |
| 3-5 | 주최자 전용 UI 분기        | F003                   | 이벤트 상세에서 주최자에게 "참여자 관리" 링크 노출                                      |
| 3-6 | 대시보드 페이지 UI         | F011, F012, F006       | "내 이벤트" / "내 신청" 탭 전환 UI, 신청 취소 버튼, 목업 데이터                         |
| 3-7 | 참여자 관리 페이지 UI      | F004, F007             | 신청자 테이블, 승인/거절 버튼(pending만 활성화), 이벤트 상태 변경 드롭다운, 목업 데이터 |
| 3-8 | 비주최자 접근 거부 처리 UI | F004, F007             | 주최자 외 접근 시 접근 거부 화면                                                        |
| 3-9 | 반응형 레이아웃 전체 적용  | 전체                   | 모바일(375px) / 태블릿(768px) / 데스크톱(1280px) 전 페이지 검증                         |

### 이벤트 생성 폼 스키마 (Zod)

```typescript
// components/events/event-form-schema.ts
import { z } from "zod"

export const eventFormSchema = z.object({
  title: z.string().min(1, "이벤트 제목을 입력하세요").max(100),
  event_date: z.string().min(1, "날짜와 시간을 선택하세요"),
  location: z.string().min(1, "장소를 입력하세요").max(200),
  description: z.string().max(1000).optional(),
  capacity: z
    .number({ invalid_type_error: "정원은 숫자로 입력하세요" })
    .int()
    .min(1, "정원은 1명 이상이어야 합니다")
    .max(1000),
})

export type EventFormValues = z.infer<typeof eventFormSchema>
```

### 참가 신청 폼 스키마 (Zod)

```typescript
// components/attendances/attendance-form-schema.ts
import { z } from "zod"

export const attendanceFormSchema = z.object({
  message: z
    .string()
    .max(300, "신청 메시지는 300자 이내로 입력하세요")
    .optional(),
})

export type AttendanceFormValues = z.infer<typeof attendanceFormSchema>
```

### 이벤트 상세 페이지 UI 분기 로직

```
[비로그인 사용자]
  → "참가 신청" 버튼 클릭 → /auth/login?next=/events/[id] 리디렉션

[로그인 사용자, 주최자]
  → "참여자 관리" 링크 표시
  → "참가 신청" 버튼 숨김

[로그인 사용자, 참여자, 미신청]
  → "참가 신청" 버튼 표시
  → 이벤트 status가 'open'이고 approvedCount < capacity인 경우만 활성화

[로그인 사용자, 참여자, 신청 완료 (pending 또는 approved)]
  → "신청 취소" 버튼 표시

[로그인 사용자, 참여자, 신청 완료 (rejected)]
  → "신청이 거절되었습니다" 안내 메시지 표시 (재신청 불가)

[이벤트 status = 'closed' 또는 'cancelled']
  → 모든 신청 관련 버튼 비활성화
  → StatusBadge로 상태 표시
```

### 참여자 관리 페이지 컴포넌트 구조

```typescript
// app/protected/events/[id]/manage/page.tsx (서버 컴포넌트)
// - 주최자 검증: host_id !== currentUser.id → redirect('/events/[id]')
// - 이벤트 정보 및 신청자 목록 (Phase 3에서는 목업 데이터 사용)

// components/manage/AttendeeTable.tsx (클라이언트 컴포넌트)
// F007: 신청자별 승인/거절 처리
interface AttendeeTableProps {
  attendances: AttendanceWithProfile[]
  onApprove: (attendanceId: string) => Promise<void>
  onReject: (attendanceId: string) => Promise<void>
}

// components/manage/EventStatusControl.tsx (클라이언트 컴포넌트)
// F004: 이벤트 상태 변경 드롭다운
interface EventStatusControlProps {
  currentStatus: EventStatus
  onStatusChange: (status: EventStatus) => Promise<void>
}
```

### 대시보드 컴포넌트 구조

```typescript
// app/protected/page.tsx (서버 컴포넌트)
// 탭: '내 이벤트' | '내 신청'

// components/dashboard/MyEventList.tsx — F011
// 주최한 이벤트 목록, 참여자 관리 바로가기 링크 포함
interface MyEventListProps {
  events: EventWithCount[]
}

// components/dashboard/MyAttendanceList.tsx — F012, F006
// 신청한 이벤트 목록, 신청 상태 배지, 취소 버튼
interface MyAttendanceListProps {
  attendances: (Attendance & { event: Event })[]
  onCancel: (attendanceId: string) => Promise<void>
}
```

### 완료 기준

- [ ] 이벤트 목록 페이지가 목업 데이터로 카드 그리드를 렌더링한다
- [ ] 이벤트 목록 상태 필터 탭(open/closed/cancelled)이 동작한다
- [ ] 이벤트 상세 페이지가 로그인 상태에 따라 올바르게 UI를 분기한다
- [ ] 이벤트 생성 폼이 Zod 규칙에 따라 클라이언트 사이드 유효성 검사를 수행한다
- [ ] 대시보드 페이지가 "내 이벤트" / "내 신청" 탭 전환을 처리한다
- [ ] 참여자 관리 페이지에서 신청자 목록과 상태 변경 드롭다운이 목업으로 표시된다
- [ ] 비로그인 상태에서 "참가 신청" 클릭 시 `next` 파라미터를 포함한 로그인 페이지로 이동한다
- [ ] 모바일(375px) ~ 데스크톱(1280px) 전 구간 전체 페이지에서 레이아웃이 깨지지 않는다
- [ ] **UI 검토 완료 후 수정사항 반영 확인** (Phase 4 진행 전 필수)

### 예상 소요 시간

2~3일

---

## Phase 4: 데이터베이스 스키마 설계 및 Supabase 설정

### 목표

Phase 3에서 완성한 UI를 참고하여 최적화된 DB 스키마를 설계하고 Supabase에 적용한다. UI 확정 이후에 스키마를 작성하므로 화면 변경에 따른 DB 재설계를 방지한다.

### 진행 순서 및 근거

UI가 완전히 확정된 이후(Phase 3 완료 + UI 검토 후)에 스키마를 설계해야 실제 화면에서 필요한 컬럼과 관계만 포함하는 최적화된 스키마를 작성할 수 있다. RLS 정책은 스키마 생성 직후에 함께 적용하여 Phase 5 연동 테스트 시 보안 정책이 검증되도록 한다.

### 작업 항목

| #   | 작업                                    | 관련 기능              | 설명                                                           |
| --- | --------------------------------------- | ---------------------- | -------------------------------------------------------------- |
| 4-1 | Supabase DB 스키마 마이그레이션         | 전체                   | `profiles`, `events`, `attendances` 테이블 및 ENUM 타입 생성   |
| 4-2 | RLS(Row Level Security) 정책 설정       | F004, F005, F006, F007 | 주최자/참여자 접근 제어 규칙 적용                              |
| 4-3 | Google OAuth 트리거 함수 등록           | F010                   | 신규 로그인 시 `profiles` 레코드 자동 생성                     |
| 4-4 | Supabase TypeScript 타입 자동 생성      | 전체                   | `supabase gen types typescript` 실행, `types/supabase.ts` 생성 |
| 4-5 | Phase 1 타입 정의와 DB 타입 정합성 확인 | 전체                   | `types/index.ts` 인터페이스와 DB 컬럼 불일치 여부 검토 및 수정 |

### Supabase 마이그레이션 SQL

```sql
-- ENUM 타입 생성
CREATE TYPE event_status AS ENUM ('open', 'closed', 'cancelled');
CREATE TYPE attendance_status AS ENUM ('pending', 'approved', 'rejected');

-- profiles 테이블
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- events 테이블
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT NOT NULL,
  event_date TIMESTAMPTZ NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  status event_status NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- attendances 테이블
CREATE TABLE attendances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status attendance_status NOT NULL DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (event_id, user_id)  -- F005: 중복 신청 방지
);

-- RLS 활성화
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;

-- profiles RLS
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- events RLS
CREATE POLICY "events_select" ON events FOR SELECT USING (true);
CREATE POLICY "events_insert" ON events FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "events_update" ON events FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "events_delete" ON events FOR DELETE USING (auth.uid() = host_id);

-- attendances RLS
-- F005: 로그인 사용자 신청, F006: 본인 취소, F007: 주최자 승인/거절
CREATE POLICY "attendances_select" ON attendances FOR SELECT
  USING (
    auth.uid() = user_id OR
    auth.uid() = (SELECT host_id FROM events WHERE id = event_id)
  );
CREATE POLICY "attendances_insert" ON attendances FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "attendances_update" ON attendances FOR UPDATE
  USING (
    auth.uid() = user_id OR
    auth.uid() = (SELECT host_id FROM events WHERE id = event_id)
  );
CREATE POLICY "attendances_delete" ON attendances FOR DELETE
  USING (auth.uid() = user_id);

-- F010: Google OAuth 로그인 시 profiles 자동 생성 트리거
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### 완료 기준

- [ ] `profiles`, `events`, `attendances` 테이블이 Supabase 대시보드에서 확인된다
- [ ] RLS 정책 11종(profiles 3, events 4, attendances 4)이 모두 적용되어 있다
- [ ] Google OAuth 트리거 함수가 등록되어 있다
- [ ] `supabase gen types typescript`로 생성된 `types/supabase.ts`가 존재한다
- [ ] `types/index.ts` 인터페이스와 DB 스키마 컬럼이 일치한다

### 예상 소요 시간

0.5~1일

---

## Phase 5: API 연동 및 비즈니스 로직 구현

### 목표

Phase 1에서 시그니처만 작성한 쿼리 함수에 실제 Supabase 호출을 구현하고, Server Action을 통해 각 기능이 실제 DB와 연동되도록 한다. 구현 완료 후 **Playwright MCP를 이용한 E2E 테스트(TC-01~TC-07)를 수행하며, 모든 TC가 PASS되어야 Phase 5 완료로 간주**한다.

### 진행 순서 및 근거

UI가 완성된 상태(Phase 3)에서 실 데이터로 교체하면 화면 변경 없이 데이터 레이어만 교체할 수 있다. Server Action을 사용하면 클라이언트에 API 키를 노출하지 않고 서버에서 안전하게 처리할 수 있다. 구현 완료 직후 Playwright MCP 테스트를 수행하여 실 환경에서의 동작을 검증한다.

### 작업 항목

| #    | 작업                           | 관련 기능        | 설명                                                        |
| ---- | ------------------------------ | ---------------- | ----------------------------------------------------------- |
| 5-1  | 이벤트 목록 조회 연동          | F002, F008       | `getEvents()` 구현, `approved_count` 집계 쿼리 포함         |
| 5-2  | 이벤트 상세 조회 연동          | F003, F008       | `getEventById()` 구현                                       |
| 5-3  | 이벤트 생성 Server Action      | F001             | 폼 데이터 → Supabase INSERT → 이벤트 상세 페이지 redirect   |
| 5-4  | 이벤트 상태 변경 Server Action | F004             | 주최자 검증 → `updateEventStatus()` 구현                    |
| 5-5  | 참가 신청 Server Action        | F005             | 정원 초과 검증 → 중복 신청 검증 → `createAttendance()` 구현 |
| 5-6  | 신청 취소 Server Action        | F006             | 상태 검증(pending/approved만) → `cancelAttendance()` 구현   |
| 5-7  | 신청 승인/거절 Server Action   | F007             | 주최자 검증 → `updateAttendanceStatus()` 구현               |
| 5-8  | 내 이벤트 / 내 신청 조회 연동  | F011, F012       | `getMyHostedEvents()`, `getMyAttendances()` 구현            |
| 5-9  | 비즈니스 규칙 서버 사이드 검증 | F005, F006, F007 | 정원 초과, 중복 신청, rejected 재신청 방지, 상태 조건 검증  |
| 5-10 | 에러 핸들링 일관화             | 전체             | Server Action 오류를 사용자에게 표시하는 공통 패턴 적용     |
| 5-11 | **Playwright MCP E2E 테스트**  | 전체             | TC-01 ~ TC-07 실행 및 PASS 확인                             |

### Server Action 패턴

```typescript
// app/protected/events/new/actions.ts
"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { eventFormSchema } from "@/components/events/event-form-schema"

// F001: 이벤트 생성
export async function createEventAction(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const parsed = eventFormSchema.safeParse({
    title: formData.get("title"),
    event_date: formData.get("event_date"),
    location: formData.get("location"),
    description: formData.get("description"),
    capacity: Number(formData.get("capacity")),
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const { data, error } = await supabase
    .from("events")
    .insert({ ...parsed.data, host_id: user.id })
    .select()
    .single()

  if (error) return { error: { _form: [error.message] } }

  redirect(`/events/${data.id}`)
}
```

```typescript
// app/events/[id]/actions.ts
"use server"

import { createClient } from "@/lib/supabase/server"

// F005: 참가 신청 (정원 초과 및 중복 신청 검증 포함)
export async function createAttendanceAction(
  eventId: string,
  message: string,
): Promise<{ error?: string }> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "로그인이 필요합니다" }

  // 이벤트 상태 및 정원 확인
  const { data: event } = await supabase
    .from("events")
    .select("status, capacity")
    .eq("id", eventId)
    .single()

  if (!event || event.status !== "open") {
    return { error: "신청할 수 없는 이벤트입니다" }
  }

  // 승인된 인원 수 확인
  const { count: approvedCount } = await supabase
    .from("attendances")
    .select("*", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("status", "approved")

  if ((approvedCount ?? 0) >= event.capacity) {
    return { error: "정원이 초과되었습니다" }
  }

  // 기존 신청 이력 확인 (rejected 재신청 방지)
  const { data: existing } = await supabase
    .from("attendances")
    .select("status")
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .single()

  if (existing?.status === "rejected") {
    return { error: "거절된 이벤트는 재신청할 수 없습니다" }
  }

  const { error } = await supabase
    .from("attendances")
    .insert({ event_id: eventId, user_id: user.id, message, status: "pending" })

  if (error) return { error: error.message }
  return {}
}
```

### 비즈니스 규칙 검증 체크리스트

| 규칙                                  | 구현 위치                            | 관련 기능 |
| ------------------------------------- | ------------------------------------ | --------- |
| 정원 초과 시 신청 불가                | Server Action (서버 사이드)          | F005      |
| 중복 신청 방지                        | DB UNIQUE 제약 `(event_id, user_id)` | F005      |
| rejected 상태에서 재신청 불가         | Server Action (기존 신청 조회)       | F005      |
| closed/cancelled 이벤트 신청 불가     | Server Action (이벤트 status 확인)   | F005      |
| 주최자만 이벤트 상태 변경 가능        | RLS + Server Action 이중 검증        | F004      |
| 주최자만 신청 승인/거절 가능          | RLS + Server Action 이중 검증        | F007      |
| pending/approved 상태에서만 취소 가능 | Server Action (상태 확인)            | F006      |

---

### Playwright MCP 테스트 시나리오

Phase 5 구현 완료 후 아래 테스트 케이스를 Playwright MCP로 실행한다. **TC-01 ~ TC-07이 모두 PASS되어야 Phase 5 완료**로 간주한다.

#### TC-01: 주최자 플로우 — 이벤트 생성

```
검증 목표: F001, F010 (리디렉션 파라미터 포함)

1. http://localhost:3000/events 접속 확인
2. "이벤트 만들기" 버튼 클릭
   → /auth/login?next=/protected/events/new 로 리디렉션됨을 확인
3. Google OAuth 로그인 완료
   → 이벤트 생성 페이지(/protected/events/new)로 복귀 확인
4. 폼 입력:
   - 제목: "TC01 테스트 이벤트"
   - 날짜/시간: 내일 오전 10시
   - 장소: "서울 한강공원"
   - 정원: 5
5. "이벤트 만들기" 클릭
   → /events/[uuid] 형식의 이벤트 상세 페이지로 이동 확인
6. 이벤트 제목 "TC01 테스트 이벤트" 표시 확인
7. 참여 현황 배지 "0 / 5" 표시 확인 (F008)
8. "참여자 관리" 링크 표시 확인 (주최자이므로)
```

#### TC-02: 참여자 플로우 — 참가 신청

```
검증 목표: F003, F005, F010 (로그인 후 원래 페이지 복귀)

1. 다른 Google 계정(참여자)으로 비로그인 상태에서 시작
2. TC-01에서 생성한 이벤트 URL 직접 접속
3. 이벤트 정보 표시 확인 (비로그인 조회 가능, F003)
4. "참가 신청" 버튼 클릭
   → /auth/login?next=/events/[id] 로 리디렉션 확인
5. 참여자 계정으로 Google OAuth 로그인
   → 이벤트 상세 페이지로 복귀 확인
6. 신청 메시지 입력: "테스트 신청입니다"
7. "신청하기" 클릭
   → pending 상태 UI로 전환 확인
   → "신청 취소" 버튼 표시 확인
8. /protected 대시보드 접속
   → "내 신청" 탭에서 TC-01 이벤트가 pending 상태로 표시됨을 확인 (F012)
```

#### TC-03: 주최자 승인 처리 → 참여자 상태 반영

```
검증 목표: F007, F008, F006 (approved 상태에서 취소 가능 여부)

1. TC-01 주최자 계정으로 로그인
2. /protected/events/[id]/manage 접속
3. TC-02 참여자의 신청이 pending으로 표시됨을 확인
4. "승인" 버튼 클릭
   → 해당 신청 상태가 approved로 변경됨을 확인
5. 이벤트 상세 페이지에서 참여 현황 배지가 "1 / 5"로 업데이트됨을 확인 (F008)
6. TC-02 참여자 계정으로 전환
7. 이벤트 상세 페이지에서 "신청 취소" 버튼 표시됨을 확인 (approved → 취소 가능, F006)
```

#### TC-04: 정원 초과 신청 차단

```
검증 목표: F005 (정원 초과 비즈니스 규칙)

1. 테스트 이벤트 생성 (정원 1)
2. 참여자1 로그인 → 신청 → 주최자가 승인 처리
3. 참여자2 로그인 → 동일 이벤트 상세 페이지 접속
4. "참가 신청" 버튼이 비활성화되어 있거나 클릭 시
   "정원이 초과되었습니다" 오류 메시지가 표시됨을 확인
```

#### TC-05: 이벤트 상태 변경 → 신청 차단

```
검증 목표: F004, F005 (closed 이벤트 신청 불가)

1. 주최자 로그인 → 참여자 관리 페이지(/protected/events/[id]/manage)
2. 이벤트 상태 드롭다운에서 closed 선택 및 변경 처리
3. 이벤트 상세 페이지 접속 (비로그인 또는 참여자 계정)
4. StatusBadge가 "closed"로 표시됨을 확인 (F002, F008)
5. "참가 신청" 버튼이 없거나 비활성화되어 있음을 확인
```

#### TC-06: 비주최자 참여자 관리 페이지 접근 차단

```
검증 목표: F004, F007 (RLS + 서버 사이드 접근 제어)

1. 주최자 A가 생성한 이벤트의 /protected/events/[id]/manage URL 파악
2. 다른 사용자(참여자 B)로 로그인
3. 해당 URL 직접 접속
4. 이벤트 상세 페이지(/events/[id])로 리디렉션되거나
   접근 거부 메시지가 표시됨을 확인
```

#### TC-07: 신청 취소 플로우

```
검증 목표: F006 (pending 상태 취소)

1. 참여자 로그인 → 이벤트에 신청 (pending 상태 확인)
2. 대시보드 "내 신청" 탭에서 해당 이벤트의 "신청 취소" 버튼 클릭
3. 취소 확인 후 해당 이벤트가 "내 신청" 목록에서 제거됨을 확인
4. 이벤트 상세 페이지에서 "참가 신청" 버튼이 다시 표시됨을 확인
```

### 완료 기준

- [ ] TC-01 ~ TC-07 모두 Playwright MCP PASS
- [ ] RLS 정책이 비인가 접근을 실제로 차단함을 TC-06으로 검증
- [ ] 정원 초과 비즈니스 규칙이 TC-04로 검증
- [ ] 이벤트 상태 변경 및 신청 차단이 TC-05로 검증
- [ ] `npm run build` 시 TypeScript 오류 및 ESLint 오류 없음

### 예상 소요 시간

2~3일

---

## Phase 6: 테스트 및 최적화

### 목표

Phase 5의 모든 E2E 테스트가 PASS된 이후, 성능 최적화·접근성 개선·에러 경계를 적용하여 프로덕션 품질을 달성한다.

### 진행 순서 및 근거

최적화는 기능이 모두 완성되고 E2E 테스트가 통과된 이후에 진행해야 불필요한 재작업을 방지할 수 있다. 에러 경계(6-3, 6-4)는 배포 전 반드시 처리해야 프로덕션 환경에서 예외 발생 시 서비스가 전체 중단되는 상황을 막을 수 있다.

### 작업 항목

| #   | 작업                      | 설명                                             |
| --- | ------------------------- | ------------------------------------------------ |
| 6-1 | Next.js 메타데이터 설정   | 각 페이지 `title`, `description`, OG 태그 설정   |
| 6-2 | 이미지 최적화             | `next/image`로 프로필 아바타 이미지 교체         |
| 6-3 | 로딩 상태 처리            | `loading.tsx`, Suspense 경계 추가                |
| 6-4 | 에러 경계 처리            | `error.tsx`, `not-found.tsx` 구현                |
| 6-5 | 접근성(a11y) 검토         | 주요 인터랙티브 요소 aria 속성, 키보드 탐색 확인 |
| 6-6 | Lighthouse 성능 점수 측정 | 모바일 기준 70점 이상 목표                       |

### 완료 기준

- [ ] 주요 6개 페이지의 `title`과 `description` 메타데이터가 올바르게 설정되어 있다
- [ ] `loading.tsx`와 `error.tsx`가 각 라우트에 존재한다
- [ ] Lighthouse 성능 점수 70점 이상 (모바일 기준)
- [ ] 주요 인터랙티브 요소에 aria 속성이 적용되어 있다
- [ ] `npm run build` 시 TypeScript 오류 및 ESLint 오류 없음

### 예상 소요 시간

1일

---

## Phase 7: 배포

### 목표

Vercel 프로덕션 배포를 완료하고, 프로덕션 환경에서 핵심 플로우가 정상 동작하는지 스모크 테스트로 검증한다.

### 진행 순서 및 근거

배포는 모든 기능 구현과 최적화가 완료된 이후 마지막에 수행한다. Vercel 환경 변수 등록(7-1)과 Supabase Auth Redirect URL 설정(7-2)은 동시에 진행하고, 배포 완료 후 반드시 프로덕션 스모크 테스트(7-3)를 실행하여 환경 차이에 의한 장애를 조기 감지한다.

### 작업 항목

| #   | 작업                            | 설명                                                          |
| --- | ------------------------------- | ------------------------------------------------------------- |
| 7-1 | Vercel 프로덕션 배포 설정       | 환경 변수 등록, 프로덕션 브랜치 연결                          |
| 7-2 | Supabase Auth Redirect URL 설정 | Vercel 프로덕션 도메인을 허용 Redirect URL에 추가             |
| 7-3 | 프로덕션 스모크 테스트          | 프로덕션 환경에서 TC-01, TC-02, TC-03 재실행 (Playwright MCP) |

### 완료 기준

- [ ] Vercel 프로덕션 URL에서 서비스가 정상 동작한다
- [ ] Google OAuth 로그인이 프로덕션 도메인에서 성공한다
- [ ] 프로덕션 환경에서 TC-01, TC-02, TC-03 Playwright MCP PASS

### 예상 소요 시간

0.5일

---

## 전체 프로젝트 타임라인

```
Phase 1 (0.5일)   ████
Phase 2 (1일)         ████████
Phase 3 (2~3일)            ████████████████████
Phase 4 (0.5~1일)                              ████████
Phase 5 (2~3일)                                        ████████████████████
Phase 6 (1일)                                                              ████████
Phase 7 (0.5일)                                                                    ████
```

| Phase    | 핵심 산출물                                                   | 예상 소요 시간 |
| -------- | ------------------------------------------------------------- | -------------- |
| Phase 1  | 환경 구성, 공통 타입 정의, 라우트 골격, Google OAuth 리디렉션 | 0.5일          |
| Phase 2  | Header, 재사용 컴포넌트 4종, 공통 피드백 컴포넌트             | 1일            |
| Phase 3  | 전체 6개 페이지 UI 완성 (목업 데이터), UI 검토 완료           | 2~3일          |
| Phase 4  | DB 스키마 (UI 기반 최적화), RLS 정책, OAuth 트리거            | 0.5~1일        |
| Phase 5  | Supabase 실 연동, Server Action, Playwright MCP TC-01~07 PASS | 2~3일          |
| Phase 6  | 메타데이터, 에러 경계, 로딩 처리, 접근성, 성능 최적화         | 1일            |
| Phase 7  | Vercel 프로덕션 배포, 스모크 테스트 PASS                      | 0.5일          |
| **합계** |                                                               | **7.5~10일**   |

---

## 기능 ID - Phase 매핑 요약

| 기능 ID | 기능명            | UI 구현 Phase      | DB/API 연동 Phase                |
| ------- | ----------------- | ------------------ | -------------------------------- |
| F001    | 이벤트 생성       | Phase 3            | Phase 5                          |
| F002    | 이벤트 목록 조회  | Phase 3            | Phase 5                          |
| F003    | 이벤트 상세 조회  | Phase 3            | Phase 5                          |
| F004    | 이벤트 상태 변경  | Phase 3            | Phase 5                          |
| F005    | 참가 신청         | Phase 3            | Phase 5                          |
| F006    | 신청 취소         | Phase 3            | Phase 5                          |
| F007    | 신청자 승인/거절  | Phase 3            | Phase 5                          |
| F008    | 참여 현황 배지    | Phase 2 (컴포넌트) | Phase 5 (데이터)                 |
| F010    | Google OAuth 인증 | 기구현 완료        | 리디렉션 파라미터 보완 (Phase 1) |
| F011    | 내 이벤트 관리    | Phase 3            | Phase 5                          |
| F012    | 내 신청 현황      | Phase 3            | Phase 5                          |

---

## 위험 요소 및 주의사항

| 위험 요소                                 | 영향                                         | 대응 방안                                                                 |
| ----------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------- |
| Phase 3 UI 검토 지연                      | Phase 4 DB 스키마 확정 지연 → 전체 일정 지연 | Phase 3 완료 직후 빠른 UI 리뷰 세션 진행, 리뷰 기간 1일 이내로 제한       |
| 목업 데이터와 실 데이터 구조 불일치       | Phase 5 연동 시 타입 오류 대량 발생          | Phase 1에서 정의한 타입을 목업 데이터에도 적용하여 구조 일치 유지         |
| Supabase RLS 정책 누락                    | 비인가 사용자가 타인의 이벤트 수정 가능      | Phase 4에서 RLS 완성 후 TC-06으로 반드시 검증                             |
| 정원 초과 동시 신청 (Race Condition)      | 정원 초과 참여자 발생                        | Supabase DB 레벨 트랜잭션 또는 RPC 함수로 원자적 처리 검토                |
| Google OAuth redirect_uri 미설정          | 프로덕션 로그인 실패                         | Phase 7 배포 전 Supabase Auth 설정에 Vercel 도메인 등록 필수              |
| `next/headers` cookies 서버 컴포넌트 제약 | 서버 컴포넌트에서 쿠키 직접 설정 불가        | `lib/supabase/server.ts` 기존 패턴 준수 (`setAll` catch 블록 의도적 처리) |
| Tailwind CSS v4 호환성                    | v3 문법 사용 시 빌드 오류                    | v4 CSS-first 설정 방식 준수, `@import "tailwindcss"` 사용                 |
