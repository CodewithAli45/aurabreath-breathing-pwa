import { NextResponse } from 'next/server';
import { PRESET_TECHNIQUES } from '@/data/techniques';

export async function GET() {
  return NextResponse.json({
    status: 'success',
    techniques: PRESET_TECHNIQUES
  });
}
