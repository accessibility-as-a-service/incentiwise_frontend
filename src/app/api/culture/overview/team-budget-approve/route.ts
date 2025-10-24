import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = BeEndPoints.CULTURE_TEAM_BUDGET_APPROVE + '/';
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
        const url = BeEndPoints.CULTURE_TEAM_BUDGET_APPROVE_ALL + '/';
        const response = await axiosInstance.post(url, null, {
            headers: {
                ...requestHeader(request),
            },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const formData = await request.json();
        const url = BeEndPoints.CULTURE_TEAM_BUDGET_APPROVE + '/' + formData.id + '/';
        const response = await axiosInstance.patch(url, formData, {
            headers: {
                'Content-Type': request.headers.get('content-type'),
                ...requestHeader(request),
            },
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
