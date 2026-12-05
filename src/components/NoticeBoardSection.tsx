import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ExternalLink,
  RefreshCw,
  Rss,
  Search,
} from 'lucide-react';
import type { FeedStatus, NoticeItem } from '../types/site';

const CATEGORIES = ['All', 'ANM', 'GNM', 'Admissions', 'Examinations', 'General'] as const;

interface NoticeBoardSectionProps {
  compact?: boolean;
}

export function NoticeBoardSection({ compact = false }: NoticeBoardSectionProps) {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [feedStatus, setFeedStatus] = useState<FeedStatus | null>(null);
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotices = useCallback(async (selectedCategory: string, searchQ: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.set('category', selectedCategory);
      if (searchQ.trim()) params.set('q', searchQ.trim());
      const res = await fetch(`/api/notices?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load notices');
      const data = await res.json();
      setNotices(data.notices || []);
      setFeedStatus(data.feedStatus || null);
    } catch {
      setError('Unable to reach the Notice Board API. Start the backend server to load live notices.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotices(category, query);
    }, 180);
    return () => clearTimeout(timer);
  }, [category, query, fetchNotices]);

  const handleRefreshFeeds = async () => {
    setSyncing(true);
    try {
      await fetch('/api/notices/refresh', { method: 'POST' });
      await fetchNotices(category, query);
    } finally {
      setSyncing(false);
    }
  };

  const displayedNotices = compact ? notices.slice(0, 3) : notices;

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter notices by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[40px] ${
                category === cat
                  ? 'bg-[#233E70] text-white'
                  : 'bg-[#F5F8FC] text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!compact && (
            <search className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search notices"
                placeholder="Search notices..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white min-h-[40px]"
              />
            </search>
          )}

          <button
            type="button"
            onClick={handleRefreshFeeds}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-[#F5F8FC] text-xs font-semibold text-[#3159A5] min-h-[40px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{syncing ? 'Syncing...' : 'Sync Sources'}</span>
          </button>
        </div>
      </div>

      {/* Honest Feed Sync Status Bar */}
      {feedStatus && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#F5F8FC] border border-slate-200 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <Rss className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
            {feedStatus.configuredFeeds > 0 ? (
              <span>
                Connected to <strong>{feedStatus.configuredFeeds}</strong> external nursing feed(s)
                {feedStatus.lastSyncedAt
                  ? ` · Last synced ${new Date(feedStatus.lastSyncedAt).toLocaleString()}`
                  : ''}
              </span>
            ) : (
              <span>
                Showing verified institutional notices. Configure <code className="px-1 py-0.5 bg-white rounded border">NOTICE_FEED_URLS</code> in <code className="px-1 py-0.5 bg-white rounded border">.env</code> to enable automatic external RSS/Atom syncing.
              </span>
            )}
          </div>
          {feedStatus.lastError && (
            <span className="text-amber-800 font-medium">Feed warning: {feedStatus.lastError}</span>
          )}
        </div>
      )}

      {/* Loading / Error / Empty / Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 rounded-xl bg-slate-100 animate-pulse border border-slate-200" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-sm">Notice Board Unavailable</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      ) : displayedNotices.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-white border border-slate-200 text-slate-600">
          <p className="font-semibold text-[#233E70]">No notices matched your filter.</p>
          <p className="text-sm mt-1">Try selecting &ldquo;All&rdquo; or clearing your search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedNotices.map((notice) => {
            const isExternalUrl = notice.source_url?.startsWith('http');
            return (
              <article
                key={notice.id}
                className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#3159A5]/50 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                        notice.category === 'Admissions'
                          ? 'bg-[#F15A0A]/12 text-[#F15A0A]'
                          : 'bg-[#233E70]/10 text-[#233E70]'
                      }`}
                    >
                      {notice.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      {notice.published_at}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-[#233E70] leading-snug">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {notice.summary}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-500 truncate">
                    Source: {notice.source_name}
                  </span>
                  {notice.source_url ? (
                    isExternalUrl ? (
                      <a
                        href={notice.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#3159A5] hover:text-[#F15A0A] shrink-0"
                      >
                        <span>Read Full Notice</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={notice.source_url}
                        className="inline-flex items-center gap-1 font-semibold text-[#3159A5] hover:text-[#F15A0A] shrink-0"
                      >
                        <span>Read Full Notice</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {compact && (
        <div className="flex justify-end">
          <Link
            to="/notices"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#233E70] hover:bg-[#172A4E] text-white text-sm font-semibold transition-colors"
          >
            <span>View All Notices</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
