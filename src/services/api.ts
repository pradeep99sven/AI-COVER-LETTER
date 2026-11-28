import type {
  CoverLetterFormInput,
  ResumeAnalysisResult,
  WritingTone,
} from '../types/coverLetter';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(msg);
  }
  return data as T;
}

export async function parseResumeFile(file: File): Promise<{
  text: string;
  fileName: string;
  wordCount: number;
}> {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await fetch('/api/parse-resume', {
    method: 'POST',
    body: formData,
  });
  return parseJsonResponse(res);
}

export async function generateCoverLetterApi(input: CoverLetterFormInput): Promise<{
  generatedContent: string;
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
}> {
  const res = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJsonResponse(res);
}

export async function refineCoverLetterApi(payload: {
  action: 'regenerate' | 'shorter' | 'longer' | 'grammar' | 'tone' | 'rewrite_paragraph' | 'email_version' | 'suggestions';
  currentContent: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  candidateContext: string;
  targetTone?: WritingTone;
  language?: string;
  paragraphText?: string;
  customInstruction?: string;
}): Promise<{
  generatedContent?: string;
  matchScore?: number;
  matchedKeywords?: string[];
  missingKeywords?: string[];
  rewrittenParagraph?: string;
  emailVersion?: string;
  suggestions?: { category: string; advice: string }[];
}> {
  const res = await fetch('/api/ai/refine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function analyzeResumeApi(payload: {
  resumeText: string;
  jobDescription: string;
  targetRole?: string;
  linkedinSummary?: string;
}): Promise<ResumeAnalysisResult> {
  const res = await fetch('/api/ai/analyze-resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function submitContactApi(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; ticketId: string; receivedAt: string }> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}
