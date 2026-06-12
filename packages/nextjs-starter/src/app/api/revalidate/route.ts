import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const headerSecret = request.headers.get('x-headless-secret');

  if (!secret || headerSecret !== secret) {
    return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
  }

  let paths: string[] = ['/'];

  try {
    const body = await request.json();
    if (Array.isArray(body?.paths)) {
      paths = body.paths.filter((p: unknown) => typeof p === 'string');
    }
  } catch {
    // Use default paths.
  }

  for (const path of paths) {
    revalidatePath(path);
  }

  return NextResponse.json({ ok: true, revalidated: paths });
}
