import {LockKeyhole} from 'lucide-react';
export function LockedResearch({slug,citable=true}:{slug:string;citable?:boolean}){
 const paper='/research-papers/'+encodeURIComponent(slug);
 return <section className="locked-research" aria-label="Sign in to access research">
  <p>{citable?'Sign in with your SLSU account to read the abstract or cite this paper.':'Sign in with your SLSU account to read the abstract.'}</p>
  <div className="card-actions">
   <a className="button button-outline" href={'/login?return_to='+encodeURIComponent(paper+'#abstract')}><LockKeyhole size={16} aria-hidden="true"/>Sign in to read abstract</a>
   {citable&&<a className="button button-outline" href={'/login?return_to='+encodeURIComponent(paper+'#cite')}><LockKeyhole size={16} aria-hidden="true"/>Sign in to cite</a>}
  </div>
 </section>;
}
