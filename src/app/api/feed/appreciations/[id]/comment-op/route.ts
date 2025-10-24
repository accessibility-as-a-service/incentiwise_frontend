import { NextRequest } from 'next/server';
import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const formData = await request.json();
        const url = BeEndPoints.COMMENT_LIKE + `/${id}/`;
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

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;

    try {
        const url = BeEndPoints.COMMENT_LIKE + `/${id}/`;
        const response = await axiosInstance.delete(url, {
            headers: requestHeader(request),
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
