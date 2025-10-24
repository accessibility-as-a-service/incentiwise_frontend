// app/api/health/route.ts
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic'; // Ensures the route is not cached

export async function GET() {
    try {
        // Optional: Add database connection check
        // const dbStatus = await checkDatabaseConnection();

        // Optional: Add external service checks
        // const serviceStatus = await checkExternalServices();

        // Basic system information
        // const healthInfo = {
        //     status: 'healthy',
        //     timestamp: new Date().toISOString(),
        //     uptime: process.uptime(),
        //     memory: process.memoryUsage(),
        //     environment: process.env.NODE_ENV,
        //     version: process.env.APP_VERSION || '1.0.0',
        // Optional: Include additional system checks
        // database: dbStatus,
        // services: serviceStatus,
        // };

        // return NextResponse.json(healthInfo, { status: 200 });
        return NextResponse.json({ status: 'ok' }, { status: 200 });
    } catch (error) {
        return NextResponse.json(
            {
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 503 },
        );
    }
}
