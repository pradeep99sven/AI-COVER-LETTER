import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAtsMatch, extractKeywordsFromJobDescription } from './atsScoring';
import {
  filterCoverLetters,
  hasValidationErrors,
  isValidEmail,
  validateContactForm,
  validateCoverLetterForm,
} from './letterValidation';
import {
  buildCoverLetterPrompt,
  buildSafeFileName,
  countWords,
  replaceParagraphAt,
  splitParagraphs,
} from './letterFormatting';
import type { CoverLetterFormInput, CoverLetterRecord } from '../types/coverLetter';

test('ATS keyword extraction and scoring calculates matched and missing keywords accurately', () => {
  const jd =
    'We need a Senior Frontend Engineer skilled in TypeScript, React, Design Systems, REST API integration, and PostgreSQL performance tuning.';
  const resume =
    'Built enterprise Design Systems using React and TypeScript. Designed REST API clients for 500k users.';

  const keywords = extractKeywordsFromJobDescription(jd);
  assert.ok(keywords.length >= 4);

  const analysis = computeAtsMatch(resume, jd);
  assert.ok(analysis.score > 0 && analysis.score <= 100);
  assert.ok(analysis.matchedKeywords.some((k) => k.toLowerCase().includes('typescript')));
  assert.ok(analysis.missingKeywords.some((k) => k.toLowerCase().includes('postgresql')));
});

test('Cover letter form validation catches empty required fields and invalid emails', () => {
  const emptyForm: CoverLetterFormInput = {
    fullName: '',
    email: 'invalid-email',
    phone: '',
    location: '',
    jobTitle: '',
    companyName: '',
    hiringManagerName: '',
    jobDescription: 'Too short',
    professionalExperience: '',
    skills: '',
    education: '',
    resumeContent: '',
    additionalAchievements: '',
    writingTone: 'Professional',
    templateId: 'classic',
    language: 'English (US)',
  };

  const errors = validateCoverLetterForm(emptyForm);
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.fullName);
  assert.ok(errors.email);
  assert.ok(errors.jobTitle);
  assert.ok(errors.companyName);
  assert.ok(errors.jobDescription);
  assert.ok(errors.candidateBackground);

  const validForm: CoverLetterFormInput = {
    ...emptyForm,
    fullName: 'Elena Vance',
    email: 'elena@example.com',
    jobTitle: 'Staff Product Designer',
    companyName: 'Northstar Labs',
    jobDescription:
      'Seeking a Staff Product Designer with deep design systems expertise, Figma mastery, and user research leadership across web apps.',
    skills: 'Figma, Design Systems, Accessibility, Prototyping',
  };

  assert.equal(hasValidationErrors(validateCoverLetterForm(validForm)), false);
  assert.equal(isValidEmail('elena@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
});

test('Contact form validation enforces required fields and message length', () => {
  const errors = validateContactForm({ name: '', email: 'bad', subject: '', message: 'hi' });
  assert.equal(Object.keys(errors).length, 4);
  const clean = validateContactForm({
    name: 'Sam',
    email: 'sam@company.io',
    subject: 'Enterprise Licensing',
    message: 'We would like to discuss team seats for our university career center.',
  });
  assert.equal(Object.keys(clean).length, 0);
});

test('Cover letter search and status/tone filtering works accurately', () => {
  const base: Omit<CoverLetterRecord, 'id' | 'jobTitle' | 'companyName' | 'status' | 'writingTone'> = {
    userId: 'demo',
    fullName: 'Alex Mercer',
    email: 'alex@example.com',
    phone: '',
    location: 'Seattle, WA',
    hiringManagerName: '',
    jobDescription: 'Build distributed systems in TypeScript and Go.',
    professionalExperience: '6 years engineering.',
    skills: 'TypeScript, React',
    education: 'BS CS',
    resumeContent: '',
    additionalAchievements: '',
    generatedContent: 'Dear Hiring Manager,\n\nSample body.',
    emailVersion: '',
    templateId: 'classic',
    language: 'English (US)',
    matchScore: 84,
    matchedKeywords: ['TypeScript'],
    missingKeywords: ['Go'],
    versions: [],
    createdAt: '2026-11-20T10:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z',
  };

  const list: CoverLetterRecord[] = [
    { ...base, id: '1', jobTitle: 'Senior Engineer', companyName: 'Stripe', status: 'saved', writingTone: 'Executive' },
    { ...base, id: '2', jobTitle: 'Product Manager', companyName: 'Linear', status: 'draft', writingTone: 'Confident' },
  ];

  assert.equal(filterCoverLetters(list, { query: 'stripe' }).length, 1);
  assert.equal(filterCoverLetters(list, { status: 'draft' }).length, 1);
  assert.equal(filterCoverLetters(list, { tone: 'Executive' }).length, 1);
  assert.equal(filterCoverLetters(list, { query: 'linear', status: 'saved' }).length, 0);
});

test('Paragraph utilities, safe filename generation, and prompt assembly behave deterministically', () => {
  const text = 'Dear Hiring Manager,\n\nFirst paragraph.\n\nSecond paragraph.\n\nSincerely,\nJordan';
  assert.equal(splitParagraphs(text).length, 4);
  assert.equal(countWords(text), 9);

  const updated = replaceParagraphAt(text, 1, 'Revised first paragraph.');
  assert.ok(updated.includes('Revised first paragraph.'));
  assert.ok(updated.includes('Second paragraph.'));

  const file = buildSafeFileName('Jordan Lee', 'Acme Corp!', 'Senior PM / Growth', 'pdf');
  assert.equal(file, 'cover_letter_jordan-lee_acme-corp_senior-pm-growth.pdf');

  const prompt = buildCoverLetterPrompt({
    fullName: 'Jordan Lee',
    email: 'jordan@example.com',
    phone: '555-0100',
    location: 'Austin, TX',
    jobTitle: 'Product Manager',
    companyName: 'Acme Corp',
    hiringManagerName: 'Dana Brooks',
    jobDescription: 'Lead core platform roadmap and analytics.',
    professionalExperience: '5 years SaaS PM.',
    skills: 'SQL, Roadmapping',
    education: 'MBA',
    resumeContent: 'Shipped analytics suite increasing retention by 18%.',
    additionalAchievements: '',
    writingTone: 'Executive',
    language: 'English (US)',
  });

  assert.ok(prompt.includes('Target Company: Acme Corp'));
  assert.ok(prompt.includes('Preferred Tone: Executive'));
  assert.ok(prompt.includes('Never invent work experience'));
});
