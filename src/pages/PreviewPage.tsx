import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  FileEdit,
  FileText,
  Lightbulb,
  Loader2,
  Mail,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COVER_LETTER_TEMPLATES,
  WRITING_TONES,
  type CoverLetterRecord,
  type LetterStatus,
  type TemplateId,
  type WritingTone,
} from '../types/coverLetter';
import { refineCoverLetterApi } from '../services/api';
import { exportCoverLetterToDocx, exportCoverLetterToPdf } from '../utils/documentExport';
import {
  countWords,
  estimateReadingSeconds,
  formatShortDate,
  replaceParagraphAt,
  splitParagraphs,
} from '../utils/letterFormatting';
import { computeAtsMatch } from '../utils/atsScoring';

export function PreviewPage() {
  const { activeLetter, saveLetter, navigate, notify } = useApp();

  const [draft, setDraft] = useState<CoverLetterRecord | null>(activeLetter);
  const [viewMode, setViewMode] = useState<'preview' | 'edit' | 'email'>('preview');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  // Paragraph / opening / closing rewrite state
  const [selectedParagraphIdx, setSelectedParagraphIdx] = useState<number>(1);
  const [paragraphInstruction, setParagraphInstruction] = useState('');
  const [suggestions, setSuggestions] = useState<{ category: string; advice: string }[]>([]);

  useEffect(() => {
    setDraft(activeLetter);
    setSuggestions([]);
  }, [activeLetter]);

  const paragraphs = useMemo(
    () => (draft ? splitParagraphs(draft.generatedContent) : []),
    [draft]
  );

  if (!draft) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
        <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h1 className="font-display text-xl font-bold text-slate-900">
          No cover letter selected
        </h1>
        <p className="text-sm text-slate-600 mt-2">
          Generate a new cover letter or open one from your Saved Cover Letters library to preview,
          edit, and export it.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/generator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Generate Cover Letter
          </button>
          <button
            type="button"
            onClick={() => navigate('/saved')}
            className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            Open Saved Letters
          </button>
        </div>
      </div>
    );
  }

  const candidateContext = [
    draft.resumeContent,
    draft.professionalExperience,
    draft.skills,
    draft.education,
    draft.additionalAchievements,
  ]
    .filter(Boolean)
    .join('\n\n');

  const wordCount = countWords(draft.generatedContent);
  const readingSeconds = estimateReadingSeconds(draft.generatedContent);
  const contactLine = [draft.email, draft.phone, draft.location].filter(Boolean).join('  ·  ');

  const persistUpdate = async (next: CoverLetterRecord, toastText?: string) => {
    setDraft(next);
    setSaving(true);
    try {
      await saveLetter(next, false);
      if (toastText) notify('success', toastText);
    } catch {
      notify('error', 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleManualContentChange = (nextContent: string) => {
    const ats = computeAtsMatch(`${candidateContext}\n${nextContent}`, draft.jobDescription);
    setDraft({
      ...draft,
      generatedContent: nextContent,
      matchScore: ats.score,
      matchedKeywords: ats.matchedKeywords,
      missingKeywords: ats.missingKeywords,
    });
  };

  const handleSaveChanges = async (overrideStatus?: LetterStatus) => {
    const updated: CoverLetterRecord = {
      ...draft,
      status: overrideStatus || draft.status,
    };
    await persistUpdate(
      updated,
      overrideStatus ? `Marked cover letter as ${overrideStatus}.` : 'Cover letter changes saved.'
    );
  };

  const handleCopy = async () => {
    const textToCopy =
      viewMode === 'email' && draft.emailVersion ? draft.emailVersion : draft.generatedContent;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      notify('success', viewMode === 'email' ? 'Email copied to clipboard.' : 'Cover letter copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('error', 'Clipboard copy was blocked by your browser.');
    }
  };

  const handleDownloadPdf = () => {
    exportCoverLetterToPdf(draft);
    notify('success', 'Downloaded PDF cover letter.');
  };

  const handleDownloadDocx = async () => {
    try {
      await exportCoverLetterToDocx(draft);
      notify('success', 'Downloaded DOCX cover letter.');
    } catch {
      notify('error', 'Failed to generate DOCX file.');
    }
  };

  const handlePrint = () => {
    setViewMode('preview');
    window.setTimeout(() => window.print(), 100);
  };

  const runAiRefinement = async (
    action: 'regenerate' | 'shorter' | 'longer' | 'grammar' | 'tone',
    newTone?: WritingTone
  ) => {
    const toneToUse = newTone || draft.writingTone;
    setBusyAction(action === 'tone' ? `tone:${toneToUse}` : action);
    try {
      const result = await refineCoverLetterApi({
        action,
        currentContent: draft.generatedContent,
        jobTitle: draft.jobTitle,
        companyName: draft.companyName,
        jobDescription: draft.jobDescription,
        candidateContext,
        targetTone: toneToUse,
        language: draft.language,
      });

      if (!result.generatedContent) {
        throw new Error('No updated content returned.');
      }

      const versionLabelMap: Record<string, string> = {
        regenerate: `Version ${draft.versions.length + 1} — Regenerated`,
        shorter: `Version ${draft.versions.length + 1} — Concise`,
        longer: `Version ${draft.versions.length + 1} — Expanded`,
        grammar: `Version ${draft.versions.length + 1} — Polished`,
        tone: `Version ${draft.versions.length + 1} — ${toneToUse}`,
      };

      const nextVersions = [
        ...draft.versions.slice(-9),
        {
          id: `v_${Date.now()}`,
          label: versionLabelMap[action],
          tone: toneToUse,
          content: result.generatedContent,
          createdAt: new Date().toISOString(),
        },
      ];

      const updated: CoverLetterRecord = {
        ...draft,
        writingTone: toneToUse,
        generatedContent: result.generatedContent,
        matchScore: result.matchScore ?? draft.matchScore,
        matchedKeywords: result.matchedKeywords ?? draft.matchedKeywords,
        missingKeywords: result.missingKeywords ?? draft.missingKeywords,
        versions: nextVersions,
      };

      await persistUpdate(updated, `Applied AI update (${versionLabelMap[action]}).`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'AI refinement failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRewriteParagraph = async () => {
    const safeIdx = Math.min(Math.max(0, selectedParagraphIdx), Math.max(0, paragraphs.length - 1));
    const targetParagraph = paragraphs[safeIdx];
    if (!targetParagraph) return;

    setBusyAction('rewrite_paragraph');
    try {
      const result = await refineCoverLetterApi({
        action: 'rewrite_paragraph',
        currentContent: draft.generatedContent,
        jobTitle: draft.jobTitle,
        companyName: draft.companyName,
        jobDescription: draft.jobDescription,
        candidateContext,
        targetTone: draft.writingTone,
        language: draft.language,
        paragraphText: targetParagraph,
        customInstruction: paragraphInstruction,
      });

      if (!result.rewrittenParagraph) {
        throw new Error('No rewritten paragraph returned.');
      }

      const updatedContent = replaceParagraphAt(
        draft.generatedContent,
        safeIdx,
        result.rewrittenParagraph
      );
      const ats = computeAtsMatch(`${candidateContext}\n${updatedContent}`, draft.jobDescription);
      const updated: CoverLetterRecord = {
        ...draft,
        generatedContent: updatedContent,
        matchScore: ats.score,
        matchedKeywords: ats.matchedKeywords,
        missingKeywords: ats.missingKeywords,
      };
      setParagraphInstruction('');
      await persistUpdate(updated, 'Rewrote selected paragraph.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Paragraph rewrite failed.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateEmailVersion = async () => {
    setBusyAction('email_version');
    try {
      const result = await refineCoverLetterApi({
        action: 'email_version',
        currentContent: draft.generatedContent,
        jobTitle: draft.jobTitle,
        companyName: draft.companyName,
        jobDescription: draft.jobDescription,
        candidateContext,
        language: draft.language,
      });
      if (!result.emailVersion) {
        throw new Error('Failed to generate email version.');
      }
      const updated = { ...draft, emailVersion: result.emailVersion };
      setViewMode('email');
      await persistUpdate(updated, 'Generated recruiter-ready email version.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Could not create email version.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleGetSuggestions = async () => {
    setBusyAction('suggestions');
    try {
      const result = await refineCoverLetterApi({
        action: 'suggestions',
        currentContent: draft.generatedContent,
        jobTitle: draft.jobTitle,
        companyName: draft.companyName,
        jobDescription: draft.jobDescription,
        candidateContext,
      });
      setSuggestions(result.suggestions || []);
      notify('info', 'AI writing suggestions ready.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to fetch suggestions.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleTemplateChange = (templateId: TemplateId) => {
    void persistUpdate({ ...draft, templateId });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 truncate">
            {draft.jobTitle} — {draft.companyName}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
            <span>Tone: {draft.writingTone}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{wordCount} words</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">~{readingSeconds}s read</span>
            <span aria-hidden="true">·</span>
            <span>Status: {draft.status}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadDocx()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>DOCX</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Main Split: Document Canvas + AI Customization Sidebar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Document Area */}
        <div className="xl:col-span-8 space-y-4">
          {/* View Mode & Template Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
            <div role="tablist" aria-label="Document view mode" className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'preview'}
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'preview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Document Preview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'edit'}
                onClick={() => setViewMode('edit')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'edit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Edit Letter
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'email'}
                onClick={() => setViewMode('email')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'email' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Email Version
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Select document template"
                value={draft.templateId}
                onChange={(e) => handleTemplateChange(e.target.value as TemplateId)}
                className="px-2.5 py-1.5 text-xs font-medium bg-[#F8F9FB] border border-slate-200 rounded-lg text-slate-700"
              >
                {COVER_LETTER_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Cover letter status"
                value={draft.status}
                onChange={(e) => void handleSaveChanges(e.target.value as LetterStatus)}
                className="px-2.5 py-1.5 text-xs font-medium bg-[#F8F9FB] border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="draft">Draft</option>
                <option value="saved">Saved</option>
                <option value="applied">Applied</option>
              </select>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveChanges()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </div>

          {/* Paper Surface */}
          {viewMode === 'preview' && (
            <article
              data-testid="cover-letter-document"
              className="print-document bg-white border border-slate-200 rounded-xl shadow-sm p-8 sm:p-12 text-slate-900"
            >
              {/* Template Letterhead */}
              {draft.templateId === 'classic' && (
                <header className="text-center pb-6 mb-8 border-b border-slate-300">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    {draft.fullName}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5">{contactLine}</p>
                </header>
              )}

              {draft.templateId === 'modern' && (
                <header className="pb-6 mb-8 border-b-2 border-blue-600 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-blue-900">
                      {draft.fullName}
                    </h2>
                    <p className="text-sm font-medium text-slate-600 mt-0.5">{draft.jobTitle}</p>
                  </div>
                  <div className="text-xs text-slate-500 sm:text-right space-y-0.5">
                    <p>{draft.email}</p>
                    {draft.phone && <p>{draft.phone}</p>}
                    {draft.location && <p>{draft.location}</p>}
                  </div>
                </header>
              )}

              {draft.templateId === 'minimal' && (
                <header className="pb-5 mb-7 border-b border-slate-200">
                  <h2 className="font-display text-xl font-bold text-slate-900">{draft.fullName}</h2>
                  <p className="text-xs text-slate-500 mt-1">{contactLine}</p>
                </header>
              )}

              {/* Recipient Block */}
              <div className="text-xs text-slate-600 space-y-1 mb-7">
                <p>{formatShortDate(draft.updatedAt)}</p>
                {draft.hiringManagerName && (
                  <p className="font-semibold text-slate-800">{draft.hiringManagerName}</p>
                )}
                <p className="font-semibold text-slate-800">{draft.companyName}</p>
                <p className="text-slate-500">Re: {draft.jobTitle}</p>
              </div>

              {/* Letter Paragraphs */}
              <div className="space-y-4 text-[15px] leading-[1.72] text-slate-800 whitespace-pre-line">
                {paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </article>
          )}

          {viewMode === 'edit' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <label htmlFor="manual-editor" className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <FileEdit className="w-4 h-4 text-blue-600" />
                  Direct Inline Editor
                </label>
                <span className="text-xs text-slate-500">Separate paragraphs with a blank line</span>
              </div>
              <textarea
                id="manual-editor"
                rows={18}
                value={draft.generatedContent}
                onChange={(e) => handleManualContentChange(e.target.value)}
                className="w-full p-4 text-[15px] leading-relaxed text-slate-900 border border-slate-300 rounded-lg focus:border-blue-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Done Editing
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveChanges()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {viewMode === 'email' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Email-Ready Cover Letter
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Concise recruiter outreach version ready to paste into Gmail or Outlook.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleGenerateEmailVersion()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg whitespace-nowrap"
                >
                  {busyAction === 'email_version' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mail className="w-3.5 h-3.5" />
                  )}
                  <span>{draft.emailVersion ? 'Regenerate Email' : 'Generate Email Version'}</span>
                </button>
              </div>

              {draft.emailVersion ? (
                <textarea
                  aria-label="Email cover letter editor"
                  rows={14}
                  value={draft.emailVersion}
                  onChange={(e) => setDraft({ ...draft, emailVersion: e.target.value })}
                  className="w-full p-4 text-sm leading-relaxed text-slate-900 border border-slate-300 rounded-lg focus:border-blue-500"
                />
              ) : (
                <div className="py-12 text-center border border-dashed border-slate-200 rounded-lg bg-[#F8F9FB]">
                  <p className="text-sm font-medium text-slate-700">No email version generated yet</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Click &ldquo;Generate Email Version&rdquo; above to turn this cover letter into
                    a crisp 150-word recruiter email with a subject line.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Version History Switcher */}
          {draft.versions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 no-print">
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                Saved Versions ({draft.versions.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {draft.versions.map((ver) => {
                  const isCurrent = ver.content.trim() === draft.generatedContent.trim();
                  return (
                    <button
                      key={ver.id}
                      type="button"
                      onClick={() => {
                        setDraft({
                          ...draft,
                          generatedContent: ver.content,
                          writingTone: ver.tone,
                        });
                        notify('info', `Switched to ${ver.label}.`);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        isCurrent
                          ? 'bg-blue-50 border-blue-600 text-blue-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {ver.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right AI Customization & ATS Sidebar */}
        <aside className="xl:col-span-4 space-y-4 no-print">
          {/* ATS Match Card */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">ATS Keyword Match</h2>
              <span className="font-mono text-lg font-bold text-blue-700 tabular-nums">
                {draft.matchScore}%
              </span>
            </div>

            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(4, draft.matchScore))}%` }}
              />
            </div>

            {draft.matchedKeywords.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-emerald-700 mb-1">Matched Keywords</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {draft.matchedKeywords.join(' · ')}
                </p>
              </div>
            )}

            {draft.missingKeywords.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-amber-700 mb-1">
                  Suggested Keywords to Consider
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {draft.missingKeywords.join(' · ')}
                </p>
              </div>
            )}
          </section>

          {/* AI Customization Tools */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-indigo-600" />
              <h2 className="font-display text-sm font-bold text-slate-900">AI Refinements</h2>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void runAiRefinement('regenerate')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg disabled:opacity-50"
              >
                {busyAction === 'regenerate' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>Regenerate</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void runAiRefinement('grammar')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg disabled:opacity-50"
              >
                {busyAction === 'grammar' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Improve Grammar</span>
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void runAiRefinement('shorter')}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg disabled:opacity-50"
              >
                {busyAction === 'shorter' ? 'Shortening...' : 'Make Shorter'}
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void runAiRefinement('longer')}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg disabled:opacity-50"
              >
                {busyAction === 'longer' ? 'Expanding...' : 'Make Longer'}
              </button>
            </div>

            {/* Tone Switcher */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <label htmlFor="change-tone" className="block text-xs font-semibold text-slate-700">
                Change Writing Tone
              </label>
              <div className="flex gap-2">
                <select
                  id="change-tone"
                  value={draft.writingTone}
                  onChange={(e) => void runAiRefinement('tone', e.target.value as WritingTone)}
                  disabled={busyAction !== null}
                  className="flex-1 px-3 py-2 text-xs font-medium bg-[#F8F9FB] border border-slate-200 rounded-lg text-slate-800"
                >
                  {WRITING_TONES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Paragraph / Opening / Closing Rewriter */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <label
                htmlFor="paragraph-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Rewrite Opening, Body, or Closing Paragraph
              </label>
              <select
                id="paragraph-select"
                value={selectedParagraphIdx}
                onChange={(e) => setSelectedParagraphIdx(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-[#F8F9FB] border border-slate-200 rounded-lg text-slate-800"
              >
                {paragraphs.map((p, idx) => {
                  const tag =
                    idx === 0
                      ? 'Greeting'
                      : idx === 1
                        ? 'Opening Paragraph'
                        : idx === paragraphs.length - 1
                          ? 'Closing / Sign-off'
                          : `Body Paragraph ${idx}`;
                  return (
                    <option key={idx} value={idx}>
                      {tag}: {p.slice(0, 38)}...
                    </option>
                  );
                })}
              </select>
              <input
                type="text"
                aria-label="Custom rewrite instruction"
                value={paragraphInstruction}
                onChange={(e) => setParagraphInstruction(e.target.value)}
                placeholder="Optional: e.g., Emphasize metrics & leadership"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
              />
              <button
                type="button"
                disabled={busyAction !== null || paragraphs.length === 0}
                onClick={() => void handleRewriteParagraph()}
                className="w-full py-2 px-3 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 rounded-lg transition-colors"
              >
                {busyAction === 'rewrite_paragraph' ? 'Rewriting Paragraph...' : 'Rewrite Selected Paragraph'}
              </button>
            </div>

            {/* AI Writing Improvement Suggestions */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleGetSuggestions()}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-lg transition-colors"
              >
                {busyAction === 'suggestions' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                )}
                <span>Get AI Writing Suggestions</span>
              </button>

              {suggestions.length > 0 && (
                <ul className="space-y-2.5 pt-1">
                  {suggestions.map((s, idx) => (
                    <li
                      key={idx}
                      className="text-xs bg-[#F8F9FB] border border-slate-200/80 rounded-lg p-3"
                    >
                      <p className="font-semibold text-slate-900">{s.category}</p>
                      <p className="text-slate-600 mt-0.5 leading-relaxed">{s.advice}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
