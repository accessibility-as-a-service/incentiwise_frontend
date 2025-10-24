import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const page = searchParams.get('page');
        const isBirthday = searchParams.get('isBirthday');
        const isCount = searchParams.get('count');
        let EndPoint;
        if (isBirthday) {
            if (isCount) {
                EndPoint = BeEndPoints.FEED_BIRTHDAY + '/counts/';
            } else {
                EndPoint = BeEndPoints.FEED_BIRTHDAY;
            }
        } else {
            if (isCount) {
                EndPoint = BeEndPoints.FEED_WORK_ANNIVERSARY + '/counts/';
            } else {
                EndPoint = BeEndPoints.FEED_WORK_ANNIVERSARY;
            }
        }

        const response = await axiosInstance.get(EndPoint, {
            headers: requestHeader(request),
            params: { page },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
