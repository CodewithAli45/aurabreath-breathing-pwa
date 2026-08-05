import { NextResponse } from 'next/server';

// Server-side mock in-memory fallback store
const serverSessionsMemory: Array<Record<string, unknown>> = [];

export async function GET() {
  return NextResponse.json({
    status: 'success',
    source: 'fullstack_api_placeholder',
    sessions: serverSessionsMemory,
    message: 'Backend session logger endpoint ready for database integration'
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newSession = {
      ...body,
      id: 'server_sess_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    serverSessionsMemory.unshift(newSession);

    return NextResponse.json({
      status: 'success',
      session: newSession,
      message: 'Session recorded successfully on API'
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', message: 'Failed to log session' }, { status: 400 });
  }
}
