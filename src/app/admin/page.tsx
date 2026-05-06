import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient, createAdminClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/utils"
import { Plus, Edit, Eye, EyeOff, BookOpen, ShoppingCart, Users } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "后台管理",
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect("/auth")

  // 检查管理员权限
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single()

  if (profile?.role !== "admin") redirect("/")

  const admin = createAdminClient()

  // 获取所有课程
  const { data: courses } = await admin
    .from("courses")
    .select("*")
    .order("created_at", { ascending: false })

  // 获取购买统计
  const { data: purchases } = await admin
    .from("purchases")
    .select("id, amount, status")
    .eq("status", "completed")

  // 获取用户总数
  const { count: userCount } = await admin
    .from("profiles")
    .select("*", { count: "exact", head: true })

  const totalRevenue = purchases?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold">后台管理</h1>
        <Link href="/admin/courses/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            新建课程
          </Button>
        </Link>
      </div>

      {/* 统计概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Card>
          <CardContent className="p-4 text-center">
            <BookOpen className="h-6 w-6 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">{courses?.length || 0}</div>
            <div className="text-xs text-muted-foreground">课程总数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <ShoppingCart className="h-6 w-6 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{purchases?.length || 0}</div>
            <div className="text-xs text-muted-foreground">购买次数</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-6 w-6 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold">{userCount || 0}</div>
            <div className="text-xs text-muted-foreground">注册用户</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
            <div className="text-xs text-muted-foreground">总收入</div>
          </CardContent>
        </Card>
      </div>

      {/* 课程管理 */}
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-xl">课程管理</CardTitle>
      </CardHeader>
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">课程</th>
                <th className="text-left p-4">分类</th>
                <th className="text-left p-4">价格</th>
                <th className="text-left p-4">状态</th>
                <th className="text-right p-4">操作</th>
              </tr>
            </thead>
            <tbody>
              {courses?.map((course) => (
                <tr key={course.id} className="border-b hover:bg-muted/50">
                  <td className="p-4">
                    <div className="font-medium">{course.title}</div>
                    <div className="text-xs text-muted-foreground">{course.slug}</div>
                  </td>
                  <td className="p-4">
                    <Badge variant="outline">{course.category}</Badge>
                  </td>
                  <td className="p-4">{formatPrice(course.price)}</td>
                  <td className="p-4">
                    {course.is_published ? (
                      <Badge className="bg-green-600 hover:bg-green-600">
                        <Eye className="h-3 w-3 mr-1" /> 已发布
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <EyeOff className="h-3 w-3 mr-1" /> 草稿
                      </Badge>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <Link href={`/admin/courses/${course.id}`}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {(!courses || courses.length === 0) && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    暂无课程，点击上方"新建课程"创建
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}
