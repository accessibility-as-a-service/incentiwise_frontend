import { NextRequest } from 'next/server';
import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const url = BeEndPoints.COMMENT_LIKE + `/${id}/like-unlike/`;
        const response = await axiosInstance.post(url, null, {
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

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const url = new URL(request.url);
        const params = url.searchParams;
        const page = params.get('page');

        const EndPoint = BeEndPoints.COMMENT_LIKE + `/${id}/likes/`;

        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            params: { page },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
