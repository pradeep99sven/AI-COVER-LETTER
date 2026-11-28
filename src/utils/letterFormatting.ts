export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingSeconds(text: string): number {
  const words = countWords(text);
  if (words === 0) return 0;
  return Math.max(15, Math.round((words / 220) * 60));
}

export function splitParagraphs(content: string): string[] {
  return content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function replaceParagraphAt(content: string, index: number, replacement: string): string {
  const paragraphs = splitParagraphs(content);
  if (index < 0 || index >= paragraphs.length) {
    return content;
  }
  paragraphs[index] = replacement.trim();
  return paragraphs.join('\n\n');
}

export function buildSafeFileName(fullName: string, companyName: string, jobTitle: string, ext: 'pdf' | 'docx'): string {
  const slugify = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);

  const parts = [slugify(fullName || 'candidate'), slugify(companyName || 'company'), slugify(jobTitle || 'role')]
    .filter(Boolean)
    .join('_');

  return `cover_letter_${parts || 'document'}.${ext}`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Recently';
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function buildCoverLetterPrompt(params: {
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
  writingTone: string;
  language: string;
}): string {
  const userDetails = [
    `Full Name: ${params.fullName}`,
    `Email: ${params.email}`,
    params.phone ? `Phone: ${params.phone}` : '',
    params.location ? `Location: ${params.location}` : '',
    params.hiringManagerName ? `Hiring Manager: ${params.hiringManagerName}` : '',
    params.education ? `Education: ${params.education}` : '',
    params.skills ? `Skills & Qualifications: ${params.skills}` : '',
    params.professionalExperience ? `Professional Experience Summary: ${params.professionalExperience}` : '',
    params.additionalAchievements ? `Additional Achievements: ${params.additionalAchievements}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const resumeBlock = params.resumeContent.trim()
    ? params.resumeContent.trim()
    : 'Not uploaded separately; rely strictly on the Candidate Information fields provided above.';

  return `You are an expert professional career consultant and cover letter writer.

Your task is to create a highly personalized, compelling, professional cover letter based on the candidate's resume and the target job description.

Candidate Information:
${userDetails}

Resume:
${resumeBlock}

Target Company: ${params.companyName}

Target Job Title: ${params.jobTitle}

Job Description:
${params.jobDescription}

Preferred Tone: ${params.writingTone}
Output Language: ${params.language || 'English (US)'}

Instructions:
- Analyze the resume and job description.
- Identify the strongest relevant qualifications.
- Connect the candidate's actual experience to the employer's requirements.
- Create an engaging opening paragraph.
- Highlight relevant skills and measurable achievements.
- Explain why the candidate is suitable for the position.
- Demonstrate genuine interest in the company without inventing company-specific facts.
- End with a confident professional closing.
- Keep the content concise and readable (roughly 280 to 420 words).
- Use natural language and avoid generic AI-generated expressions (avoid clichés like "I am writing to express my keen interest", "thrilled", "synergy", "testament").
- Incorporate relevant ATS keywords naturally.
- Never invent work experience, degrees, certifications, skills, or achievements.
- If information is missing, use neutral language rather than making assumptions.
- Do not include markdown symbols like ** or # or bullet lists unless strictly necessary; write clean, publication-ready business prose.
- Do not include the date or top contact header block in the body—start directly with the appropriate greeting (e.g., "Dear ${params.hiringManagerName || 'Hiring Manager'},") and end with a professional sign-off and the candidate's full name (${params.fullName}).

Output:
- Appropriate greeting.
- Three to five well-structured paragraphs separated by blank lines.
- Professional closing.
- Candidate's name.

Generate a unique cover letter tailored to the specific job application.`;
}
