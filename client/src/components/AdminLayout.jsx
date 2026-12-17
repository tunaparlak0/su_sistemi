import Footer from './Footer';
import AdminHeader from './AdminHeader';

const WIDTHS = { sm: 'max-w-md', md: 'max-w-4xl', lg: 'max-w-6xl' };

export default function AdminLayout({ width = 'lg', children }) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
      <div>
        <AdminHeader />
        <div className={`${WIDTHS[width]} w-full mx-auto px-6 py-10`}>{children}</div>
      </div>
      <Footer />
    </div>
  );
}
