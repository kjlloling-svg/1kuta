export const programs = [
  { slug: 'bsba-hrdm', label: 'BSBA – HRDM', name: 'Bachelor of Science in Business Administration', major: 'Human Resource Development Management', code: 'HRDM', heroDot: '#F2A65A', icon: 'BriefcaseBusiness', color: '--program-hrdm', tone: 'gold' },
  { slug: 'bsit-computer-technology', label: 'BSIT – Computer Technology', name: 'Bachelor of Science in Industrial Technology', major: 'Computer Technology', code: 'BSIT', heroDot: '#64B5F6', icon: 'Monitor', color: '--program-bsit', tone: 'blue' },
  { slug: 'bsed-social-studies', label: 'BSEd – Social Studies', name: 'Bachelor of Secondary Education', major: 'Social Studies', code: 'SOC', heroCode: 'SOCS', heroDot: '#B39DDB', icon: 'Globe', color: '--program-social', tone: 'maroon' },
  { slug: 'bsed-mathematics', label: 'BSEd – Mathematics', name: 'Bachelor of Secondary Education', major: 'Mathematics', code: 'MATH', heroDot: '#4DD0E1', icon: 'Calculator', color: '--program-math', tone: 'green' },
] as const;
// Programs no longer offered. Their filter links are cleared, and database rows for them are hidden, not deleted.
export const retiredPrograms:ReadonlySet<string>=new Set(['bs-nursing-midwifery','bs-nursing','diploma-midwifery','dit-computer-technology','dit-mechanical-technology']);
export const isRetiredProgram=(slug:string)=>retiredPrograms.has(slug);
export const isCatalogProgram=(slug:string)=>programs.some(p=>p.slug===slug);
export function canonicalProgram(slug:string){return slug;}
export function programFor(slug:string){return programs.find(p=>p.slug===canonicalProgram(slug));}

export type ProgramSlug=typeof programs[number]['slug'];
