import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/components/auth-provider"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: {
    default: "AI 实战学院 — 掌握 AI 核心技能",
    template: "%s | AI 实战学院",
  },
  description:
    "系统化的 AI 实战课程：OpenClaw 部署、扣子智能体工作流、大模型微调与应用开发。从零基础到项目实战。",
  keywords: ["AI课程", "OpenClaw", "扣子", "Coze", "智能体", "工作流", "大模型"],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  )
}
