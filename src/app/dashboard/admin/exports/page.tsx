'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import { Download, FileText } from 'lucide-react';

export default function AdminExportsPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const supabase = createClient();

  const exportTypes = [
    { key: 'users', label: 'Users', icon: '👥' },
    { key: 'products', label: 'Products', icon: '📦' },
    { key: 'verifications', label: 'Verifications', icon: '🛡️' },
    { key: 'revenue', label: 'Revenue', icon: '💰' },
    { key: 'reports', label: 'Reports', icon: '📋' },
    { key: 'transactions', label: 'Transactions', icon: '💳' },
    { key: 'chats', label: 'Chats Analytics', icon: '💬' },
  ];

  const handleExport = async (type: string) => {
    setLoading(type);
    try {
      let data: any[] = [];
      let filename = `zetutrade_${type}_${new Date().toISOString().split('T')[0]}.csv`;

      switch (type) {
        case 'users':
          const { data: users } = await supabase.from('profiles').select('*');
          data = users || [];
          break;
        case 'products':
          const { data: products } = await supabase
            .from('products')
            .select('*, seller:profiles!products_seller_id_fkey(full_name, email)');
          data = products || [];
          break;
        case 'verifications':
          const { data: verifications } = await supabase
            .from('seller_verifications')
            .select('*, user:profiles!seller_verifications_user_id_fkey(full_name, email)');
          data = verifications || [];
          break;
        case 'revenue':
          const { data: revenue } = await supabase
            .from('credit_purchases')
            .select('*, user:profiles!credit_purchases_user_id_fkey(full_name)')
            .eq('payment_status', 'completed');
          data = revenue || [];
          break;
        case 'reports':
          const { data: reports } = await supabase.from('reports').select('*');
          data = reports || [];
          break;
        case 'transactions':
          const { data: transactions } = await supabase.from('transactions').select('*');
          data = transactions || [];
          break;
        case 'chats':
          const { count } = await supabase.from('chat_messages').select('*', { count: 'exact', head: true });
          data = [{ total_messages: count || 0, export_date: new Date().toISOString() }];
          break;
      }

      if (data.length === 0) {
        toast.error('No data to export');
        setLoading(null);
        return;
      }

      // Convert to CSV
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map((row: any) =>
          headers
            .map((h) => {
              const val = String(row[h] ?? '').replace(/"/g, '""');
              return `"${val}"`;
            })
            .join(',')
        ),
      ].join('\n');

      // Download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);

      // Log export
      await supabase.from('csv_exports').insert({
        admin_id: (await supabase.auth.getUser()).data.user?.id,
        export_type: type,
      });

      toast.success(`${type} exported!`);
    } catch (error: any) {
      toast.error(error.message || 'Export failed');
    }
    setLoading(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">CSV Exports</h1>
      <p className="text-gray-600 mb-8">Download platform data as CSV files</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {exportTypes.map((exp) => (
          <button
            key={exp.key}
            onClick={() => handleExport(exp.key)}
            disabled={loading === exp.key}
            className="card hover:shadow-md transition text-left flex items-center gap-4"
          >
            <span className="text-3xl">{exp.icon}</span>
            <div className="flex-1">
              <p className="font-semibold">{exp.label}</p>
              <p className="text-sm text-gray-500">CSV</p>
            </div>
            <Download className="w-5 h-5 text-gray-400" />
          </button>
        ))}
      </div>

      {/* Export Log */}
      <div className="mt-8 card">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4" /> Recent Exports
        </h3>
        <ExportsLog />
      </div>
    </div>
  );
}

'use client';

function ExportsLog() {
  const { useState, useEffect } = { useState: require('react').useState, useEffect: require('react').useEffect };
  const [logs, setLogs] = useState<any[]>([]);
  const supabase = require('@/lib/supabase/client').createClient();

  useEffect(() => {
    supabase
      .from('csv_exports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }: any) => setLogs(data || []));
  }, []);

  if (logs.length === 0) return <p className="text-sm text-gray-500">No exports yet.</p>;

  return (
    <div className="text-sm space-y-1">
      {logs.map((log: any) => (
        <div key={log.id} className="flex justify-between text-gray-600">
          <span className="capitalize">{log.export_type}</span>
          <span>{new Date(log.created_at).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}