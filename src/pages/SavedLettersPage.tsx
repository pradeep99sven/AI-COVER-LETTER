import { useMemo, useState } from 'react';
import { Copy, FileDown, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WRITING_TONES, type LetterStatus, type WritingTone } from '../types/coverLetter';
import { filterCoverLetters } from '../utils/letterValidation';
import { countWords, formatShortDate } from '../utils/letterFormatting';
import { exportCoverLetterToDocx, exportCoverLetterToPdf } from '../utils/documentExport';

export function SavedLettersPage() {
  const {
    letters,
    navigate,
    openLetterInPreview,
    saveLetter,
    duplicateLetter,
    deleteLetter,
    notify,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LetterStatus | 'all'>('all');
  const [toneFilter, setToneFilter] = useState<WritingTone | 'all'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterCoverLetters(letters, { query, status: statusFilter, tone: toneFilter }),
    [letters, query, statusFilter, toneFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Saved Cover Letters
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage all generated letters, drafts, and submitted applications across companies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/generator')}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Cover Letter</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search saved cover letters"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by job title, company, or letter text..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8F9FB] border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Status filter" className="inline-flex p-1 bg-slate-100 rounded-lg">
            {(['all', 'saved', 'draft', 'applied'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <select
            aria-label="Tone filter"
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

      {/* Cards List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            No cover letters match your current view
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Clear your search filters or generate a new cover letter for your next role.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((letter) => (
            <article
              key={letter.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openLetterInPreview(letter.id)}
                      className="text-left font-display text-base font-bold text-slate-900 hover:text-blue-700 transition-colors"
                    >
                      {letter.jobTitle}
                    </button>
                    <p className="text-sm text-slate-600 mt-0.5">{letter.companyName}</p>
                  </div>

                  <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0">
                    {letter.matchScore}% match
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 mt-2">
                  <span>{letter.writingTone}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize font-medium text-slate-700">{letter.status}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{countWords(letter.generatedContent)} words</span>
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatShortDate(letter.updatedAt)}</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mt-3 line-clamp-3">
                  {letter.generatedContent}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openLetterInPreview(letter.id)}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Open &amp; Edit
                  </button>

                  <select
                    aria-label={`Change status for ${letter.jobTitle}`}
                    value={letter.status}
                    onChange={(e) => {
                      void saveLetter({ ...letter, status: e.target.value as LetterStatus }, false);
                      notify('success', `Updated status to ${e.target.value}.`);
                    }}
                    className="px-2 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                  >
                    <option value="draft">Draft</option>
                    <option value="saved">Saved</option>
                    <option value="applied">Applied</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      exportCoverLetterToPdf(letter);
                      notify('success', 'Downloaded PDF.');
                    }}
                    className="px-2 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md inline-flex items-center gap-1"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void exportCoverLetterToDocx(letter).then(() =>
                        notify('success', 'Downloaded DOCX.')
                      );
                    }}
                    className="px-2 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                  >
                    DOCX
                  </button>
                  <button
                    type="button"
                    aria-label={`Duplicate ${letter.jobTitle}`}
                    onClick={() => void duplicateLetter(letter)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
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
                      className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded-md"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${letter.jobTitle}`}
                      onClick={() => setConfirmDeleteId(letter.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
