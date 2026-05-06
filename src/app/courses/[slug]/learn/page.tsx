import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LearnPageClient } from "./client"
import type { Metadata } from "next"

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ chapter?: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: course } = await supabase.from("courses").select("title").eq("slug", slug).single()
  return { title: `学习: ${course?.title || slug}` }
}

export default async function LearnPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { chapter: chapterParam } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth?redirectTo=/courses/" + slug + "/learn")

  // 获取课程
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  if (!course) notFound()

  // 检查是否已购买或免费
  const { data: purchase } = await supabase
    .from("purchases")
    .select("id")
    .eq("user_id", user.id)
    .eq("course_id", course.id)
    .eq("status", "completed")
    .single()

  if (!purchase) redirect("/courses/" + slug)

  // 获取章节
  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .eq("course_id", course.id)
    .order("sort_order", { ascending: true })

  if (!chapters || chapters.length === 0) notFound()

  // 当前章节
  const currentChapterId = chapterParam || chapters[0].id
  const currentChapter = chapters.find((ch) => ch.id === currentChapterId) || chapters[0]

  // 获取学习进度
  const { data: progress } = await supabase
    .from("user_progress")
    .select("chapter_id, completed")
    .eq("user_id", user.id)
    .in("chapter_id", chapters.map((ch) => ch.id))

  const completedMap = Object.fromEntries(
    progress?.map((p) => [p.chapter_id, p.completed]) ?? []
  )

  // 生成视频签名URL（如果有 video_url）
  let videoUrl: string | null = null
  if (currentChapter.video_url) {
    // 如果是 Supabase Storage 路径，生成签名URL
    if (!currentChapter.video_url.startsWith("http")) {
      const { data: signed } = await supabase.storage
        .from("videos")
        .createSignedUrl(currentChapter.video_url, 3600) // 1小时有效
      videoUrl = signed?.signedUrl || null
    } else {
      videoUrl = currentChapter.video_url
    }
  }

  return (
    <LearnPageClient
      course={course}
      chapters={chapters}
      currentChapter={currentChapter}
      completedMap={completedMap}
      videoUrl={videoUrl}
      userId={user.id}
    />
  )
}
