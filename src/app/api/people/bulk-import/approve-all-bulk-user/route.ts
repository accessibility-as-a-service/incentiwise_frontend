import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const contentType = request.headers.get('content-type');
        const authHeader = request.headers.get('authorization'); // 🛡️ get token

        const response = await axiosInstance.post(
            BeEndPoints.APPROVE_ALL_BULK_USER + '/',
            {}, // body (empty or data if needed)
            {
                headers: {
                    'Content-Type': contentType || 'application/json',
                    ...(authHeader ? { Authorization: authHeader } : {}),
                    ...requestHeader(request),
                },
            },
        );

        return new Response(JSON.stringify(response.data), { status: 200 });
    } catch (error) {
        return handleAxiosError(error);
    }
}
