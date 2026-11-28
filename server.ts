import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { computeAtsMatch } from './src/utils/atsScoring.ts';
import { buildCoverLetterPrompt, countWords } from './src/utils/letterFormatting.ts';
import { isValidEmail, sanitizeString } from './src/utils/letterValidation.ts';

dotenv.config();

const PORT = 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable AI generation.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: raw };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'AI API key error. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a few seconds and try again.',
    };
  }
  return {
    status: 500,
    message: 'AI request failed. Please try again in a moment.',
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExt = new Set(['.pdf', '.docx', '.txt']);
    if (!allowedExt.has(ext)) {
      cb(new Error('Unsupported file format. Please upload a PDF, DOCX, or TXT resume.'));
      return;
    }
    cb(null, true);
  },
});

const VALID_TONES = new Set([
  'Professional',
  'Formal',
  'Confident',
  'Friendly',
  'Creative',
  'Executive',
  'Entry-Level',
]);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Resume Upload & Parsing (PDF, DOCX, TXT — strictly in-memory with magic-byte validation)
  app.post('/api/parse-resume', (req: Request, res: Response) => {
    upload.single('resume')(req, res, async (uploadErr: unknown) => {
      if (uploadErr) {
        const message =
          uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE'
            ? 'Resume file exceeds the 5 MB limit.'
            : uploadErr instanceof Error
              ? uploadErr.message
              : 'Invalid file upload.';
        res.status(400).json({ error: message });
        return;
      }

      const file = req.file;
      if (!file || !file.buffer || file.buffer.length === 0) {
        res.status(400).json({ error: 'Please select a PDF, DOCX, or TXT file to upload.' });
        return;
      }

      const ext = path.extname(file.originalname || '').toLowerCase();
      const buffer = file.buffer;

      try {
        let extractedText = '';

        if (ext === '.pdf') {
          const header = buffer.subarray(0, 5).toString('ascii');
          if (!header.startsWith('%PDF-')) {
            res.status(400).json({ error: 'Uploaded file does not appear to be a valid PDF document.' });
            return;
          }
          const result = await extractText(new Uint8Array(buffer), { mergePages: true });
          extractedText = typeof result.text === 'string' ? result.text : '';
        } else if (ext === '.docx') {
          const isZip = buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;
          if (!isZip) {
            res.status(400).json({ error: 'Uploaded file does not appear to be a valid DOCX document.' });
            return;
          }
          const result = await mammoth.extractRawText({ buffer });
          extractedText = result.value || '';
        } else if (ext === '.txt') {
          extractedText = buffer.toString('utf-8');
        }

        const cleaned = extractedText
          .replace(/\0/g, '')
          .replace(/\r\n/g, '\n')
          .replace(/[ \t]+\n/g, '\n')
          .replace(/\n{3,}/g, '\n\n')
          .trim()
          .slice(0, 24000);

        if (!cleaned) {
          res.status(422).json({
            error:
              'No selectable text could be extracted from this file. If it is a scanned image PDF, please paste your resume text instead.',
          });
          return;
        }

        res.json({
          text: cleaned,
          fileName: path.basename(file.originalname || 'resume').slice(0, 120),
          wordCount: countWords(cleaned),
        });
      } catch (err) {
        console.error('Resume parsing error:', err);
        res.status(422).json({
          error: 'Unable to parse this resume file. Please ensure it is not password-protected or paste your resume text.',
        });
      }
    });
  });

  // AI Cover Letter Generation
  app.post('/api/ai/generate', async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const fullName = sanitizeString(body.fullName, 120);
      const email = sanitizeString(body.email, 200);
      const phone = sanitizeString(body.phone, 40);
      const location = sanitizeString(body.location, 120);
      const jobTitle = sanitizeString(body.jobTitle, 160);
      const companyName = sanitizeString(body.companyName, 160);
      const hiringManagerName = sanitizeString(body.hiringManagerName, 120);
      const jobDescription = sanitizeString(body.jobDescription, 20000);
      const professionalExperience = sanitizeString(body.professionalExperience, 8000);
      const skills = sanitizeString(body.skills, 3000);
      const education = sanitizeString(body.education, 3000);
      const resumeContent = sanitizeString(body.resumeContent, 24000);
      const additionalAchievements = sanitizeString(body.additionalAchievements, 4000);
      const writingTone = VALID_TONES.has(body.writingTone) ? body.writingTone : 'Professional';
      const language = sanitizeString(body.language, 40) || 'English (US)';

      if (!fullName || !isValidEmail(email) || !jobTitle || !companyName || jobDescription.length < 30) {
        res.status(400).json({
          error: 'Please fill in your name, valid email, target job title, company name, and job description.',
        });
        return;
      }

      const candidateCorpus = [resumeContent, professionalExperience, skills, education, additionalAchievements]
        .filter(Boolean)
        .join('\n\n');

      if (candidateCorpus.trim().length < 15) {
        res.status(400).json({
          error: 'Please upload a resume or provide your experience and skills before generating.',
        });
        return;
      }

      const prompt = buildCoverLetterPrompt({
        fullName,
        email,
        phone,
        location,
        jobTitle,
        companyName,
        hiringManagerName,
        jobDescription,
        professionalExperience,
        skills,
        education,
        resumeContent,
        additionalAchievements,
        writingTone,
        language,
      });

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });

      const generatedContent = (response.text || '').trim();
      if (!generatedContent) {
        res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
        return;
      }

      const ats = computeAtsMatch(`${candidateCorpus}\n${generatedContent}`, jobDescription);

      res.json({
        generatedContent,
        matchScore: ats.score,
        matchedKeywords: ats.matchedKeywords,
        missingKeywords: ats.missingKeywords,
      });
    } catch (error) {
      console.error('AI generation error:', error);
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Cover Letter Refinement & Customization
  app.post('/api/ai/refine', async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const action = sanitizeString(body.action, 40);
      const currentContent = sanitizeString(body.currentContent, 15000);
      const jobTitle = sanitizeString(body.jobTitle, 160);
      const companyName = sanitizeString(body.companyName, 160);
      const jobDescription = sanitizeString(body.jobDescription, 12000);
      const candidateContext = sanitizeString(body.candidateContext, 12000);
      const targetTone = VALID_TONES.has(body.targetTone) ? body.targetTone : 'Professional';
      const language = sanitizeString(body.language, 40) || 'English (US)';
      const paragraphText = sanitizeString(body.paragraphText, 4000);
      const customInstruction = sanitizeString(body.customInstruction, 500);

      if (!currentContent) {
        res.status(400).json({ error: 'Cover letter content is required.' });
        return;
      }

      const ai = getGeminiClient();

      if (action === 'suggestions') {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Review this cover letter for the role "${jobTitle}" at "${companyName}" against the job description and return 4 concise, concrete writing improvement suggestions. Never suggest inventing experience.

Job Description:
${jobDescription}

Cover Letter:
${currentContent}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                suggestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      advice: { type: Type.STRING },
                    },
                    required: ['category', 'advice'],
                  },
                },
              },
              required: ['suggestions'],
            },
          },
        });

        const parsed = JSON.parse((response.text || '{"suggestions":[]}').trim());
        res.json({ suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [] });
        return;
      }

      if (action === 'email_version') {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Convert the following cover letter into a concise, recruiter-ready application email (120-180 words) in ${language}.
Start with "Subject: ..." on the first line, followed by a blank line and the email body.
Keep strictly to the candidate's verified facts and achievements. No markdown formatting.

Role: ${jobTitle} at ${companyName}

Cover Letter:
${currentContent}`,
        });
        res.json({ emailVersion: (response.text || '').trim() });
        return;
      }

      if (action === 'rewrite_paragraph') {
        if (!paragraphText) {
          res.status(400).json({ error: 'Select a paragraph to rewrite.' });
          return;
        }
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Rewrite ONLY the single paragraph below for a cover letter targeting ${jobTitle} at ${companyName} in a ${targetTone} tone (${language}).
${customInstruction ? `User instruction: ${customInstruction}` : 'Make it sharper, clearer, and more impactful.'}
Do not invent facts, credentials, or experience. Return ONLY the rewritten paragraph text with no preamble or quotes.

Paragraph to rewrite:
${paragraphText}

Full letter context:
${currentContent}`,
        });
        res.json({ rewrittenParagraph: (response.text || '').trim() });
        return;
      }

      const actionPrompts: Record<string, string> = {
        regenerate: `Write a fresh, distinct alternative version of this cover letter for ${jobTitle} at ${companyName} in a ${targetTone} tone (${language}). Use a different opening hook and structure while relying strictly on the candidate's verified facts.`,
        shorter: `Tighten and shorten this cover letter by roughly 25-30% (aim for 200-270 words) while keeping the strongest achievements, greeting, and sign-off. Maintain a ${targetTone} tone in ${language}.`,
        longer: `Expand this cover letter by roughly 25% (aim for 400-480 words) by deepening the connection between the candidate's verified experience and the job requirements. Never invent skills or roles. Maintain a ${targetTone} tone in ${language}.`,
        grammar: `Proofread and elevate this cover letter for grammar, sentence flow, active verbs, and conciseness while preserving every fact, greeting, and closing. Output language: ${language}.`,
        tone: `Rewrite this cover letter to adopt a clear ${targetTone} writing tone in ${language} while preserving all verified facts, achievements, greeting, and closing.`,
      };

      const directive = actionPrompts[action];
      if (!directive) {
        res.status(400).json({ error: 'Unsupported refinement action.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `${directive}
No markdown symbols (** or #). Return ONLY the full updated cover letter text.

Verified Candidate Context:
${candidateContext}

Job Description:
${jobDescription}

Current Cover Letter:
${currentContent}`,
      });

      const updatedContent = (response.text || '').trim();
      if (!updatedContent) {
        res.status(502).json({ error: 'AI returned an empty revision. Please try again.' });
        return;
      }

      const ats = computeAtsMatch(`${candidateContext}\n${updatedContent}`, jobDescription);

      res.json({
        generatedContent: updatedContent,
        matchScore: ats.score,
        matchedKeywords: ats.matchedKeywords,
        missingKeywords: ats.missingKeywords,
      });
    } catch (error) {
      console.error('AI refinement error:', error);
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Resume Analyzer & ATS Matcher
  app.post('/api/ai/analyze-resume', async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const resumeText = sanitizeString(body.resumeText, 24000);
      const jobDescription = sanitizeString(body.jobDescription, 20000);
      const targetRole = sanitizeString(body.targetRole, 160);
      const linkedinSummary = sanitizeString(body.linkedinSummary, 4000);

      if (resumeText.length < 30 || jobDescription.length < 30) {
        res.status(400).json({
          error: 'Provide both your resume content and the target job description (at least 30 characters each).',
        });
        return;
      }

      const deterministicAts = computeAtsMatch(resumeText, jobDescription, 18);

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `You are a senior career strategist and ATS specialist. Analyze the candidate's resume against the target job description.
Be honest and constructive. Never invent candidate credentials.

Target Role: ${targetRole || 'Not specified'}
LinkedIn Summary (optional): ${linkedinSummary || 'Not provided'}

Resume:
${resumeText}

Job Description:
${jobDescription}

Return a structured JSON evaluation including:
- summary: 2-3 sentence assessment of alignment
- strengths: 3-4 specific candidate strengths backed by the resume
- gaps: 2-4 missing or under-emphasized requirements from the job description
- bulletImprovements: 3 concrete resume/cover letter phrasing suggestions based on existing topics in the resume
- linkedinHeadline: 1 sharp, recruiter-searchable LinkedIn headline tailored to this role
- writingTips: 3 tailored cover letter positioning tips for this application`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
              bulletImprovements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    originalTopic: { type: Type.STRING },
                    suggestion: { type: Type.STRING },
                  },
                  required: ['originalTopic', 'suggestion'],
                },
              },
              linkedinHeadline: { type: Type.STRING },
              writingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['summary', 'strengths', 'gaps', 'bulletImprovements', 'linkedinHeadline', 'writingTips'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim());

      res.json({
        matchScore: deterministicAts.score,
        atsKeywords: {
          matched: deterministicAts.matchedKeywords,
          missing: deterministicAts.missingKeywords,
        },
        summary: parsed.summary || '',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
        bulletImprovements: Array.isArray(parsed.bulletImprovements) ? parsed.bulletImprovements : [],
        linkedinHeadline: parsed.linkedinHeadline || '',
        writingTips: Array.isArray(parsed.writingTips) ? parsed.writingTips : [],
      });
    } catch (error) {
      console.error('Resume analysis error:', error);
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Validated Contact Form endpoint
  app.post('/api/contact', (req: Request, res: Response) => {
    const body = req.body || {};
    const name = sanitizeString(body.name, 120);
    const email = sanitizeString(body.email, 200);
    const subject = sanitizeString(body.subject, 160);
    const message = sanitizeString(body.message, 4000);

    if (!name || !isValidEmail(email) || !subject || message.length < 15) {
      res.status(400).json({ error: 'Please complete all fields with a valid email and message.' });
      return;
    }

    const ticketId = `CLG-${Date.now().toString(36).toUpperCase()}`;
    res.json({
      ok: true,
      ticketId,
      receivedAt: new Date().toISOString(),
    });
  });

  // Global error handler for Express API
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Cover Letter Generator server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
