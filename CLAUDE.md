# CLAUDE.md

이 파일은 Claude Code(claude.ai/code)가 이 저장소에서 코드 작업을 할 때 참고할 지침을 제공합니다.

## 프로젝트 개요

Next.js App Router와 Supabase를 사용하는 스타터 킷입니다. 쿠키 기반의 세션을 활용한 풀스택 인증을 구현하고 로그인, 회원가입, 비밀번호 복구, 보호된 라우트 예제를 포함합니다.

**핵심 스택:**
- Next.js (최신, App Router)
- Supabase 백엔드 및 인증
- TypeScript
- Tailwind CSS + shadcn/ui 컴포넌트
- React 19

## 개발 명령어

```bash
# 개발 서버 시작 (http://localhost:3000)
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 빌드 로컬 실행
npm start

# 린팅 실행
npm run lint
```

## 환경 설정

`.env.local`에 필요한 환경 변수:

```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
```

Supabase 프로젝트의 API 설정에서 찾을 수 있습니다. 레거시 anon 키와 새로운 publishable 키 모두 사용 가능합니다.

## 프로젝트 아키텍처

### 주요 디렉토리

- **`app/`** — App Router 페이지 및 라우트
  - `auth/` — 인증 페이지 (로그인, 회원가입, 비밀번호 재설정)
  - `protected/` — 보호된 라우트 예제 (인증 필요)
  - `layout.tsx` — 루트 레이아웃 (테마 프로바이더, 인증 상태)
  - `globals.css` — Tailwind 설정 및 CSS 변수 색상 스킴

- **`components/`** — React 컴포넌트
  - `ui/` — shadcn/ui 기본 컴포넌트 (button, input, card, checkbox 등)
  - `*-form.tsx` — 인증 폼 (로그인, 회원가입, 비밀번호 재설정)
  - `*-button.tsx` — 인증 액션 버튼 (로그인, 로그아웃, 회원가입)
  - `tutorial/` — 데모용 교육 컴포넌트

- **`lib/supabase/`** — Supabase 클라이언트 팩토리
  - `client.ts` — 브라우저 클라이언트 (클라이언트 컴포넌트, 이벤트 핸들러용)
  - `server.ts` — 서버 클라이언트 (서버 컴포넌트, 라우트 핸들러용)
  - `proxy.ts` — 세션 갱신용 미들웨어 프록시

- **`lib/utils.ts`** — 유틸리티 함수 (e.g., Tailwind 클래스 병합용 `cn()`)

### 파일 구조 참고사항

- `@/` 경로 별칭 사용 (루트 지정, `tsconfig.json`의 paths)
- `components.json`의 컴포넌트 별칭: `@/components`, `@/lib`, `@/ui` 등
- lucide-react에서 아이콘 사용
- 모든 스타일링은 Tailwind CSS + CSS 변수 활용 (`app/globals.css` 참고)

## Supabase 통합

### 클라이언트 생성

**브라우저 클라이언트** (`lib/supabase/client.ts`):
- 클라이언트 컴포넌트와 이벤트 핸들러에서 사용
- `@supabase/ssr`의 `createBrowserClient` 사용
- 무상태이므로 여러 렌더링에서 안전하게 호출 가능

**서버 클라이언트** (`lib/supabase/server.ts`):
- 서버 컴포넌트와 라우트 핸들러에서 사용
- `@supabase/ssr`의 `createServerClient` 사용
- Next.js cookies API를 통한 쿠키 기반 세션 저장
- **중요:** 전역 변수에 저장하지 말 것 (Fluid Compute 호환성). 함수마다 새로운 인스턴스 생성

### 인증 흐름

- `@supabase/ssr`을 통한 쿠키 기반 세션
- 페이지 네비게이션 전체에 걸쳐 인증 상태 유지
- 보호된 라우트는 미들웨어 또는 레이아웃 레벨 확인 사용
- 라우트:
  - `GET /auth/confirm` — 이메일 확인 콜백
  - `POST /api/*` — 커스텀 API 라우트 추가 가능

### 세션 관리

세션 정보는 Supabase가 설정한 쿠키에 저장되고 서버 클라이언트가 읽습니다. `server.ts`의 `setAll` catch 블록은 의도된 것입니다. 서버 컴포넌트는 직접 쿠키를 설정할 수 없지만 미들웨어나 프록시 갱신이 세션 업데이트를 처리합니다.

## 코딩 컨벤션

**들여쓰기:** 2칸

**네이밍:**
- 변수/함수: `camelCase`
- 컴포넌트/클래스: `PascalCase`
- 상수: `UPPER_SNAKE_CASE` (사용할 경우)

**코드 스타일:**
- TypeScript strict 모드 활성화
- import 순서: React → Next.js → 외부 → 로컬
- 내부 import는 `@/` 경로 별칭 사용
- Tailwind 클래스는 조건부 스타일링을 위해 `cn()` 유틸리티 사용

**컴포넌트:**
- 함수형 컴포넌트 선호
- 인터랙티브 클라이언트 컴포넌트에 `'use client'` 지시어 사용
- shadcn/ui 컴포넌트는 기본적으로 RSC 호환

## Tailwind 및 다크 모드

- `darkMode: "class"` 설정으로 다크 모드 구현 (`next-themes`로 토글)
- 색상 시스템은 `app/globals.css`에서 정의한 CSS 변수 사용
- `tailwind.config.ts`의 구성 색상: primary, secondary, accent, destructive, muted 등
- `tailwindcss-animate` 플러그인으로 애니메이션 유틸리티 제공

## 일반적인 패턴

### 보호된 라우트 생성

`app/protected/` 레이아웃에 페이지를 감싸면 렌더링 전에 인증 상태를 확인합니다.

### 새로운 인증 폼 추가

1. `components/`에 폼 컴포넌트 생성
2. 브라우저 상호작용을 위해 `lib/supabase/client.ts`에서 `createClient()` 사용
3. `components/ui/`의 폼 입력 컴포넌트 사용
4. Tailwind로 스타일링, 동적 클래스에 `cn()` 사용

### 서버 컴포넌트에서 데이터 조회

```typescript
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from("table_name").select();
  // ...
}
```

### 클라이언트 컴포넌트에서 인증 사용

```typescript
'use client';

import { createClient } from "@/lib/supabase/client";

export default function MyComponent() {
  const supabase = createClient();
  
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };
  // ...
}
```

## 배포

- Vercel + Supabase 통합 (환경 변수 자동 설정)
- 빌드 명령어: `next build`
- 시작 명령어: `next start`
- 이 스타터는 별도의 데이터베이스 마이그레이션이 필요하지 않음

## 유용한 참고자료

- [Supabase 인증 문서](https://supabase.com/docs/guides/auth)
- [Next.js App Router 문서](https://nextjs.org/docs/app)
- [shadcn/ui 컴포넌트](https://ui.shadcn.com/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
