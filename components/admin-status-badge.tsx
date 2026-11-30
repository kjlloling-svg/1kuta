import {BadgeCheck,Clock} from 'lucide-react';
export type StatusBadgeProps={status:string};
export function StatusBadge({status}:StatusBadgeProps){
 const kind=status==='pending'||status==='verified'?status:'demo';
 const Icon=kind==='pending'?Clock:kind==='verified'?BadgeCheck:null;
 return <span className={`admin-status-badge status-${kind}`}>{Icon&&<Icon size={14} aria-hidden="true"/>}{kind==='pending'?'Pending':kind==='verified'?'Verified':'Demo'}</span>;
}
