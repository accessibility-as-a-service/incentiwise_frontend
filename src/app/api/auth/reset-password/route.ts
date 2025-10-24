import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(
            BeEndPoints.CHANGE_PASSWORD + BeEndPoints.ROOT,
            formData,
            {
                headers: {
                    ...requestHeader(request),
                },
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
