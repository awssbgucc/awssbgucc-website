import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

// Development and test fixtures. Never real people or real events.
// Refuses to run unless DATABASE_URL points at a local database, so nothing here can reach Neon.
// Run: pnpm db:fixtures (after pnpm db:seed). Every record has a dev- id, so running again changes nothing.

const url = process.env.DATABASE_URL ?? '';
const host = (() => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
})();
if (!['localhost', '127.0.0.1'].includes(host)) {
  console.error('dev-fixtures: DATABASE_URL is not a local database. Refusing to write fixtures.');
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = Date.now();
const at = (offsetDays: number, hour = 9) => new Date(Math.floor((now + offsetDays * DAY) / DAY) * DAY + hour * HOUR);

export const FIXTURE_USERS = [
  { id: 'dev-user-ama', name: 'Test Builder Ama', email: 'ama.fixture@example.test', handle: 'test-ama', visibility: 'PUBLIC' as const },
  { id: 'dev-user-kofi', name: 'Test Builder Kofi', email: 'kofi.fixture@example.test', handle: 'test-kofi', visibility: 'MEMBERS' as const },
  { id: 'dev-user-esi', name: 'Test Builder Esi', email: 'esi.fixture@example.test', handle: 'test-esi', visibility: 'PRIVATE' as const },
];

async function main() {
  // Users with no profile yet, for the onboarding test, and a user for the seeded admin email.
  const users = [
    ...FIXTURE_USERS.map(({ id, name, email }) => ({ id, name, email, emailVerified: true })),
    { id: 'dev-user-new', name: 'Test Newcomer', email: 'new.fixture@example.test', emailVerified: true },
    { id: 'dev-user-admin', name: 'Joel Anarba Amuni', email: 'anarbajoel@gmail.com', emailVerified: true },
  ];
  await prisma.user.createMany({ data: users, skipDuplicates: true });

  await prisma.memberProfile.createMany({
    data: FIXTURE_USERS.map(({ id, name, handle, visibility }, index) => ({
      userId: id,
      handle,
      displayName: name,
      programme: 'BSc Computer Science',
      level: `Level ${(index + 2) * 100}`,
      department: 'Computer Science and Information Technology',
      interests: index === 0 ? ['Serverless', 'Generative AI'] : ['Cloud foundations', 'DevOps and CI/CD'],
      visibility,
      showOnLeaderboards: visibility !== 'PRIVATE',
      referralCode: `DEVREF${index}X`,
      referredById: index === 1 ? 'dev-user-ama' : null,
      privacyAcceptedAt: new Date(),
      onboardedAt: new Date(),
    })),
    skipDuplicates: true,
  });

  const events = [
    { id: 'dev-event-1', slug: 'dev-intro-to-amazon-s3', title: 'Fixture: Intro to Amazon S3', tag: 'BUILD' as const, startsAt: at(-21), endsAt: at(-21, 12) },
    { id: 'dev-event-2', slug: 'dev-serverless-with-aws-lambda', title: 'Fixture: Serverless with AWS Lambda', tag: 'BUILD' as const, startsAt: at(-14), endsAt: at(-14, 12) },
    { id: 'dev-event-3', slug: 'dev-cloud-career-talk', title: 'Fixture: Cloud career talk', tag: 'TALK' as const, startsAt: at(-7), endsAt: at(-7, 11) },
    { id: 'dev-event-4', slug: 'dev-live-build-session', title: 'Fixture: Live build session', tag: 'BUILD' as const, startsAt: new Date(now - HOUR), endsAt: new Date(now + 2 * HOUR) },
    { id: 'dev-event-5', slug: 'dev-cloud-practitioner-bootcamp', title: 'Fixture: Cloud Practitioner bootcamp week', tag: 'BOOTCAMP' as const, startsAt: at(7, 16), endsAt: at(7, 18) },
  ];
  await prisma.event.createMany({
    data: events.map((event) => ({
      ...event,
      format: 'IN_PERSON' as const,
      venue: 'Fixture venue',
      summary: 'A development fixture. Not a real session.',
      body: 'This record exists only in local development and tests.',
      meetupUrl: 'https://www.meetup.com/aws-sbg-at-university-of-cape-coast',
      status: 'PUBLISHED' as const,
      checkInCode: event.id === 'dev-event-5' ? null : 'TEST24',
      checkInOpensAt: event.id === 'dev-event-5' ? null : new Date(event.startsAt.getTime() - HOUR / 2),
      checkInClosesAt: event.id === 'dev-event-5' ? null : new Date(event.endsAt.getTime() + HOUR / 2),
    })),
    skipDuplicates: true,
  });

  await prisma.eventResource.createMany({
    data: [
      { id: 'dev-resource-1', eventId: 'dev-event-1', label: 'Fixture slides', url: 'https://example.com/slides', kind: 'SLIDES' as const },
      { id: 'dev-resource-2', eventId: 'dev-event-1', label: 'Fixture lab repository', url: 'https://github.com/example/lab', kind: 'REPO' as const, access: 'MEMBERS' as const },
    ],
    skipDuplicates: true,
  });

  await prisma.challenge.createMany({
    data: [
      {
        id: 'dev-challenge-1',
        slug: 'dev-static-site-on-s3',
        title: 'Fixture: Host a static site on Amazon S3',
        summary: 'A development fixture challenge.',
        brief: 'Deploy a static page to an Amazon S3 bucket and share the repository.',
        requirements: '- A public repository\n- A README with the steps you followed',
        startsAt: at(-10),
        endsAt: at(20),
        status: 'PUBLISHED' as const,
        eventId: 'dev-event-1',
      },
    ],
    skipDuplicates: true,
  });

  await prisma.announcement.createMany({
    data: [{ id: 'dev-announcement-1', title: 'Fixture announcement', body: 'A development fixture. Not a real announcement.', status: 'PUBLISHED' as const, publishedAt: new Date() }],
    skipDuplicates: true,
  });

  // Sample CLF-C02 practice exam track and 10-question set (local dev fixtures only).
  await prisma.examTrack.upsert({
    where: { id: 'dev-track-clf-c02' },
    update: {},
    create: {
      id: 'dev-track-clf-c02',
      code: 'CLF-C02',
      slug: 'clf-c02',
      title: 'AWS Certified Cloud Practitioner',
      certLevel: 'FOUNDATIONAL',
      description: 'Development fixture track matching the official CLF-C02 blueprint.',
      defaultDurationMinutes: 90,
      defaultPassingScorePct: 70,
      defaultQuestionCount: 65,
      order: 0,
      updatedBy: 'fixture',
    },
  });

  const fixtureDomains = [
    { id: 'dev-domain-clf-1', name: 'Cloud Concepts', weightPct: 24, order: 0 },
    { id: 'dev-domain-clf-2', name: 'Security and Compliance', weightPct: 30, order: 1 },
    { id: 'dev-domain-clf-3', name: 'Cloud Technology and Services', weightPct: 34, order: 2 },
    { id: 'dev-domain-clf-4', name: 'Billing, Pricing, and Support', weightPct: 12, order: 3 },
  ];
  await prisma.examDomain.createMany({
    data: fixtureDomains.map((d) => ({ ...d, trackId: 'dev-track-clf-c02' })),
    skipDuplicates: true,
  });

  await prisma.examSet.upsert({
    where: { id: 'dev-exam-clf-set-1' },
    update: {},
    create: {
      id: 'dev-exam-clf-set-1',
      trackId: 'dev-track-clf-c02',
      slug: 'fixture-clf-c02-set-1',
      title: 'Fixture: CLF-C02 Practice Set 1',
      description: 'Sample 10-question CLF-C02 set for local testing (8 single-choice, 2 multiple-response).',
      durationMinutes: 20,
      passingScorePct: 70,
      questionCount: 10,
      allowPracticeMode: true,
      shuffleQuestions: true,
      shuffleOptions: true,
      maxIntegrityStrikes: 5,
      status: 'PUBLISHED',
      order: 0,
      updatedBy: 'fixture',
    },
  });

  const fixtureQuestions = [
    {
      id: 'dev-q-clf-1',
      domainId: 'dev-domain-clf-1',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Which benefit of cloud computing lets a company avoid estimating hardware capacity years in advance?',
      explanation: 'Cloud elasticity and on-demand provisioning let you scale capacity up or down instead of guessing upfront.',
      referenceUrl: 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/six-advantages-of-cloud-computing.html',
      options: [
        { text: 'Stop guessing capacity', isCorrect: true, explanation: 'Provision only what you need and scale as demand changes.' },
        { text: 'Dedicated physical data centres', isCorrect: false, explanation: 'AWS manages the physical data centres.' },
        { text: 'Higher upfront capital expense', isCorrect: false, explanation: 'Cloud trades capital expense for variable expense.' },
        { text: 'Fixed server counts per year', isCorrect: false, explanation: 'Fixed counts are an on-premises limitation.' },
      ],
    },
    {
      id: 'dev-q-clf-2',
      domainId: 'dev-domain-clf-1',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'What is an AWS Availability Zone composed of?',
      explanation: 'Each Availability Zone consists of one or more discrete data centres with redundant power, networking, and connectivity in an AWS Region.',
      referenceUrl: 'https://aws.amazon.com/about-aws/global-infrastructure/regions_az/',
      options: [
        { text: 'One or more discrete data centres inside an AWS Region', isCorrect: true, explanation: 'AZs are isolated physically within a Region.' },
        { text: 'A single edge location for Amazon CloudFront', isCorrect: false, explanation: 'Edge locations are separate Points of Presence.' },
        { text: 'Multiple AWS Regions grouped by continent', isCorrect: false, explanation: 'Regions contain AZs, not the reverse.' },
        { text: 'A customer-owned office server rack', isCorrect: false, explanation: 'On-premises racks are outside AWS AZs.' },
      ],
    },
    {
      id: 'dev-q-clf-3',
      domainId: 'dev-domain-clf-2',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Under the AWS Shared Responsibility Model, which task is always the responsibility of the customer when using Amazon EC2?',
      explanation: 'Customers manage the guest operating system, patches, firewall rules, and data on Amazon EC2. AWS manages physical security and the hypervisor.',
      referenceUrl: 'https://aws.amazon.com/compliance/shared-responsibility-model/',
      options: [
        { text: 'Replacing failed physical host drives', isCorrect: false, explanation: 'AWS maintains physical hardware.' },
        { text: 'Patching the guest operating system', isCorrect: true, explanation: 'Guest OS updates belong to the customer on EC2.' },
        { text: 'Securing the data centre perimeter', isCorrect: false, explanation: 'AWS handles physical facility security.' },
        { text: 'Updating the underlying hypervisor', isCorrect: false, explanation: 'AWS manages the virtualisation layer.' },
      ],
    },
    {
      id: 'dev-q-clf-4',
      domainId: 'dev-domain-clf-2',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Which AWS service records API calls made in an AWS account for auditing and security analysis?',
      explanation: 'AWS CloudTrail logs AWS API activity across the account, showing who called what, when, and from where.',
      referenceUrl: 'https://aws.amazon.com/cloudtrail/',
      options: [
        { text: 'AWS CloudTrail', isCorrect: true, explanation: 'CloudTrail tracks API calls and management events.' },
        { text: 'Amazon Route 53', isCorrect: false, explanation: 'Route 53 is a DNS service.' },
        { text: 'Amazon CloudFront', isCorrect: false, explanation: 'CloudFront is a content delivery network.' },
        { text: 'AWS Amplify', isCorrect: false, explanation: 'Amplify hosts and builds web and mobile apps.' },
      ],
    },
    {
      id: 'dev-q-clf-5',
      domainId: 'dev-domain-clf-2',
      type: 'MULTIPLE_RESPONSE' as const,
      selectCount: 2,
      prompt: 'Which two practices follow AWS IAM security best practices for protecting an AWS account? (Select TWO.)',
      explanation: 'Enable multi-factor authentication (MFA) on the root user and apply least privilege permissions to IAM identities.',
      referenceUrl: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html',
      options: [
        { text: 'Enable MFA on the AWS account root user', isCorrect: true },
        { text: 'Grant least privilege permissions using IAM policies', isCorrect: true },
        { text: 'Share root user access keys with developers', isCorrect: false },
        { text: 'Attach AdministratorAccess to every IAM user', isCorrect: false },
        { text: 'Store secret keys inside public Git repositories', isCorrect: false },
      ],
    },
    {
      id: 'dev-q-clf-6',
      domainId: 'dev-domain-clf-3',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Which AWS service lets you run backend code in response to events without provisioning or managing servers?',
      explanation: 'AWS Lambda is a serverless compute service that runs code on demand and bills only for compute time used.',
      referenceUrl: 'https://aws.amazon.com/lambda/',
      options: [
        { text: 'AWS Lambda', isCorrect: true, explanation: 'Lambda executes event-driven serverless functions.' },
        { text: 'Amazon EC2', isCorrect: false, explanation: 'EC2 runs virtual machine instances.' },
        { text: 'Amazon EBS', isCorrect: false, explanation: 'EBS provides block storage volumes.' },
        { text: 'AWS Direct Connect', isCorrect: false, explanation: 'Direct Connect provides dedicated network links.' },
      ],
    },
    {
      id: 'dev-q-clf-7',
      domainId: 'dev-domain-clf-3',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'A student team needs highly durable object storage for uploaded workshop PDFs and images. Which service fits best?',
      explanation: 'Amazon S3 is designed for 99.999999999% (11 nines) durability for objects such as documents, images, and static assets.',
      referenceUrl: 'https://aws.amazon.com/s3/',
      options: [
        { text: 'Amazon S3', isCorrect: true, explanation: 'S3 is AWS object storage.' },
        { text: 'Amazon RDS', isCorrect: false, explanation: 'RDS manages relational databases.' },
        { text: 'Amazon SQS', isCorrect: false, explanation: 'SQS is a message queueing service.' },
        { text: 'Amazon ElastiCache', isCorrect: false, explanation: 'ElastiCache provides in-memory caching.' },
      ],
    },
    {
      id: 'dev-q-clf-8',
      domainId: 'dev-domain-clf-3',
      type: 'MULTIPLE_RESPONSE' as const,
      selectCount: 2,
      prompt: 'Which two AWS services are managed database services? (Select TWO.)',
      explanation: 'Amazon RDS (relational) and Amazon DynamoDB (NoSQL key-value/document) are both fully managed AWS database services.',
      referenceUrl: 'https://aws.amazon.com/products/databases/',
      options: [
        { text: 'Amazon RDS', isCorrect: true },
        { text: 'Amazon DynamoDB', isCorrect: true },
        { text: 'Amazon VPC', isCorrect: false },
        { text: 'Amazon CloudWatch', isCorrect: false },
        { text: 'AWS KMS', isCorrect: false },
      ],
    },
    {
      id: 'dev-q-clf-9',
      domainId: 'dev-domain-clf-4',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Which AWS tool alerts you via email when your actual or forecasted monthly AWS spend exceeds a threshold you set?',
      explanation: 'AWS Budgets lets you define custom cost and usage budgets and sends alerts when actual or forecasted spend crosses thresholds.',
      referenceUrl: 'https://aws.amazon.com/aws-cost-management/aws-budgets/',
      options: [
        { text: 'AWS Budgets', isCorrect: true, explanation: 'Budgets tracks spend and sends proactive alerts.' },
        { text: 'AWS Artifact', isCorrect: false, explanation: 'Artifact provides compliance reports.' },
        { text: 'AWS Shield', isCorrect: false, explanation: 'Shield protects against DDoS attacks.' },
        { text: 'Amazon Inspector', isCorrect: false, explanation: 'Inspector scans workloads for vulnerabilities.' },
      ],
    },
    {
      id: 'dev-q-clf-10',
      domainId: 'dev-domain-clf-4',
      type: 'SINGLE_CHOICE' as const,
      selectCount: 1,
      prompt: 'Which AWS Support plan is the lowest tier that includes a designated Technical Account Manager (TAM)?',
      explanation: 'AWS Enterprise Support is the lowest tier that assigns a dedicated Technical Account Manager (TAM) to your account.',
      referenceUrl: 'https://aws.amazon.com/premiumsupport/plans/',
      options: [
        { text: 'Basic', isCorrect: false, explanation: 'Basic offers account and billing support only.' },
        { text: 'Developer', isCorrect: false, explanation: 'Developer provides business-hours email access.' },
        { text: 'Business', isCorrect: false, explanation: 'Business provides 24/7 support without a TAM.' },
        { text: 'Enterprise', isCorrect: true, explanation: 'Enterprise includes a designated TAM.' },
      ],
    },
  ];

  for (let qi = 0; qi < fixtureQuestions.length; qi += 1) {
    const q = fixtureQuestions[qi];
    const existingQ = await prisma.examQuestion.findUnique({ where: { id: q.id }, select: { id: true } });
    if (existingQ) continue;
    await prisma.examQuestion.create({
      data: {
        id: q.id,
        examSetId: 'dev-exam-clf-set-1',
        domainId: q.domainId,
        type: q.type,
        selectCount: q.selectCount,
        prompt: q.prompt,
        explanation: q.explanation,
        referenceUrl: q.referenceUrl,
        active: true,
        order: qi,
        updatedBy: 'fixture',
        options: {
          create: q.options.map((opt, oi) => ({
            id: `${q.id}-opt-${oi}`,
            text: opt.text,
            isCorrect: opt.isCorrect,
            explanation: 'explanation' in opt ? opt.explanation : null,
            order: oi,
          })),
        },
      },
    });
  }

  // Grant CLF-C02 access to Ama only, leaving Kofi without access to test gating.
  await prisma.examTrackAccess.upsert({
    where: { trackId_userId: { trackId: 'dev-track-clf-c02', userId: 'dev-user-ama' } },
    update: {},
    create: {
      id: 'dev-access-ama-clf',
      trackId: 'dev-track-clf-c02',
      userId: 'dev-user-ama',
      grantedBy: 'fixture',
      note: 'Sample fixture grant for testing Builder Portal exam access.',
    },
  });

  console.log('Fixtures ready. Check-ins and awards are made by the app, not here.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
