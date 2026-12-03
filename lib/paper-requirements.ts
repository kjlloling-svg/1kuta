/** Details a paper needs before it can be published as Verified. Labels match the admin form exactly. Shared by the form and the server. */
export const VERIFIED_REQUIREMENTS=[
 {field:'title',label:'Title'},
 {field:'authors',label:'Authors'},
 {field:'program_id',label:'Program'},
 {field:'year',label:'Year'},
 {field:'abstract',label:'Abstract'},
] as const;
export type RequiredField=typeof VERIFIED_REQUIREMENTS[number]['field'];
/** Fields every record needs, including pending drafts. */
export const RECORD_REQUIREMENTS:readonly RequiredField[]=['title','authors','program_id','year'];
export const INCOMPLETE_PAPER_MESSAGE='Complete the required details before publishing';
const filled=(value:unknown)=>Array.isArray(value)?value.length>0:typeof value==='number'?Number.isFinite(value)&&value>0:typeof value==='string'&&value.trim().length>0;
/** Required fields that are empty or whitespace-only, in form order. */
export function missingForVerified(values:Partial<Record<RequiredField,unknown>>):RequiredField[]{
 return VERIFIED_REQUIREMENTS.filter(({field})=>!filled(values[field])).map(({field})=>field);
}
export const requirementLabel=(field:RequiredField)=>VERIFIED_REQUIREMENTS.find(r=>r.field===field)!.label;
/** Publishing applies to a new record saved as Verified or a pending record promoted to Verified. */
export const isPublishing=(status:string,previous?:string|null)=>status==='verified'&&previous!=='verified'&&previous!=='demo';
export class IncompletePaperError extends Error {
 readonly missing:RequiredField[];
 constructor(missing:RequiredField[]){super(INCOMPLETE_PAPER_MESSAGE);this.missing=missing;}
}
