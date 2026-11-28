import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COVER_LETTER_TEMPLATES,
  SUPPORTED_LANGUAGES,
  WRITING_TONES,
  type CoverLetterFormInput,
  type CoverLetterRecord,
} from '../types/coverLetter';
import { SAMPLE_GENERATOR_INPUT } from '../data/sampleData';
import { generateCoverLetterApi, parseResumeFile } from '../services/api';
import {
  hasValidationErrors,
  validateCoverLetterForm,
  type FormValidationErrors,
} from '../utils/letterValidation';

export function GeneratorPage() {
  const {
    profile,
    settings,
    draftGeneratorPrefill,
    setDraftGeneratorPrefill,
    saveLetter,
    navigate,
    notify,
    user,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<CoverLetterFormInput>({
    fullName: profile.name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    location: profile.location || '',
    jobTitle: '',
    companyName: '',
    hiringManagerName: '',
    jobDescription: '',
    professionalExperience: profile.defaultExperience || '',
    skills: profile.defaultSkills || '',
    education: profile.defaultEducation || '',
    resumeContent: profile.defaultResume || '',
    additionalAchievements: '',
    writingTone: settings.defaultTone || 'Professional',
    templateId: settings.defaultTemplate || 'classic',
    language: settings.defaultLanguage || 'English (US)',
  });

  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [parsingFile, setParsingFile] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (draftGeneratorPrefill) {
      setForm((prev) => ({ ...prev, ...draftGeneratorPrefill }));
      setDraftGeneratorPrefill(null);
    }
  }, [draftGeneratorPrefill, setDraftGeneratorPrefill]);

  const updateField = <K extends keyof CoverLetterFormInput>(
    field: K,
    value: CoverLetterFormInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field as keyof FormValidationErrors] && !prev.candidateBackground) return prev;
      const next = { ...prev };
      delete next[field as keyof FormValidationErrors];
      if (
        field === 'resumeContent' ||
        field === 'professionalExperience' ||
        field === 'skills'
      ) {
        delete next.candidateBackground;
      }
      return next;
    });
  };

  const handleFileSelected = async (file: File | null | undefined) => {
    if (!file) return;
    setParsingFile(true);
    setApiError(null);
    try {
      const parsed = await parseResumeFile(file);
      updateField('resumeContent', parsed.text);
      setUploadedFileName(`${parsed.fileName} (${parsed.wordCount} words extracted)`);
      notify('success', `Extracted ${parsed.wordCount} words from ${parsed.fileName}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to parse resume file.';
      setApiError(msg);
      notify('error', msg);
    } finally {
      setParsingFile(false);
    }
  };

  const handleLoadSample = () => {
    setForm({
      ...SAMPLE_GENERATOR_INPUT,
      writingTone: form.writingTone,
      templateId: form.templateId,
      language: form.language,
    });
    setUploadedFileName('sample_claire_bennett_resume.txt (Loaded)');
    setErrors({});
    setApiError(null);
    notify('info', 'Loaded realistic sample candidate and job description.');
  };

  const handleFillFromProfile = () => {
    setForm((prev) => ({
      ...prev,
      fullName: profile.name || prev.fullName,
      email: profile.email || prev.email,
      phone: profile.phone || prev.phone,
      location: profile.location || prev.location,
      professionalExperience: profile.defaultExperience || prev.professionalExperience,
      skills: profile.defaultSkills || prev.skills,
      education: profile.defaultEducation || prev.education,
      resumeContent: profile.defaultResume || prev.resumeContent,
    }));
    notify('info', 'Filled candidate fields from your saved profile.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validateCoverLetterForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      notify('error', 'Please review the highlighted required fields before generating.');
      return;
    }

    setGenerating(true);
    try {
      const result = await generateCoverLetterApi(form);
      const now = new Date().toISOString();
      const newRecord: CoverLetterRecord = {
        ...form,
        id: `letter_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        userId: user ? user.uid : 'demo-workspace',
        generatedContent: result.generatedContent,
        emailVersion: '',
        status: 'saved',
        matchScore: result.matchScore,
        matchedKeywords: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        versions: [
          {
            id: `v_${Date.now()}`,
            label: `Version 1 — ${form.writingTone}`,
            tone: form.writingTone,
            content: result.generatedContent,
            createdAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      await saveLetter(newRecord, true);
      notify('success', `Generated tailored cover letter for ${form.companyName}.`);
      navigate('/preview');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate cover letter right now.';
      setApiError(message);
      notify('error', message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Cover Letter Generator
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Provide your candidate details, resume, and target job description to generate an
            ATS-aligned cover letter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleFillFromProfile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <UserCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>Fill from Profile</span>
          </button>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <span>Load Sample Candidate</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3.5 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p>{apiError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Section 1: Candidate Information */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              1. Personal Information
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Appears in your cover letter letterhead and contact footer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder="e.g. Claire Bennett"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white ${
                  errors.fullName ? 'border-red-400 bg-red-50/30' : 'border-slate-300 focus:border-blue-500'
                }`}
              />
              {errors.fullName && (
                <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="claire@example.com"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white ${
                  errors.email ? 'border-red-400 bg-red-50/30' : 'border-slate-300 focus:border-blue-500'
                }`}
              />
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+1 (415) 555-0194"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label htmlFor="location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Location
              </label>
              <input
                id="location"
                type="text"
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="San Francisco, CA"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Target Position */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              2. Target Role &amp; Job Description
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paste the full job posting for stronger ATS keyword extraction and role alignment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="jobTitle" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Job Title <span className="text-red-600">*</span>
              </label>
              <input
                id="jobTitle"
                type="text"
                value={form.jobTitle}
                onChange={(e) => updateField('jobTitle', e.target.value)}
                placeholder="e.g. Senior Product Manager"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white ${
                  errors.jobTitle ? 'border-red-400 bg-red-50/30' : 'border-slate-300 focus:border-blue-500'
                }`}
              />
              {errors.jobTitle && <p className="text-xs text-red-600 mt-1">{errors.jobTitle}</p>}
            </div>

            <div>
              <label htmlFor="companyName" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Company Name <span className="text-red-600">*</span>
              </label>
              <input
                id="companyName"
                type="text"
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="e.g. Meridian Software"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white ${
                  errors.companyName ? 'border-red-400 bg-red-50/30' : 'border-slate-300 focus:border-blue-500'
                }`}
              />
              {errors.companyName && (
                <p className="text-xs text-red-600 mt-1">{errors.companyName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="hiringManagerName"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Hiring Manager Name <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="hiringManagerName"
                type="text"
                value={form.hiringManagerName}
                onChange={(e) => updateField('hiringManagerName', e.target.value)}
                placeholder="e.g. Rachel Alvarez"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="jobDescription" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Job Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="jobDescription"
              rows={6}
              value={form.jobDescription}
              onChange={(e) => updateField('jobDescription', e.target.value)}
              placeholder="Paste the responsibilities, qualifications, and preferred skills from the job posting..."
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white leading-relaxed ${
                errors.jobDescription
                  ? 'border-red-400 bg-red-50/30'
                  : 'border-slate-300 focus:border-blue-500'
              }`}
            />
            {errors.jobDescription && (
              <p className="text-xs text-red-600 mt-1">{errors.jobDescription}</p>
            )}
          </div>
        </section>

        {/* Section 3: Resume Upload & Background */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              3. Resume &amp; Qualifications
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload a PDF or DOCX resume (max 5 MB) or fill in your experience, skills, education,
              and achievements directly.
            </p>
          </div>

          {errors.candidateBackground && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-xs text-red-700">
              {errors.candidateBackground}
            </div>
          )}

          {/* Resume Upload Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleFileSelected(e.dataTransfer.files?.[0]);
            }}
            className="border border-dashed border-slate-300 hover:border-blue-400 rounded-xl p-5 bg-[#F8F9FB] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                {parsingFile ? (
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                ) : (
                  <FileUp className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Resume Upload (PDF, DOCX, or TXT)
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Parsed securely in memory on our backend—nothing is stored without your consent.
                </p>
                {uploadedFileName && (
                  <p className="text-xs font-medium text-emerald-700 mt-1.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{uploadedFileName}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="hidden"
                aria-label="Upload resume file"
                onChange={(e) => {
                  void handleFileSelected(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={parsingFile}
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                {parsingFile ? 'Extracting Text...' : 'Choose Resume File'}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="resumeContent" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Resume Content (Extracted or Pasted)
            </label>
            <textarea
              id="resumeContent"
              rows={5}
              value={form.resumeContent}
              onChange={(e) => updateField('resumeContent', e.target.value)}
              placeholder="Uploaded PDF/DOCX text appears here automatically, or paste your full resume text..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="professionalExperience"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Professional Experience
              </label>
              <textarea
                id="professionalExperience"
                rows={4}
                value={form.professionalExperience}
                onChange={(e) => updateField('professionalExperience', e.target.value)}
                placeholder="Highlight key roles, scope, and measurable results..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skills and Qualifications
              </label>
              <textarea
                id="skills"
                rows={4}
                value={form.skills}
                onChange={(e) => updateField('skills', e.target.value)}
                placeholder="List relevant technical, analytical, and domain skills..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white leading-relaxed"
              />
            </div>

            <div>
              <label htmlFor="education" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Educational Background
              </label>
              <input
                id="education"
                type="text"
                value={form.education}
                onChange={(e) => updateField('education', e.target.value)}
                placeholder="e.g. B.S. in Computer Science, University of Michigan"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="additionalAchievements"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Additional Achievements
              </label>
              <input
                id="additionalAchievements"
                type="text"
                value={form.additionalAchievements}
                onChange={(e) => updateField('additionalAchievements', e.target.value)}
                placeholder="Awards, publications, speaking, certifications, or volunteering..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-blue-500 bg-white"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Writing Tone, Template & Language */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              4. Writing Tone, Document Template &amp; Language
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose the voice and document formatting that best match the employer&apos;s culture.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2.5">Writing Tone</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {WRITING_TONES.map((tone) => {
                const selected = form.writingTone === tone.value;
                return (
                  <button
                    key={tone.value}
                    type="button"
                    onClick={() => updateField('writingTone', tone.value)}
                    aria-pressed={selected}
                    className={`text-left p-3.5 rounded-lg border transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        selected ? 'text-blue-800' : 'text-slate-900'
                      }`}
                    >
                      {tone.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-snug">{tone.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div className="md:col-span-2">
              <p className="text-xs font-semibold text-slate-700 mb-2">Cover Letter Template</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {COVER_LETTER_TEMPLATES.map((tpl) => {
                  const selected = form.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => updateField('templateId', tpl.id)}
                      aria-pressed={selected}
                      className={`text-left p-3 rounded-lg border transition-colors ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/60'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          selected ? 'text-indigo-800' : 'text-slate-900'
                        }`}
                      >
                        {tpl.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                        {tpl.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="language" className="block text-xs font-semibold text-slate-700 mb-2">
                Output Language
              </label>
              <select
                id="language"
                value={form.language}
                onChange={(e) => updateField('language', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Submit Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-600">
            Every generated cover letter opens in the live editor where you can refine paragraphs,
            switch tones, and export to PDF or DOCX.
          </p>
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Tailored Cover Letter...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Cover Letter</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
