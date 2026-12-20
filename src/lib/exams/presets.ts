export type ExamCertLevel = 'FOUNDATIONAL' | 'ASSOCIATE' | 'PROFESSIONAL' | 'SPECIALTY';

export type ExamDomainPreset = {
  name: string;
  weightPct: number;
};

export type ExamTrackPreset = {
  code: string;
  slug: string;
  title: string;
  certLevel: ExamCertLevel;
  description: string;
  durationMinutes: number;
  passingScorePct: number;
  questionCount: number;
  domains: ExamDomainPreset[];
};

export const AWS_EXAM_PRESETS: ExamTrackPreset[] = [
  {
    code: 'CLF-C02',
    slug: 'clf-c02',
    title: 'AWS Certified Cloud Practitioner',
    certLevel: 'FOUNDATIONAL',
    description: 'Core AWS cloud concepts, security and compliance, key services, billing, pricing, and support.',
    durationMinutes: 90,
    passingScorePct: 70,
    questionCount: 65,
    domains: [
      { name: 'Cloud Concepts', weightPct: 24 },
      { name: 'Security and Compliance', weightPct: 30 },
      { name: 'Cloud Technology and Services', weightPct: 34 },
      { name: 'Billing, Pricing, and Support', weightPct: 12 },
    ],
  },
  {
    code: 'AIF-C01',
    slug: 'aif-c01',
    title: 'AWS Certified AI Practitioner',
    certLevel: 'FOUNDATIONAL',
    description: 'AI, ML, and generative AI fundamentals, foundation model applications, responsible AI, and governance on AWS.',
    durationMinutes: 90,
    passingScorePct: 70,
    questionCount: 65,
    domains: [
      { name: 'Fundamentals of AI and ML', weightPct: 20 },
      { name: 'Fundamentals of Generative AI', weightPct: 24 },
      { name: 'Applications of Foundation Models', weightPct: 28 },
      { name: 'Guidelines for Responsible AI', weightPct: 14 },
      { name: 'Security, Compliance, and Governance for AI Solutions', weightPct: 14 },
    ],
  },
  {
    code: 'SAA-C03',
    slug: 'saa-c03',
    title: 'AWS Certified Solutions Architect Associate',
    certLevel: 'ASSOCIATE',
    description: 'Designing secure, resilient, high-performing, and cost-optimised architectures on AWS.',
    durationMinutes: 130,
    passingScorePct: 72,
    questionCount: 65,
    domains: [
      { name: 'Design Secure Architectures', weightPct: 30 },
      { name: 'Design Resilient Architectures', weightPct: 26 },
      { name: 'Design High-Performing Architectures', weightPct: 24 },
      { name: 'Design Cost-Optimized Architectures', weightPct: 20 },
    ],
  },
  {
    code: 'DVA-C02',
    slug: 'dva-c02',
    title: 'AWS Certified Developer Associate',
    certLevel: 'ASSOCIATE',
    description: 'Developing, securing, deploying, and troubleshooting applications built with AWS services.',
    durationMinutes: 130,
    passingScorePct: 72,
    questionCount: 65,
    domains: [
      { name: 'Development with AWS Services', weightPct: 32 },
      { name: 'Security', weightPct: 26 },
      { name: 'Deployment', weightPct: 24 },
      { name: 'Troubleshooting and Optimization', weightPct: 18 },
    ],
  },
  {
    code: 'SOA-C02',
    slug: 'soa-c02',
    title: 'AWS Certified SysOps Administrator Associate',
    certLevel: 'ASSOCIATE',
    description: 'Operating, monitoring, securing, networking, and automating workloads on AWS.',
    durationMinutes: 130,
    passingScorePct: 72,
    questionCount: 65,
    domains: [
      { name: 'Monitoring, Logging, and Remediation', weightPct: 20 },
      { name: 'Reliability and Business Continuity', weightPct: 16 },
      { name: 'Deployment, Provisioning, and Automation', weightPct: 18 },
      { name: 'Security and Compliance', weightPct: 16 },
      { name: 'Networking and Content Delivery', weightPct: 18 },
      { name: 'Cost and Performance Optimization', weightPct: 12 },
    ],
  },
  {
    code: 'DEA-C01',
    slug: 'dea-c01',
    title: 'AWS Certified Data Engineer Associate',
    certLevel: 'ASSOCIATE',
    description: 'Building and maintaining data ingestion, transformation, storage, security, and orchestration pipelines on AWS.',
    durationMinutes: 130,
    passingScorePct: 72,
    questionCount: 65,
    domains: [
      { name: 'Data Ingestion and Transformation', weightPct: 34 },
      { name: 'Data Store Management', weightPct: 26 },
      { name: 'Data Operations and Support', weightPct: 22 },
      { name: 'Data Security and Governance', weightPct: 18 },
    ],
  },
];

export function getExamPreset(code: string | null | undefined): ExamTrackPreset | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  return AWS_EXAM_PRESETS.find((preset) => preset.code === upper) ?? null;
}

export const CERT_LEVEL_LABELS: Record<ExamCertLevel, string> = {
  FOUNDATIONAL: 'Foundational',
  ASSOCIATE: 'Associate',
  PROFESSIONAL: 'Professional',
  SPECIALTY: 'Specialty',
};
