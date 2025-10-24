import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(`${BeEndPoints.FEED_ORG_VALUES}/`, formData, {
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

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const response = await axiosInstance.get(`${BeEndPoints.FEED_ORG_VALUES}/`, {
            headers: requestHeader(request),
            params: searchParams,
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PUT(request: Request) {
    try {
        const formData = await request.json();
        const id = formData['id'];
        const response = await axiosInstance.put(
            `${BeEndPoints.FEED_ORG_VALUES}/${id}/`,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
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

export async function DELETE(request: Request) {
    try {
        const response = await axiosInstance.delete(`${BeEndPoints.FEED_ORG_VALUES}/`, {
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
