import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { connectDB, getLastMongoError } from '@/lib/db';

export async function GET() {
  try {
    await connection();
    const mongoConnected = await connectDB();

    if (!mongoConnected) {
      return NextResponse.json(
        {
          status: 'degraded',
          database: 'unavailable',
          reason: getLastMongoError() || 'Connection failed',
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: 'ok',
      database: 'mongodb',
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Health check failed';
    return NextResponse.json(
      {
        status: 'error',
        error: message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
