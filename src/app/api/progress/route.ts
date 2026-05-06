import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

/**
 * POST /api/progress
 * 保存学习进度
 */
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 })
  }

  const { chapterId, completed } = await request.json()

  if (!chapterId) {
    return NextResponse.json({ error: "缺少章节ID" }, { status: 400 })
  }

  const { error } = await supabase
    .from("user_progress")
    .upsert(
      {
        user_id: user.id,
        chapter_id: chapterId,
        completed: completed ?? true,
        completed_at: completed ? new Date().toISOString() : null,
      },
      { onConflict: "user_id,chapter_id" }
    )

  if (error) {
    return NextResponse.json({ error: "保存失败" }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
