import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, BookOpen, Users, Award, Zap, Shield, RefreshCw } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { CourseCard } from "@/components/course-card"

export default async function HomePage() {
  const supabase = await createClient()

  // 获取热门已发布课程（按创建时间排序）
  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(6)

  // 获取章节数量
  const courseIds = courses?.map((c) => c.id) ?? []
  const { data: chapterStats } = await supabase
    .from("chapters")
    .select("course_id, duration")
    .in("course_id", courseIds)

  const statsMap = Object.fromEntries(
    courseIds.map((id) => {
      const chapters = chapterStats?.filter((ch) => ch.course_id === id) ?? []
      return [
        id,
        { count: chapters.length, duration: chapters.reduce((sum, ch) => sum + (ch.duration || 0), 0) },
      ]
    })
  )

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-purple-500/5 blur-3xl" />
        </div>

        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-6" variant="secondary">
            🚀 2026 年最值得学习的 AI 技能
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            掌握 <span className="text-primary">AI 智能体</span>
            <br />与自动化工作流
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            从 OpenClaw 部署到扣子智能体搭建，系统化的 AI 实战课程，
            助你成为 AI 领域的实战专家。
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/courses">
              <Button size="lg" className="gap-2">
                浏览课程 <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth?mode=signup">
              <Button size="lg" variant="outline">
                免费注册
              </Button>
            </Link>
          </div>

          <div className="flex justify-center gap-12 text-center">
            <div>
              <div className="text-3xl font-bold">12+</div>
              <div className="text-sm text-muted-foreground">实战课程</div>
            </div>
            <div>
              <div className="text-3xl font-bold">200+</div>
              <div className="text-sm text-muted-foreground">课时内容</div>
            </div>
            <div>
              <div className="text-3xl font-bold">5000+</div>
              <div className="text-sm text-muted-foreground">学员好评</div>
            </div>
          </div>
        </div>
      </section>

      {/* 分类导航 */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-10">课程分类</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "AI 基础", emoji: "🧠", desc: "大模型原理与应用" },
              { name: "智能体", emoji: "🤖", desc: "OpenClaw & 扣子" },
              { name: "工作流", emoji: "⚡", desc: "自动化工作流搭建" },
              { name: "提示词工程", emoji: "✍️", desc: "Prompt 最佳实践" },
            ].map((cat) => (
              <Link
                key={cat.name}
                href={`/courses?category=${cat.name}`}
                className="group p-6 rounded-xl border bg-card hover:shadow-md transition-all hover:-translate-y-0.5"
              >
                <div className="text-3xl mb-3">{cat.emoji}</div>
                <h3 className="font-semibold group-hover:text-primary transition-colors">{cat.name}</h3>
                <p className="text-sm text-muted-foreground">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 热门课程 */}
      {courses && courses.length > 0 && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold">热门课程</h2>
                <p className="text-muted-foreground mt-1">精选优质实战课程</p>
              </div>
              <Link href="/courses">
                <Button variant="ghost" className="gap-2">
                  查看全部 <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  chapterCount={statsMap[course.id]?.count || 0}
                  totalDuration={statsMap[course.id]?.duration || 0}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 特色优势 */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12">为什么选择 AI 实战学院</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Zap, title: "实战驱动", desc: "每节课都有可运行的代码和可复现的项目" },
              { icon: RefreshCw, title: "持续更新", desc: "课程内容每月更新，紧跟技术前沿" },
              { icon: Users, title: "社群答疑", desc: "加入专属学习社群，讲师在线答疑" },
              { icon: Award, title: "认证证书", desc: "完成课程获得 AI 实战学院认证" },
              { icon: BookOpen, title: "源码开放", desc: "所有课程配套源码全部开源" },
              { icon: Shield, title: "退款保障", desc: "7 天无理由退款，零风险体验" },
            ].map((item) => (
              <div key={item.title} className="p-6 rounded-xl border bg-card">
                <item.icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">准备好开启 AI 学习之旅了吗？</h2>
          <p className="text-muted-foreground mb-8 text-lg">加入 5000+ 学员，从今天开始掌握 AI 核心技能</p>
          <Link href="/auth?mode=signup">
            <Button size="lg" className="gap-2">
              立即加入 <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
