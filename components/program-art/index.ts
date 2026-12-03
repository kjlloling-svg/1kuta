import BusinessArt from './bsba-hrdm';
import ComputingArt from './bsit-computer-technology';
import SocialArt from './bsed-social-studies';
import MathsArt from './bsed-mathematics';
import AcademicArt from './fallback';
const identities={
 'bsba-hrdm':{Art:BusinessArt,discipline:'Human Resource Development Management',learn:'People, workplaces, and organizations.'},
 'bsit-computer-technology':{Art:ComputingArt,discipline:'Computer Technology',learn:'Code, circuits, and connected systems.'},
 'bsed-social-studies':{Art:SocialArt,discipline:'Social Studies',learn:'History, geography, and civic life.'},
 'bsed-mathematics':{Art:MathsArt,discipline:'Mathematics',learn:'Patterns, proofs, and problem-solving.'},
};
export function programIdentity(slug:string){return Object.hasOwn(identities,slug)?identities[slug as keyof typeof identities]:{Art:AcademicArt,discipline:'Academic program',learn:'Explore this program’s research.'};}
