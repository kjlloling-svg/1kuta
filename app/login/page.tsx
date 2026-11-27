import {KutaLogo} from '@/components/kuta-logo';
import Link from '@/components/native-link';
import type { Metadata } from 'next';
import { getCurrentUser, safeReturnTo } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AccountForm } from '@/components/account-form';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Sign in',robots:{index:false,follow:false}};
export default async function Login({searchParams}:{searchParams:Promise<{return_to?:string;reason?:string}>}){
 const s=await searchParams,user=await getCurrentUser();
 if(user)redirect(s.return_to?safeReturnTo(s.return_to):user.role==='admin'?'/admin':'/');
 return <main id="main" className="auth-page"><div className="auth-card"><KutaLogo className="signin-logo" alt=""/><p className="eyebrow">WELCOME TO KUTA</p><h1>Sign in</h1><p>Knowledge &amp; Universal Technology Archive</p>{s.reason==='session_expired'&&<p role="status">Your session expired. Please sign in again.</p>}<AccountForm mode="login" returnTo={s.return_to?safeReturnTo(s.return_to):undefined}/><p className="contact-help">Trouble signing in? <Link href="/contact#account">Contact us</Link></p></div></main>;
}
