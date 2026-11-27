import {LockKeyhole} from 'lucide-react';
export function LockedResearch({slug}:{slug:string}){
 const paper='/research-papers/'+encodeURIComponent(slug);
 return <section className="locked-research" aria-label="Sign in to access research">
  <p>Sign in with your SLSU account to read the abstract or cite this paper.</p>
  <div className="card-actions">
   <a className="button button-outline" href={'/login?return_to='+encodeURIComponent(paper+'#abstract')}><LockKeyhole size={16} aria-hidden="true"/>Sign in to read abstract</a>
   <a className="button button-outline" href={'/login?return_to='+encodeURIComponent(paper+'#cite')}><LockKeyhole size={16} aria-hidden="true"/>Sign in to cite</a>
  </div>
 </section>;
}
