import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { Post } from '../types/blog';
import { formatDate } from '../utils/format';
import { Avatar } from './Avatar';
import { CategoryBadge } from './CategoryBadge';

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, featured = false }) => {
  const authorName = post.author?.display_name || 'Editorial Team';

  if (featured) {
    return (
      <article className="group col-span-full overflow-hidden rounded-xl border border-[#E5E2DB] bg-white transition-colors hover:border-[#CFCBC2]">
        <Link
          to={`/posts/${post.id}`}
          className="grid gap-6 p-6 md:grid-cols-12 md:items-center md:p-8"
        >
          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full border border-[#18181B] bg-[#18181B] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white">
                Latest
              </span>
              <CategoryBadge category={post.category} />
              <span className="inline-flex items-center gap-1 text-xs text-[#6B7280]">
                <Clock className="h-3.5 w-3.5" />
                {post.reading_time} min read
              </span>
            </div>

            <h2 className="font-editorial mt-4 text-2xl font-semibold leading-tight tracking-tight text-[#18181B] transition-colors group-hover:text-[#14532D] sm:text-3xl lg:text-4xl">
              {post.title}
            </h2>

            <p className="mt-3 line-clamp-3 text-base leading-relaxed text-[#3F3F46]">
              {post.summary}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-4 border-t border-[#E5E2DB] pt-4 md:col-span-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <div className="flex items-center gap-3">
              <Avatar name={authorName} size="md" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#18181B]">{authorName}</p>
                <p className="text-xs text-[#6B7280]">{formatDate(post.created_at)}</p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-[#0F3F22]">
              Read article
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col rounded-xl border border-[#E5E2DB] bg-white transition-colors hover:border-[#CFCBC2]">
      <Link to={`/posts/${post.id}`} className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CategoryBadge category={post.category} />
          <span className="inline-flex items-center gap-1 text-xs text-[#6B7280]">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time} min read
          </span>
        </div>

        <h2 className="font-editorial mt-3.5 line-clamp-2 text-xl font-semibold leading-snug tracking-tight text-[#18181B] transition-colors group-hover:text-[#14532D]">
          {post.title}
        </h2>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-[#3F3F46]">
          {post.summary}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E5E2DB] pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={authorName} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#18181B]">{authorName}</p>
              <p className="text-[11px] text-[#6B7280]">{formatDate(post.created_at)}</p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#14532D] transition-transform group-hover:translate-x-0.5">
            Read
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </article>
  );
};
