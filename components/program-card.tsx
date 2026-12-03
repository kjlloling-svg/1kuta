import {ProgramBadge} from './program-badge';
import type {CSSProperties} from 'react';
import {ArrowUpRight} from 'lucide-react';
import Link from './native-link';
import {departmentAccentFor} from '@/lib/departments';
import {programIdentity} from './program-art';
export type ProgramCardData={slug:string;name:string;major:string|null;count:number|null};
/** A program on the Programs page: badge, major, degree, what it studies, and its verified paper count. */
export function ProgramCard({program}:{program:ProgramCardData}){
 const accent=departmentAccentFor(program.slug),{Art,discipline,learn}=programIdentity(program.slug);
 const heading=program.major||discipline;
 const style={'--program-accent':`var(${accent.accentToken})`,'--program-tint':`var(${accent.tintToken})`,'--program-edge':`var(${accent.borderToken})`,'--program-text':`var(${accent.textToken})`} as CSSProperties;
 const count=program.count===null?'Paper count unavailable':program.count===0?'No papers yet':`${program.count} ${program.count===1?'paper':'papers'} in the archive`;
 return <Link href={`/research-papers?program=${encodeURIComponent(program.slug)}`} className="program-showcase-card" data-program={program.slug} style={style}>
  <div className="program-art-stage"><Art/></div>
  <div className="program-card-copy"><ProgramBadge slug={program.slug}/><h2 title={heading}>{heading}</h2><p className="program-degree">{program.name}</p><p className="program-learn">{learn}</p></div>
  <div className="program-card-footer"><span className="program-count">{count}</span><span className="program-explore">Explore papers <ArrowUpRight size={14} aria-hidden="true"/></span></div>
 </Link>;
}
