import { NextResponse } from "next/server"
import { getStripe } from "@/lib/stripe"
import { createClient } from "@/lib/supabase/server"

/**
 * POST /api/checkout
 * 创建 Stripe Checkout Session
 */
export async function POST(request: Request) {
  try {
    const stripe = getStripe()
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const body = await request.json()
    const { courseId } = body

    // 获取课程信息
    const { data: course } = await supabase
      .from("courses")
      .select("*")
      .eq("id", courseId)
      .eq("is_published", true)
      .single()

    if (!course) {
      return NextResponse.json({ error: "课程不存在" }, { status: 404 })
    }

    // 检查是否已购买
    const { data: existing } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .eq("status", "completed")
      .single()

    if (existing) {
      return NextResponse.json({ error: "你已购买此课程" }, { status: 400 })
    }

    // 免费课程直接创建购买记录
    if (course.price === 0) {
      await supabase.from("purchases").insert({
        user_id: user.id,
        course_id: courseId,
        amount: 0,
        status: "completed",
      })
      return NextResponse.json({ url: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${course.slug}/learn` })
    }

    // 创建 Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: user.email,
      metadata: {
        user_id: user.id,
        course_id: courseId,
      },
      line_items: [
        {
          price_data: {
            currency: "cny",
            product_data: {
              name: course.title,
              description: course.description || undefined,
              images: course.cover_image_url ? [course.cover_image_url] : undefined,
            },
            unit_amount: course.price,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/courses/${course.slug}`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("Checkout error:", error)
    return NextResponse.json({ error: "创建支付失败" }, { status: 500 })
  }
}
