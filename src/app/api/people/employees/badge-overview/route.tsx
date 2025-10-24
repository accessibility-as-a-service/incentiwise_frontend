import { BeEndPoints as EndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('id');

        const EndPoint = `${EndPoints.EMPLOYEE_BADGE_OVERVIEW}/${id}/`;
        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            // params: searchParams,
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
