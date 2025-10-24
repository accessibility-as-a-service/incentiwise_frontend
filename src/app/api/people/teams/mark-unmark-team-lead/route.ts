import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const response = await axiosInstance.post(
            EndPoints.MARK_UNMARK_TEAM_LEAD + EndPoints.ROOT,
            formData,
            {
                headers: {
                    'Content-Type': request.headers.get('content-type'),
                    ...requestHeader(request),
                },
            },
        );

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
