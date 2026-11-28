import workspaceLaptopImg from '../assets/images/blog_workspace_laptop_1795869703781.jpg';
import penNotebookImg from '../assets/images/blog_pen_notebook_1795869704863.jpg';
import sunlitStudioImg from '../assets/images/blog_sunlit_studio_1795869704950.jpg';
import emeraldForestImg from '../assets/images/blog_emerald_forest_1795869705412.jpg';

export type BlogCategory =
  | 'All'
  | 'Field Notes'
  | 'Playbooks'
  | 'Engineering'
  | 'AI & Agents'
  | 'Career & Hiring';

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<BlogCategory, 'All'>;
  readTime: string;
  publishedAt: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  coverImage: string;
  boardColumn: 'triaged' | 'review' | 'published';
  boardTeam: 'Engineering' | 'System Design' | 'Career & Hiring' | 'AI & Agents' | 'Cohort Notes';
  ticketCode: string;
  statusTag: string;
  sections: {
    heading: string;
    paragraphs: string[];
    codeSnippet?: {
      language: string;
      code: string;
    };
  }[];
  keyTakeaways: string[];
}

export interface ReaderReceipt {
  id: string;
  quote: string;
  author: string;
  role: string;
  companyBadge: string;
  portrait: string;
  beforeMetric: string;
  afterMetric: string;
  metricLabel: string;
  impactValue: string;
  impactLabel: string;
  articleId: string;
}

export interface BlogFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BLOG_MEDIA = {
  workspaceLaptop: workspaceLaptopImg,
  penNotebook: penNotebookImg,
  sunlitStudio: sunlitStudioImg,
  emeraldForest: emeraldForestImg,
};

export const BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'Field Notes',
  'Playbooks',
  'Engineering',
  'AI & Agents',
  'Career & Hiring',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'anatomy-of-production-api',
    slug: 'anatomy-of-a-request-that-never-needed-a-meeting',
    title: 'The anatomy of a request that never needed a meeting',
    excerpt:
      'How our IGNITE cohort engineers structure idempotent webhooks, clear state machines, and self-healing queues before touching production.',
    category: 'Field Notes',
    readTime: '4 min read',
    publishedAt: 'Nov 2026',
    author: {
      name: 'Rohit Kashyap',
      role: 'Founder & Lead Architect, TheCodeSpark',
      avatar: '/assets/aistudio/rohit_kashyap_ceo_portrait.png',
    },
    coverImage: sunlitStudioImg,
    boardColumn: 'published',
    boardTeam: 'System Design',
    ticketCode: 'NOTE-2291',
    statusTag: 'Published',
    sections: [
      {
        heading: 'Why messy architecture creates endless standups',
        paragraphs: [
          'Most engineering teams spend half their week chasing status updates because the underlying data pipeline has no explicit contract. When a payment webhook or student onboarding trigger fires twice, silent retries corrupt state and force developers into manual debugging calls.',
          'Inside our System Design labs, every learner models the lifecycle of a request before writing the first route handler: intake validation, idempotency key locking, policy routing, and deterministic audit logging.',
        ],
        codeSnippet: {
          language: 'typescript',
          code: `export async function handleWebhookIntake(eventId: string, payload: unknown) {
  const locked = await redis.set(\`idem:\${eventId}\`, 'processing', 'EX', 3600, 'NX');
  if (!locked) return { status: 'deduplicated', eventId };

  const parsed = IntakeSchema.parse(payload);
  await dispatchPipeline(parsed);
  return { status: 'queued', eventId };
}`,
        },
      },
      {
        heading: 'Three rules we teach in Week 2',
        paragraphs: [
          'First, normalize untrusted input at the edge with strict schemas so downstream workers never guess field types. Second, make every state transition explicit and append-only. Third, surface clear metrics on latency and dead-letter retries so issues resolve before users notice.',
        ],
      },
    ],
    keyTakeaways: [
      'Always lock incoming webhook events with an atomic idempotency key.',
      'Separate intake validation from asynchronous worker execution.',
      'Document state transitions as a finite state machine inside your repo.',
    ],
  },
  {
    id: 'write-approval-policies-auditors-love',
    slug: 'write-system-policies-your-interviewers-love',
    title: 'Write backend policies your senior reviewers love',
    excerpt:
      'Turn brittle nested if-else blocks into declarative access rules, clean RBAC matrices, and predictable API contracts.',
    category: 'Playbooks',
    readTime: '6 min read',
    publishedAt: 'Nov 2026',
    author: {
      name: 'Nirved Kumar',
      role: 'Principal Java & DSA Mentor',
      avatar: '/assets/aistudio/faculty_nirved_kumar.png',
    },
    coverImage: penNotebookImg,
    boardColumn: 'published',
    boardTeam: 'Engineering',
    ticketCode: 'PLY-1104',
    statusTag: 'Playbook',
    sections: [
      {
        heading: 'Replacing ad-hoc conditionals with declarative policy tables',
        paragraphs: [
          'In live technical rounds, interviewers immediately spot the difference between code that merely passes happy-path tests and code structured to survive change. Scattering role checks across twelve controllers guarantees security drift.',
          'Instead, extract authorization and threshold logic into pure policy evaluators that can be unit-tested in milliseconds without spinning up an HTTP server.',
        ],
        codeSnippet: {
          language: 'typescript',
          code: `type PolicyRule = {
  role: 'admin' | 'mentor' | 'student';
  maxBudget: number;
  autoApprove: boolean;
};

export function evaluateRequestPolicy(amount: number, managerApproved: boolean) {
  if (amount <= 2000 && managerApproved) return { decision: 'auto_approve', route: 'IT_QUEUE' };
  return { decision: 'escalate', route: 'FINANCE_REVIEW' };
}`,
        },
      },
      {
        heading: 'Testing edge cases before the PR goes up',
        paragraphs: [
          'Every playbook in our cohort ships with table-driven boundary tests covering zero values, unauthorized roles, and expired tokens so your pull requests read like clear technical specs.',
        ],
      },
    ],
    keyTakeaways: [
      'Keep business policies as pure, side-effect-free TypeScript or Java functions.',
      'Log every policy decision with its rule ID for effortless debugging.',
      'Use table-driven tests to verify boundary conditions in under 50ms.',
    ],
  },
  {
    id: 'why-we-never-let-agents-decide-alone',
    slug: 'why-we-never-let-ai-agents-ship-unverified',
    title: 'Why we never let AI agents decide alone',
    excerpt:
      'Human-in-the-loop architecture patterns for reliable LLM workflows, confidence thresholds, and production guardrails.',
    category: 'AI & Agents',
    readTime: '3 min read',
    publishedAt: 'Nov 2026',
    author: {
      name: 'Aadhya Verma',
      role: 'AI Systems & Full-Stack Lead',
      avatar: '/assets/aistudio/faculty_aadhya.png',
    },
    coverImage: workspaceLaptopImg,
    boardColumn: 'review',
    boardTeam: 'AI & Agents',
    ticketCode: 'AI-4082',
    statusTag: 'Policy check',
    sections: [
      {
        heading: 'Confidence thresholds and deterministic checkpoints',
        paragraphs: [
          'Autonomous AI agents excel at triaging noisy tickets, summarizing pull requests, and drafting structured payloads. Where teams get burned is letting probabilistic outputs mutate production permissions or billing tables without human sign-off.',
          'Our AI Engineering track enforces a strict two-tier boundary: agents prepare structured proposals, while deterministic policy engines decide whether to auto-execute or pause for one-click human approval.',
        ],
        codeSnippet: {
          language: 'typescript',
          code: `const proposal = await agent.triageTicket(rawMessage);
if (proposal.confidence < 0.92 || proposal.touchesPermissions) {
  return await queueHumanApproval({
    action: proposal.action,
    reason: 'Above policy threshold — requires mentor sign-off',
  });
}`,
        },
      },
      {
        heading: 'Shipping reliable AI features in student capstones',
        paragraphs: [
          'From automated resume triage to live code-review copilots, combining structured JSON outputs with explicit human checkpoints gives products both speed and institutional trust.',
        ],
      },
    ],
    keyTakeaways: [
      'Never grant unbounded write permissions to an autonomous prompt loop.',
      'Pair LLM extraction with deterministic schema validation and audit trails.',
      'Design one-click Approve / Deny surfaces for high-stakes operations.',
    ],
  },
  {
    id: 'react-19-concurrent-rendering-notes',
    slug: 'react-19-transitions-and-zero-jank-motion',
    title: 'Zero-jank UI: Transitions, GPU layers, and calm interfaces',
    excerpt:
      'Why animating transform and opacity beats layout thrashing every time, and how we measure 60fps interaction budgets.',
    category: 'Engineering',
    readTime: '5 min read',
    publishedAt: 'Oct 2026',
    author: {
      name: 'Ishu Sharma',
      role: 'Frontend & Motion Architecture Mentor',
      avatar: '/assets/aistudio/faculty_ishu_sharma.png',
    },
    coverImage: '/assets/aistudio/Corporate_Training_Auditorium_Session_76c6f74e.png',
    boardColumn: 'triaged',
    boardTeam: 'Engineering',
    ticketCode: 'UI-3091',
    statusTag: 'Triaged',
    sections: [
      {
        heading: 'Respecting the 16.6ms frame budget',
        paragraphs: [
          'A calm interface feels effortless because nothing fights the browser compositor. Animating properties like width, top, or box-shadow every frame forces expensive layout recalculations.',
          'By isolating motion to transform and opacity with crisp cubic-bezier curves like [0.16, 1, 0.3, 1], even complex multi-card transitions stay silky at 60 to 120Hz across laptops and mid-range phones.',
        ],
      },
    ],
    keyTakeaways: [
      'Animate compositor-only properties: transform, opacity, and filter.',
      'Keep micro-interactions responsive under 200ms.',
      'Respect prefers-reduced-motion automatically via MotionConfig.',
    ],
  },
  {
    id: 'cracking-first-backend-offer-lucknow',
    slug: 'from-campus-labs-to-production-offers',
    title: 'From campus labs to 12 LPA backend offers: A 90-day log',
    excerpt:
      'What actually moved the needle for 40+ placed engineers: daily DSA reps, real deployed projects, and mock architecture reviews.',
    category: 'Career & Hiring',
    readTime: '7 min read',
    publishedAt: 'Oct 2026',
    author: {
      name: 'Rohit Kashyap',
      role: 'Founder & Lead Architect, TheCodeSpark',
      avatar: '/assets/aistudio/rohit_kashyap_ceo_portrait.png',
    },
    coverImage: '/assets/aistudio/TheCodeSpark_Team_Portraits_09829bd4.png',
    boardColumn: 'published',
    boardTeam: 'Career & Hiring',
    ticketCode: 'CAR-1180',
    statusTag: 'Verified',
    sections: [
      {
        heading: 'Proof beats buzzwords in every technical interview',
        paragraphs: [
          'Recruiters skim dozens of identical to-do app clones every afternoon. What stops a hiring manager in ten seconds is a real deployed URL, clean benchmark numbers, and an architecture diagram showing you solved concurrency or caching under load.',
          'Our Placement Cell pairs every IGNITE learner with weekly mock system reviews so explaining trade-offs becomes second nature before the first interview loop.',
        ],
      },
    ],
    keyTakeaways: [
      'Ship 2–3 deeply engineered, live-hosted projects instead of 10 tutorials.',
      'Practice articulating database indexing and caching choices out loud.',
      'Track every application and mock-interview feedback point systematically.',
    ],
  },
  {
    id: 'java-dsa-patterns-handbook',
    slug: 'sliding-window-and-graph-patterns-cheat-sheet',
    title: 'The 14 DSA patterns behind 80% of coding rounds',
    excerpt:
      'Stop memorizing 500 random LeetCode solutions. Master the underlying invariants for sliding windows, heaps, and shortest paths.',
    category: 'Playbooks',
    readTime: '8 min read',
    publishedAt: 'Oct 2026',
    author: {
      name: 'Nirved Kumar',
      role: 'Principal Java & DSA Mentor',
      avatar: '/assets/aistudio/faculty_nirved_kumar.png',
    },
    coverImage: '/assets/aistudio/Focused_Crypto_Trading_Workspace_58db5cbb.png',
    boardColumn: 'review',
    boardTeam: 'Cohort Notes',
    ticketCode: 'DSA-2240',
    statusTag: 'In Review',
    sections: [
      {
        heading: 'Pattern recognition over rote memorization',
        paragraphs: [
          'When you recognize that a problem asks for the smallest contiguous subarray satisfying a monotonic constraint, your brain immediately reaches for a two-pointer sliding window in O(n) time.',
          'In IGNITE 2.0, we drill invariants first in Java and TypeScript before touching timed company assessments.',
        ],
      },
    ],
    keyTakeaways: [
      'Identify the monotonic property before writing a sliding window loop.',
      'Use adjacency lists + min-heaps for weighted shortest path questions.',
      'Dry-run edge cases (empty array, single node, duplicate keys) first.',
    ],
  },
];

export const READER_RECEIPTS: ReaderReceipt[] = [
  {
    id: 'receipt-honey',
    quote:
      'Nobody guesses system design anymore. Every topic was explained step by step with live doubt support until I shipped production APIs.',
    author: 'Honey Atalkar',
    role: 'Software Engineer · Placed at Walmart',
    companyBadge: 'Walmart',
    portrait: '/assets/aistudio/Confident_College_Portrait_in_Caf__Setting3_920d1e74.png',
    beforeMetric: '4 days',
    afterMetric: '6h',
    metricLabel: 'Before → after API architecture',
    impactValue: '196h',
    impactLabel: 'Debugging hours saved across cohort',
    articleId: 'anatomy-of-production-api',
  },
  {
    id: 'receipt-mudit',
    quote:
      'The field notes and live reviews break down RBAC and backend patterns clearly enough that I applied them straight into my final engineering rounds.',
    author: 'Mudit Prasad Dash',
    role: 'Full Stack Developer · TCS',
    companyBadge: 'TCS',
    portrait: '/assets/aistudio/Confident_College_Portrait_in_Navy_Blazer1_e547f0b4.png',
    beforeMetric: '21 days',
    afterMetric: '2 days',
    metricLabel: 'Before → after backend onboarding',
    impactValue: '540h',
    impactLabel: 'Guided lab hours across IGNITE',
    articleId: 'write-approval-policies-auditors-love',
  },
  {
    id: 'receipt-akash',
    quote:
      'After 3 months in the MERN-15 batch, deployment checklists and mock reviews went from chaotic guesswork to one crisp weekly routine.',
    author: 'Akash Warade',
    role: 'MERN Stack Developer · Placed at Wipro',
    companyBadge: 'Wipro',
    portrait: '/assets/aistudio/Smiling_College_Uniform_Portrait_2_e71e2625.png',
    beforeMetric: '3 weeks',
    afterMetric: '1 sprint',
    metricLabel: 'Before → after capstone deploy',
    impactValue: '410h',
    impactLabel: 'Practice hours focused on real shipping',
    articleId: 'why-we-never-let-agents-decide-alone',
  },
];

export const BLOG_FAQS: BlogFaqItem[] = [
  {
    id: 'faq-1',
    question: 'What kind of articles are published on TheCodeSpark Field Notes?',
    answer:
      'Every note is written directly by our founders, engineering mentors, and placed IGNITE alumni. We publish hands-on system design teardowns, Java & DSA pattern playbooks, AI agent guardrails, and verified placement prep logs—zero fluff or recycled summaries.',
  },
  {
    id: 'faq-2',
    question: 'Are the code snippets and architectures free to use in my projects?',
    answer:
      'Yes. All code examples, policy templates, and React/Node architectures in our Field Notes are open for you to adapt into your portfolio builds, hackathon submissions, and production systems.',
  },
  {
    id: 'faq-3',
    question: 'How do Field Notes pair with IGNITE 1.0, 2.0, and 3.0 live cohorts?',
    answer:
      'Each dispatch distills real doubts solved inside our Lucknow campus and live online batches—complete with verified GitHub patterns, mock interview checklists, and mentorship notes.',
  },
  {
    id: 'faq-4',
    question: 'Can TheCodeSpark students or alumni submit a guest field note?',
    answer:
      'Absolutely. Learners who ship standout capstone systems or clear placement drives with our 50+ hiring partners can submit a draft directly from the Calm Board or review it with our mentors.',
  },
];
