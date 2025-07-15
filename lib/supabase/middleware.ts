import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";
import { UserRole } from "@/lib/types/database";

// Route protection configuration
const ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  '/admin': ['site_admin'],
  '/staff': ['site_admin', 'staff'],
  '/reseller': ['site_admin', 'staff', 'reseller'],
  '/protected': ['site_admin', 'staff', 'reseller'], // General protected area
};

// Routes that require user approval
const APPROVAL_REQUIRED_ROUTES = ['/protected', '/reseller', '/staff', '/admin'];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // If the env vars are not set, skip middleware check
  if (!hasEnvVars) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Get the authenticated user
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Allow public routes
  if (
    pathname === "/" ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/debug")
  ) {
    return supabaseResponse;
  }

  // Redirect unauthenticated users to login
  if (!authUser) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  // Get user data from our custom users table
  const { data: userData, error } = await supabase
    .from('users')
    .select('user_role, status')
    .eq('id', authUser.id)
    .single();

  // If user doesn't exist in our users table, redirect to complete profile
  if (error || !userData) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/complete-profile";
    return NextResponse.redirect(url);
  }

  // Check if user needs approval for protected routes
  const requiresApproval = APPROVAL_REQUIRED_ROUTES.some(route =>
    pathname.startsWith(route)
  );

  if (requiresApproval && userData.status !== 'approved') {
    const url = request.nextUrl.clone();

    if (userData.status === 'pending') {
      url.pathname = "/auth/pending-approval";
    } else if (userData.status === 'rejected') {
      url.pathname = "/auth/rejected";
    } else if (userData.status === 'suspended') {
      url.pathname = "/auth/suspended";
    }

    return NextResponse.redirect(url);
  }

  // Check role-based permissions
  for (const [routePrefix, allowedRoles] of Object.entries(ROUTE_PERMISSIONS)) {
    if (pathname.startsWith(routePrefix)) {
      if (!allowedRoles.includes(userData.user_role)) {
        const url = request.nextUrl.clone();
        url.pathname = "/unauthorized";
        return NextResponse.redirect(url);
      }
      break;
    }
  }

  // Update last login timestamp (fire and forget)
  if (userData.status === 'approved') {
    void supabase
      .from('users')
      .update({
        last_login: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', authUser.id);
  }

  return supabaseResponse;
}
