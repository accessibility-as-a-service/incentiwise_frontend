import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;

        const id = searchParams.get('id');
        const search = searchParams.get('search');
        const badge_type = searchParams.get('badge_type');
        const ordering = searchParams.get('ordering');
        const dept_id = searchParams.get('dept_id');
        const page = searchParams.get('page');
        const beUrl = id
            ? `${BeEndPoints.REWARDS_TRANSACTIONS_ME}/${id}`
            : `${BeEndPoints.REWARDS_TRANSACTIONS_ME}/`;

        const response = await axiosInstance.get(beUrl, {
            headers: {
                ...requestHeader(request),
            },
            params: {
                search,
                badge_type,
                ordering,
                dept_id,
                page,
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
