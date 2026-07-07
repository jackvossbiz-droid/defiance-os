/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Meta SDK ships CommonJS with dynamic requires; keep it external to the
  // server bundle so Next doesn't try to statically analyze it.
  serverExternalPackages: ['facebook-nodejs-business-sdk'],
};

export default nextConfig;
