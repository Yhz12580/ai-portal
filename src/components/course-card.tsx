import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatPrice, formatDuration, difficultyColor } from "@/lib/utils"
import { Clock, BookOpen, Play } from "lucide-react"
import type { Course } from "@/lib/types"

interface CourseCardProps {
  course: Course
  chapterCount?: number
  totalDuration?: number
  isPurchased?: boolean
}

/** 课程卡片组件 */
export function CourseCard({ course, chapterCount = 0, totalDuration = 0, isPurchased = false }: CourseCardProps) {
  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <Link href={`/courses/${course.slug}`}>
        <div className="relative aspect-video overflow-hidden">
          {course.cover_image_url ? (
            <Image
              src={course.cover_image_url}
              alt={course.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-primary/40" />
            </div>
          )}
          {course.price === 0 && (
            <Badge className="absolute top-3 left-3 bg-green-600 hover:bg-green-600">免费</Badge>
          )}
          {isPurchased && (
            <Badge className="absolute top-3 left-3 bg-blue-600 hover:bg-blue-600">已购</Badge>
          )}
        </div>
      </Link>

      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="outline" className={difficultyColor[course.difficulty]}>
            {course.difficulty}
          </Badge>
          <span className="text-xs text-muted-foreground">{course.category}</span>
        </div>

        <Link href={`/courses/${course.slug}`}>
          <h3 className="font-semibold mb-2 line-clamp-2 hover:text-primary transition-colors">
            {course.title}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {course.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            {chapterCount} 章节
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(totalDuration)}
          </span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <span className="font-bold text-lg">
            {isPurchased ? (
              <span className="text-blue-500 flex items-center gap-1">
                <Play className="h-4 w-4" />
                继续学习
              </span>
            ) : (
              <span className={course.price === 0 ? "text-green-500" : "text-primary"}>
                {formatPrice(course.price)}
              </span>
            )}
          </span>
          {course.instructor_name && (
            <span className="text-xs text-muted-foreground">{course.instructor_name}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
