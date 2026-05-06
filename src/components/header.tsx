"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Menu, X, Brain, User, LogOut } from "lucide-react"
import { useAuth } from "@/components/auth-provider"

/** 顶部导航栏 */
export function Header() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Brain className="h-6 w-6 text-primary" />
          <span>AI 实战学院</span>
        </Link>

        {/* 桌面导航 */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/courses" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            全部课程
          </Link>
          {user && (
            <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              我的学习
            </Link>
          )}
        </nav>

        {/* 桌面操作 */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
                <User className="h-4 w-4" />
                {user.email?.split("@")[0]}
              </Link>
              <Button variant="ghost" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Link href="/auth"><Button variant="ghost" size="sm">登录</Button></Link>
              <Link href="/auth?mode=signup"><Button size="sm">免费注册</Button></Link>
            </>
          )}
        </div>

        {/* 移动端菜单按钮 */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* 移动端菜单 */}
      {open && (
        <div className="md:hidden border-t bg-background p-4 space-y-3">
          <Link href="/courses" className="block py-2 text-sm" onClick={() => setOpen(false)}>全部课程</Link>
          {user && <Link href="/dashboard" className="block py-2 text-sm" onClick={() => setOpen(false)}>我的学习</Link>}
          <hr className="border-border" />
          {user ? (
            <Button variant="outline" className="w-full" onClick={() => { signOut(); setOpen(false) }}>退出登录</Button>
          ) : (
            <Link href="/auth" onClick={() => setOpen(false)}>
              <Button className="w-full">登录 / 注册</Button>
            </Link>
          )}
        </div>
      )}
    </header>
  )
}
