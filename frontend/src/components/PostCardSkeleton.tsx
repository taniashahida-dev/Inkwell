import React from 'react';

export const PostCardSkeleton: React.FC = () => {
  return (
    <div className="flex h-full flex-col rounded-xl border border-[#E5E2DB] bg-white p-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-5 w-20 rounded-full bg-[#F2F0EB]" />
        <div className="h-4 w-16 rounded bg-[#F2F0EB]" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-6 w-11/12 rounded bg-[#EAE7E0]" />
        <div className="h-6 w-3/4 rounded bg-[#EAE7E0]" />
      </div>
      <div className="mt-4 flex-1 space-y-2">
        <div className="h-4 w-full rounded bg-[#F2F0EB]" />
        <div className="h-4 w-full rounded bg-[#F2F0EB]" />
        <div className="h-4 w-2/3 rounded bg-[#F2F0EB]" />
      </div>
      <div className="mt-5 flex items-center gap-2.5 border-t border-[#E5E2DB] pt-4">
        <div className="h-7 w-7 rounded-full bg-[#EAE7E0]" />
        <div className="space-y-1.5">
          <div className="h-3 w-24 rounded bg-[#EAE7E0]" />
          <div className="h-2.5 w-16 rounded bg-[#F2F0EB]" />
        </div>
      </div>
    </div>
  );
};
