import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileCheck2,
  FileDown,
  FileText,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FAQ_ITEMS,
  HERO_STUDIO_IMAGE,
  ILLUSTRATIVE_TESTIMONIALS,
  PRICING_PLANS,
} from '../data/sampleData';

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Upload Your Resume',
    description:
      'Drop in a PDF or DOCX resume—or paste your background—so every qualification stays anchored in real experience.',
  },
  {
    number: '02',
    title: 'Add Your Job Description',
    description:
      'Paste the target role and company details. The analyzer extracts key requirements and recruiter ATS keywords automatically.',
  },
  {
    number: '03',
    title: 'Generate Your Cover Letter',
    description:
      'Pick from seven distinct writing tones and generate a tailored, fact-grounded letter in seconds with live inline editing.',
  },
  {
    number: '04',
    title: 'Download and Apply',
    description:
      'Switch layouts, copy an email-ready version for recruiters, or export a crisp PDF or Word DOCX document immediately.',
  },
];

export function LandingPage() {
  const { navigate } = useApp();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="bg-[#F8F9FB]">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-blue-700">
                Personalized, ATS-ready cover letters grounded in your resume
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-900 leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Create Your Perfect Cover Letter in Seconds
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Upload your resume, paste the job description, and generate a tailored,
                recruiter-ready cover letter that matches your actual achievements to the role—never
                generic filler, never invented credentials.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/generator')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>Generate Cover Letter</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
                >
                  Learn More
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span>PDF &amp; DOCX resume parsing</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span>7 writing tones</span>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span>Instant PDF &amp; DOCX export</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[280px] lg:h-full relative">
                {!heroImgFailed ? (
                  <img
                    src={HERO_STUDIO_IMAGE}
                    alt="Minimalist workspace showing a tailored cover letter being composed beside printed stationery"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-100 to-blue-50 text-slate-700">
                    <FileText className="w-10 h-10 text-blue-600 mb-3" />
                    <p className="font-display font-semibold text-lg">AI Cover Letter Studio</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Tailored letters, ATS keyword matching, and crisp exports.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Grounded capability metrics strip */}
          <div className="mt-14 pt-10 border-t border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">7 Tones</p>
              <p className="text-sm text-slate-600 mt-1">
                Professional to Executive &amp; Entry-Level voices
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                PDF + DOCX
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Parse uploaded resumes and export clean files
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                3 Templates
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Classic, Modern Editorial, and Minimalist layouts
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                Zero Fabrication
              </p>
              <p className="text-sm text-slate-600 mt-1">
                Prompted strictly to stay faithful to your resume
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-blue-700 mb-2">How It Works</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            From resume to ready-to-send letter in four steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.number}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-sm font-semibold text-indigo-600 tabular-nums">
                  {step.number}.
                </span>
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-3">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mt-2">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Asymmetric Bento Grid */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-indigo-600 mb-2">Capabilities</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                Built for serious job applications, not generic templates
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
            >
              <span>Try the AI Resume Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Wide Marquee Feature 1 */}
            <div className="md:col-span-2 bg-[#F8F9FB] border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center mb-5">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  AI-Powered Writing &amp; Resume-to-Job Alignment
                </h3>
                <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-2xl">
                  The AI reads your uploaded resume alongside the employer&apos;s job description to
                  surface your strongest relevant outcomes. It crafts an engaging opening, links
                  measurable achievements to role priorities, and avoids clichés or fabricated skills.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
                <span>Zero invented experience</span>
                <span aria-hidden="true">·</span>
                <span>Natural ATS keyword integration</span>
                <span aria-hidden="true">·</span>
                <span>Multi-language output</span>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  ATS-Friendly Content &amp; Keyword Scoring
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  See exactly which job-description keywords appear in your resume and cover letter,
                  and spot missing terms before submitting your application.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-5">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Multiple Writing Tones &amp; Granular Edits
                </h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Compare multiple saved versions, switch between seven tones, rewrite individual
                  paragraphs, improve grammar, or adjust length in one click.
                </p>
              </div>
            </div>

            {/* Wide Marquee Feature 4 */}
            <div className="md:col-span-2 bg-[#F8F9FB] border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center mb-5">
                  <FileDown className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Instant PDF, DOCX &amp; Recruiter Email Exports
                </h3>
                <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed max-w-2xl">
                  Preview your letter on crisp publication-grade paper layouts, edit any sentence
                  directly, copy to clipboard, print cleanly, download as PDF or Microsoft Word
                  DOCX, or convert into a concise outreach email.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
                <span>Classic Executive layout</span>
                <span aria-hidden="true">·</span>
                <span>Modern Editorial layout</span>
                <span aria-hidden="true">·</span>
                <span>Minimalist Linear layout</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Illustrative Testimonials */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-blue-700 mb-2">
            Illustrative Candidate Examples
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            How candidates use tailored letters across industries
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            The stories below are illustrative examples showing typical candidate workflows and
            outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ILLUSTRATIVE_TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-3">{item.outcome}</p>
                <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-3">
                <img
                  src={item.avatar}
                  alt={`Portrait of ${item.name}`}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover bg-slate-100 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {item.role} · {item.organization}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-white border-y border-slate-200/80">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-indigo-600 mb-2">Pricing</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Transparent plans for every stage of your job search
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-xl p-8 flex flex-col justify-between border ${
                  plan.featured
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-900 border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                    {plan.featured && (
                      <span className="text-xs font-semibold text-blue-300">Most Popular</span>
                    )}
                  </div>
                  <p
                    className={`text-sm mt-1 ${
                      plan.featured ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {plan.audience}
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-mono text-4xl font-bold tabular-nums">{plan.price}</span>
                    <span
                      className={`text-sm ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}
                    >
                      {plan.cadence}
                    </span>
                  </div>

                  <ul className="mt-8 space-y-3.5 text-sm">
                    {plan.limits.map((limit) => (
                      <li key={limit} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            plan.featured ? 'text-blue-400' : 'text-blue-600'
                          }`}
                        />
                        <span className={plan.featured ? 'text-slate-200' : 'text-slate-700'}>
                          {limit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/generator')}
                  className={`mt-8 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    plan.featured
                      ? 'bg-blue-600 hover:bg-blue-500 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="max-w-[920px] mx-auto px-4 sm:px-6 py-20">
        <div className="mb-10">
          <p className="text-sm font-medium text-blue-700 mb-2">FAQ</p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Frequently asked questions
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <span className="font-display text-base font-semibold text-slate-900">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Conversion Strip */}
        <div className="mt-16 bg-slate-900 text-white rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold">Ready to tailor your next application?</h2>
            <p className="text-sm text-slate-300 mt-1.5">
              Start in the generator now—upload a resume or try the pre-built sample candidate.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/generator')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>Generate Cover Letter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
