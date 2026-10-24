import AdminPortal from '@/components/admin/AdminPortal';
import '../admin.css';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default function AdminPage() { return <AdminPortal />; }