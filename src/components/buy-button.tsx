"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"
import { ShoppingCart, Loader2 } from "lucide-react"

interface BuyButtonProps {
  courseId: string
  courseTitle: string
  price: number
}

/** 购买按钮 - 调用 Stripe Checkout */
export function BuyButton({ courseId, courseTitle, price }: BuyButtonProps) {
  const [loading, setLoading] = useState(false)

  if (price === 0) {
    return (
      <form action="/api/checkout" method="POST">
        <input type="hidden" name="courseId" value={courseId} />
        <Button className="w-full" size="lg" type="submit">
          免费领取
        </Button>
      </form>
    )
  }

  async function handleBuy() {
    setLoading(true)
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || "创建支付失败")
      }
    } catch {
      alert("网络错误，请重试")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button className="w-full" size="lg" onClick={handleBuy} disabled={loading}>
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <ShoppingCart className="h-4 w-4 mr-2" />
      )}
      {loading ? "处理中..." : `立即购买 ${formatPrice(price)}`}
    </Button>
  )
}
