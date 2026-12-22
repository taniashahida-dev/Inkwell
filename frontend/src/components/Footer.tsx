import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-[#E5E2DB] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded bg-[#14532D] text-white">
            <BookOpen className="h-3.5 w-3.5" />
          </span>
          <span className="font-editorial text-base font-bold text-[#18181B]">Inkwell</span>
          <span className="text-xs text-[#6B7280]">— Built with Django &amp; React</span>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-[#6B7280]">
          <Link to="/" className="transition-colors hover:text-[#18181B]">
            Articles
          </Link>
          <Link to="/posts/new" className="transition-colors hover:text-[#18181B]">
            Write
          </Link>
          <Link to="/login" className="transition-colors hover:text-[#18181B]">
            Sign In
          </Link>
        </div>
      </div>
    </footer>
  );
};
