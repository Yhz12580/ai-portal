"use client"

import { useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, BookOpen } from "lucide-react"
import type { Course, Chapter } from "@/lib/types"

interface LearnPageClientProps {
  course: Course
  chapters: Chapter[]
  currentChapter: Chapter
  completedMap: Record<string, boolean>
  videoUrl: string | null
  userId: string
}

/** 学习页面客户端组件 */
export function LearnPageClient({
  course,
  chapters,
  currentChapter,
  completedMap,
  videoUrl,
  userId,
}: LearnPageClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [completed, setCompleted] = useState<Record<string, boolean>>(completedMap)

  const currentIndex = chapters.findIndex((ch) => ch.id === currentChapter.id)
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null

  /** 标记章节完成 */
  const markComplete = useCallback(async (chapterId: string) => {
    setCompleted((prev) => ({ ...prev, [chapterId]: true }))
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, userId, completed: true }),
      })
    } catch {
      // 静默失败，不影响用户体验
    }
  }, [userId])

  /** 视频播放结束回调 */
  const handleVideoEnd = () => {
    markComplete(currentChapter.id)
  }

  /** 切换章节 */
  const navigateToChapter = (chapter: Chapter) => {
    router.push(`/courses/${course.slug}/learn?chapter=${chapter.id}`)
  }

  const completedCount = chapters.filter((ch) => completed[ch.id]).length
  const progressPercent = Math.round((completedCount / chapters.length) * 100)

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-4rem)]">
      {/* 左侧：视频区 */}
      <div className="flex-1 p-4 lg:p-6">
        {/* 面包屑 */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link href="/courses" className="hover:text-foreground">课程</Link>
          <span>/</span>
          <Link href={`/courses/${course.slug}`} className="hover:text-foreground">{course.title}</Link>
          <span>/</span>
          <span className="text-foreground">{currentChapter.title}</span>
        </div>

        {/* 视频播放器 */}
        <div className="aspect-video bg-black rounded-xl overflow-hidden mb-6">
          {videoUrl ? (
            <video
              key={videoUrl}
              src={videoUrl}
              controls
              className="w-full h-full"
              onEnded={handleVideoEnd}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
              <div className="text-center">
                <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p>视频暂未上传</p>
              </div>
            </div>
          )}
        </div>

        {/* 章节信息 */}
        <h1 className="text-2xl font-bold mb-2">{currentChapter.title}</h1>
        {currentChapter.description && (
          <p className="text-muted-foreground mb-6">{currentChapter.description}</p>
        )}

        {/* 导航按钮 */}
        <div className="flex items-center justify-between mt-8">
          <Button
            variant="outline"
            onClick={() => prevChapter && navigateToChapter(prevChapter)}
            disabled={!prevChapter}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            上一章
          </Button>
          {!completed[currentChapter.id] && (
            <Button onClick={() => markComplete(currentChapter.id)}>
              <CheckCircle2 className="h-4 w-4 mr-1" />
              标记完成
            </Button>
          )}
          <Button
            onClick={() => nextChapter && navigateToChapter(nextChapter)}
            disabled={!nextChapter}
          >
            下一章
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>

      {/* 右侧：章节列表 */}
      <aside className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l bg-card">
        <div className="p-4 border-b">
          <h3 className="font-semibold mb-2">课程进度</h3>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {completedCount}/{chapters.length}
            </span>
          </div>
        </div>
        <div className="overflow-y-auto max-h-[calc(100vh-12rem)]">
          {chapters.map((chapter, i) => (
            <button
              key={chapter.id}
              onClick={() => navigateToChapter(chapter)}
              className={`w-full text-left p-4 border-b hover:bg-muted/50 transition-colors flex items-start gap-3 ${
                chapter.id === currentChapter.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
              }`}
            >
              <div className="mt-0.5">
                {completed[chapter.id] ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">
                  {i + 1}. {chapter.title}
                </div>
                {chapter.duration > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {Math.floor(chapter.duration / 60)}分钟
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </aside>
    </div>
  )
}
