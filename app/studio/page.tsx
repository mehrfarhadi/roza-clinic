import { services } from '../content';
import Studio from './studio';
import { aiEnabled } from '../../server/config';
export const dynamic = 'force-dynamic';

export default async function StudioPage({searchParams}:{searchParams:Promise<{service?:string}>}) {
 const {service} = await searchParams;
 return <section className="wrap pageSection">
  <div className="sectionTitle"><div className="eyebrow centered"><span/> کلینیک روزا <span/></div><h1>استودیوی زیبایی</h1><p>پیش‌نمایش تصویری از تغییر انتخابی با استفاده از عکس شما</p></div>
  <Studio initial={services.find(item=>item.id===service)?.id ?? services[0].id} ai={aiEnabled()}/>
 </section>;
}
