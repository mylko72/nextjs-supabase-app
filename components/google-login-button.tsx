"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

interface GoogleLoginButtonProps {
  /** 버튼에 표시할 텍스트 (기본값: "구글로 로그인") */
  label?: string
  /** 로딩 중 표시할 텍스트 (기본값: "로그인 중...") */
  loadingLabel?: string
}

export function GoogleLoginButton({
  label = "구글로 로그인",
  loadingLabel = "처리 중...",
}: GoogleLoginButtonProps = {}) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGoogleOAuth = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      // Supabase OAuth: 신규 사용자면 자동 가입, 기존 사용자면 로그인 처리
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "구글 인증 실패")
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={handleGoogleOAuth}
        disabled={isLoading}
      >
        {isLoading ? loadingLabel : label}
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
