import { NextResponse } from 'next/server';
import { applicationsCsv, filtersWhere, readFilters } from '@/lib/admin/scd-volunteers';
import { currentAdmin } from '@/lib/auth';
import { db } from '@/lib/db';
import { audit } from '@/lib/platform/records';

/**
 * The Community Day volunteer applications as a CSV file that opens in Excel or Google Sheets. It takes the same
 * filters as the list (/admin/scd/volunteers), so it exports what the organiser is looking at. Each export is logged.
 */
export async function GET(request: Request) {
  const admin = await currentAdmin();
  if (!admin) return NextResponse.json({ message: 'Sign in first.' }, { status: 401 });
  if (admin.role !== 'ADMIN') return NextResponse.json({ message: 'Admin access required.' }, { status: 403 });

  const filters = readFilters(Object.fromEntries(new URL(request.url).searchParams));
  const rows = await db.scdVolunteerApplication.findMany({
    where: filtersWhere(filters),
    orderBy: { createdAt: 'asc' },
    include: { firstChoice: { select: { name: true } }, secondChoice: { select: { name: true } }, assignedTeam: { select: { name: true } } },
  });
  await audit(admin.email, 'scd_volunteer.export', 'ScdVolunteerApplication', 'list', `${rows.length} rows`);

  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse(applicationsCsv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="scd-volunteer-applications-${day}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
