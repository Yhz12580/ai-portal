import Link from "next/link"
import { Brain } from "lucide-react"

/** 页脚 */
export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 font-bold text-lg mb-3">
              <Brain className="h-5 w-5 text-primary" />
              <span>AI 实战学院</span>
            </div>
            <p className="text-sm text-muted-foreground">
              专注 AI 实战教育，从 OpenClaw 到扣子工作流，助你掌握核心技能。
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">课程</h4>
            <div className="space-y-2">
              <Link href="/courses?category=AI基础" className="block text-sm text-muted-foreground hover:text-foreground">AI 基础</Link>
              <Link href="/courses?category=智能体" className="block text-sm text-muted-foreground hover:text-foreground">智能体搭建</Link>
              <Link href="/courses?category=工作流" className="block text-sm text-muted-foreground hover:text-foreground">工作流自动化</Link>
              <Link href="/courses?category=提示词工程" className="block text-sm text-muted-foreground hover:text-foreground">提示词工程</Link>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">关于</h4>
            <div className="space-y-2">
              <span className="block text-sm text-muted-foreground">关于我们</span>
              <span className="block text-sm text-muted-foreground">讲师团队</span>
              <span className="block text-sm text-muted-foreground">联系方式</span>
            </div>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-sm">关注我们</h4>
            <div className="space-y-2">
              <span className="block text-sm text-muted-foreground">微信公众号</span>
              <span className="block text-sm text-muted-foreground">Twitter / X</span>
              <span className="block text-sm text-muted-foreground">YouTube</span>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
          © 2026 AI 实战学院. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
