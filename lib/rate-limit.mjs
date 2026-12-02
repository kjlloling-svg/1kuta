import {runtimeDatabase as db} from './runtime-database.mjs';
import {digest} from './school-session.mjs';
export async function limited(key,limit,windowSeconds=900){
 const now=Math.floor(Date.now()/1000);
 const row=await db.prepare(`INSERT INTO login_attempts (key,count,window_start) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET
 count=CASE WHEN excluded.window_start-login_attempts.window_start>=? THEN 1 ELSE MIN(login_attempts.count+1,?) END,
 window_start=CASE WHEN excluded.window_start-login_attempts.window_start>=? THEN excluded.window_start ELSE login_attempts.window_start END RETURNING count`)
 .bind(digest(key),now,windowSeconds,limit+1,windowSeconds).first();
 return !row||row.count>limit;
}

const localCounts=new Map();
/** Per-server fixed-window counter with no database round trip; used for page views. */
export function limitedLocally(key,limit,windowSeconds=60){
 const now=Date.now(),windowMs=windowSeconds*1000,entry=localCounts.get(key);
 if(!entry||now-entry.start>=windowMs){
  if(localCounts.size>=5000)for(const [k,v] of localCounts)if(now-v.start>=windowMs)localCounts.delete(k);
  localCounts.set(key,{start:now,count:1});
  return false;
 }
 entry.count=Math.min(entry.count+1,limit+1);
 return entry.count>limit;
}
