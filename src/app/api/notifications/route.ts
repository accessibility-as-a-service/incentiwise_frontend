import { BeEndPoints } from '@common/enum';
import axiosInstance from '@api/axios';
import { handleAxiosError, handleAxiosResponse, requestHeader } from '@common/utils';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const isUnreadCount = url.searchParams.get('isUnreadCount');
        const searchParams = url.searchParams;
        const urlEndpoint = isUnreadCount
            ? BeEndPoints.NOTIFICATIONS_UNREAD_COUNT + '/'
            : BeEndPoints.NOTIFICATIONS + '/';

        const response = await axiosInstance.get(urlEndpoint, {
            headers: requestHeader(request),
            params: !isUnreadCount && searchParams,
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        const url = new URL(request.url);
        const clearAll = url.searchParams.get('clearAll');
        const id = url.searchParams.get('id');
        const notificationId = url.searchParams.get('notificationId');

        let endPoint;
        if (notificationId) {
            endPoint = BeEndPoints.NOTIFICATIONS + '/notification/' + id + '/clear/';
        } else {
            endPoint = clearAll
                ? BeEndPoints.NOTIFICATIONS + '/' + 'clear-all' + '/'
                : BeEndPoints.NOTIFICATIONS + '/' + id + '/clear/';
        }
        const response = await axiosInstance.delete(endPoint, {
            headers: requestHeader(request),
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}

export async function POST(request: Request) {
    try {
        const url = new URL(request.url);
        const allMarkAsRead = url.searchParams.get('allMarkAsRead');
        const id = url.searchParams.get('id');
        const notificationId = url.searchParams.get('notificationId');
        let endPoint;
        if (notificationId) {
            endPoint = BeEndPoints.NOTIFICATIONS + '/mark/' + notificationId + '/read/';
        } else {
            endPoint = allMarkAsRead
                ? BeEndPoints.NOTIFICATIONS + '/' + 'mark-all-read/'
                : BeEndPoints.NOTIFICATIONS + '/' + id + '/mark-read/';
        }
        const response = await axiosInstance.post(endPoint, null, {
            headers: {
                ...requestHeader(request),
            },
        });

        return handleAxiosResponse(response);
    } catch (error) {
        return handleAxiosError(error);
    }
}
