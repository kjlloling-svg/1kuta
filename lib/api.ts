import {clientIp} from './client-ip.mjs';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { requireAdmin, sameOrigin } from './auth';
import {DuplicatePaperError} from './paper-write';
import {IncompletePaperError,requirementLabel} from './paper-requirements';
export const noStore={'Cache-Control':'no-store','Vary':'Cookie'};
export function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:noStore});}
export function fail(error:unknown){
  if(error instanceof DuplicatePaperError)return json({error:error.message},409);
  if(error instanceof IncompletePaperError)return json({error:error.message,type:'incomplete_paper',missing:error.missing,labels:error.missing.map(requirementLabel)},422);
  if(error instanceof ZodError)return json({error:'Check the submitted fields',details:error.issues.map(i=>({field:i.path.join('.'),message:i.message}))},400);
  if(error instanceof SyntaxError)return json({error:'Invalid JSON body'},400);
  if(error instanceof Error && /^(Select a valid program|Record exceeds|Keywords: use 30)/.test(error.message))return json({error:error.message},400);
  console.error('Archive API failure',error);
  return json({error:'Archive temporarily unavailable'},503);
}
export async function adminMutation(request:Request){
  if(!sameOrigin(request))return json({error:'Invalid request origin'},403);
  if(!await requireAdmin())return json({error:'Admin access required'},403);
  return null;
}

export function authRequired(request:Request){
 console.info(JSON.stringify({event:'restricted_content_denied',timestamp:new Date().toISOString(),ip:clientIp(request),endpoint:new URL(request.url).pathname,reason:'auth_required'}));
 return json({error:'Login required',type:'auth_required'},403);
}
