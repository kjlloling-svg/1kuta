import Link from './native-link';
import {ProgramBadge} from './program-badge';
import {programs} from '@/lib/programs';

export function ProgramGrid(){
 return <section className="section program-index" aria-labelledby="program-index-title"><div className="wrap">
  <div className="section-heading"><h2 id="program-index-title">Browse by program</h2></div>
  <ul>{programs.map(program=><li key={program.slug}><Link href={'/research-papers?program='+program.slug}>
   <ProgramBadge slug={program.slug}/><span>{program.label}</span>
  </Link></li>)}</ul>
 </div></section>;
}
