import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(
            `${BeEndPoints.FEED_APPRECIATIONS}/${id}/un-react/`,
            formData,
            {
                headers: {
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
