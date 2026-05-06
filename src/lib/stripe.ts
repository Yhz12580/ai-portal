import Stripe from "stripe"

/** 创建 Stripe 客户端（延迟初始化，避免构建时报错） */
export function getStripe(): Stripe {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2026-04-22.dahlia",
  })
}
