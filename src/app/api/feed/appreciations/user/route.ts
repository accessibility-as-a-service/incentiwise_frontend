import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const search = searchParams.get('search');
        const page = searchParams.get('page');
        const response = await axiosInstance.get('/organizations/search-users/', {
            headers: requestHeader(request),
            params: { search, page },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
