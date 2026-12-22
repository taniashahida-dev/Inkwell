import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">404</p>
      <h1 className="font-editorial mt-2 text-4xl font-bold text-[#18181B]">Page not found</h1>
      <p className="mt-2 text-sm text-[#6B7280]">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
};
