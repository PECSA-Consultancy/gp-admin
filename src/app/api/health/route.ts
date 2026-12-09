import { NextResponse } from 'next/server';
import { connectDB, getLastMongoError } from '@/lib/db';

export async function GET() {
  try {
    const mongoConnected = await connectDB();
    const hasMongoUri = Boolean(process.env.MONGODB_URI?.trim());

    if (hasMongoUri && !mongoConnected) {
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
      database: mongoConnected ? 'mongodb' : 'local_fallback',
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
