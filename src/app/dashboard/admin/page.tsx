import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import { Link, redirect } from 'react-router-dom';
  Users,
  Package,
  ShieldCheck,
  DollarSign,
  AlertTriangle,
  FileText,
} from 'lucide-react';

export default async function AdminDashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (profile?.role !== 'admin') redirect('/');

  // Stats
  const { count: totalUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
  const { count: totalProducts } = await supabase.from('products').select('*', { count: 'exact', head: true });
  const { count: pendingVerifications } = await supabase.from('seller_verifications').select('*', { count: 'exact', head: true }).eq('status', 'pending');
  const { count: pendingProducts } = await supabase.from('products').select('*', { count: 'exact', head: true }).eq('status', 'pending_approval');
  const { count: openReports } = await supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending');

  const { data: revenue } = await supabase
    .from('credit_purchases')
    .select('amount')
    .eq('payment_status', 'completed');

  const totalRevenue = revenue?.reduce((sum: number, r: any) => sum + (r.amount || 0), 0) || 0;

  const stats = [
    { label: 'Total Users', value: totalUsers || 0, icon: Users, color: 'text-blue-600', href: '/dashboard/admin/users' },
    { label: 'Total Products', value: totalProducts || 0, icon: Package, color: 'text-green-600', href: '/dashboard/admin/products' },
    { label: 'Revenue', value: formatPrice(totalRevenue), icon: DollarSign, color: 'text-yellow-600', href: '/dashboard/admin/exports' },
    { label: 'Pending Verifications', value: pendingVerifications || 0, icon: ShieldCheck, color: 'text-purple-600', href: '/dashboard/admin/verifications' },
    { label: 'Pending Products', value: pendingProducts || 0, icon: AlertTriangle, color: 'text-orange-600', href: '/dashboard/admin/products' },
    { label: 'Open Reports', value: openReports || 0, icon: FileText, color: 'text-red-600', href: '/dashboard/admin/reports' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card hover:shadow-md transition">
            <stat.icon className={`w-8 h-8 ${stat.color} mb-2`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Link href="/dashboard/admin/verifications" className="btn-primary text-center">
          Review Verifications
        </Link>
        <Link href="/dashboard/admin/products" className="btn-secondary text-center">
          Review Products
        </Link>
        <Link href="/dashboard/admin/fees" className="btn-secondary text-center">
          Manage Listing Fees
        </Link>
        <Link href="/dashboard/admin/exports" className="btn-secondary text-center">
          Export Data (CSV)
        </Link>
      </div>
    </div>
  );
}