import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  FileX2,
  PenSquare,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { Pagination } from '../components/Pagination';
import { PostCard } from '../components/PostCard';
import { PostCardSkeleton } from '../components/PostCardSkeleton';
import type { CategoryItem, Post } from '../types/blog';

const SORT_OPTIONS = [
  { value: '-created_at', label: 'Newest first' },
  { value: 'created_at', label: 'Oldest first' },
  { value: '-updated_at', label: 'Recently updated' },
  { value: 'title', label: 'Title (A–Z)' },
];

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || 'All';
  const urlOrdering = searchParams.get('ordering') || '-created_at';
  const urlPage = Math.max(1, Number(searchParams.get('page') || 1) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === '' || (key === 'category' && value === 'All') || (key === 'ordering' && value === '-created_at') || (key === 'page' && Number(value) <= 1)) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  // Debounce search input updates to URL query param
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== urlSearch.trim()) {
        updateParams({ search: searchInput.trim() || null, page: 1 });
      }
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchInput, urlSearch, updateParams]);

  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getPosts({
        page: urlPage,
        page_size: 9,
        search: urlSearch,
        category: urlCategory,
        ordering: urlOrdering,
      });
      setPosts(data.results);
      setTotalCount(data.count);
      setTotalPages(data.total_pages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load articles.');
    } finally {
      setIsLoading(false);
    }
  }, [urlPage, urlSearch, urlCategory, urlOrdering]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch(() => {
        // Non-critical: ignore category pill fetch failure
      });
  }, [totalCount]);

  const hasActiveFilters =
    Boolean(urlSearch.trim()) || urlCategory !== 'All' || urlOrdering !== '-created_at';

  const showFeatured =
    !isLoading &&
    !error &&
    urlPage === 1 &&
    !urlSearch.trim() &&
    urlCategory === 'All' &&
    urlOrdering === '-created_at' &&
    posts.length > 0;

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div>
      {/* Editorial Hero Header (solid flat surface, zero gradients) */}
      <section className="border-b border-[#E5E2DB] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
                The Editorial Journal
              </p>
              <h1 className="font-editorial mt-2.5 text-3xl font-bold leading-tight tracking-tight text-[#18181B] sm:text-4xl lg:text-5xl">
                Thoughtful writing on craft, engineering, and design.
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#3F3F46]">
                Read clear essays from our community or sign in to publish, edit, and manage your own stories.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to="/posts/new"
                className="inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
              >
                <PenSquare className="h-4 w-4" />
                Write a Post
              </Link>
              <span className="inline-flex items-center rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-medium text-[#3F3F46]">
                {isLoading ? 'Loading...' : `${totalCount} ${totalCount === 1 ? 'article' : 'articles'}`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Search, Sort & Filter Toolbar */}
        <div className="flex flex-col gap-4 rounded-xl border border-[#E5E2DB] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search articles by title, content, topic, or author..."
                aria-label="Search articles"
                className="w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] py-2.5 pl-10 pr-9 text-sm text-[#18181B] placeholder:text-[#6B7280] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    updateParams({ search: null, page: 1 });
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] transition-colors hover:bg-[#EAE7E0] hover:text-[#18181B]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 sm:w-52">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-[#6B7280]" />
              <select
                value={urlOrdering}
                onChange={(e) => updateParams({ ordering: e.target.value, page: 1 })}
                aria-label="Sort articles"
                className="w-full rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] px-3 py-2.5 text-sm font-medium text-[#18181B] transition-colors focus:border-[#14532D] focus:bg-white focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E2DB] pt-3.5">
              <button
                type="button"
                onClick={() => updateParams({ category: 'All', page: 1 })}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  urlCategory === 'All'
                    ? 'border-[#14532D] bg-[#14532D] text-white'
                    : 'border-[#E5E2DB] bg-[#F2F0EB] text-[#3F3F46] hover:bg-[#EAE7E0] hover:text-[#18181B]'
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const active = urlCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => updateParams({ category: cat.name, page: 1 })}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#14532D] bg-[#14532D] text-white'
                        : 'border-[#E5E2DB] bg-[#F2F0EB] text-[#3F3F46] hover:bg-[#EAE7E0] hover:text-[#18181B]'
                    }`}
                  >
                    {cat.name}
                    <span className={`ml-1.5 ${active ? 'text-[#BBF7D0]' : 'text-[#6B7280]'}`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] transition-colors hover:underline"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-10 text-center">
            <AlertCircle className="h-8 w-8 text-[#B91C1C]" />
            <h2 className="mt-3 text-base font-semibold text-[#991B1B]">
              Failed to load articles
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#7F1D1D]">{error}</p>
            <button
              type="button"
              onClick={fetchPosts}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#B91C1C] bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#991B1B]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {isLoading && !error && (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <PostCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && posts.length === 0 && (
          <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-[#E5E2DB] bg-white px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E2DB] bg-[#F2F0EB] text-[#6B7280]">
              <FileX2 className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#18181B]">
              No articles found
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-[#6B7280]">
              {hasActiveFilters
                ? 'No posts matched your current search or topic filter. Try broadening your query.'
                : 'Be the first to publish an article in this journal.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-lg border border-[#CFCBC2] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
                >
                  Clear filters
                </button>
              )}
              <Link
                to="/posts/new"
                className="inline-flex items-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22]"
              >
                <PenSquare className="h-4 w-4" />
                Write a Post
              </Link>
            </div>
          </div>
        )}

        {/* Posts Grid */}
        {!isLoading && !error && posts.length > 0 && (
          <>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {showFeatured ? (
                <>
                  <PostCard post={posts[0]} featured />
                  {posts.slice(1).map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </>
              ) : (
                posts.map((post) => <PostCard key={post.id} post={post} />)
              )}
            </div>

            {totalPages > 1 && (
              <div className="mt-10">
                <Pagination
                  currentPage={urlPage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    updateParams({ page });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
