// Short-lived, per-server cache for public archive reads (newest papers, collection counts).
// Record changes clear it on the server that made them; other servers refresh within the TTL.
const entries=new Map<string,{at:number;value:Promise<unknown>}>();
export const ARCHIVE_CACHE_MS=60_000;
export function cachedRead<T>(key:string,load:()=>Promise<T>,ttl=ARCHIVE_CACHE_MS):Promise<T>{
  const hit=entries.get(key),now=Date.now();
  if(hit&&now-hit.at<ttl)return hit.value as Promise<T>;
  const value=load();
  entries.set(key,{at:now,value});
  // A failed read is never reused.
  value.catch(()=>{if(entries.get(key)?.value===value)entries.delete(key);});
  return value;
}
export function clearArchiveCache(){entries.clear();}
