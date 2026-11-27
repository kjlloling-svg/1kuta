import {programs, type ProgramSlug} from './programs.ts';
type DepartmentAccent={className:string;textToken:string;tintToken:string;borderToken:string;accentToken:string};
export const departmentAccents=Object.fromEntries(programs.map(program=>[program.slug,{
 className:program.color.slice(2), textToken:program.color, tintToken:program.color+'-surface',
 borderToken:program.color, accentToken:program.color
}])) as Record<ProgramSlug,DepartmentAccent>;
const fallback:DepartmentAccent={className:'dept-fallback',textToken:'--muted',tintToken:'--soft',borderToken:'--line',accentToken:'--line'};
export function departmentAccentFor(slug:string):DepartmentAccent{return Object.hasOwn(departmentAccents,slug)?departmentAccents[slug as ProgramSlug]:fallback;}
