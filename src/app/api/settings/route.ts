import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function PATCH(request: Request) {
    try {
        const formData = await request.formData();
        const id = formData.get('id');
        const url = BeEndPoints.SETTING + BeEndPoints.ROOT + id + '/';
        const response = await axiosInstance.patch(url, formData, {
            headers: {
                ...requestHeader(request),
                'Content-Type': 'multipart/form-data',
            },
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function GET(request: Request) {
    try {
        const response = await axiosInstance.get(BeEndPoints.SETTING + '/info/', {
            headers: {
                ...requestHeader(request),
            },
        });

        const responseData = response?.data;
        return Response.json(responseData, {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
