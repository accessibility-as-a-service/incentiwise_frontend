import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const response = await axiosInstance.get(EndPoints.ME + '/', {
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

export async function PATCH(request: Request) {
    const formData = await request.json();

    try {
        const response = await axiosInstance.patch(EndPoints.ME + '/', formData, {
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
