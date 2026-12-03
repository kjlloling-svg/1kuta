// One citation rule for every paper, existing or added later: a paper can be cited once it is
// at least five years old, counted from its publication year and the current year in the Philippines.
// Younger papers, and papers without a valid year, show HONOR_MESSAGE instead of citation tools.
export const CITATION_MIN_AGE_YEARS=5;
export const HONOR_MESSAGE='This paper is honored as part of the research collection of SLSU Gumaca Campus.';
const manilaYear=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Manila',year:'numeric'});
/** The current calendar year in the Philippines (Asia/Manila), whatever the server's own time zone. */
export function philippineYear(now:Date=new Date()){return Number(manilaYear.format(now));}
/** True when a paper published in `year` is at least five years old today. */
export function isCitable(year:unknown,now:Date=new Date()){
 const published=Number(year),current=philippineYear(now);
 if(!Number.isInteger(published)||published<1000||published>current)return false;
 return current-published>=CITATION_MIN_AGE_YEARS;
}
