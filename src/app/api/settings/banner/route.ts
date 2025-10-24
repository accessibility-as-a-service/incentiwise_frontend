import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const response = await axiosInstance.get(BeEndPoints.SETTING_BANNER + BeEndPoints.ROOT, {
            headers: {
                ...requestHeader(request),
            },
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const response = await axiosInstance.post(
            BeEndPoints.SETTING_BANNER + BeEndPoints.ROOT,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...requestHeader(request),
                },
            },
        );

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');

        const response = await axiosInstance.delete(BeEndPoints.SETTING_BANNER + '/' + id + '/', {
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
