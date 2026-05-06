"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/browser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Save, Loader2, Trash2, Plus } from "lucide-react"
import Link from "next/link"
import type { Course, Chapter } from "@/lib/types"

export default function AdminCourseForm() {
  const router = useRouter()
  const params = useParams()
  const courseId = params?.id as string | undefined
  const isNew = courseId === "new"
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [course, setCourse] = useState<Partial<Course>>({
    title: "",
    slug: "",
    description: "",
    cover_image_url: "",
    price: 0,
    category: "AI基础",
    difficulty: "初学者",
    instructor_name: "",
    is_published: false,
  })
  const [chapters, setChapters] = useState<Partial<Chapter>[]>([])

  useEffect(() => {
    if (!isNew && courseId) {
      supabase.from("courses").select("*").eq("id", courseId).single().then(({ data }) => {
        if (data) setCourse(data)
      })
      supabase.from("chapters").select("*").eq("course_id", courseId).order("sort_order").then(({ data }) => {
        if (data) setChapters(data)
      })
    }
  }, [courseId, isNew, supabase])

  async function handleSave() {
    setLoading(true)
    try {
      if (isNew) {
        const { data, error } = await supabase
          .from("courses")
          .insert(course)
          .select()
          .single()
        if (error) throw error
        router.push(`/admin/courses/${data.id}`)
      } else {
        const { error } = await supabase
          .from("courses")
          .update(course)
          .eq("id", courseId)
        if (error) throw error
      }
      alert("保存成功！")
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "保存失败")
    } finally {
      setLoading(false)
    }
  }

  async function saveChapter(chapter: Partial<Chapter>) {
    if (chapter.id) {
      await supabase.from("chapters").update(chapter).eq("id", chapter.id)
    } else {
      await supabase.from("chapters").insert({ ...chapter, course_id: courseId })
    }
    // 刷新章节列表
    const { data } = await supabase.from("chapters").select("*").eq("course_id", courseId).order("sort_order")
    if (data) setChapters(data)
  }

  async function deleteChapter(chapterId: string) {
    if (!confirm("确定删除此章节？")) return
    await supabase.from("chapters").delete().eq("id", chapterId)
    setChapters((prev) => prev.filter((ch) => ch.id !== chapterId))
  }

  function updateChapter(index: number, field: string, value: unknown) {
    setChapters((prev) => prev.map((ch, i) => i === index ? { ...ch, [field]: value } : ch))
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> 返回后台
      </Link>

      <h1 className="text-3xl font-bold mb-8">{isNew ? "新建课程" : "编辑课程"}</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>课程信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">标题</label>
            <Input
              value={course.title || ""}
              onChange={(e) => setCourse((p) => ({ ...p, title: e.target.value }))}
              placeholder="课程标题"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Slug (URL)</label>
            <Input
              value={course.slug || ""}
              onChange={(e) => setCourse((p) => ({ ...p, slug: e.target.value }))}
              placeholder="my-course"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">描述</label>
            <textarea
              className="w-full min-h-[100px] rounded-md border bg-transparent px-3 py-2 text-sm"
              value={course.description || ""}
              onChange={(e) => setCourse((p) => ({ ...p, description: e.target.value }))}
              placeholder="课程描述"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">价格（分）</label>
              <Input
                type="number"
                value={course.price || 0}
                onChange={(e) => setCourse((p) => ({ ...p, price: parseInt(e.target.value) || 0 }))}
              />
              <p className="text-xs text-muted-foreground mt-1">0=免费, 9900=¥99</p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">分类</label>
              <select
                className="w-full h-9 rounded-md border bg-transparent px-3 text-sm"
                value={course.category || "AI基础"}
                onChange={(e) => setCourse((p) => ({ ...p, category: e.target.value }))}
              >
                <option value="AI基础">AI基础</option>
                <option value="智能体">智能体</option>
                <option value="工作流">工作流</option>
                <option value="提示词工程">提示词工程</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">难度</label>
              <select
                className="w-full h-9 rounded-md border bg-transparent px-3 text-sm"
                value={course.difficulty || "初学者"}
                onChange={(e) => setCourse((p) => ({ ...p, difficulty: e.target.value as Course["difficulty"] }))}
              >
                <option value="初学者">初学者</option>
                <option value="中级">中级</option>
                <option value="高级">高级</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">讲师</label>
              <Input
                value={course.instructor_name || ""}
                onChange={(e) => setCourse((p) => ({ ...p, instructor_name: e.target.value }))}
                placeholder="讲师姓名"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">封面图 URL</label>
            <Input
              value={course.cover_image_url || ""}
              onChange={(e) => setCourse((p) => ({ ...p, cover_image_url: e.target.value }))}
              placeholder="https://..."
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              checked={course.is_published || false}
              onChange={(e) => setCourse((p) => ({ ...p, is_published: e.target.checked }))}
            />
            <label htmlFor="published" className="text-sm">
              {course.is_published ? <Badge className="bg-green-600 hover:bg-green-600">已发布</Badge> : "草稿"}
            </label>
          </div>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            保存课程
          </Button>
        </CardContent>
      </Card>

      {/* 章节管理 */}
      {!isNew && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>章节管理</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setChapters((prev) => [...prev, {
                title: "新章节",
                description: "",
                video_url: "",
                duration: 0,
                sort_order: prev.length,
                is_free_preview: false,
              }])}
            >
              <Plus className="h-4 w-4 mr-1" /> 添加章节
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {chapters.map((chapter, i) => (
              <div key={chapter.id || i} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">第 {i + 1} 章</span>
                  <div className="flex gap-2">
                    {chapter.id && (
                      <Button variant="ghost" size="sm" onClick={() => saveChapter(chapter)}>
                        保存
                      </Button>
                    )}
                    {chapter.id && (
                      <Button variant="ghost" size="sm" onClick={() => deleteChapter(chapter.id!)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                    {!chapter.id && (
                      <Button variant="ghost" size="sm" onClick={() => saveChapter(chapter)}>
                        <Save className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <Input
                  value={chapter.title || ""}
                  onChange={(e) => updateChapter(i, "title", e.target.value)}
                  placeholder="章节标题"
                />
                <Input
                  value={chapter.description || ""}
                  onChange={(e) => updateChapter(i, "description", e.target.value)}
                  placeholder="章节描述"
                />
                <Input
                  value={chapter.video_url || ""}
                  onChange={(e) => updateChapter(i, "video_url", e.target.value)}
                  placeholder="视频 URL 或 Supabase Storage 路径"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    type="number"
                    value={chapter.duration || 0}
                    onChange={(e) => updateChapter(i, "duration", parseInt(e.target.value) || 0)}
                    placeholder="时长（秒）"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={chapter.is_free_preview || false}
                      onChange={(e) => updateChapter(i, "is_free_preview", e.target.checked)}
                    />
                    <span className="text-sm">免费试看</span>
                  </div>
                </div>
              </div>
            ))}
            {chapters.length === 0 && (
              <p className="text-center text-muted-foreground py-8">暂无章节，点击"添加章节"创建</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
