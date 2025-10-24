import { NextRequest, NextResponse } from 'next/server';
import { Pages, UserRoles } from '@common/enum';

export async function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;
    const isPublicPath = path === Pages.LOGIN || path.startsWith(Pages.FORGOT_PASSWORD);
    const refreshToken = request.cookies.get('refresh_token')?.value;
    const accessToken = request.cookies.get('access_token')?.value;
    const isLoggedIn = refreshToken && accessToken;
    let userRole = 'employee';
    const host = request.headers.get('host');
    const isLocalhost = host?.includes('localhost');
    const newCom = isLocalhost ? null : host?.split('.')?.[0];

    if (path.startsWith('/api/health')) {
        return NextResponse.next();
    }

    if (!isPublicPath && !isLoggedIn) {
        const loginUrl = new URL(Pages.LOGIN, request.nextUrl.origin);
        return NextResponse.redirect(loginUrl);
    }

    if (isLoggedIn && !isPublicPath) {
        try {
            let url = '';

            if (newCom) {
                url = `${process.env.PROTOCOL}://api.${newCom}.${process.env.DOMAIN}${process.env.BASE_PATH}/me/`;
            } else {
                url = `${process.env.PROTOCOL}://${process.env.DOMAIN}${process.env.BASE_PATH}/me/`;
            }

            const response = await fetch(url, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });

            const data = await response.json();
            userRole = data?.user_role;
        } catch (e) {
            console.error('Error fetching user role:', e);
        }
    }

    // if (isPublicPath && isLoggedIn) {
    //     const feedRedirectUrl = new URL(Pages.FEED, request.nextUrl.origin);
    //     return NextResponse.redirect(feedRedirectUrl);
    // }

    if (path === Pages.ROOT) {
        const feedRedirectUrl = new URL(Pages.FEED, request.nextUrl.origin);
        return NextResponse.redirect(feedRedirectUrl);
    }

    if (userRole === UserRoles.EMPLOYEE) {
        let isAllowed = true;
        if (path.startsWith('/culture') || path.startsWith('/organisation')) {
            isAllowed = false;
        } else if (path.startsWith('/rewards')) {
            if (
                path === '/rewards/badges' ||
                path === '/rewards/catalog' ||
                path === '/rewards/transactions'
            ) {
                isAllowed = false;
            }
        }
        if (!isAllowed) {
            return NextResponse.rewrite(new URL('/404', request.url));
        }
        return NextResponse.next();
    } else if (userRole === UserRoles.DEPARTMENT_LEAD) {
        if (path.startsWith('/organisation')) {
            return NextResponse.rewrite(new URL('/404', request.url));
        }
        if (path === Pages.CULTURE_OVERVIEW) {
            return NextResponse.redirect(new URL(Pages.CULTURE_RECEIVED_REQUEST, request.url));
        }
        return NextResponse.next();
    } else if (userRole === UserRoles.TEAM_LEAD) {
        if (path.startsWith('/organisation')) {
            return NextResponse.rewrite(new URL('/404', request.url));
        }
        if (path === Pages.CULTURE_OVERVIEW) {
            return NextResponse.redirect(new URL(Pages.CULTURE_CREATE_TEAM_REQUEST, request.url));
        }
        return NextResponse.next();
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next|api/auth).*)(.+)', '/'],
};
