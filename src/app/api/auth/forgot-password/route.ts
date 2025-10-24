import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';
import { BeEndPoints } from '@common/enum';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const headers = {
            ...requestHeader(request),
        };
        delete headers.Authorization;
        const response = await axiosInstance.post(BeEndPoints.FORGOT_PASSWORD + '/', formData, {
            headers: headers,
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
