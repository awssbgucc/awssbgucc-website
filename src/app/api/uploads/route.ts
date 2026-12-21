import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { currentMember } from '@/lib/member';
import { db } from '@/lib/db';
import { assertSameOrigin } from '@/lib/http';
import { withinLimit } from '@/lib/platform/records';
import { uploadError, uploadKey, type UploadFolder } from '@/lib/uploads/rules';
import { presignUpload, publicBaseUrl } from '@/lib/uploads/s3';
import { uploadRequestSchema } from '@/lib/validation/upload';

// Returns a presigned PUT, so the browser sends the file straight to S3. The server never handles the bytes.

const fail = (status: number, message: string) => NextResponse.json({ message }, { status });

function recordExists(folder: UploadFolder, id: string) {
  const where = { where: { id }, select: { id: true } };
  switch (folder) {
    case 'events':
      return db.event.findUnique(where);
    case 'team':
      return db.teamMember.findUnique(where);
    case 'partners':
      return db.partner.findUnique(where);
    case 'posts':
      return db.post.findUnique(where);
    case 'projects':
      return db.project.findUnique(where);
    case 'speakers':
      return db.scdSpeaker.findUnique(where);
  }
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return fail(403, 'Cross-origin uploads are not allowed.');
  const admin = await currentAdmin();
  const member = admin ? null : await currentMember();
  if (!admin && !member) return fail(401, 'Sign in again to upload.');

  const rateKey = admin ? `upload:admin:${admin.id}` : `upload:member:${member!.user.id}`;
  const rateMax = admin ? 120 : 30;
  if (!(await withinLimit(rateKey, rateMax, 15 * 60 * 1000))) {
    return fail(429, 'Too many uploads right now. Wait a few minutes and try again.');
  }

  const parsed = uploadRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return fail(400, 'This upload request is not valid.');
  }
  const { folder, recordId, type, size } = parsed.data;
  if (!admin) {
    if (folder !== 'projects') return fail(403, 'You cannot add an image here.');
    const owned = await db.project.findFirst({ where: { id: recordId, ownerId: member!.user.id }, select: { id: true } });
    if (!owned) return fail(403, 'You cannot add an image here.');
  }
  const error = uploadError(folder, type, size);
  if (error) return fail(400, error);
  const base = publicBaseUrl();
  if (!base) return fail(503, 'Uploads are not set up yet.');
  if (!(await recordExists(folder, recordId))) return fail(404, 'Save first, then add an image.');
  const key = uploadKey(folder, recordId, type, randomUUID());
  return NextResponse.json({ uploadUrl: await presignUpload(key, type, size), publicUrl: `${base}/${key}` });
}
