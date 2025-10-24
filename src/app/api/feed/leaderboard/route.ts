import axiosInstance from '@api/axios';
import { BeEndPoints } from '@common/enum';
import { handleAxiosError, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const params = url.searchParams;
        const filter = params.get('filter');
        const sort_by = params.get('sort_by');
        const badge = params.get('badge_id');
        const start_date = params.get('start_date');
        const end_date = params.get('end_date');
        const team = params.get('team');
        const id_badge = params.get('badge');
        const page = params.get('page');

        const apiURL = badge
            ? `${BeEndPoints.BADGES}/${badge}/leaderboard/`
            : `${BeEndPoints.LEADERBOARD}/`;
        const urlParams = { filter, page, sort_by, start_date, end_date, team, badge: id_badge };
        const response = await axiosInstance.get(apiURL, {
            headers: requestHeader(request),
            params: urlParams,
        });

        const responseData = response?.data;
        return new Response(JSON.stringify(responseData), {
            status: 200,
        });
    } catch (error) {
        return handleAxiosError(error);
    }
}
