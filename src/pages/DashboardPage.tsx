import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Copy,
  FileEdit,
  FileSearch,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WRITING_TONES, type LetterStatus, type WritingTone } from '../types/coverLetter';
import { filterCoverLetters } from '../utils/letterValidation';
import { formatShortDate } from '../utils/letterFormatting';

export function DashboardPage() {
  const {
    letters,
    lettersLoading,
    navigate,
    openLetterInPreview,
    duplicateLetter,
    deleteLetter,
    user,
    profile,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LetterStatus | 'all'>('all');
  const [toneFilter, setToneFilter] = useState<WritingTone | 'all'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = letters.length;
    const saved = letters.filter((l) => l.status === 'saved' || l.status === 'applied').length;
    const drafts = letters.filter((l) => l.status === 'draft').length;
    const avgScore =
      total > 0 ? Math.round(letters.reduce((sum, l) => sum + (l.matchScore || 0), 0) / total) : 0;
    return { total, saved, drafts, avgScore };
  }, [letters]);

  const filteredLetters = useMemo(
    () =>
      filterCoverLetters(letters, {
        query: searchQuery,
        status: statusFilter,
        tone: toneFilter,
      }),
    [letters, searchQuery, statusFilter, toneFilter]
  );

  const chartData = useMemo(() => {
    const byTone = new Map<string, { tone: string; count: number; avgMatch: number; sum: number }>();
    for (const letter of letters) {
      const existing = byTone.get(letter.writingTone) || {
        tone: letter.writingTone,
        count: 0,
        avgMatch: 0,
        sum: 0,
      };
      existing.count += 1;
      existing.sum += letter.matchScore || 0;
      existing.avgMatch = Math.round(existing.sum / existing.count);
      byTone.set(letter.writingTone, existing);
    }
    return [...byTone.values()];
  }, [letters]);

  const firstName = (user?.displayName || profile.name || 'Candidate').split(' ')[0];

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track your tailored cover letters, ATS alignment scores, and application drafts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileSearch className="w-4 h-4 text-indigo-600" />
            <span>Analyze Resume</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/generator')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Generate New Cover Letter</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <section aria-label="Workspace statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Cover Letters</p>
          <p
            data-testid="stat-total-letters"
            className="font-mono text-3xl font-semibold text-slate-900 mt-2 tabular-nums"
          >
            {stats.total}
          </p>
          <p className="text-xs text-slate-500 mt-1">Generated &amp; stored</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Saved &amp; Applied</p>
          <p
            data-testid="stat-saved-letters"
            className="font-mono text-3xl font-semibold text-slate-900 mt-2 tabular-nums"
          >
            {stats.saved}
          </p>
          <p className="text-xs text-emerald-700 mt-1">Ready for recruiters</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Draft Cover Letters</p>
          <p
            data-testid="stat-draft-letters"
            className="font-mono text-3xl font-semibold text-slate-900 mt-2 tabular-nums"
          >
            {stats.drafts}
          </p>
          <p className="text-xs text-amber-700 mt-1">In progress</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Average ATS Match</p>
          <p className="font-mono text-3xl font-semibold text-blue-700 mt-2 tabular-nums">
            {stats.avgScore}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Keyword overlap score</p>
        </div>
      </section>

      {/* Analytics + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Average ATS Match by Writing Tone
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Compare keyword alignment across the tones used in your saved cover letters.
              </p>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="tone"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                    formatter={(value: unknown) => [`${String(value)}%`, 'Avg ATS Match']}
                  />
                  <Bar dataKey="avgMatch" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500">
              Generate your first cover letter to view ATS match analytics.
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">Quick Workflows</h2>
            <p className="text-xs text-slate-500 mt-1">
              Jump directly to your most common job application tasks.
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('/generator')}
                className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors flex items-center gap-3"
              >
                <FileEdit className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Create Tailored Letter</p>
                  <p className="text-xs text-slate-500">Upload resume &amp; paste job description</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/analyzer')}
                className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors flex items-center gap-3"
              >
                <FileSearch className="w-4 h-4 text-indigo-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Score Resume Match</p>
                  <p className="text-xs text-slate-500">Find missing ATS keywords &amp; LinkedIn copy</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/saved')}
                className="w-full text-left px-4 py-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-colors flex items-center gap-3"
              >
                <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Browse Saved Library</p>
                  <p className="text-xs text-slate-500">Export PDF, DOCX, or edit drafts</p>
                </div>
              </button>
            </div>
          </div>

          <div className="pt-4 mt-5 border-t border-slate-100 text-xs text-slate-500">
            {user
              ? 'Synced privately to your Google account.'
              : 'Using local browser workspace. Sign in anytime to sync across devices.'}
          </div>
        </div>
      </section>

      {/* Search, Filter & Recent Letters Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Cover Letters
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing {filteredLetters.length} of {letters.length} cover letters
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="Search cover letters"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title or company..."
                className="w-full sm:w-60 pl-9 pr-3 py-2 text-sm bg-[#F8F9FB] border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500"
              />
            </div>

            {/* Interactive Status Segmented Control */}
            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
            >
              {(['all', 'saved', 'draft', 'applied'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by writing tone"
              value={toneFilter}
              onChange={(e) => setToneFilter(e.target.value as WritingTone | 'all')}
              className="px-3 py-2 text-xs font-medium bg-[#F8F9FB] border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="all">All Tones</option>
              {WRITING_TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {lettersLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((row) => (
              <div key={row} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredLetters.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-base font-semibold text-slate-900">
              {letters.length === 0 ? 'No cover letters yet' : 'No matching cover letters'}
            </p>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              {letters.length === 0
                ? 'Generate your first personalized cover letter using your resume and a target job description.'
                : 'Try adjusting your search query, status tab, or writing tone filter.'}
            </p>
            {letters.length === 0 ? (
              <button
                type="button"
                onClick={() => navigate('/generator')}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                Generate First Cover Letter
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setToneFilter('all');
                }}
                className="mt-4 text-sm font-semibold text-blue-700 hover:underline"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-slate-500">
                  <th className="py-3 px-5">Role &amp; Company</th>
                  <th className="py-3 px-4">Tone</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">ATS Match</th>
                  <th className="py-3 px-4 text-right">Updated</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredLetters.map((letter) => (
                  <tr key={letter.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => openLetterInPreview(letter.id)}
                        className="text-left group"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {letter.jobTitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{letter.companyName}</p>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {letter.writingTone}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold capitalize ${
                          letter.status === 'applied'
                            ? 'text-indigo-700'
                            : letter.status === 'saved'
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                        }`}
                      >
                        {letter.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      {letter.matchScore}%
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatShortDate(letter.updatedAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openLetterInPreview(letter.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => void duplicateLetter(letter)}
                          aria-label={`Duplicate ${letter.jobTitle}`}
                          title="Duplicate as draft"
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteId === letter.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              void deleteLetter(letter.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(letter.id)}
                            aria-label={`Delete ${letter.jobTitle}`}
                            title="Delete cover letter"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
