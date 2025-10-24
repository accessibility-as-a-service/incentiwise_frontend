import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(`${EndPoints.REFRESH_TOKEN}/`, formData, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
