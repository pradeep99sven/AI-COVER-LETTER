import type { CoverLetterFormInput, CoverLetterRecord } from '../types/coverLetter';

export const HERO_STUDIO_IMAGE = '/src/assets/images/hero_cover_letter_studio_1795883609406.jpg';

export const ILLUSTRATIVE_TESTIMONIALS = [
  {
    name: 'Maya Chen',
    role: 'Senior Product Manager',
    organization: 'B2B Cloud Platform (Illustrative)',
    avatar: '/src/assets/images/avatar_testimonial_maya_1795883608648.jpg',
    outcome: 'Cut tailoring time from 45 minutes to 3 minutes per role',
    quote:
      'Before using the generator, I recycled the same generic template across applications and rarely heard back. Uploading my resume alongside each job description produced focused letters tied directly to my metrics, helping me book four onsite interviews in three weeks.',
  },
  {
    name: 'David Okafor',
    role: 'Staff Software Engineer',
    organization: 'Fintech Infrastructure (Illustrative)',
    avatar: '/src/assets/images/avatar_testimonial_david_1795883611621.jpg',
    outcome: 'Raised ATS keyword alignment from 54% to 88%',
    quote:
      'Most AI writers invent buzzwords I have never used. Here, every claim stayed strictly grounded in my actual resume, and the ATS keyword gap panel flagged distributed tracing and PostgreSQL terms I had buried in older bullet points.',
  },
  {
    name: 'Priya Nair',
    role: 'Operations Lead',
    organization: 'Healthcare Logistics (Illustrative)',
    avatar: '/src/assets/images/avatar_testimonial_priya_1795883611104.jpg',
    outcome: 'Exported recruiter-ready PDF and DOCX letters for 12 roles',
    quote:
      'Switching between Executive and Confident tones let me match startup founders and hospital committees without starting from scratch. Having both the formal PDF layout and an email-ready version saved hours during my search.',
  },
];

export const SAMPLE_GENERATOR_INPUT: CoverLetterFormInput = {
  fullName: 'Claire Bennett',
  email: 'claire.bennett@example.com',
  phone: '+1 (415) 555-0194',
  location: 'San Francisco, CA',
  jobTitle: 'Senior Product Manager, Core Workflow',
  companyName: 'Meridian Software',
  hiringManagerName: 'Rachel Alvarez',
  jobDescription: `Meridian Software is looking for a Senior Product Manager to lead our Core Workflow & Automation suite.
Responsibilities:
- Define product strategy and multi-quarter roadmaps for B2B workflow automation tools used by enterprise operations teams.
- Partner closely with engineering, product design, and customer success to ship measurable improvements in activation and retention.
- Conduct structured user research, analyze funnel telemetry in SQL and Amplitude, and prioritize high-impact initiatives.
Qualifications:
- 5+ years of product management experience in B2B SaaS or developer/productivity tools.
- Proven track record improving customer onboarding, self-serve conversion, or workflow adoption with concrete metrics.
- Strong cross-functional communication, stakeholder management, and analytical rigor.`,
  professionalExperience: `Senior Product Manager at Verve Systems (2023–Present): Led workflow automation squad of 8 engineers and 2 designers. Redesigned enterprise onboarding flow, lifting 30-day team activation from 41% to 63% and reducing support tickets by 34%.
Product Manager at Harbor Analytics (2020–2023): Owned self-serve reporting builder for 1,400 B2B accounts. Shipped scheduled exports and approval rules that contributed to $1.8M in net expansion ARR.`,
  skills:
    'Product Strategy, B2B SaaS, Workflow Automation, Roadmapping, SQL, Amplitude, User Research, A/B Testing, Stakeholder Management, Agile Methodology',
  education: 'B.A. in Economics, University of California, Berkeley',
  resumeContent: `CLAIRE BENNETT — San Francisco, CA | claire.bennett@example.com
EXPERIENCE
Senior Product Manager, Verve Systems (2023–Present)
- Owned roadmap for Core Workflow Builder serving 45,000+ monthly active operations users.
- Partnered with Design and Engineering to launch conditional routing templates, cutting setup time by 48% and lifting 30-day activation from 41% to 63%.
- Built SQL & Amplitude funnel dashboards to track activation cohorts and inform quarterly OKRs.

Product Manager, Harbor Analytics (2020–2023)
- Managed self-serve reporting and permissions across 1,400 mid-market and enterprise customers.
- Led customer discovery across 60+ operations leaders, shipping approval workflows that drove $1.8M expansion ARR.

EDUCATION
B.A. Economics, UC Berkeley`,
  additionalAchievements:
    'Speaker at SaaS Product Summit 2025 on pragmatic onboarding metrics; mentored 3 associate product managers.',
  writingTone: 'Professional',
  templateId: 'classic',
  language: 'English (US)',
};

export const INITIAL_DEMO_LETTERS: CoverLetterRecord[] = [
  {
    id: 'demo-letter-meridian',
    userId: 'demo-workspace',
    ...SAMPLE_GENERATOR_INPUT,
    generatedContent: `Dear Rachel Alvarez,

I am applying for the Senior Product Manager, Core Workflow role at Meridian Software. Over the past five years leading B2B SaaS product teams at Verve Systems and Harbor Analytics, I have focused on turning complex operational processes into intuitive workflow tools that teams adopt quickly and rely on daily.

At Verve Systems, I lead an eight-engineer, two-designer squad responsible for our Core Workflow Builder serving more than 45,000 monthly active users. By combining structured user research with SQL and Amplitude funnel telemetry, my team identified friction in initial rule configuration and launched conditional routing templates. That initiative shortened customer setup time by 48%, lifted 30-day team activation from 41% to 63%, and reduced onboarding support tickets by 34%.

Previously at Harbor Analytics, I managed our self-serve reporting and permissions platform across 1,400 mid-market and enterprise accounts. Partnering closely with Customer Success and Engineering, I ran discovery interviews with over 60 operations leaders and shipped automated approval workflows that drove $1.8M in net expansion ARR. These experiences align directly with Meridian Software's focus on multi-quarter roadmaps, cross-functional execution, and measurable retention outcomes.

I would welcome the opportunity to discuss how my background in workflow automation, analytical prioritization, and enterprise onboarding can contribute to your Core Workflow suite. Thank you for your time and consideration.

Sincerely,
Claire Bennett`,
    emailVersion: `Subject: Application for Senior Product Manager, Core Workflow — Claire Bennett

Hi Rachel,

I recently applied for the Senior Product Manager, Core Workflow role at Meridian Software and wanted to share a brief note directly.

At Verve Systems, I lead our Core Workflow Builder team (45,000+ MAU), where we recently raised 30-day activation from 41% to 63% and cut onboarding tickets by 34% through guided routing templates and SQL/Amplitude cohort analysis. Earlier at Harbor Analytics, I shipped approval workflows that contributed $1.8M in expansion ARR across 1,400 B2B accounts.

I have attached my resume and full cover letter, and I would be glad to connect at your convenience.

Best regards,
Claire Bennett
claire.bennett@example.com | +1 (415) 555-0194`,
    status: 'saved',
    matchScore: 89,
    matchedKeywords: [
      'Product Management',
      'Workflow',
      'Roadmaps',
      'B2B',
      'SaaS',
      'User Research',
      'SQL',
      'Amplitude',
      'Activation',
      'Retention',
      'Cross-Functional',
      'Stakeholder Management',
    ],
    missingKeywords: ['Telemetry', 'Rigor'],
    versions: [
      {
        id: 'v-1',
        label: 'Version 1 — Professional',
        tone: 'Professional',
        createdAt: '2026-11-24T15:30:00.000Z',
        content: `Dear Rachel Alvarez,

I am applying for the Senior Product Manager, Core Workflow role at Meridian Software. Over the past five years leading B2B SaaS product teams at Verve Systems and Harbor Analytics, I have focused on turning complex operational processes into intuitive workflow tools that teams adopt quickly and rely on daily.

At Verve Systems, I lead an eight-engineer, two-designer squad responsible for our Core Workflow Builder serving more than 45,000 monthly active users. By combining structured user research with SQL and Amplitude funnel telemetry, my team identified friction in initial rule configuration and launched conditional routing templates. That initiative shortened customer setup time by 48%, lifted 30-day team activation from 41% to 63%, and reduced onboarding support tickets by 34%.

Previously at Harbor Analytics, I managed our self-serve reporting and permissions platform across 1,400 mid-market and enterprise accounts. Partnering closely with Customer Success and Engineering, I ran discovery interviews with over 60 operations leaders and shipped automated approval workflows that drove $1.8M in net expansion ARR. These experiences align directly with Meridian Software's focus on multi-quarter roadmaps, cross-functional execution, and measurable retention outcomes.

I would welcome the opportunity to discuss how my background in workflow automation, analytical prioritization, and enterprise onboarding can contribute to your Core Workflow suite. Thank you for your time and consideration.

Sincerely,
Claire Bennett`,
      },
    ],
    createdAt: '2026-11-24T15:30:00.000Z',
    updatedAt: '2026-11-26T09:15:00.000Z',
  },
  {
    id: 'demo-letter-northstar',
    userId: 'demo-workspace',
    fullName: 'Claire Bennett',
    email: 'claire.bennett@example.com',
    phone: '+1 (415) 555-0194',
    location: 'San Francisco, CA',
    jobTitle: 'Group Product Manager, Growth & Activation',
    companyName: 'Northstar Cloud',
    hiringManagerName: '',
    jobDescription:
      'Lead self-serve growth, onboarding optimization, A/B testing, and product-led activation metrics across Northstar Cloud enterprise workspaces.',
    professionalExperience: SAMPLE_GENERATOR_INPUT.professionalExperience,
    skills: SAMPLE_GENERATOR_INPUT.skills,
    education: SAMPLE_GENERATOR_INPUT.education,
    resumeContent: SAMPLE_GENERATOR_INPUT.resumeContent,
    additionalAchievements: SAMPLE_GENERATOR_INPUT.additionalAchievements,
    writingTone: 'Executive',
    templateId: 'modern',
    language: 'English (US)',
    generatedContent: `Dear Hiring Manager,

Leading product-led activation requires pairing disciplined experimentation with deep empathy for how enterprise teams adopt new software. I am writing to apply for the Group Product Manager, Growth & Activation position at Northstar Cloud.

In my current role as Senior Product Manager at Verve Systems, I own the Core Workflow Builder used by over 45,000 monthly active users. By restructuring our activation funnel around guided routing templates and instrumenting cohort telemetry in SQL and Amplitude, my team lifted 30-day team activation by 22 percentage points (from 41% to 63%) while reducing onboarding support volume by 34%.

Earlier at Harbor Analytics, I drove product expansion across 1,400 B2B accounts, translating over 60 customer interviews into self-serve approval workflows that unlocked $1.8M in net expansion ARR. Alongside roadmap delivery, I have mentored three associate product managers in framing crisp hypotheses and shipping measurable quarterly outcomes.

I would appreciate the chance to discuss how my track record in B2B activation, structured A/B testing, and cross-functional leadership can support Northstar Cloud's growth goals.

Best regards,
Claire Bennett`,
    emailVersion: '',
    status: 'draft',
    matchScore: 82,
    matchedKeywords: ['Onboarding', 'Activation', 'A/B Testing', 'Enterprise', 'Self-Serve'],
    missingKeywords: ['Workspaces', 'Product-Led'],
    versions: [
      {
        id: 'v-1',
        label: 'Version 1 — Executive',
        tone: 'Executive',
        createdAt: '2026-11-22T11:20:00.000Z',
        content: `Dear Hiring Manager,\n\nLeading product-led activation requires pairing disciplined experimentation with deep empathy for how enterprise teams adopt new software. I am writing to apply for the Group Product Manager, Growth & Activation position at Northstar Cloud.\n\nIn my current role as Senior Product Manager at Verve Systems, I own the Core Workflow Builder used by over 45,000 monthly active users. By restructuring our activation funnel around guided routing templates and instrumenting cohort telemetry in SQL and Amplitude, my team lifted 30-day team activation by 22 percentage points (from 41% to 63%) while reducing onboarding support volume by 34%.\n\nEarlier at Harbor Analytics, I drove product expansion across 1,400 B2B accounts, translating over 60 customer interviews into self-serve approval workflows that unlocked $1.8M in net expansion ARR. Alongside roadmap delivery, I have mentored three associate product managers in framing crisp hypotheses and shipping measurable quarterly outcomes.\n\nI would appreciate the chance to discuss how my track record in B2B activation, structured A/B testing, and cross-functional leadership can support Northstar Cloud's growth goals.\n\nBest regards,\nClaire Bennett`,
      },
    ],
    createdAt: '2026-11-22T11:20:00.000Z',
    updatedAt: '2026-11-25T14:40:00.000Z',
  },
  {
    id: 'demo-letter-latticework',
    userId: 'demo-workspace',
    fullName: 'Claire Bennett',
    email: 'claire.bennett@example.com',
    phone: '+1 (415) 555-0194',
    location: 'San Francisco, CA',
    jobTitle: 'Principal Product Manager, Platform APIs',
    companyName: 'Latticework Systems',
    hiringManagerName: 'Daniel Park',
    jobDescription:
      'Own enterprise API governance, workflow integrations, analytics telemetry, and roadmap execution for mid-market and enterprise clients.',
    professionalExperience: SAMPLE_GENERATOR_INPUT.professionalExperience,
    skills: SAMPLE_GENERATOR_INPUT.skills,
    education: SAMPLE_GENERATOR_INPUT.education,
    resumeContent: SAMPLE_GENERATOR_INPUT.resumeContent,
    additionalAchievements: SAMPLE_GENERATOR_INPUT.additionalAchievements,
    writingTone: 'Confident',
    templateId: 'minimal',
    language: 'English (US)',
    generatedContent: `Dear Daniel Park,

I am excited to apply for the Principal Product Manager, Platform APIs role at Latticework Systems. My background spans five years of shipping B2B workflow and analytics products where reliability, clear permissions, and fast time-to-value determine enterprise retention.

At Verve Systems, I partnered directly with eight engineers and two designers to transform how operations teams configure automated workflows. Launching conditional routing templates cut initial implementation time nearly in half (48%) and drove a 22-point increase in 30-day activation across 45,000+ monthly active users.

At Harbor Analytics, I owned self-serve reporting and permissions across 1,400 B2B accounts, partnering closely with Customer Success to deliver scheduled exports and approval rules that generated $1.8M in expansion ARR. I pair qualitative customer interviews with hands-on SQL analysis so engineering teams always know why a roadmap item matters.

I look forward to discussing how I can help Latticework Systems scale its enterprise workflow and platform capabilities.

Sincerely,
Claire Bennett`,
    emailVersion: '',
    status: 'applied',
    matchScore: 76,
    matchedKeywords: ['Workflow', 'Analytics', 'Enterprise', 'Roadmap', 'Mid-Market'],
    missingKeywords: ['API Governance', 'Integrations'],
    versions: [],
    createdAt: '2026-11-18T08:45:00.000Z',
    updatedAt: '2026-11-21T17:10:00.000Z',
  },
];

export const PRICING_PLANS = [
  {
    id: 'free' as const,
    name: 'Free',
    audience: 'For active job seekers getting started',
    price: '$0',
    cadence: 'per month',
    cta: 'Start Free',
    featured: false,
    limits: [
      'Up to 5 AI cover letters per month',
      'All 7 writing tones & 3 clean document templates',
      'Resume PDF & DOCX text extraction',
      'Instant PDF export & clipboard copy',
    ],
  },
  {
    id: 'pro' as const,
    name: 'Pro',
    audience: 'For candidates applying to competitive roles',
    price: '$14',
    cadence: 'per month',
    cta: 'Upgrade to Pro',
    featured: true,
    limits: [
      'Unlimited AI cover letter generations & versions',
      'AI Resume-to-Job Analyzer & ATS keyword gaps',
      'Paragraph rewriter, grammar polish & length controls',
      'PDF, DOCX & recruiter email-ready exports',
    ],
  },
  {
    id: 'premium' as const,
    name: 'Premium',
    audience: 'For career switchers & executive searches',
    price: '$29',
    cadence: 'per month',
    cta: 'Choose Premium',
    featured: false,
    limits: [
      'Everything in Pro plus multi-language localization',
      'LinkedIn headline & profile alignment feedback',
      'Unlimited cloud history synced across devices',
      'Priority AI generation & custom achievement library',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Does the AI invent experience or skills that are not on my resume?',
    answer:
      'No. Our generation prompt explicitly instructs the model to connect only your verified resume content, skills, education, and achievements to the target job description. When a requirement is missing from your background, it uses neutral phrasing and flags the gap in your ATS Keyword panel instead of fabricating credentials.',
  },
  {
    question: 'What resume file formats are supported for upload?',
    answer:
      'You can upload standard PDF (.pdf), Microsoft Word (.docx), or plain text (.txt) resumes up to 5 MB. Files are parsed in memory on the server and extracted straight into the editor so you can inspect or refine the text before generating.',
  },
  {
    question: 'Are the generated cover letters ATS-friendly?',
    answer:
      'Yes. Both the writing structure and the exported PDF/DOCX documents use clean single-column typography, standard headings, and natural keyword alignment drawn directly from the target job description without keyword stuffing.',
  },
  {
    question: 'Can I edit the generated cover letter before downloading?',
    answer:
      'Every generated cover letter opens in an interactive document editor where you can edit any paragraph directly, customize opening or closing sections, switch between three clean layouts, generate multiple tone variants, or ask AI to shorten, expand, or polish grammar.',
  },
  {
    question: 'How is my personal information and resume data protected?',
    answer:
      'AI requests run strictly on our backend server so credentials never reach the browser. When you sign in with Google, your saved letters and profile sync privately to your own authenticated account with owner-only database access rules.',
  },
];
