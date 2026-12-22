import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Link2,
  Loader2,
  Pencil,
  Trash2,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { Avatar } from '../components/Avatar';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import type { Post } from '../types/blog';
import { formatDate, formatDateTime, isPostEdited } from '../utils/format';

export const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setNotFound(false);

    api
      .getPost(id)
      .then((data) => {
        if (!cancelled) setPost(data);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(err instanceof ApiError ? err.message : 'Unable to load this article.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Article link copied to clipboard.', 'success');
    } catch {
      showToast('Could not copy link automatically.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    setIsDeleting(true);
    try {
      await api.deletePost(post.id);
      showToast('Article deleted successfully.', 'success');
      navigate('/');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Failed to delete article.',
        'error',
      );
      setIsDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex items-center justify-center gap-2.5 text-sm font-medium text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#14532D]" />
          Loading article...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B91C1C]">404 Error</p>
        <h1 className="font-editorial mt-2 text-3xl font-bold text-[#18181B]">
          Article not found
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          This post may have been removed or the URL may be incorrect.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center">
          <AlertCircle className="mx-auto h-7 w-7 text-[#B91C1C]" />
          <h1 className="mt-3 text-lg font-semibold text-[#991B1B]">Could not open article</h1>
          <p className="mt-1 text-sm text-[#7F1D1D]">{error || 'Unexpected error.'}</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#CFCBC2] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return home
          </Link>
        </div>
      </div>
    );
  }

  const authorName = post.author?.display_name || 'Editorial Team';
  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F3F46] transition-colors hover:text-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          All articles
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DB] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F2F0EB] hover:text-[#18181B]"
          >
            <Link2 className="h-3.5 w-3.5" />
            Copy link
          </button>

          {post.is_owner && (
            <>
              <Link
                to={`/posts/${post.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFCBC2] bg-white px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E2DB] bg-white p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge category={post.category} size="md" />
          <span className="inline-flex items-center gap-1 text-xs text-[#6B7280]">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time} min read · {post.word_count} words
          </span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-bold leading-tight tracking-tight text-[#18181B] sm:text-4xl">
          {post.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#E5E2DB] py-4">
          <div className="flex items-center gap-3">
            <Avatar name={authorName} size="md" />
            <div>
              <p className="text-sm font-semibold text-[#18181B]">{authorName}</p>
              {post.author?.username && (
                <p className="text-xs text-[#6B7280]">@{post.author.username}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-start gap-0.5 text-xs text-[#6B7280] sm:items-end">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Published {formatDate(post.created_at)}
            </span>
            {isPostEdited(post.created_at, post.updated_at) && (
              <span className="text-[11px]">Updated {formatDateTime(post.updated_at)}</span>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-5 text-[17px] leading-[1.8] text-[#27272A]">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-[#CFCBC2] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Articles
        </Link>

        {post.is_owner && (
          <Link
            to={`/posts/${post.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
          >
            <Pencil className="h-4 w-4" />
            Edit this Article
          </Link>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Delete this article?"
        description={`"${post.title}" will be permanently removed from the blog. This action cannot be undone.`}
        confirmLabel="Delete Article"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
};
