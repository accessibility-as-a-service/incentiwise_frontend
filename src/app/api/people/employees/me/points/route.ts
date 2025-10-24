import axiosInstance from '@api/axios';
import { EndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const response = await axiosInstance.get(`${EndPoints.PEOPLE_EMPLOYEES_ME_POINTS}/`, {
            headers: requestHeader(request),
            params: searchParams,
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
