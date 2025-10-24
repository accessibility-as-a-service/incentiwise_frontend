import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const formData = await request.json();
        const url = BeEndPoints.FEED_APPRECIATIONS + `/${id}/react/`;
        const response = await axiosInstance.post(url, formData, {
            headers: {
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
