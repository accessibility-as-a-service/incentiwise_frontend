import axiosInstance from '@api/axios';
import { BeEndPoints as EndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function PATCH(request: Request) {
    try {
        const formData = await request.json();
        const url = EndPoints.PEOPLE_TEAMS + '/' + formData.id + '/';
        const response = await axiosInstance.patch(url, formData, {
            headers: {
                'Content-Type': request.headers.get('content-type'),
                ...requestHeader(request),
            },
        });
        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const id = searchParams.get('teamId');
        const page = searchParams.get('page');
        const EndPoint = EndPoints.PEOPLE_TEAMS + `/${id}/members/`;

        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            params: { page },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
