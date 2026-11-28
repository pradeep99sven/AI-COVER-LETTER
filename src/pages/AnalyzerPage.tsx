import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileUp,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeResumeApi, parseResumeFile } from '../services/api';
import { SAMPLE_GENERATOR_INPUT } from '../data/sampleData';
import type { ResumeAnalysisResult } from '../types/coverLetter';

export function AnalyzerPage() {
  const { profile, setDraftGeneratorPrefill, navigate, notify } = useApp();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [targetRole, setTargetRole] = useState('');
  const [resumeText, setResumeText] = useState(profile.defaultResume || '');
  const [jobDescription, setJobDescription] = useState('');
  const [linkedinSummary, setLinkedinSummary] = useState('');
  const [parsing, setParsing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);

  const handleUpload = async (file: File | null | undefined) => {
    if (!file) return;
    setParsing(true);
    setError(null);
    try {
      const parsed = await parseResumeFile(file);
      setResumeText(parsed.text);
      notify('success', `Loaded ${parsed.wordCount} words from ${parsed.fileName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to extract resume text.';
      setError(msg);
      notify('error', msg);
    } finally {
      setParsing(false);
    }
  };

  const handleLoadSample = () => {
    setTargetRole(SAMPLE_GENERATOR_INPUT.jobTitle);
    setResumeText(SAMPLE_GENERATOR_INPUT.resumeContent);
    setJobDescription(SAMPLE_GENERATOR_INPUT.jobDescription);
    setLinkedinSummary(
      'B2B SaaS Product Manager focused on workflow automation, onboarding activation, and self-serve growth.'
    );
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (resumeText.trim().length < 30 || jobDescription.trim().length < 30) {
      setError('Enter at least 30 characters for both your resume and the target job description.');
      return;
    }

    setAnalyzing(true);
    try {
      const analysis = await analyzeResumeApi({
        resumeText,
        jobDescription,
        targetRole,
        linkedinSummary,
      });
      setResult(analysis);
      notify('success', `Resume analysis complete (${analysis.matchScore}% ATS match).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Resume analysis failed.';
      setError(msg);
      notify('error', msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendToGenerator = () => {
    setDraftGeneratorPrefill({
      jobTitle: targetRole || undefined,
      resumeContent: resumeText,
      jobDescription,
    });
    navigate('/generator');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            AI Resume Analyzer &amp; ATS Matcher
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Score your resume against any job description, uncover missing ATS keywords, and get
            LinkedIn headline &amp; phrasing improvements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Load Sample Inputs
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm"
        >
          <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleAnalyze} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="analyzer-role" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Job Title
            </label>
            <input
              id="analyzer-role"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Product Manager"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="analyzer-linkedin" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Current LinkedIn Headline / Bio <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="analyzer-linkedin"
              type="text"
              value={linkedinSummary}
              onChange={(e) => setLinkedinSummary(e.target.value)}
              placeholder="Paste your current LinkedIn headline or short About summary"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="analyzer-resume" className="text-xs font-semibold text-slate-700">
                Your Resume Content <span className="text-red-600">*</span>
              </label>
              <div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => {
                    void handleUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={parsing}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>{parsing ? 'Parsing...' : 'Upload PDF/DOCX'}</span>
                </button>
              </div>
            </div>
            <textarea
              id="analyzer-resume"
              rows={9}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume or upload a PDF/DOCX file..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="analyzer-jd" className="block text-xs font-semibold text-slate-700">
              Target Job Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="analyzer-jd"
              rows={9}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job posting responsibilities and qualifications..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg leading-relaxed"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Resume &amp; ATS Alignment...</span>
              </>
            ) : (
              <>
                <FileSearch className="w-4 h-4" />
                <span>Analyze Resume Match</span>
              </>
            )}
          </button>
        </div>
      </form>

      {result && (
        <section className="space-y-6">
          {/* Score & Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-3 lg:border-r lg:border-slate-200 lg:pr-6">
              <p className="text-xs font-semibold text-slate-500">Resume-to-Job Match Score</p>
              <p className="font-mono text-4xl font-bold text-blue-700 mt-1 tabular-nums">
                {result.matchScore}%
              </p>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(4, result.matchScore))}%` }}
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <h2 className="font-display text-base font-bold text-slate-900">Alignment Summary</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{result.summary}</p>
            </div>

            <div className="lg:col-span-3 flex lg:justify-end">
              <button
                type="button"
                onClick={handleSendToGenerator}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap"
              >
                <span>Draft Cover Letter</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Keywords & LinkedIn */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                ATS Keyword Analysis
              </h3>
              <div>
                <p className="text-xs font-semibold text-emerald-700 mb-1">
                  Matched Keywords ({result.atsKeywords.matched.length})
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {result.atsKeywords.matched.length > 0
                    ? result.atsKeywords.matched.join(' · ')
                    : 'No direct keyword overlap detected yet.'}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-amber-700 mb-1">
                  Missing or Under-Represented Keywords ({result.atsKeywords.missing.length})
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {result.atsKeywords.missing.length > 0
                    ? result.atsKeywords.missing.join(' · ')
                    : 'Strong coverage across extracted job description terms.'}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Suggested LinkedIn Headline &amp; Writing Strategy
              </h3>
              {result.linkedinHeadline && (
                <div className="bg-[#F8F9FB] border border-slate-200 rounded-lg p-3.5">
                  <p className="text-xs font-semibold text-indigo-700 mb-1">
                    Recommended LinkedIn Headline
                  </p>
                  <p className="text-sm font-medium text-slate-900">{result.linkedinHeadline}</p>
                </div>
              )}
              <ul className="space-y-2 text-sm text-slate-700">
                {result.writingTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strengths, Gaps & Bullet Improvements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">Key Strengths</h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-slate-900">Gaps to Address</h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.gaps.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {result.bulletImprovements.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Phrasing &amp; Impact Improvements
              </h3>
              <div className="divide-y divide-slate-100">
                {result.bulletImprovements.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-slate-500">{item.originalTopic}</p>
                    <p className="text-sm text-slate-800 mt-1 leading-relaxed">{item.suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
