import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers'
import { parseSetCookie } from 'cookie';
import { checkSession } from './lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken')?.value;
  const refreshToken = cookieStore.get('refreshToken')?.value;

  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));
  const isPrivateRoute = privateRoutes.some((route) => pathname.startsWith(route));

  if (!accessToken) {
    if (refreshToken) {
      // Якщо accessToken відсутній, але є refreshToken — потрібно перевірити сесію навіть для публічного маршруту,
      // адже сесія може залишатися активною, і тоді потрібно заборонити доступ до публічного маршруту.
      const data = await checkSession();
      const setCookie = data.headers['set-cookie'];

      if (setCookie) {
        const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
        for (const cookieStr of cookieArray) {
          const { name, value, ...parsedOptions } = parseSetCookie(cookieStr);

          if (value) {
            cookieStore.set(name, value, {
              ...(parsedOptions.path && { path: parsedOptions.path }),
              ...(parsedOptions.expires && { expires: parsedOptions.expires }),
              ...(parsedOptions.maxAge !== undefined && { maxAge: parsedOptions.maxAge }),
              ...(parsedOptions.domain && { domain: parsedOptions.domain }),
              ...(parsedOptions.secure !== undefined && { secure: parsedOptions.secure }),
              ...(parsedOptions.httpOnly !== undefined && { httpOnly: parsedOptions.httpOnly }),
              ...(parsedOptions.sameSite && { sameSite: parsedOptions.sameSite }),
              ...(parsedOptions.partitioned !== undefined && { partitioned: parsedOptions.partitioned }),
              path: parsedOptions.path ?? '/',
            });
          }
        }
      }

      if (data.status >= 200 && data.status < 300) {
        // Якщо сесія все ще активна, публічний маршрут веде у профіль.
        if (isPublicRoute) {
          return NextResponse.redirect(new URL('/profile', request.url), {
            headers: {
              Cookie: cookieStore.toString(),
            },
          });
        }
        if (isPrivateRoute) {
          return NextResponse.next({
            headers: {
              Cookie: cookieStore.toString(),
            },
          });
        }
      }
    }
    // Якщо refreshToken або сесії немає:
    // публічний маршрут — дозволяємо доступ
    if (isPublicRoute) {
      return NextResponse.next();
    }

    // приватний маршрут — редірект на сторінку входу
    if (isPrivateRoute) {
      return NextResponse.redirect(new URL('/sign-in', request.url));
    }
  }

  // Якщо accessToken існує:
  // публічний маршрут — виконуємо редірект у профіль
  if (isPublicRoute) {
    return NextResponse.redirect(new URL('/profile', request.url));
  }
  // приватний маршрут — дозволяємо доступ
  if (isPrivateRoute) {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/profile/:path*', '/notes/:path*', '/sign-in', '/sign-up'],
};

