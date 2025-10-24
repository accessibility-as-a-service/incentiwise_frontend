import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const response = await axiosInstance.get(`${BeEndPoints.ADD_TO_CART}` + BeEndPoints.ROOT, {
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
        const formData = await request.json();

        const response = await axiosInstance.post(
            `${BeEndPoints.ADD_TO_CART}` + BeEndPoints.ROOT,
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
        const response = await axiosInstance.delete(
            `${BeEndPoints.ADD_TO_CART}/${id}` + BeEndPoints.ROOT,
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
