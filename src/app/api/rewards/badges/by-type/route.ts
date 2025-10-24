import axiosInstance from '@api/axios';
import { EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const response = await axiosInstance.get(`${EndPoints.REWARDS_BADGE_BY_TYPE}/`, {
            headers: {
                ...requestHeader(request),
            },
            params: searchParams,
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
