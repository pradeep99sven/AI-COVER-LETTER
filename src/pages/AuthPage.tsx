import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { navigate, signInWithGoogle, user } = useApp();
  const [signingIn, setSigningIn] = useState(false);

  const isSignup = mode === 'signup';

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-16 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-sm font-medium text-blue-700">
            {isSignup ? 'Create your workspace account' : 'Welcome back'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {isSignup
              ? 'Save your resumes, tones, and cover letters in one workspace'
              : 'Sign in to access your synced cover letters'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Sign in with Google via Firebase Authentication to sync your profile, preferences, and
            cover letter library securely across devices with strict owner-only database rules.
          </p>

          <ul className="space-y-3 text-sm text-slate-700 pt-2">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <span>Private Firestore storage restricted strictly to your authenticated user ID</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <span>Save default resume details and writing tone so every new letter starts faster</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <span>Access full version history, draft tracking, and instant PDF/DOCX export</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {isSignup ? 'Sign Up' : 'Sign In'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {isSignup
                  ? 'Continue with Google to create your cloud-synced account immediately.'
                  : 'Sign in with your Google account to open your dashboard.'}
              </p>
            </div>

            {user ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold text-emerald-900">
                  Signed in as {user.displayName || user.email}
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.46-1.71 4.29-5.27 4.29-3.17 0-5.76-2.63-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.01.77 3.7 1.43l2.52-2.44C16.77 4.1 14.68 3.2 12.17 3.2 7.03 3.2 2.88 7.35 2.88 12.5s4.15 9.3 9.29 9.3c5.36 0 8.92-3.77 8.92-9.08 0-.61-.07-1.08-.15-1.62z"
                    />
                  </svg>
                  <span>
                    {signingIn
                      ? 'Opening Google Sign-In...'
                      : isSignup
                        ? 'Sign Up with Google'
                        : 'Continue with Google'}
                  </span>
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="px-3 text-xs text-slate-400">or try immediately</span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <span>Continue in Local Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-slate-800">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Authentication Configuration Note</span>
              </div>
              <p>
                Google Authentication is pre-configured via Firebase Auth. If you wish to also offer
                Email &amp; Password sign-in in your own deployment, enable the Email/Password
                provider in Firebase Console under Authentication &rarr; Sign-in method.
              </p>
            </div>

            <div className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
              {isSignup ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  New to AI Cover Letter Generator?{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className="font-semibold text-blue-700 hover:underline"
                  >
                    Create Account
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
