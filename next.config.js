/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'mihivvlmkxffsvsqzqti.supabase.co' }
    ],
  },
};

module.exports = nextConfig;