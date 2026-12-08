import { BadgeCheck, ArrowUpLeft } from 'lucide-react';
import { z } from 'zod';

const schema = z.array(z.object({title:z.string(), issuer:z.string(), url:z.string().refine(value=> /^https:\/\//.test(value) || /^\/certificates\/[\w.-]+\.pdf$/.test(value))}));

export default function Certificates() {
 let data: z.infer<typeof schema> = [];
 try {data = schema.parse(JSON.parse(process.env.CLINIC_CERTIFICATES || '[]'));} catch {}
 return <section className="wrap pageSection"><div className="sectionTitle"><div className="eyebrow centered"><span/> کلینیک روزا <span/></div><h1>مدارک و گواهینامه‌ها</h1><p>مجوزها و مدارک حرفه‌ای کلینیک</p></div>
 {data.length ? <div className="certGrid">{data.map((doc)=><article className="panel" key={doc.url}><BadgeCheck/><h2>{doc.title}</h2><p>{doc.issuer}</p><a className="button outline" href={doc.url} target="_blank" rel="noreferrer">مشاهده مدرک <ArrowUpLeft size={16}/></a></article>)}</div> : <div className="panel empty"><BadgeCheck size={38}/><p>مدارک پس از دریافت از کلینیک در این صفحه منتشر می‌شوند.</p></div>}
 </section>;
}
