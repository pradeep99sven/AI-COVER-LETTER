import type { CoverLetterFormInput, CoverLetterRecord, LetterStatus, WritingTone } from '../types/coverLetter';

export interface FormValidationErrors {
  fullName?: string;
  email?: string;
  jobTitle?: string;
  companyName?: string;
  jobDescription?: string;
  candidateBackground?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function validateCoverLetterForm(input: CoverLetterFormInput): FormValidationErrors {
  const errors: FormValidationErrors = {};

  if (!input.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  } else if (input.fullName.trim().length > 120) {
    errors.fullName = 'Full name must be under 120 characters.';
  }

  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.jobTitle.trim()) {
    errors.jobTitle = 'Target job title is required.';
  }

  if (!input.companyName.trim()) {
    errors.companyName = 'Target company name is required.';
  }

  if (!input.jobDescription.trim() || input.jobDescription.trim().length < 30) {
    errors.jobDescription = 'Provide at least 30 characters of the job description for accurate tailoring.';
  }

  const hasBackground =
    input.resumeContent.trim().length >= 20 ||
    input.professionalExperience.trim().length >= 20 ||
    input.skills.trim().length >= 10;

  if (!hasBackground) {
    errors.candidateBackground =
      'Upload a resume or enter your professional experience and skills so the letter stays grounded in your real background.';
  }

  return errors;
}

export function hasValidationErrors(errors: FormValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function validateContactForm(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) errors.name = 'Name is required.';
  if (!input.email.trim() || !isValidEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (!input.subject.trim()) errors.subject = 'Subject is required.';
  if (!input.message.trim() || input.message.trim().length < 15) {
    errors.message = 'Please include at least 15 characters in your message.';
  }
  return errors;
}

export function filterCoverLetters(
  letters: CoverLetterRecord[],
  options: {
    query?: string;
    status?: LetterStatus | 'all';
    tone?: WritingTone | 'all';
  }
): CoverLetterRecord[] {
  const normalizedQuery = (options.query || '').trim().toLowerCase();
  const statusFilter = options.status || 'all';
  const toneFilter = options.tone || 'all';

  return letters.filter((letter) => {
    if (statusFilter !== 'all' && letter.status !== statusFilter) {
      return false;
    }
    if (toneFilter !== 'all' && letter.writingTone !== toneFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = [
      letter.jobTitle,
      letter.companyName,
      letter.fullName,
      letter.writingTone,
      letter.generatedContent,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(normalizedQuery);
  });
}

export function sanitizeString(value: string | undefined | null, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}
