// One citation rule for every paper, existing or added later: papers published within the past
// five years (including exactly five years ago) can be cited, counted from the publication year and
// the current year in the Philippines. Older papers show HONOR_MESSAGE instead of citation tools.
// A missing or invalid year is not a confirmed older paper, so it keeps the citation tools.
export const CITATION_MAX_AGE_YEARS=5;
export const HONOR_MESSAGE='This paper is honored as part of the research collection of SLSU Gumaca Campus.';
const manilaYear=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Manila',year:'numeric'});
/** The current calendar year in the Philippines (Asia/Manila), whatever the server's own time zone. */
export function philippineYear(now:Date=new Date()){return Number(manilaYear.format(now));}
/** True unless a paper published in `year` is confirmed to be more than five years old today. */
export function isCitable(year:unknown,now:Date=new Date()){
 const published=Number(year),current=philippineYear(now);
 if(year==null||year===''||!Number.isInteger(published)||published<1000||published>current)return true;
 return current-published<=CITATION_MAX_AGE_YEARS;
}
