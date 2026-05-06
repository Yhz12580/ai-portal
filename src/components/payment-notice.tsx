"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"

/** 支付成功提示 */
export function PaymentNotice() {
  const searchParams = useSearchParams()
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (searchParams.get("payment") === "success") {
      setShow(true)
      // 3秒后隐藏
      const timer = setTimeout(() => setShow(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [searchParams])

  if (!show) return null

  return (
    <Card className="mb-8 border-green-500/30 bg-green-500/5">
      <CardContent className="p-4 text-center text-green-600 font-medium">
        🎉 支付成功！你的课程已解锁，开始学习吧！
      </CardContent>
    </Card>
  )
}
