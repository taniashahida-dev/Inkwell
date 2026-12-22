import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpenText,
  ExternalLink,
  Loader2,
  Pencil,
  PenSquare,
  Trash2,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmModal } from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Post } from '../types/blog';
import { formatDate } from '../utils/format';

export const MyPostsPage: React.FC = () => {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetPost, setTargetPost] = useState<Post | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getPosts({ mine: true, page_size: 50, ordering: '-updated_at' });
      setPosts(data.results);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load your articles.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleConfirmDelete = async () => {
    if (!targetPost) return;
    setIsDeleting(true);
    try {
      await api.deletePost(targetPost.id);
      setPosts((prev) => prev.filter((item) => item.id !== targetPost.id));
      await refreshProfile();
      showToast('Article deleted successfully.', 'success');
      setTargetPost(null);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not delete article.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const totalWords = posts.reduce((acc, item) => acc + item.word_count, 0);
  const distinctCategories = new Set(posts.map((p) => p.category)).size;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
            Author Workspace
          </p>
          <h1 className="font-editorial mt-1.5 text-3xl font-bold text-[#18181B]">
            My Published Posts
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Manage articles authored by {user?.display_name || user?.username}.
          </p>
        </div>

        <Link
          to="/posts/new"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
        >
          <PenSquare className="h-4 w-4" />
          New Article
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E2DB] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Published Posts
          </p>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#18181B]">{posts.length}</p>
        </div>
        <div className="rounded-xl border border-[#E5E2DB] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Total Words Written
          </p>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#18181B]">
            {totalWords.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DB] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Topics Covered
          </p>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#18181B]">
            {distinctCategories}
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="mt-10 flex items-center justify-center gap-2.5 text-sm font-medium text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#14532D]" />
          Loading your articles...
        </div>
      )}

      {error && (
        <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && posts.length === 0 && (
        <div className="mt-8 rounded-xl border border-[#E5E2DB] bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E2DB] bg-[#F2F0EB] text-[#6B7280]">
            <BookOpenText className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#18181B]">
            You haven&apos;t published yet
          </h2>
          <p className="mt-1.5 text-sm text-[#6B7280]">
            Draft your first story and share it with the community.
          </p>
          <Link
            to="/posts/new"
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
          >
            <PenSquare className="h-4 w-4" />
            Write Your First Post
          </Link>
        </div>
      )}

      {!isLoading && !error && posts.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-xl border border-[#E5E2DB] bg-white">
          <div className="divide-y divide-[#E5E2DB]">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#FAF9F6] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <CategoryBadge category={post.category} />
                    <span className="text-xs text-[#6B7280]">
                      {formatDate(post.created_at)} · {post.word_count} words
                    </span>
                  </div>
                  <Link
                    to={`/posts/${post.id}`}
                    className="mt-2 block truncate font-editorial text-xl font-semibold text-[#18181B] transition-colors hover:text-[#14532D]"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-[#3F3F46]">{post.summary}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Link
                    to={`/posts/${post.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DB] bg-white px-3 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F2F0EB] hover:text-[#18181B]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/posts/${post.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFCBC2] bg-white px-3 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setTargetPost(post)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(targetPost)}
        title="Delete this article?"
        description={
          targetPost
            ? `"${targetPost.title}" will be permanently deleted. This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Article"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTargetPost(null)}
      />
    </div>
  );
};
