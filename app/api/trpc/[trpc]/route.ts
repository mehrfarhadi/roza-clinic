import { initTRPC, TRPCError } from '@trpc/server';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { eq } from 'drizzle-orm';
import { createHash, randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { z } from 'zod';
import { aiEnabled } from '../../../../server/config';
import { infrastructure, jobs } from '../../../../server/infra';
import { services } from '../../../content';

const t = initTRPC.context<{ip:string}>().create();
const active = t.procedure.use(({next})=>{
 if (!aiEnabled()) throw new TRPCError({code:'PRECONDITION_FAILED'});
 return next();
});
const router = t.router({
 submit:active.input(z.object({photo:z.base64().max(1_200_000),service:z.enum(services.map(service=>service.id)),consent:z.literal(true)})).mutation(async ({ctx,input})=>{
  const {db,queue,redis}=infrastructure();
  const bucket=createHash('sha256').update(ctx.ip).digest('hex');
  const count=Number(await redis.eval("local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],600) end; return n",1,'roza:rate:'+bucket));
  if (count>6) throw new TRPCError({code:'TOO_MANY_REQUESTS'});
  let photo:Buffer;
  try {
   photo=await sharp(Buffer.from(input.photo,'base64'),{limitInputPixels:2_000_000}).rotate().resize(768,768,{fit:'inside',withoutEnlargement:true}).jpeg().toBuffer();
  } catch {throw new TRPCError({code:'BAD_REQUEST'});}
  const id=randomUUID();
  await db.insert(jobs).values({id,service:input.service,state:'queued'});
  try {
   await redis.set('roza:photo:'+id,photo.toString('base64'),'EX',900);
   await queue.add('render',{service:input.service,photo:'roza:photo:'+id},{jobId:id,removeOnComplete:true,removeOnFail:true});
  } catch(error) {
   await Promise.allSettled([redis.del('roza:photo:'+id),db.update(jobs).set({state:'failed'}).where(eq(jobs.id,id))]);
   throw error;
  }
  return {id};
 }),
 status:active.input(z.object({id:z.uuid()})).mutation(async({input})=>{
  const {redis,db}=infrastructure();
  const [job]=await db.select({state:jobs.state}).from(jobs).where(eq(jobs.id,input.id));
  const photo=job?.state==='completed' ? await redis.get('roza:result:'+input.id) : null;
  return {state:job?.state==='completed'&&!photo?'unknown':job?.state??'unknown',photo};
 }),
});
export async function POST(req: Request) {
 // Read at most 1.3 MB, including when a client omits the content-length header.
 const max=1_300_000;
 const reader=req.body?.getReader();
 if (!reader) return new Response(null,{status:400});
 const chunks:Uint8Array[]=[];
 let size=0;
 for (;;) {
  const {done,value}=await reader.read();
  if (done) break;
  size+=value.length;
  if (size>max) {void reader.cancel();return new Response(null,{status:413});}
  chunks.push(value);
 }
 const body=Buffer.concat(chunks,size);
 const request=new Request(req.url,{method:'POST',headers:req.headers,body});
 const ip=req.headers.get('x-real-ip') ?? 'shared';
 const response=await fetchRequestHandler({endpoint:'/api/trpc',req:request,router,createContext:()=>({ip})});
 response.headers.set('Cache-Control','no-store');
 return response;
}
