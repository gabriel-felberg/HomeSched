import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isApi = request.nextUrl.pathname.startsWith("/api/");
  const isHealth = request.nextUrl.pathname === "/api/health";
  const isPublicPage = request.nextUrl.pathname === "/" || request.nextUrl.pathname === "/login" || request.nextUrl.pathname === "/cadastro" || request.nextUrl.pathname === "/login/forgot-password" || request.nextUrl.pathname.startsWith("/auth/");
  if (!url || !key) {
    if (isApi && !isHealth) {
      return NextResponse.json({ error: "Autenticação Supabase não configurada." }, { status: 503 });
    }
    if (!isApi && !isPublicPage) {
      return NextResponse.redirect(new URL("/login?setup=1", request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const user = !error && typeof claims?.sub === "string" ? claims : null;
  if (!user && isApi && !isHealth) return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });
  if (!user && !isHealth && !isPublicPage) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }
  if (user && request.nextUrl.pathname === "/login") return NextResponse.redirect(new URL("/painel", request.url));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]
};
