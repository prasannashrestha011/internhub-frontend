import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { sessionResponse } from './src/schemas/session';

// Routes requiring authentication
const protectedRoutes = ['/dashboard', '/profile', '/student', '/recruiter', '/admin', '/company', '/jobs', '/applications'];

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
    if (!isProtectedRoute) return NextResponse.next();

    const accessToken = req.cookies.get('access_token')?.value;
    const loginUrl = new URL('/login', req.url);
    if (!accessToken) return NextResponse.redirect(loginUrl);

    try {
        const apiUrl = process.env.API_INTERNAL_URL
            ?? process.env.NEXT_PUBLIC_API_URL
            ?? 'http://localhost:8080/api/v1';
        const response = await fetch(`${apiUrl}/auth/me`, {
            headers: { Authorization: `Bearer ${accessToken}` },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(5000),
        });
        if (response.status === 401 || response.status === 403) {
            return NextResponse.redirect(loginUrl);
        }
        if (!response.ok) throw new Error('Unable to verify your session');
        sessionResponse.parse(await response.json());
    } catch {
        return new NextResponse('Unable to verify your session. Please try again.', {
            status: 503,
            headers: { 'Cache-Control': 'no-store' },
        });
    }

    return NextResponse.next();
}

// Exclude static assets, Next.js internal routes, and images
export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.png$).*)',
    ],
};
