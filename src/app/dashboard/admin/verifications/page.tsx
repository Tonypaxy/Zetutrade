import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { timeAgo } from '@/lib/utils';
import { VerificationActions } from './VerificationActions';
import { redirect } from 'react-router-dom';

export default async function AdminVerificationsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (profile?.role !== 'admin') redirect('/');

  const { data: verifications } = await supabase
    .from('seller_verifications')
    .select('*, user:profiles!seller_verifications_user_id_fkey(*)')
    .order('created_at', { ascending: false });

  const pending = verifications?.filter((v: any) => v.status === 'pending') || [];
  const processed = verifications?.filter((v: any) => v.status !== 'pending') || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Seller Verifications</h1>
      <p className="text-gray-600 mb-8">
        {pending.length} pending · {processed.length} processed
      </p>

      {/* Pending */}
      {pending.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span className="w-3 h-3 bg-yellow-400 rounded-full inline-block" />
            Pending Review
          </h2>
          <div className="space-y-4">
            {pending.map((verification: any) => (
              <div key={verification.id} className="card">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* User Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-brand-200 rounded-full flex items-center justify-center font-bold text-brand-700">
                        {verification.user?.full_name?.[0] || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold">{verification.user?.full_name}</p>
                        <p className="text-sm text-gray-500">{verification.user?.email}</p>
                        <p className="text-sm text-gray-500">{verification.user?.phone || 'No phone'}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">Submitted {timeAgo(verification.created_at)}</p>
                  </div>

                  {/* Documents */}
                  <div className="flex gap-3 flex-wrap">
                    <a
                      href={verification.government_id_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden block"
                    >
                      <img
                        src={verification.government_id_url}
                        alt="Government ID"
                        className="w-full h-full object-cover"
                      />
                      <span className="text-xs text-center block mt-1 text-gray-500">Gov ID</span>
                    </a>
                    <a
                      href={verification.selfie_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden block"
                    >
                      <img
                        src={verification.selfie_url}
                        alt="Selfie"
                        className="w-full h-full object-cover"
                      />
                      <span className="text-xs text-center block mt-1 text-gray-500">Selfie</span>
                    </a>
                    {verification.student_id_url && (
                      <a
                        href={verification.student_id_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden block"
                      >
                        <img
                          src={verification.student_id_url}
                          alt="Student ID"
                          className="w-full h-full object-cover"
                        />
                        <span className="text-xs text-center block mt-1 text-gray-500">Student ID</span>
                      </a>
                    )}
                    {verification.business_reg_url && (
                      <a
                        href={verification.business_reg_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden block"
                      >
                        <img
                          src={verification.business_reg_url}
                          alt="Business Reg"
                          className="w-full h-full object-cover"
                        />
                        <span className="text-xs text-center block mt-1 text-gray-500">Business</span>
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <VerificationActions verificationId={verification.id} userId={verification.user_id} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Processed */}
      {processed.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Processed</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {processed.map((verification: any) => (
                  <tr key={verification.id} className="border-b hover:bg-gray-50">
                    <td className="py-3">{verification.user?.full_name}</td>
                    <td className="py-3">{verification.user?.email}</td>
                    <td className="py-3">
                      <span
                        className={`badge ${
                          verification.status === 'approved'
                            ? 'badge-green'
                            : verification.status === 'rejected'
                            ? 'badge-red'
                            : 'badge-yellow'
                        }`}
                      >
                        {verification.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-500">{timeAgo(verification.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {verifications?.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          <p>No verification requests yet.</p>
        </div>
      )}
    </div>
  );
}