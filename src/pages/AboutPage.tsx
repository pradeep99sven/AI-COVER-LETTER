import { ArrowRight, CheckCircle2, Shield, Sparkles, Target } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AboutPage() {
  const { navigate } = useApp();

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-16 space-y-12">
      <section className="space-y-4">
        <p className="text-sm font-medium text-blue-700">About AI Cover Letter Generator</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Built to help job seekers communicate real achievements clearly
        </h1>
        <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
          Tailoring every job application by hand takes hours, yet copy-pasting generic cover
          letters hurts response rates. AI Cover Letter Generator bridges your actual resume and the
          hiring team&apos;s exact requirements so every submission reads like it was thoughtfully
          written from scratch.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Target className="w-5 h-5 text-blue-600" />
          <h2 className="font-display text-base font-bold text-slate-900">Zero Fabrication</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our career-consultant prompt strictly forbids inventing degrees, roles, certifications,
            or metrics. Missing qualifications are flagged transparently in the ATS gap panel.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="font-display text-base font-bold text-slate-900">Recruiter-Ready Output</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Export single-column PDF and DOCX documents with crisp typography, or switch to a
            concise outreach email format for direct hiring manager follow-ups.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <Shield className="w-5 h-5 text-slate-800" />
          <h2 className="font-display text-base font-bold text-slate-900">Privacy-First Architecture</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            AI requests execute solely on the backend server, uploaded resumes are parsed in memory
            without writing to disk, and signed-in accounts isolate documents with owner-only
            security rules.
          </p>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Platform Architecture &amp; Deployment Overview
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          The application runs a full-stack React + TypeScript + Tailwind CSS frontend paired with
          an Express backend handling server-side Gemini AI generation, in-memory PDF/DOCX resume
          extraction, and Firebase Auth + Firestore persistence.
        </p>
        <ul className="space-y-2 text-sm text-slate-700 pt-2">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <span>
              <strong>AI Engine:</strong> Server-side <code className="font-mono text-xs">@google/genai</code> SDK using <code className="font-mono text-xs">GEMINI_API_KEY</code> (never exposed to browser bundles).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <span>
              <strong>File Processing:</strong> Validated in-memory PDF (<code className="font-mono text-xs">unpdf</code>) and DOCX (<code className="font-mono text-xs">mammoth</code>) extraction plus client-side <code className="font-mono text-xs">jsPDF</code> &amp; <code className="font-mono text-xs">docx</code> export.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <span>
              <strong>Database &amp; Auth:</strong> Firebase Authentication (Google Sign-In) with hardened owner-scoped Firestore rules.
            </span>
          </li>
        </ul>

        <div className="pt-4">
          <button
            type="button"
            onClick={() => navigate('/generator')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            <span>Open Cover Letter Generator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
