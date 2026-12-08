import '@fontsource-variable/vazirmatn';
import './style.css';
import Link from 'next/link';
import { ArrowUpLeft, Flower2 } from 'lucide-react';

export const metadata = { title:'روزا | کلینیک زیبایی', description:'معرفی خدمات پوست، زیبایی و مو و استودیوی پیش‌نمایش تصویری' };

export default function Layout({children}:{children:React.ReactNode}) {
 return <html lang="fa" dir="rtl"><body>
  <header className="top"><div className="wrap header">
   <Link href="/" className="brand"><span className="brandIcon"><Flower2 size={26} strokeWidth={1.5}/></span><span><b>روزا</b><small>کلینیک زیبایی</small></span></Link>
   <nav aria-label="منوی اصلی"><Link href="/">خانه</Link><Link href="/#services">خدمات</Link><Link href="/certificates">مدارک و گواهینامه‌ها</Link><Link href="/#contact">تماس با ما</Link></nav>
   <Link className="button outline topButton" href="/studio">استودیوی زیبایی <ArrowUpLeft size={17}/></Link>
  </div></header>
  <main>{children}</main>
  <footer><div className="wrap footer"><Link href="/" className="brand"><Flower2 size={23}/> کلینیک زیبایی روزا</Link><small>خدمات پوست، زیبایی و مو</small><Link href="/certificates">مدارک و گواهینامه‌ها</Link></div></footer>
 </body></html>;
}
