'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { createClient } from '@/lib/supabase/client';
import { uploadToCloudinary } from '@/lib/cloudinary';
import toast from 'react-hot-toast';
import { Upload, ShieldCheck, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function SellerVerificationPage() {
  const { user, fetchProfile } = useAuthStore();
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(false);
  const [govIdFile, setGovIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [studentIdFile, setStudentIdFile] = useState<File | null>(null);
  const [businessRegFile, setBusinessRegFile] = useState<File | null>(null);
  const [existingVerification, setExistingVerification] = useState<any>(null);

  useEffect(() => {
    if (user) {
      supabase
        .from('seller_verifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
        .then(({ data }) => setExistingVerification(data));
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async () => {
    if (!govIdFile || !selfieFile) {
      toast.error('Government ID and Selfie are required');
      return;
    }

    setLoading(true);
    try {
      const govIdUrl = await uploadToCloudinary(govIdFile, 'users/government-ids');
      const selfieUrl = await uploadToCloudinary(selfieFile, 'users/selfies');

      let studentIdUrl: string | undefined;
      let businessRegUrl: string | undefined;

      if (studentIdFile) {
        studentIdUrl = await uploadToCloudinary(studentIdFile, 'users/student-ids');
      }
      if (businessRegFile) {
        businessRegUrl = await uploadToCloudinary(businessRegFile, 'users/business-reg');
      }

      const { error } = await supabase.from('seller_verifications').insert({
        user_id: user.id,
        government_id_url: govIdUrl,
        selfie_url: selfieUrl,
        student_id_url: studentIdUrl,
        business_reg_url: businessRegUrl,
        status: 'pending',
      });

      if (error) throw error;

      // Update profile status
      await supabase
        .from('profiles')
        .update({ verification_status: 'pending' })
        .eq('id', user.id);

      await fetchProfile(user.id);
      toast.success('Verification submitted for review!');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || 'Upload failed');
    }
    setLoading(false);
  };

  const statusConfig = {
    approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', text: 'Your account is verified!' },
    pending: { icon: AlertTriangle, color: 'text-yellow-600', bg: 'bg-yellow-50', text: 'Verification is under review.' },
    rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', text: `Verification rejected: ${existingVerification?.rejection_reason || 'No reason provided'}` },
    suspended: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', text: 'Your verification has been suspended.' },
  };

  const status = user.verification_status as keyof typeof statusConfig;
  const config = statusConfig[status];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Seller Verification</h1>

      {config && (
        <div className={`card mb-8 ${config.bg}`}>
          <div className="flex items-center gap-3">
            <config.icon className={`w-8 h-8 ${config.color}`} />
            <p className="font-semibold">{config.text}</p>
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold text-lg mb-4">Submit Verification</h2>

        {/* Government ID */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Government ID <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setGovIdFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
          />
          <p className="text-xs text-gray-400 mt-1">Passport, National ID, or Driver's License</p>
        </div>

        {/* Selfie */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Selfie <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setSelfieFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
          />
          <p className="text-xs text-gray-400 mt-1">A clear photo of yourself</p>
        </div>

        {/* Student ID (Optional) */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Student ID <span className="text-gray-400">(optional)</span></label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setStudentIdFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
          />
        </div>

        {/* Business Registration (Optional) */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Business Registration <span className="text-gray-400">(optional)</span></label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setBusinessRegFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading || !govIdFile || !selfieFile}
          className="btn-primary w-full"
        >
          {loading ? 'Uploading...' : 'Submit for Verification'}
        </button>
      </div>
    </div>
  );
}