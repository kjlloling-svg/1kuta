import {BriefcaseBusiness, Calculator, Cpu, Globe, GraduationCap, HeartPulse, Monitor, Wrench} from 'lucide-react';
import {programFor} from '@/lib/programs';

const icons={BriefcaseBusiness, Calculator, Cpu, Globe, HeartPulse, Monitor, Wrench};
export function ProgramBadge({slug,label}:{slug:string;label?:string}){
 const program=programFor(slug);
 const Icon=program?icons[program.icon]:GraduationCap;
 return <span className={'program-badge '+(program?.color.slice(2)||'dept-fallback')} title={program?.label||label}>
   <Icon size={16} aria-hidden="true"/>{program?.code||label||'Program'}
 </span>;
}
