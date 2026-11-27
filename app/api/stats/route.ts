import { stats } from '@/lib/archive';
import { fail,json } from '@/lib/api';
export const dynamic='force-dynamic';
export async function GET(){try{const {papers,years,authors}=await stats();return json({papers,years,authors});}catch(e){return fail(e);}}
