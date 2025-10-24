import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(BeEndPoints.APPROVE_BULK_USER + '/', formData, {
            headers: {
                'Content-Type': request.headers.get('content-type'),
                ...requestHeader(request),
            },
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
