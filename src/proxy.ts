import { NextResponse, type NextRequest } from 'next/server';

// 사이트 점검 모드: 모든 글·목록·사이트맵·API를 닫고 점검 안내만 보여 준다.
// 데이터(Firestore)는 그대로 둔다. 다시 열 때는 이 파일을 추가한 커밋을 되돌린다.

// 검색엔진·광고 소유 확인 파일만 그대로 응답한다.
const OPEN_PATHS = /^\/(favicon\.ico|ads\.txt|naver[0-9a-f]+\.html|google[0-9a-f]+\.html|[0-9a-f]{32}\.txt)$/;

const PAGE = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>사이트 점검 중</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;background:#f8fafc;color:#0f172a;text-align:center;padding:24px}
h1{font-size:22px;margin:0 0 12px}
p{margin:4px 0;color:#475569;line-height:1.6}
</style>
</head>
<body>
<main>
<h1>사이트 점검 중입니다</h1>
<p>서비스 점검을 위해 사이트 이용을 잠시 중단합니다.</p>
<p lang="en">This site is temporarily unavailable for maintenance.</p>
</main>
</body>
</html>`;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (OPEN_PATHS.test(pathname)) return NextResponse.next();
  // 크롤러가 점검 응답(503)을 읽을 수 있게 robots.txt는 열어 둔다. 사이트맵은 알리지 않는다.
  if (pathname === '/robots.txt') {
    return new NextResponse('User-agent: *\nAllow: /\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  return new NextResponse(PAGE, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '86400',
      'X-Robots-Tag': 'noindex',
    },
  });
}
