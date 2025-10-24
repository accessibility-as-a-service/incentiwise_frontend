import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = BeEndPoints.CULTURE_ALL_BUDGET_REQUEST + '/';
        const response = await axiosInstance.get(url, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function POST(request: Request) {
    try {
        const formData = await request.json();
        const idUrl = new URL(request.url);
        const id = idUrl.searchParams.get('id');
        const url = BeEndPoints.CULTURE_ALL_BUDGET_REQUEST + '/' + id + '/team-review/';
        const response = await axiosInstance.post(url, formData, {
            headers: {
                ...requestHeader(request),
            },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
