'use client';
import { useState } from 'react';
import { ImagePlus, ScanFace, Sparkles } from 'lucide-react';
import { services } from '../content';

type Service = typeof services[number]['id'];
const validTypes = ['image/jpeg','image/png','image/webp'];

async function prepare(file: File, effect = false) {
 const bitmap = await createImageBitmap(file);
 try {
  const scale = Math.min(1,768/Math.max(bitmap.width,bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1,Math.round(bitmap.width*scale));
  canvas.height = Math.max(1,Math.round(bitmap.height*scale));
  const context = canvas.getContext('2d');
  if (!context) throw Error();
  if (effect) context.filter = 'brightness(1.05) contrast(0.94) saturate(1.06)';
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.9);
 } finally { bitmap.close(); }
}

async function rpc(name:string,input:object) {
 const reply = await fetch('/api/trpc/'+name,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)});
 const data = await reply.json();
 if (!reply.ok) throw Error();
 return data.result.data;
}

export default function Studio({initial,ai}:{initial:Service;ai:boolean}) {
 const [service,setService]=useState(initial);
 const [file,setFile]=useState<File>();
 const [original,setOriginal]=useState('');
 const [result,setResult]=useState('');
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [loading,setLoading]=useState(false);
 const [consent,setConsent]=useState(false);

 async function choose(next?:File) {
  setError('');setFile(undefined);setOriginal('');setResult('');
  if (!next) return;
  if (!validTypes.includes(next.type) || next.size > 5*1024*1024) {setError('یک تصویر JPG، PNG یا WebP تا ۵ مگابایت انتخاب کنید.');return;}
  setLoading(true);
  try {const source=await prepare(next);setOriginal(source);setFile(next);}
  catch {setError('خواندن عکس ممکن نبود. یک تصویر دیگر انتخاب کنید.');}
  finally {setLoading(false);}
 }

 async function generate() {
  if (!file || busy || (ai && !consent)) return;
  setBusy(true);setError('');setResult('');
  try {
   if (!ai) {setResult(await prepare(file,true));return;}
   const {id} = await rpc('submit',{service,photo:original.split(',')[1],consent});
   for (let i=0;i<120;i++) {
    await new Promise(resolve=>setTimeout(resolve,2500));
    const status = await rpc('status',{id});
    if (status.state==='completed') {setResult('data:image/jpeg;base64,'+status.photo);return;}
    if (status.state==='failed' || status.state==='unknown') throw Error();
   }
   setError('زمان پردازش طولانی شد. لطفاً بعداً دوباره امتحان کنید.');
  } catch {setError('ساخت پیش‌نمایش انجام نشد. کمی بعد دوباره امتحان کنید.');}
  finally {setBusy(false);}
 }

 return <div className="studioGrid">
  <form className="panel form" onSubmit={event=>{event.preventDefault();void generate();}}>
   <h2>عکس و خدمت دلخواه</h2>
   <label htmlFor="service">انتخاب خدمت</label>
   <select id="service" value={service} disabled={busy} onChange={event=>{setService(event.target.value as Service);setResult('');}}>{services.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
   <label htmlFor="photo">عکس چهره یا مو</label>
   <label className="upload"><ImagePlus size={27}/><strong>{file?.name || 'انتخاب عکس'}</strong><small>JPG، PNG یا WebP تا ۵ مگابایت</small><input id="photo" type="file" accept={validTypes.join(',')} disabled={busy||loading} onChange={event=>{void choose(event.target.files?.[0]);event.target.value='';}}/></label>
   {ai && <label><input type="checkbox" checked={consent} disabled={busy} onChange={event=>setConsent(event.target.checked)}/> برای پردازش و نگهداری موقت عکس موافقم.</label>}
   <p className="notice">{ai ? 'عکس برای پردازش موقت به سرور ارسال می‌شود. نتیجهٔ تصویری تقریبی است و نتیجهٔ درمان به ارزیابی بالینی بستگی دارد.' : 'حالت دمو فعال است. عکس در مرورگر می‌ماند و فقط یک فیلتر نور و رنگ برای نمایش روند کار اعمال می‌شود.'}</p>
   <button className="button primary" disabled={!file||busy||loading||(ai&&!consent)}><Sparkles size={17}/>{busy?'در حال پردازش…':loading?'در حال خواندن عکس…':ai?'ساخت پیش‌نمایش با هوش مصنوعی':'ساخت پیش‌نمایش دمو'}</button>
   {error && <p className="notice error" role="alert">{error}</p>}
  </form>
  <section className="panel" aria-live="polite"><h2>مقایسهٔ تصویر</h2><div className="pair">
   <figure>{original?<img src={original} alt="عکس بارگذاری‌شده"/>:<div className="photoEmpty"><ScanFace size={32}/></div>}<figcaption>عکس شما</figcaption></figure>
   <figure>{result?<img src={result} alt="پیش‌نمایش تصویری"/>:<div className="photoEmpty"><Sparkles size={32}/></div>}<figcaption>{ai?'پیش‌نمایش تقریبی':'پیش‌نمایش دمو'}</figcaption></figure>
  </div></section>
 </div>;
}
