export type WritingTone =
  | 'Professional'
  | 'Formal'
  | 'Confident'
  | 'Friendly'
  | 'Creative'
  | 'Executive'
  | 'Entry-Level';

export type TemplateId = 'classic' | 'modern' | 'minimal';

export type LetterStatus = 'draft' | 'saved' | 'applied';

export type SubscriptionPlan = 'free' | 'pro' | 'premium';

export const WRITING_TONES: { value: WritingTone; label: string; description: string }[] = [
  {
    value: 'Professional',
    label: 'Professional',
    description: 'Balanced, crisp business tone suited for most corporate roles.',
  },
  {
    value: 'Formal',
    label: 'Formal',
    description: 'Traditional structure ideal for legal, finance, and government roles.',
  },
  {
    value: 'Confident',
    label: 'Confident',
    description: 'Direct, impact-forward voice spotlighting measurable outcomes.',
  },
  {
    value: 'Friendly',
    label: 'Friendly',
    description: 'Approachable and warm tone well-suited for collaborative teams.',
  },
  {
    value: 'Creative',
    label: 'Creative',
    description: 'Distinctive storytelling voice for design, media, and product teams.',
  },
  {
    value: 'Executive',
    label: 'Executive',
    description: 'Strategic leadership voice focused on scope, org impact, and vision.',
  },
  {
    value: 'Entry-Level',
    label: 'Entry-Level',
    description: 'Enthusiastic and grounded tone highlighting projects and potential.',
  },
];

export const COVER_LETTER_TEMPLATES: {
  id: TemplateId;
  name: string;
  description: string;
}[] = [
  {
    id: 'classic',
    name: 'Classic Executive',
    description: 'Centered letterhead with clean hairline divider and formal typography.',
  },
  {
    id: 'modern',
    name: 'Modern Editorial',
    description: 'Left-aligned bold header block with structured two-column contact bar.',
  },
  {
    id: 'minimal',
    name: 'Minimalist Linear',
    description: 'High-whitespace contemporary layout optimized for direct ATS readability.',
  },
];

export const SUPPORTED_LANGUAGES = [
  'English (US)',
  'English (UK)',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Japanese',
] as const;

export interface CoverLetterVersion {
  id: string;
  label: string;
  tone: WritingTone;
  content: string;
  createdAt: string;
}

export interface CoverLetterFormInput {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  jobTitle: string;
  companyName: string;
  hiringManagerName: string;
  jobDescription: string;
  professionalExperience: string;
  skills: string;
  education: string;
  resumeContent: string;
  additionalAchievements: string;
  writingTone: WritingTone;
  templateId: TemplateId;
  language: string;
}

export interface CoverLetterRecord extends CoverLetterFormInput {
  id: string;
  userId: string;
  generatedContent: string;
  emailVersion: string;
  status: LetterStatus;
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  versions: CoverLetterVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileRecord {
  uid: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  defaultResume: string;
  defaultExperience: string;
  defaultSkills: string;
  defaultEducation: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettingsRecord {
  userId: string;
  defaultTone: WritingTone;
  defaultTemplate: TemplateId;
  defaultLanguage: string;
  subscriptionPlan: SubscriptionPlan;
  updatedAt: string;
}

export interface ResumeAnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  atsKeywords: {
    matched: string[];
    missing: string[];
  };
  bulletImprovements: {
    originalTopic: string;
    suggestion: string;
  }[];
  linkedinHeadline: string;
  writingTips: string[];
}

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/dashboard'
  | '/generator'
  | '/preview'
  | '/saved'
  | '/analyzer'
  | '/settings'
  | '/about'
  | '/contact';
