import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  Loader2,
  PenLine,
  Save,
  Send,
} from 'lucide-react';
import { api, ApiError } from '../api/client';
import { CategoryBadge } from '../components/CategoryBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  countWords,
  estimateReadingTime,
  PRESET_CATEGORIES,
} from '../utils/format';

export const PostEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { refreshProfile } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [content, setContent] = useState('');
  const [tab, setTab] = useState<'write' | 'preview'>('write');

  const [isLoadingPost, setIsLoadingPost] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isEditing || !id) return;
    let cancelled = false;
    setIsLoadingPost(true);
    setLoadError(null);

    api
      .getPost(id)
      .then((post) => {
        if (cancelled) return;
        if (!post.is_owner) {
          setLoadError('You do not have permission to edit this article.');
          return;
        }
        setTitle(post.title);
        setCategory(post.category || 'General');
        setContent(post.content);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof ApiError ? err.message : 'Unable to load the article for editing.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPost(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditing]);

  const validateClient = (): boolean => {
    const errors: Record<string, string> = {};
    if (title.trim().length < 3) {
      errors.title = 'Title must be at least 3 characters long.';
    } else if (title.trim().length > 200) {
      errors.title = 'Title must be 200 characters or fewer.';
    }

    if (content.trim().length < 10) {
      errors.content = 'Content must be at least 10 characters long.';
    }

    if (category.trim().length > 60) {
      errors.category = 'Category must be 60 characters or fewer.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validateClient()) return;

    setIsSubmitting(true);
    const payload = {
      title: title.trim(),
      category: category.trim() || 'General',
      content: content.trim(),
    };

    try {
      const saved = isEditing && id
        ? await api.updatePost(id, payload)
        : await api.createPost(payload);

      await refreshProfile();
      showToast(
        isEditing ? 'Article updated successfully.' : 'Article published successfully.',
        'success',
      );
      navigate(`/posts/${saved.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Could not save your article. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const words = countWords(content);
  const readingTime = estimateReadingTime(content);
  const previewParagraphs = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (isLoadingPost) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex items-center justify-center gap-2.5 text-sm font-medium text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#14532D]" />
          Loading editor...
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-6 text-center">
          <AlertCircle className="mx-auto h-7 w-7 text-[#B91C1C]" />
          <h1 className="mt-3 text-lg font-semibold text-[#991B1B]">Cannot edit article</h1>
          <p className="mt-1 text-sm text-[#7F1D1D]">{loadError}</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#CFCBC2] bg-white px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Articles
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isEditing && id ? `/posts/${id}` : '/'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3F3F46] transition-colors hover:text-[#14532D]"
        >
          <ArrowLeft className="h-4 w-4" />
          {isEditing ? 'Back to article' : 'Back to articles'}
        </Link>

        <div className="inline-flex rounded-lg border border-[#E5E2DB] bg-[#F2F0EB] p-1">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'write'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#6B7280] hover:text-[#18181B]'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'preview'
                ? 'bg-white text-[#18181B] shadow-xs'
                : 'text-[#6B7280] hover:text-[#18181B]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E2DB] bg-white p-6 sm:p-8">
        <div className="mb-6 border-b border-[#E5E2DB] pb-5">
          <h1 className="font-editorial text-2xl font-bold text-[#18181B] sm:text-3xl">
            {isEditing ? 'Edit Article' : 'Write a New Article'}
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            {isEditing
              ? 'Refine your article and save changes when you are ready.'
              : 'Share your ideas with readers in a calm, distraction-free editor.'}
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {tab === 'write' ? (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="post-title" className="text-sm font-semibold text-[#18181B]">
                    Title
                  </label>
                  <span
                    className={`text-xs ${
                      title.length > 180 ? 'text-[#B91C1C]' : 'text-[#6B7280]'
                    }`}
                  >
                    {title.length}/200
                  </span>
                </div>
                <input
                  id="post-title"
                  type="text"
                  maxLength={200}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (fieldErrors.title) {
                      setFieldErrors((prev) => ({ ...prev, title: '' }));
                    }
                  }}
                  placeholder="Give your article a clear, compelling title"
                  className={`font-editorial mt-2 w-full rounded-lg border bg-[#FAF9F6] px-4 py-3 text-xl text-[#18181B] placeholder:font-sans placeholder:text-base placeholder:text-[#6B7280] transition-colors focus:bg-white focus:outline-none ${
                    fieldErrors.title
                      ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                      : 'border-[#E5E2DB] focus:border-[#14532D]'
                  }`}
                />
                {fieldErrors.title && (
                  <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">{fieldErrors.title}</p>
                )}
              </div>

              <div>
                <label htmlFor="post-category" className="text-sm font-semibold text-[#18181B]">
                  Category
                </label>
                <input
                  id="post-category"
                  type="text"
                  maxLength={60}
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (fieldErrors.category) {
                      setFieldErrors((prev) => ({ ...prev, category: '' }));
                    }
                  }}
                  placeholder="e.g. Django, React, Design"
                  className={`mt-2 w-full rounded-lg border bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#6B7280] transition-colors focus:bg-white focus:outline-none ${
                    fieldErrors.category
                      ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                      : 'border-[#E5E2DB] focus:border-[#14532D]'
                  }`}
                />
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {PRESET_CATEGORIES.map((preset) => {
                    const active = category.trim().toLowerCase() === preset.toLowerCase();
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCategory(preset)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#14532D] bg-[#14532D] text-white'
                            : 'border-[#E5E2DB] bg-[#F2F0EB] text-[#3F3F46] hover:bg-[#EAE7E0]'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.category && (
                  <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                    {fieldErrors.category}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="post-content" className="text-sm font-semibold text-[#18181B]">
                    Content
                  </label>
                  <span className="text-xs text-[#6B7280]">
                    {words} {words === 1 ? 'word' : 'words'} · {readingTime} min read
                  </span>
                </div>
                <textarea
                  id="post-content"
                  rows={12}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    if (fieldErrors.content) {
                      setFieldErrors((prev) => ({ ...prev, content: '' }));
                    }
                  }}
                  placeholder="Write your article here. Separate paragraphs with a blank line."
                  className={`mt-2 w-full resize-y rounded-lg border bg-[#FAF9F6] px-4 py-3 text-[15px] leading-relaxed text-[#18181B] placeholder:text-[#6B7280] transition-colors focus:bg-white focus:outline-none ${
                    fieldErrors.content
                      ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                      : 'border-[#E5E2DB] focus:border-[#14532D]'
                  }`}
                />
                {fieldErrors.content && (
                  <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
                    {fieldErrors.content}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="min-h-[340px] rounded-lg border border-[#E5E2DB] bg-[#FAF9F6] p-6">
              <div className="flex items-center gap-3">
                <CategoryBadge category={category.trim() || 'General'} size="md" />
                <span className="text-xs text-[#6B7280]">
                  {readingTime} min read · {words} words
                </span>
              </div>
              <h2 className="font-editorial mt-4 text-3xl font-bold leading-tight text-[#18181B]">
                {title.trim() || 'Untitled Article'}
              </h2>
              <div className="mt-6 space-y-4 border-t border-[#E5E2DB] pt-6 text-[16px] leading-[1.8] text-[#27272A]">
                {previewParagraphs.length > 0 ? (
                  previewParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="italic text-[#6B7280]">
                    Nothing to preview yet. Switch back to Write to start drafting your article.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E5E2DB] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <Link
              to={isEditing && id ? `/posts/${id}` : '/'}
              className="inline-flex items-center justify-center rounded-lg border border-[#CFCBC2] bg-white px-4 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F2F0EB]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#14532D] bg-[#14532D] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F3F22] disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEditing ? (
                <Save className="h-4 w-4" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isSubmitting
                ? isEditing
                  ? 'Saving...'
                  : 'Publishing...'
                : isEditing
                  ? 'Save Changes'
                  : 'Publish Article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
