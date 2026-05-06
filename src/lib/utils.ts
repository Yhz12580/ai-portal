import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** 合并 Tailwind 类名 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 格式化价格（分 → 元） */
export function formatPrice(priceInCents: number): string {
  if (priceInCents === 0) return "免费"
  return `¥${(priceInCents / 100).toFixed(0)}`
}

/** 格式化时长（秒 → 分钟） */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  if (mins < 60) return `${mins}分钟`
  const hours = Math.floor(mins / 60)
  const remainMins = mins % 60
  return `${hours}小时${remainMins > 0 ? `${remainMins}分钟` : ""}`
}

/** 课程难度颜色 */
export const difficultyColor: Record<string, string> = {
  "初学者": "bg-green-500/15 text-green-400",
  "中级": "bg-yellow-500/15 text-yellow-400",
  "高级": "bg-red-500/15 text-red-400",
}
