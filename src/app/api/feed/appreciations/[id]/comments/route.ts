import { NextRequest } from 'next/server';
import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const formData = await request.json();
        const url = BeEndPoints.APPRECIATIONS_COMMENT + `/${id}/comments/`;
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

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const url = new URL(request.url);
        const params = url.searchParams;
        const page = params.get('page');
        const reply = params.get('reply');
        let EndPoint;
        if (reply) {
            EndPoint = BeEndPoints.APPRECIATIONS_COMMENT + '/comments' + `/${id}/replies/`;
        } else {
            EndPoint = BeEndPoints.APPRECIATIONS_COMMENT + `/${id}/comments/`;
        }

        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            params: { page },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const formData = await request.json();
        const url = BeEndPoints.APPRECIATIONS_COMMENT + `/${id}/comments/`;
        const response = await axiosInstance.patch(url, formData, {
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
