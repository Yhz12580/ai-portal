import { createClient } from "@/lib/supabase/server"
import { CourseCard } from "@/components/course-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Search } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "全部课程",
  description: "浏览所有 AI 实战课程，按分类和难度筛选",
}

interface PageProps {
  searchParams: Promise<{ category?: string; difficulty?: string; q?: string; page?: string }>
}

export default async function CoursesPage({ searchParams }: PageProps) {
  const params = await searchParams
  const supabase = await createClient()
  const page = parseInt(params.page || "1")
  const pageSize = 12
  const offset = (page - 1) * pageSize

  let query = supabase
    .from("courses")
    .select("*", { count: "exact" })
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .range(offset, offset + pageSize - 1)

  if (params.category) query = query.eq("category", params.category)
  if (params.difficulty) query = query.eq("difficulty", params.difficulty)
  if (params.q) query = query.ilike("title", `%${params.q}%`)

  const { data: courses, count } = await query
  const totalPages = Math.ceil((count || 0) / pageSize)

  // 获取章节统计
  const courseIds = courses?.map((c) => c.id) ?? []
  const { data: chapterStats } = await supabase
    .from("chapters")
    .select("course_id, duration")
    .in("course_id", courseIds)

  const statsMap = Object.fromEntries(
    courseIds.map((id) => {
      const chapters = chapterStats?.filter((ch) => ch.course_id === id) ?? []
      return [id, { count: chapters.length, duration: chapters.reduce((sum, ch) => sum + (ch.duration || 0), 0) }]
    })
  )

  const categories = ["全部", "AI基础", "智能体", "工作流", "提示词工程"]
  const difficulties = ["全部", "初学者", "中级", "高级"]

  function buildUrl(overrides: Record<string, string>) {
    const p = new URLSearchParams()
    if (params.category && overrides.category !== "全部") p.set("category", params.category)
    if (params.difficulty && overrides.difficulty !== "全部") p.set("difficulty", params.difficulty)
    if (params.q) p.set("q", params.q)
    Object.entries(overrides).forEach(([k, v]) => {
      if (v && v !== "全部") p.set(k, v)
      else p.delete(k)
    })
    return `/courses?${p.toString()}`
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">全部课程</h1>
        <p className="text-muted-foreground">共 {count || 0} 门课程</p>
      </div>

      {/* 搜索 */}
      <form action="/courses" method="GET" className="flex gap-2 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input name="q" placeholder="搜索课程..." defaultValue={params.q} className="pl-10" />
        </div>
        <Button type="submit">搜索</Button>
      </form>

      {/* 筛选 */}
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="flex gap-2 items-center">
          <span className="text-sm text-muted-foreground">分类：</span>
          {categories.map((cat) => (
            <Link key={cat} href={buildUrl({ category: cat })}>
              <Button
                variant={
                  (cat === "全部" && !params.category) || params.category === cat
                    ? "default"
                    : "ghost"
                }
                size="sm"
              >
                {cat}
              </Button>
            </Link>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <span className="text-sm text-muted-foreground">难度：</span>
          {difficulties.map((d) => (
            <Link key={d} href={buildUrl({ difficulty: d })}>
              <Button
                variant={
                  (d === "全部" && !params.difficulty) || params.difficulty === d
                    ? "default"
                    : "ghost"
                }
                size="sm"
              >
                {d}
              </Button>
            </Link>
          ))}
        </div>
      </div>

      {/* 课程网格 */}
      {courses && courses.length > 0 ? (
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
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-lg">暂无符合条件的课程</p>
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/courses?page=${p}${params.category ? `&category=${params.category}` : ""}`}>
              <Button variant={p === page ? "default" : "outline"} size="sm">
                {p}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
