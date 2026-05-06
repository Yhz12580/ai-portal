import { notFound } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { formatPrice, formatDuration, difficultyColor } from "@/lib/utils"
import { BuyButton } from "@/components/buy-button"
import { BookOpen, Clock, Play, CheckCircle2, Lock } from "lucide-react"
import type { Metadata } from "next"

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: course } = await supabase.from("courses").select("title, description").eq("slug", slug).single()
  return {
    title: course?.title || "课程详情",
    description: course?.description || "",
  }
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .single()

  if (!course) notFound()

  // 获取章节
  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .eq("course_id", course.id)
    .order("sort_order", { ascending: true })

  // 检查当前用户是否已购买
  const { data: { user } } = await supabase.auth.getUser()
  let isPurchased = false
  let progressMap: Record<string, boolean> = {}

  if (user) {
    const { data: purchase } = await supabase
      .from("purchases")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", course.id)
      .eq("status", "completed")
      .single()

    isPurchased = !!purchase

    // 获取学习进度
    if (isPurchased && chapters) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("chapter_id, completed")
        .eq("user_id", user.id)
        .in("chapter_id", chapters.map((ch) => ch.id))

      progressMap = Object.fromEntries(
        progress?.map((p) => [p.chapter_id, p.completed]) ?? []
      )
    }
  }

  const totalDuration = chapters?.reduce((sum, ch) => sum + (ch.duration || 0), 0) || 0

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* 左侧：课程信息 */}
        <div className="lg:col-span-2">
          {/* 封面 */}
          <div className="relative aspect-video rounded-xl overflow-hidden mb-8">
            {course.cover_image_url ? (
              <Image src={course.cover_image_url} alt={course.title} fill className="object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <BookOpen className="h-20 w-20 text-primary/30" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mb-4">
            <Badge variant="outline" className={difficultyColor[course.difficulty]}>
              {course.difficulty}
            </Badge>
            <span className="text-sm text-muted-foreground">{course.category}</span>
          </div>

          <h1 className="text-3xl font-bold mb-4">{course.title}</h1>

          <p className="text-muted-foreground text-lg mb-6">{course.description}</p>

          <div className="flex items-center gap-6 text-sm text-muted-foreground mb-8">
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" /> {chapters?.length || 0} 章节
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {formatDuration(totalDuration)}
            </span>
            {course.instructor_name && (
              <span>讲师：{course.instructor_name}</span>
            )}
          </div>

          {/* 章节列表 */}
          <div>
            <h2 className="text-xl font-semibold mb-4">课程大纲</h2>
            <div className="space-y-2">
              {chapters?.map((chapter, i) => {
                const canView = isPurchased || chapter.is_free_preview
                const isCompleted = progressMap[chapter.id]

                return (
                  <div key={chapter.id}>
                    {canView ? (
                      <Link href={`/courses/${slug}/learn?chapter=${chapter.id}`}>
                        <Card className="hover:shadow-sm transition-shadow cursor-pointer">
                          <CardContent className="flex items-center gap-4 p-4">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-sm font-medium">
                              {isCompleted ? (
                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                              ) : (
                                i + 1
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium">{chapter.title}</h4>
                              {chapter.description && (
                                <p className="text-sm text-muted-foreground line-clamp-1">{chapter.description}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              {chapter.is_free_preview && !isPurchased && (
                                <Badge variant="secondary" className="text-xs">免费试看</Badge>
                              )}
                              <span className="text-sm text-muted-foreground">
                                {formatDuration(chapter.duration)}
                              </span>
                              <Play className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    ) : (
                      <Card className="opacity-60">
                        <CardContent className="flex items-center gap-4 p-4">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-medium">
                            <Lock className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium">{chapter.title}</h4>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {formatDuration(chapter.duration)}
                          </span>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* 右侧：购买/学习面板 */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <div className="text-3xl font-bold mb-6 text-center">
                {isPurchased ? (
                  <span className="text-green-500">✅ 已购买</span>
                ) : (
                  <span className={course.price === 0 ? "text-green-500" : ""}>
                    {formatPrice(course.price)}
                  </span>
                )}
              </div>

              {isPurchased ? (
                <Link href={`/courses/${slug}/learn`}>
                  <Button className="w-full" size="lg">
                    <Play className="h-4 w-4 mr-2" />
                    开始学习
                  </Button>
                </Link>
              ) : user ? (
                <BuyButton courseId={course.id} courseTitle={course.title} price={course.price} />
              ) : (
                <Link href={`/auth?redirectTo=/courses/${slug}`}>
                  <Button className="w-full" size="lg">
                    登录后购买
                  </Button>
                </Link>
              )}

              <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">📚 {chapters?.length || 0} 个章节</div>
                <div className="flex items-center gap-2">⏱️ {formatDuration(totalDuration)} 时长</div>
                <div className="flex items-center gap-2">🔄 7 天无理由退款</div>
                <div className="flex items-center gap-2">📱 多设备学习</div>
              </div>

              {course.instructor_name && (
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold mb-2">讲师介绍</h4>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold">
                      {course.instructor_name[0]}
                    </div>
                    <div>
                      <div className="font-medium">{course.instructor_name}</div>
                      <div className="text-xs text-muted-foreground">AI 实战导师</div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
