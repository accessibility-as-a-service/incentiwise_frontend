import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const response = await axiosInstance.get('bff/dashboard/', {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
