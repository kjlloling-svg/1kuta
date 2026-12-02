import type {NextConfig} from 'next';
// Fixed 44px campus mark emits only 44px/88px density candidates, not viewport widths.
// Public photos and fonts keep their names when replaced, so browsers keep them for a week
// and refresh them in the background after that, instead of re-checking on every visit.
const publicFileCache='public, max-age=604800, stale-while-revalidate=86400';
const nextConfig:NextConfig={
 images:{imageSizes:[44,88,192]},
 async headers(){return ['/assets/:path*','/images/:path*','/brand/:path*'].map(source=>({source,headers:[{key:'Cache-Control',value:publicFileCache}]}));},
};
export default nextConfig;
