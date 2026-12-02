import {NextRequest,NextResponse} from 'next/server';
import {sessionUser,SESSION_COOKIE} from './lib/school-session.mjs';
import {limited,limitedLocally} from './lib/rate-limit.mjs';
import {clientIp} from './lib/client-ip.mjs';
const authPaths=new Set(['/api/auth/account','/api/auth/logout','/api/auth/me']);
export async function proxy(request:NextRequest){
 const path=request.nextUrl.pathname;
 // Only public asset namespaces bypass auth/rate limits; dotted page/API paths do not.
 if((request.method==='GET'||request.method==='HEAD')&&/^\/(?:images|fonts)\/.+\.(?:avif|gif|ico|jpe?g|png|svg|webp|woff2?|ttf|otf)$/i.test(path))return NextResponse.next();
 if(['/googlec3ee602b242e4012.html','/robots.txt','/sitemap.xml'].includes(path))return NextResponse.next();
 if(authPaths.has(path)||(path.startsWith('/_next/static/')||path==='/_next/image')||path.startsWith('/assets/')||['/favicon.ico','/icon.png','/apple-icon.png','/file.svg','/window.svg','/globe.svg'].includes(path))return NextResponse.next();
 try{
  const user=await sessionUser(request.cookies.get(SESSION_COOKIE)?.value);
  if(!user&&path!=='/login'&&path!=='/register'){
   // Page views are counted in this server's memory, so a visit needs no database round trip.
   // API and other requests also use the shared Turso/SQLite counter across serverless instances.
   const browseKey='public-browse:'+clientIp(request);
   const page=(request.method==='GET'||request.method==='HEAD')&&!path.startsWith('/api/');
   const overLocal=limitedLocally(browseKey,120,60);
   if(page?overLocal:await limited(browseKey,120,60)){
    console.info(JSON.stringify({event:'public_access_denied',timestamp:new Date().toISOString(),ip:clientIp(request),endpoint:path,reason:'rate_limited'}));
    return NextResponse.json({error:'Too many requests. Please wait a minute.',type:'rate_limited'},{status:429,headers:{'Cache-Control':'no-store','Retry-After':'60'}});
   }
   const publicApi=request.method==='GET'&&(/^\/api\/(?:papers(?:\/[^/]+)?|programs|keywords|stats|year-counts)$/.test(path)||/^\/api\/papers\/[^/]+\/citation$/.test(path)||/^\/api\/research-papers\/[^/]+\/abstract$/.test(path));
   // Abstract/citation endpoints enforce their own required 403 response and audit log.
   if(path.startsWith('/api/')&&!publicApi)return NextResponse.json({error:'Sign in with your SLSU account.'},{status:401,headers:{'Cache-Control':'no-store'}});
   if(path==='/admin'||path.startsWith('/admin/')){
    const target=new URL('/login',request.url);target.searchParams.set('return_to',path+request.nextUrl.search);
    if(request.cookies.has(SESSION_COOKIE))target.searchParams.set('reason','session_expired');
    const response=NextResponse.redirect(target);response.headers.set('Cache-Control','no-store');return response;
   }
  }
  const response=NextResponse.next();response.headers.set('Cache-Control','private, no-store');return response;
 }catch{return NextResponse.json({error:'Unable to load the archive. Please try again.'},{status:503,headers:{'Cache-Control':'no-store'}});}
}
// Hashed build files and public photos, fonts and icons are served straight from the CDN without
// starting the proxy. Everything else, including dotted page and API paths, still passes through it.
export const config={matcher:['/((?!_next/static/|_next/image|assets/|images/|fonts/|brand/|favicon\.ico$|icon\.png$|apple-icon\.png$).*)']};
