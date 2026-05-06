/** 课程数据类型 */
export interface Course {
  id: string
  title: string
  slug: string
  description: string | null
  cover_image_url: string | null
  price: number
  category: string
  difficulty: "初学者" | "中级" | "高级"
  instructor_name: string | null
  is_published: boolean
  resource_type: string
  created_at: string
}

/** 章节数据类型 */
export interface Chapter {
  id: string
  course_id: string
  title: string
  description: string | null
  video_url: string | null
  duration: number
  sort_order: number
  is_free_preview: boolean
}

/** 购买记录类型 */
export interface Purchase {
  id: string
  user_id: string
  course_id: string
  stripe_session_id: string | null
  amount: number
  status: "completed" | "refunded"
  purchased_at: string
}

/** 用户资料类型 */
export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: "student" | "creator" | "admin"
  created_at: string
}

/** 学习进度类型 */
export interface UserProgress {
  id: string
  user_id: string
  chapter_id: string
  completed: boolean
  completed_at: string | null
}

/** 带章节的课程详情 */
export interface CourseWithChapters extends Course {
  chapters: Chapter[]
}
