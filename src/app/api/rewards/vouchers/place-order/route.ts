import axiosInstance from '@api/axios';
import { BeEndPoints, EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();

        const response = await axiosInstance.post(
            BeEndPoints.PLACE_ORDER + EndPoints.ROOT,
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

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');

        const Endpoint = id ? BeEndPoints.ORDER_HISTORY + `${id}/` : BeEndPoints.ORDER_HISTORY;
        const response = await axiosInstance.get(Endpoint, {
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
