import { Worker } from 'bullmq';
import { eq } from 'drizzle-orm';
import sharp from 'sharp';
import { aiEnabled } from './config';
import { connection, infrastructure, jobs, queueName, type PhotoJob } from './infra';

if (!aiEnabled()) throw Error('Set DATABASE_URL, REDIS_URL, AI_WORKER_URL and AI_WORKER_TOKEN.');
const {db,redis}=infrastructure();
const worker = new Worker<PhotoJob>(queueName, async job=>{
 const id=job.id!;
 const update=(state:string)=>db.update(jobs).set({state}).where(eq(jobs.id,id));
 try {
  await update('processing');
  const photo=await redis.get(job.data.photo);
  if (!photo) throw Error('Input expired');
  const response=await fetch(new URL('/edit',process.env.AI_WORKER_URL),{
   method:'POST',
   headers:{'content-type':'application/json',authorization:'Bearer '+process.env.AI_WORKER_TOKEN},
   body:JSON.stringify({photo,service:job.data.service}),
   signal:AbortSignal.timeout(240000),
  });
  if (!response.ok) throw Error('Image worker returned '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());
  const jpeg=await sharp(bytes,{limitInputPixels:2_000_000}).jpeg({quality:89}).toBuffer();
  await redis.set('roza:result:'+id,jpeg.toString('base64'),'EX',900);
  await update('completed');
 } catch(error) {
  await update('failed');
  throw error;
 } finally {
  await redis.del(job.data.photo);
 }
},{connection:connection(true),concurrency:1});

worker.on('error',error=>console.error(error.message));
worker.on('failed',(job,error)=>console.error(job?.id,error.message));
for (const signal of ['SIGINT','SIGTERM']) process.once(signal,async()=>{
 await worker.close();
 process.exit(0);
});
