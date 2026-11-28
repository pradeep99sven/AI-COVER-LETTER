import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COVER_LETTER_TEMPLATES,
  SUPPORTED_LANGUAGES,
  WRITING_TONES,
  type SubscriptionPlan,
  type TemplateId,
  type WritingTone,
} from '../types/coverLetter';

export function SettingsPage() {
  const { user, profile, settings, saveProfile, saveSettings, logout, navigate } = useApp();

  const [profileForm, setProfileForm] = useState(profile);
  const [settingsForm, setSettingsForm] = useState(settings);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setProfileForm(profile);
  }, [profile]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveProfile(profileForm);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSettings(settingsForm);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          User Profile &amp; Settings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Save your reusable contact details, default resume, and preferred tone so new cover
          letters pre-fill automatically.
        </p>
      </div>

      {/* Account Status */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">Account &amp; Sync</h2>
          <p className="text-sm text-slate-600 mt-1">
            {user
              ? `Signed in with Google as ${user.email}. Your profile, settings, and letters sync privately to Firestore.`
              : 'Currently using Local Browser Workspace. Sign in with Google to sync your saved letters across devices.'}
          </p>
        </div>
        {user ? (
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In with Google</span>
          </button>
        )}
      </section>

      {/* Candidate Profile Form */}
      <form
        onSubmit={handleProfileSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Default Candidate Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Used when clicking &ldquo;Fill from Profile&rdquo; or starting a new cover letter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="prof-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={profileForm.location}
              onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="prof-linkedin" className="block text-xs font-semibold text-slate-700 mb-1.5">
              LinkedIn Profile URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              value={profileForm.linkedinUrl}
              onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/your-profile"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="prof-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Skills &amp; Qualifications
            </label>
            <textarea
              id="prof-skills"
              rows={2}
              value={profileForm.defaultSkills}
              onChange={(e) => setProfileForm({ ...profileForm, defaultSkills: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="prof-education" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Educational Background
            </label>
            <input
              id="prof-education"
              type="text"
              value={profileForm.defaultEducation}
              onChange={(e) => setProfileForm({ ...profileForm, defaultEducation: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="prof-resume" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Saved Master Resume Text
            </label>
            <textarea
              id="prof-resume"
              rows={5}
              value={profileForm.defaultResume}
              onChange={(e) => setProfileForm({ ...profileForm, defaultResume: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg leading-relaxed"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg"
          >
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Saving Profile...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>

      {/* Generation Preferences */}
      <form
        onSubmit={handleSettingsSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Writing &amp; Workspace Preferences
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose your default tone, layout template, language, and plan tier preference.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pref-tone" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Writing Tone
            </label>
            <select
              id="pref-tone"
              value={settingsForm.defaultTone}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, defaultTone: e.target.value as WritingTone })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {WRITING_TONES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-template" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Document Template
            </label>
            <select
              id="pref-template"
              value={settingsForm.defaultTemplate}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, defaultTemplate: e.target.value as TemplateId })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {COVER_LETTER_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-lang" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Default Output Language
            </label>
            <select
              id="pref-lang"
              value={settingsForm.defaultLanguage}
              onChange={(e) =>
                setSettingsForm({ ...settingsForm, defaultLanguage: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="pref-plan" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Workspace Plan Tier
            </label>
            <select
              id="pref-plan"
              value={settingsForm.subscriptionPlan}
              onChange={(e) =>
                setSettingsForm({
                  ...settingsForm,
                  subscriptionPlan: e.target.value as SubscriptionPlan,
                })
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="free">Free Plan</option>
              <option value="pro">Pro Plan</option>
              <option value="premium">Premium Plan</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg"
          >
            <Save className="w-4 h-4" />
            <span>{savingSettings ? 'Saving Preferences...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
