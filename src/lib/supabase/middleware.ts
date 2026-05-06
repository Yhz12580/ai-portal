import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Supabase Auth 中间件
 * - 自动刷新 session
 * - 保护需要登录的路由
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // 不要在静态资源或 auth 回调上做重定向
  if (
    !request.nextUrl.pathname.startsWith("/login") &&
    !request.nextUrl.pathname.startsWith("/auth")
  ) {
    const { data: { user } } = await supabase.auth.getUser()

    // 受保护路由：未登录则跳转到 /auth
    const protectedPaths = ["/dashboard", "/admin", "/courses/*/learn"]
    const isProtected = protectedPaths.some(path => {
      if (path.includes("*")) {
        const basePath = path.replace("/*", "")
        return request.nextUrl.pathname.startsWith(basePath) &&
               request.nextUrl.pathname.includes("/learn")
      }
      return request.nextUrl.pathname.startsWith(path)
    })

    if (isProtected && !user) {
      const url = request.nextUrl.clone()
      url.pathname = "/auth"
      url.searchParams.set("redirectTo", request.nextUrl.pathname)
      return NextResponse.redirect(url)
    }

    // 管理员路由检查
    if (request.nextUrl.pathname.startsWith("/admin") && user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()

      if (profile?.role !== "admin") {
        return NextResponse.redirect(new URL("/", request.url))
      }
    }
  }

  return supabaseResponse
}
