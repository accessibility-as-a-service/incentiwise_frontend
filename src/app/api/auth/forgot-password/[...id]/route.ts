import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';
import { BeEndPoints } from '@common/enum';

export async function POST(request: Request) {
    try {
        const formData = await request.json();

        const url = new URL(request.url);
        const segments = url.pathname.split('/');

        const userId = segments[segments.length - 2];
        const token = segments[segments.length - 1];

        const headers = {
            ...requestHeader(request),
        };
        delete headers.Authorization;
        const response = await axiosInstance.post(
            `${BeEndPoints.FORGOT_PASSWORD}/${userId}/${token}/`,
            formData,
            {
                headers: headers,
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
