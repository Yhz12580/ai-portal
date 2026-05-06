import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CourseCard } from "@/components/course-card"
import { PaymentNotice } from "@/components/payment-notice"
import { BookOpen, Award, Clock, GraduationCap } from "lucide-react"
import type { Metadata } from "next"
import type { Course } from "@/lib/types"

export const metadata: Metadata = {
  title: "我的学习",
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth")

  // 获取用户资料
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  // 获取已购课程
  const { data: purchases } = await supabase
    .from("purchases")
    .select("*, courses(*)")
    .eq("user_id", user.id)
    .eq("status", "completed")
    .order("purchased_at", { ascending: false })

  const purchasedCourses = purchases?.map((p) => p.courses).filter(Boolean) as Course[] ?? []
  const courseIds = purchasedCourses.map((c) => c.id)

  // 获取章节数和完成数
  let totalChapters = 0
  let completedChapters = 0

  if (courseIds.length > 0) {
    const { data: chapters } = await supabase
      .from("chapters")
      .select("id, course_id")
      .in("course_id", courseIds)
    totalChapters = chapters?.length || 0

    if (chapters) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("chapter_id, completed")
        .eq("user_id", user.id)
        .eq("completed", true)
        .in("chapter_id", chapters.map((ch) => ch.id))
      completedChapters = progress?.length || 0
    }
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <PaymentNotice />

      {/* 欢迎区 */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">
          你好，{profile?.full_name || user.email?.split("@")[0]} 👋
        </h1>
        <p className="text-muted-foreground">继续你的 AI 学习之旅</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Card>
          <CardContent className="p-4 text-center">
            <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">{purchasedCourses.length}</div>
            <div className="text-xs text-muted-foreground">已购课程</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <GraduationCap className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{completedChapters}</div>
            <div className="text-xs text-muted-foreground">已完成章节</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{totalChapters}</div>
            <div className="text-xs text-muted-foreground">总章节数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Award className="h-8 w-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0}%</div>
            <div className="text-xs text-muted-foreground">完成率</div>
          </CardContent>
        </Card>
      </div>

      {/* 已购课程 */}
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-xl">我的课程</CardTitle>
      </CardHeader>
      {purchasedCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {purchasedCourses.map((course) => (
            <Link key={course.id} href={`/courses/${course.slug}/learn`}>
              <div className="hover:shadow-lg transition-all rounded-xl">
                <CourseCard course={course} isPurchased />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p className="mb-4">你还没有购买任何课程</p>
            <Link href="/courses">
              <Button>浏览课程</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* 个人资料 */}
      <Card className="mt-10">
        <CardHeader>
          <CardTitle className="text-lg">个人资料</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">邮箱</span>
              <span>{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">姓名</span>
              <span>{profile?.full_name || "未设置"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">角色</span>
              <span>{profile?.role === "admin" ? "管理员" : profile?.role === "creator" ? "讲师" : "学员"}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
