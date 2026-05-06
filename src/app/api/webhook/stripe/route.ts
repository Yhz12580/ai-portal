import { NextResponse } from "next/server"
import { getStripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/server"
import { headers } from "next/headers"
import type Stripe from "stripe"

/**
 * POST /api/webhook/stripe
 * Stripe Webhook 处理器
 */
export async function POST(request: Request) {
  const stripe = getStripe()
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "缺少签名" }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json({ error: "签名验证失败" }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session
    const userId = session.metadata?.user_id
    const courseId = session.metadata?.course_id

    if (userId && courseId) {
      const supabase = createAdminClient()

      // 创建购买记录
      await supabase.from("purchases").insert({
        user_id: userId,
        course_id: courseId,
        stripe_session_id: session.id,
        amount: session.amount_total || 0,
        status: "completed",
      })

      console.log(`✅ Purchase recorded: user=${userId} course=${courseId}`)
    }
  }

  return NextResponse.json({ received: true })
}
