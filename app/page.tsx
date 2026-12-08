import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowUpLeft, Droplets, FlaskConical, Flower2, MapPin, ScanFace, Sparkles } from 'lucide-react';
import { services } from './content';

const icons = [Sparkles,Droplets,FlaskConical,ScanFace,Flower2];
const latitude = Number(process.env.CLINIC_LAT);
const longitude = Number(process.env.CLINIC_LON);
const hasCoordinates = !!process.env.CLINIC_LAT && !!process.env.CLINIC_LON && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

export default function Home() {
 return <div className="wrap">
  <section className="hero">
   <div className="heroCopy" id="about">
    <div className="eyebrow"><span/> کلینیک زیبایی و سلامت پوست</div>
    <h1>زیبایی، به سبک<br/><em>خودِ شما.</em></h1>
    <p>در کلینیک روزا، مراقبت از پوست و مو با شناخت نیازهای شما شروع می‌شود. خدمات ما را بشناسید و تغییر دلخواهتان را در استودیوی زیبایی تصور کنید.</p>
    <div className="actions"><Link className="button primary" href="/studio"><Sparkles size={19}/> پیش‌نمایش زیبایی <ArrowUpLeft size={17}/></Link><Link href="#services" className="button subtle">مشاهده خدمات <ArrowDown size={16}/></Link></div>
   </div>
   <div className="heroImage" role="img" aria-label="پرترهٔ هنری در نور گرم"></div>
  </section>
  <section className="section" id="services">
   <div className="sectionTitle"><div className="eyebrow centered"><span/> مراقبت تخصصی <span/></div><h2>خدمات کلینیک</h2><p>مراقبت از پوست، زیبایی چهره و سلامت مو</p></div>
   <div className="cards">{services.map((service,i)=>{const Icon=icons[i];return <details className="service" key={service.id}><summary><span className="serviceIcon"><Icon size={25} strokeWidth={1.65}/></span><b>{service.name}</b><small>{service.subtitle}</small><span className="detailLink">جزئیات خدمت <ArrowLeft size={13}/></span></summary><p>{service.detail}</p><Link className="detailLink" href={'/studio?service='+service.id}>پیش‌نمایش تصویری <ArrowLeft size={14}/></Link></details>})}</div>
  </section>
  <section className="studioBanner"><div><div className="eyebrow"><span/> استودیوی زیبایی</div><h2>تغییر دلخواهتان را تصور کنید</h2><p>عکس خود را بارگذاری کنید و یک برداشت تصویری از تغییر انتخابی ببینید.</p></div><Link href="/studio" className="button primary"><Sparkles size={19}/> ورود به استودیو <ArrowUpLeft size={17}/></Link></section>
  <section id="contact" className="section contact"><div><div className="eyebrow"><span/> مراجعه به کلینیک</div><h2>آدرس و مسیر دسترسی</h2><p>{process.env.CLINIC_ADDRESS || 'آدرس کلینیک پس از ثبت اطلاعات نمایش داده می‌شود.'}</p>{process.env.CLINIC_PHONE && <a className="button outline" href={'tel:'+process.env.CLINIC_PHONE}>تماس با کلینیک</a>}{hasCoordinates && <a className="button outline" href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`} target="_blank" rel="noreferrer">مسیریابی <ArrowUpLeft size={16}/></a>}</div>
  {hasCoordinates ? <iframe loading="lazy" title="موقعیت کلینیک" src={`https://www.openstreetmap.org/export/embed.html?bbox=${longitude-.01},${latitude-.006},${longitude+.01},${latitude+.006}&marker=${latitude},${longitude}`}/> : <div className="mapPlaceholder"><MapPin size={31}/><span>موقعیت کلینیک هنوز ثبت نشده است</span></div>}</section>
 </div>;
}
