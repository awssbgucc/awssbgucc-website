import { curatedResources, type PublicResourceItem } from '@/lib/content/resources';
import type { CertLevelValue } from '@/lib/validation/certification';

export type RoadmapMilestone = {
  id: string;
  title: string;
  detail: string;
  resourceUrl?: string;
};

export type RoadmapTrack = {
  key: 'clf-c02' | 'aif-c01' | 'saa-c03';
  code: string;
  title: string;
  level: CertLevelValue;
  tone: 'mint' | 'magenta' | 'blue';
  summary: string;
  examUrl: string;
  skillBuilderUrl: string;
  milestones: RoadmapMilestone[];
};

export const ROADMAP_TRACKS: RoadmapTrack[] = [
  {
    key: 'clf-c02',
    code: 'CLF-C02',
    title: 'AWS Certified Cloud Practitioner',
    level: 'FOUNDATIONAL',
    tone: 'mint',
    summary: 'Matches the weekly campus bootcamp: cloud concepts, core AWS services, security, billing and architecture basics.',
    examUrl: 'https://aws.amazon.com/certification/certified-cloud-practitioner/',
    skillBuilderUrl: 'https://explore.skillbuilder.aws/learn/course/external/view/elearning/134/aws-cloud-practitioner-essentials',
    milestones: [
      {
        id: 'clf-concepts',
        title: 'Cloud Concepts and Global Infrastructure',
        detail: 'Regions, Availability Zones, edge locations and the core benefits of cloud computing.',
      },
      {
        id: 'clf-iam',
        title: 'Security, Compliance and IAM',
        detail: 'Shared Responsibility Model, IAM users/roles/policies and basic cloud security controls.',
      },
      {
        id: 'clf-compute-net',
        title: 'Compute, Networking and Containers',
        detail: 'Amazon EC2, AWS Lambda, Amazon VPC fundamentals, load balancing and auto scaling.',
      },
      {
        id: 'clf-storage-db',
        title: 'Storage and Databases',
        detail: 'Amazon S3, Amazon EBS, Amazon RDS, Amazon DynamoDB and choosing the right store.',
      },
      {
        id: 'clf-billing',
        title: 'Billing, Pricing Models and Support',
        detail: 'AWS Free Tier, AWS Budgets, Pricing Calculator and AWS Support plans.',
      },
      {
        id: 'clf-practice',
        title: 'Full Practice Exam and Final Review',
        detail: 'Score 75%+ on practice questions on AWS Skill Builder before booking.',
        resourceUrl: 'https://skillbuilder.aws/',
      },
    ],
  },
  {
    key: 'aif-c01',
    code: 'AIF-C01',
    title: 'AWS Certified AI Practitioner',
    level: 'FOUNDATIONAL',
    tone: 'magenta',
    summary: 'Covers practical AI, machine learning, foundation models, prompt engineering and responsible AI on AWS.',
    examUrl: 'https://aws.amazon.com/certification/certified-ai-practitioner/',
    skillBuilderUrl: 'https://skillbuilder.aws/',
    milestones: [
      {
        id: 'aif-ml-basics',
        title: 'AI and Machine Learning Foundations',
        detail: 'Supervised, unsupervised and reinforcement learning basics plus common workloads.',
      },
      {
        id: 'aif-genai-concepts',
        title: 'Generative AI and Foundation Models',
        detail: 'Tokens, embeddings, retrieval-augmented generation (RAG) and model selection.',
      },
      {
        id: 'aif-bedrock',
        title: 'Building with Amazon Bedrock',
        detail: 'Managed model APIs, knowledge bases, agents and guardrails.',
      },
      {
        id: 'aif-prompts',
        title: 'Prompt Engineering and Fine-Tuning',
        detail: 'Zero-shot, few-shot prompting, temperature controls and evaluation metrics.',
      },
      {
        id: 'aif-responsible',
        title: 'Responsible AI, Privacy and Governance',
        detail: 'Bias mitigation, explainability, Amazon Bedrock Guardrails and data security.',
      },
      {
        id: 'aif-practice',
        title: 'Practice Questions and Applied Lab',
        detail: 'Build a small prototype or complete an AWS Workshop using Bedrock.',
        resourceUrl: 'https://workshops.aws/',
      },
    ],
  },
  {
    key: 'saa-c03',
    code: 'SAA-C03',
    title: 'AWS Certified Solutions Architect Associate',
    level: 'ASSOCIATE',
    tone: 'blue',
    summary: 'For builders moving from fundamentals into multi-tier architecture, networking, resilience and cost control.',
    examUrl: 'https://aws.amazon.com/certification/certified-solutions-architect-associate/',
    skillBuilderUrl: 'https://skillbuilder.aws/',
    milestones: [
      {
        id: 'saa-security',
        title: 'Design Secure Architectures',
        detail: 'Cross-account IAM roles, VPC security groups, KMS encryption and Secrets Manager.',
      },
      {
        id: 'saa-network',
        title: 'VPC Networking and Hybrid Connectivity',
        detail: 'Public/private subnets, NAT Gateways, VPC endpoints, Route 53 and CloudFront.',
      },
      {
        id: 'saa-resilient',
        title: 'Design Resilient and Decoupled Systems',
        detail: 'Multi-AZ databases, Amazon SQS, Amazon SNS, EventBridge and disaster recovery patterns.',
      },
      {
        id: 'saa-perf',
        title: 'High-Performing Compute and Storage',
        detail: 'Selecting compute patterns (EC2, ECS, Lambda), caching with ElastiCache and S3 performance.',
      },
      {
        id: 'saa-cost',
        title: 'Cost-Optimised Architectures',
        detail: 'Right-sizing, Spot and Savings Plans, S3 lifecycle rules and serverless trade-offs.',
      },
      {
        id: 'saa-lab',
        title: 'Architecture Diagram and Scenario Review',
        detail: 'Publish an architecture write-up in Projects and pass timed scenario sets.',
        resourceUrl: 'https://aws.amazon.com/architecture/well-architected/',
      },
    ],
  },
];

export function getRoadmapTrack(key: string | null | undefined): RoadmapTrack | null {
  if (!key) return null;
  return ROADMAP_TRACKS.find((t) => t.key === key) ?? null;
}

export const COLLAB_TOPICS = [
  'Cloud Practitioner (CLF-C02)',
  'AI Practitioner (AIF-C01)',
  'Solutions Architect (SAA-C03)',
  'Serverless and Web Apps',
  'Generative AI and Bedrock',
  'DevOps and Containers',
  'Open to any build project',
] as const;

export type RecommendedItem = PublicResourceItem & { matchLabel: string };

const INTEREST_RECOMMENDATIONS: Record<string, Omit<RecommendedItem, 'id' | 'category' | 'source' | 'tone'> & { id: string; tone: PublicResourceItem['tone']; source: string }> = {
  Serverless: {
    id: 'rec-serverless',
    title: 'Serverless Land Patterns and Guides',
    description: 'Reference architectures for AWS Lambda, API Gateway, EventBridge and DynamoDB.',
    url: 'https://serverlessland.com/',
    source: 'AWS Serverless',
    tone: 'purple',
    matchLabel: 'Matches Serverless',
  },
  Containers: {
    id: 'rec-containers',
    title: 'AWS Containers Workshops',
    description: 'Hands-on labs covering Docker, Amazon ECS, AWS Fargate and Kubernetes.',
    url: 'https://workshops.aws/categories/Containers',
    source: 'AWS Workshops',
    tone: 'blue',
    matchLabel: 'Matches Containers',
  },
  'Data and analytics': {
    id: 'rec-data',
    title: 'Analytics on AWS Workshops',
    description: 'Build data pipelines with Amazon S3, AWS Glue, Amazon Athena and QuickSight.',
    url: 'https://workshops.aws/categories/Analytics',
    source: 'AWS Workshops',
    tone: 'blue',
    matchLabel: 'Matches Data and analytics',
  },
  'AI and machine learning': {
    id: 'rec-aiml',
    title: 'AI and Machine Learning on AWS Workshops',
    description: 'Guided labs with Amazon SageMaker and foundational ML workflows.',
    url: 'https://workshops.aws/categories/AI%20%26%20Machine%20Learning',
    source: 'AWS Workshops',
    tone: 'magenta',
    matchLabel: 'Matches AI and machine learning',
  },
  'Generative AI': {
    id: 'rec-genai',
    title: 'Amazon Bedrock and Generative AI Labs',
    description: 'Practical exercises covering prompts, RAG knowledge bases and Bedrock agents.',
    url: 'https://workshops.aws/categories/Generative%20AI',
    source: 'AWS Workshops',
    tone: 'magenta',
    matchLabel: 'Matches Generative AI',
  },
  'DevOps and CI/CD': {
    id: 'rec-devops',
    title: 'Infrastructure as Code and CI/CD Workshops',
    description: 'Deploy stacks cleanly with AWS CDK, GitHub Actions and automated pipelines.',
    url: 'https://workshops.aws/categories/DevOps',
    source: 'AWS Workshops',
    tone: 'blue',
    matchLabel: 'Matches DevOps and CI/CD',
  },
  Security: {
    id: 'rec-security',
    title: 'AWS Security, Identity and Compliance Labs',
    description: 'Hands-on exercises covering IAM least privilege, KMS and threat detection.',
    url: 'https://workshops.aws/categories/Security',
    source: 'AWS Workshops',
    tone: 'purple',
    matchLabel: 'Matches Security',
  },
  Networking: {
    id: 'rec-networking',
    title: 'Amazon VPC and Networking Guides',
    description: 'Subnets, route tables, NAT gateways, Route 53 and CloudFront distribution setup.',
    url: 'https://docs.aws.amazon.com/vpc/',
    source: 'AWS Docs',
    tone: 'blue',
    matchLabel: 'Matches Networking',
  },
  'Web development': {
    id: 'rec-web',
    title: 'AWS Amplify and Static Hosting Tutorials',
    description: 'Ship React and Next.js web apps with Amazon S3, CloudFront or Amplify.',
    url: 'https://docs.amplify.aws/',
    source: 'AWS Amplify',
    tone: 'mint',
    matchLabel: 'Matches Web development',
  },
  'Mobile development': {
    id: 'rec-mobile',
    title: 'Mobile Backend Patterns on AWS',
    description: 'Add authentication, file storage and APIs to Android, iOS or React Native apps.',
    url: 'https://docs.amplify.aws/',
    source: 'AWS Docs',
    tone: 'mint',
    matchLabel: 'Matches Mobile development',
  },
};

export function recommendForInterests(interests: string[], builderCenterUrl: string, limit = 4): RecommendedItem[] {
  const results: RecommendedItem[] = [];
  const seenUrls = new Set<string>();

  for (const interest of interests) {
    const specific = INTEREST_RECOMMENDATIONS[interest];
    if (specific && !seenUrls.has(specific.url)) {
      seenUrls.add(specific.url);
      results.push({ ...specific, category: 'Hands-on labs' });
    }
    if (results.length >= limit) return results;
  }

  const defaults = curatedResources(builderCenterUrl);
  for (const item of defaults) {
    if (seenUrls.has(item.url)) continue;
    seenUrls.add(item.url);
    const matchesBootcamp = interests.includes('Cloud Practitioner prep') && item.id === 'clf-c02-guide';
    const matchesFoundations = interests.includes('Cloud foundations') && item.id === 'aws-skill-builder';
    results.push({
      ...item,
      matchLabel: matchesBootcamp ? 'Matches Cloud Practitioner prep' : matchesFoundations ? 'Matches Cloud foundations' : 'Core group pick',
    });
    if (results.length >= limit) break;
  }
  return results;
}

export type GettingStartedStep = {
  id: string;
  title: string;
  detail: string;
  done: boolean;
  href: string;
  cta: string;
};

export function computeGettingStarted(input: {
  hasBioOrLinks: boolean;
  sessionsAttended: number;
  submissionsOrProjects: number;
  hasCustomisedOrTrack: boolean;
  checkInOpen: boolean;
}): GettingStartedStep[] {
  return [
    {
      id: 'profile',
      title: 'Personalise your Builder profile',
      detail: 'Add a short bio, GitHub link or study buddy tag so classmates know what you build.',
      done: input.hasBioOrLinks,
      href: '/builder/profile',
      cta: 'Edit profile',
    },
    {
      id: 'session',
      title: 'Check in at a campus session',
      detail: 'Use the 6-character code shown in the room to log attendance and earn your first XP.',
      done: input.sessionsAttended > 0,
      href: input.checkInOpen ? '/builder/check-in' : '/builder/sessions',
      cta: input.checkInOpen ? 'Check in now' : 'View sessions',
    },
    {
      id: 'build',
      title: 'Complete a challenge or draft a project',
      detail: 'Share a GitHub repository from a lab or start writing up an AWS project you built.',
      done: input.submissionsOrProjects > 0,
      href: '/builder/projects/new',
      cta: 'Start a project',
    },
    {
      id: 'track',
      title: 'Pick an AWS study roadmap or style your card',
      detail: 'Choose CLF-C02, AIF-C01 or SAA-C03 in Progress, or customise your Builder Pass.',
      done: input.hasCustomisedOrTrack,
      href: '/builder/progress#roadmap',
      cta: 'Open roadmap',
    },
  ];
}
