const STOP_WORDS = new Set([
  'about', 'above', 'after', 'again', 'against', 'all', 'also', 'and', 'any', 'are', 'because',
  'been', 'before', 'being', 'below', 'between', 'both', 'but', 'can', 'could', 'did', 'does',
  'doing', 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', 'has', 'have',
  'having', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'into', 'its', 'itself',
  'just', 'more', 'most', 'not', 'now', 'off', 'once', 'only', 'other', 'our', 'ours', 'out',
  'over', 'own', 'same', 'she', 'should', 'some', 'such', 'than', 'that', 'the', 'their',
  'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through',
  'too', 'under', 'until', 'very', 'was', 'were', 'what', 'when', 'where', 'which', 'while',
  'who', 'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours', 'yourself', 'role',
  'team', 'work', 'working', 'company', 'looking', 'seeking', 'ideal', 'candidate', 'strong',
  'ability', 'skills', 'experience', 'years', 'including', 'across', 'within', 'using', 'must',
  'preferred', 'required', 'responsibilities', 'qualifications', 'position', 'opportunity',
  'join', 'help', 'build', 'make', 'well', 'high', 'great', 'good', 'best', 'new', 'plus',
]);

const MULTI_WORD_TERMS = [
  'product management',
  'project management',
  'machine learning',
  'data analysis',
  'data science',
  'cloud architecture',
  'system design',
  'cross-functional',
  'stakeholder management',
  'continuous integration',
  'user research',
  'design systems',
  'full stack',
  'full-stack',
  'front end',
  'front-end',
  'back end',
  'back-end',
  'rest api',
  'graphql',
  'typescript',
  'javascript',
  'postgresql',
  'kubernetes',
  'distributed systems',
  'agile methodology',
  'a/b testing',
  'revenue growth',
  'customer success',
  'financial modeling',
  'supply chain',
  'go-to-market',
];

export interface AtsKeywordAnalysis {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  extractedKeywords: string[];
}

export function extractKeywordsFromJobDescription(jobDescription: string, limit = 18): string[] {
  if (!jobDescription || !jobDescription.trim()) {
    return [];
  }

  const normalized = jobDescription.toLowerCase();
  const found: string[] = [];
  const seen = new Set<string>();

  for (const phrase of MULTI_WORD_TERMS) {
    if (normalized.includes(phrase) && !seen.has(phrase)) {
      seen.add(phrase);
      found.push(formatKeywordLabel(phrase));
    }
  }

  const tokenMatches = normalized.match(/[a-z][a-z0-9+#.\-/]{2,28}/g) || [];
  const frequency = new Map<string, number>();

  for (const rawToken of tokenMatches) {
    const token = rawToken.replace(/^[.\-/]+|[.\-/]+$/g, '');
    if (token.length < 3 || STOP_WORDS.has(token)) continue;
    if (/^\d+$/.test(token)) continue;
    frequency.set(token, (frequency.get(token) || 0) + 1);
  }

  const sortedTokens = [...frequency.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([token]) => token);

  for (const token of sortedTokens) {
    if (found.length >= limit) break;
    if (seen.has(token)) continue;
    const coveredByPhrase = [...seen].some((existing) => existing.includes(token));
    if (coveredByPhrase) continue;
    seen.add(token);
    found.push(formatKeywordLabel(token));
  }

  return found.slice(0, limit);
}

export function formatKeywordLabel(term: string): string {
  const upperAcronyms = new Set(['sql', 'aws', 'gcp', 'api', 'ats', 'ci/cd', 'seo', 'b2b', 'saas', 'ui', 'ux', 'kpi', 'okr', 'crm', 'erp', 'ml', 'ai', 'llm', 'css', 'html']);
  if (upperAcronyms.has(term.toLowerCase())) {
    return term.toUpperCase();
  }
  return term
    .split(' ')
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');
}

export function computeAtsMatch(
  candidateText: string,
  jobDescription: string,
  maxKeywords = 16
): AtsKeywordAnalysis {
  const extracted = extractKeywordsFromJobDescription(jobDescription, maxKeywords);
  if (extracted.length === 0) {
    return {
      score: 0,
      matchedKeywords: [],
      missingKeywords: [],
      extractedKeywords: [],
    };
  }

  const haystack = candidateText.toLowerCase();
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const keyword of extracted) {
    if (haystack.includes(keyword.toLowerCase())) {
      matchedKeywords.push(keyword);
    } else {
      missingKeywords.push(keyword);
    }
  }

  const rawRatio = matchedKeywords.length / extracted.length;
  const score = Math.round(Math.min(100, Math.max(0, rawRatio * 100)));

  return {
    score,
    matchedKeywords,
    missingKeywords,
    extractedKeywords: extracted,
  };
}
