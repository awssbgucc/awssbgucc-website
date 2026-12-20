import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { escapeCsvCell } from '@/lib/validation/newsletter';

export async function GET(_request: Request, context: { params: Promise<{ setId: string }> }) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ message: 'Sign in first.' }, { status: 401 });

  const { setId } = await context.params;
  const examSet = await db.examSet.findUnique({
    where: { id: setId },
    select: { id: true, slug: true, track: { select: { code: true } } },
  });
  if (!examSet) return NextResponse.json({ message: 'Exam set not found.' }, { status: 404 });

  const attempts = await db.examAttempt.findMany({
    where: { examSetId: setId },
    orderBy: { startedAt: 'desc' },
    include: {
      user: {
        select: {
          name: true,
          email: true,
          profile: { select: { handle: true, displayName: true } },
        },
      },
    },
  });

  const header = [
    'memberName',
    'handle',
    'email',
    'mode',
    'status',
    'scorePct',
    'scaledScore',
    'passed',
    'correctCount',
    'totalQuestions',
    'durationSec',
    'integrityFlagsCount',
    'majorStrikesCount',
    'startedAt',
    'submittedAt',
  ].join(',');

  const lines = attempts.map((a) =>
    [
      escapeCsvCell(a.user.profile?.displayName ?? a.user.name),
      escapeCsvCell(a.user.profile?.handle ?? ''),
      escapeCsvCell(a.user.email),
      escapeCsvCell(a.mode),
      escapeCsvCell(a.status),
      a.scorePct === null ? '' : String(a.scorePct),
      a.scaledScore === null ? '' : String(a.scaledScore),
      a.passed === null ? '' : a.passed ? 'PASS' : 'FAIL',
      a.correctCount === null ? '' : String(a.correctCount),
      String(a.totalQuestions),
      a.durationSec === null ? '' : String(a.durationSec),
      String(a.integrityFlagsCount),
      String(a.majorStrikesCount),
      escapeCsvCell(a.startedAt.toISOString()),
      escapeCsvCell(a.submittedAt?.toISOString() ?? ''),
    ].join(','),
  );

  const csv = [header, ...lines].join('\r\n');
  const filename = `sbg-ucc-exam-${examSet.track.code.toLowerCase()}-${examSet.slug}.csv`;
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
