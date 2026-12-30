import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

async function isAdmin(token: string | undefined) {
    const secret = process.env.JWT_SECRET;
    if (!token || !secret) return false;
    try {
        await jwtVerify(token, new TextEncoder().encode(secret), { algorithms: ['HS256'] });
        return true;
    } catch {
        return false;
    }
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // The public contact form only needs to send messages
    if (pathname === '/api/contact' && request.method === 'POST') {
        return NextResponse.next();
    }

    const authenticated = await isAdmin(request.cookies.get('admin_token')?.value);

    if (pathname === '/admin/login') {
        if (authenticated) {
            return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        }
        return NextResponse.next();
    }

    if (!authenticated) {
        if (pathname.startsWith('/api')) {
            return NextResponse.json({ error: 'غير مصرح' }, { status: 401 });
        }
        return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*', '/api/admin/members/:path*', '/api/contact', '/api/files/:path*'],
};
