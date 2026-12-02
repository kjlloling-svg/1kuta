import {getPaper} from '@/lib/archive';
import {paperTitle} from '@/lib/display-text';
import {KutaLogo} from '@/components/kuta-logo';
import Link from '@/components/native-link';
import type { Metadata } from 'next';
import { getCurrentUser, safeReturnTo } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountForm } from '@/components/account-form';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Sign In',robots:{index:false,follow:false}};
export default async function Login({searchParams}:{searchParams:Promise<{return_to?:string;reason?:string}>}){
 const s=await searchParams,user=await getCurrentUser();
 if(user)redirect(s.return_to?safeReturnTo(s.return_to):user.role==='admin'?'/admin':'/');
 const returnTo=s.return_to?safeReturnTo(s.return_to):undefined;
 const match=returnTo?.match(/^\/research-papers\/([^/?#]+)\/?(?:[?#]|$)/);
 let title='';
 if(match){
   try{const record=await getPaper(decodeURIComponent(match[1]),'guest');if(record)title=paperTitle(record.title);}
   catch{ /* The sign-in form remains available when a record cannot be resolved. */ }
 }
 return <main id="main" className="auth-page"><div className="auth-card"><KutaLogo className="signin-logo" alt=""/><h1>{title?<>Sign In to Read: <span className="signin-paper-title">{title}</span></>:'Sign In'}</h1>{title&&<p>You&apos;ll come back to this paper after signing in.</p>}<p>Anyone with an SLSU institutional email address can sign in.</p>{s.reason==='session_expired'&&<p role="status">Your session expired. Please sign in again.</p>}<AccountForm mode="login" returnTo={returnTo}/><p className="contact-help">Trouble signing in? <Link href="/contact#account">Contact us</Link></p></div></main>;
}
