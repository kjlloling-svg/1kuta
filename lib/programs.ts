export const programs = [
  { slug: 'bsba-hrdm', label: 'BSBA – HRDM', name: 'Bachelor of Science in Business Administration', major: 'Human Resource Development Management', code: 'HRDM', heroDot: '#F2A65A', icon: 'BriefcaseBusiness', color: '--program-hrdm', tone: 'gold' },
  { slug: 'bs-nursing-midwifery', label: 'BS Nursing / Diploma in Midwifery', name: 'BS Nursing / Diploma in Midwifery', major: null, code: 'NURS', heroDot: '#F48FB1', icon: 'HeartPulse', color: '--program-nurs', tone: 'rose' },
  { slug: 'bsit-computer-technology', label: 'BSIT – Computer Technology', name: 'Bachelor of Science in Industrial Technology', major: 'Computer Technology', code: 'BSIT', heroDot: '#64B5F6', icon: 'Monitor', color: '--program-bsit', tone: 'blue' },
  { slug: 'bsed-social-studies', label: 'BSEd – Social Studies', name: 'Bachelor of Secondary Education', major: 'Social Studies', code: 'SOC', heroCode: 'SOCS', heroDot: '#B39DDB', icon: 'Globe', color: '--program-social', tone: 'maroon' },
  { slug: 'bsed-mathematics', label: 'BSEd – Mathematics', name: 'Bachelor of Secondary Education', major: 'Mathematics', code: 'MATH', heroDot: '#4DD0E1', icon: 'Calculator', color: '--program-math', tone: 'green' },
  { slug: 'dit-computer-technology', label: 'DIT – Computer Technology', name: 'Diploma in Technology', major: 'Computer Technology', code: 'CPT', heroDot: '#E6CF6B', icon: 'Cpu', color: '--program-cpt', tone: 'blue' },
  { slug: 'dit-mechanical-technology', label: 'DIT – Mechanical Technology', name: 'Diploma in Technology', major: 'Mechanical Technology', code: 'MECH', heroDot: '#A7B4C2', icon: 'Wrench', color: '--program-mech', tone: 'blue' },
] as const;
export function canonicalProgram(slug:string){return ['bs-nursing','diploma-midwifery'].includes(slug)?'bs-nursing-midwifery':slug;}
export function programFor(slug:string){return programs.find(p=>p.slug===canonicalProgram(slug));}

export type ProgramSlug=typeof programs[number]['slug'];
