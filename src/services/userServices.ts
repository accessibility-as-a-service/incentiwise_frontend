import { EndPoints, Pages } from '@common/enum';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { MeApiRes } from '@common/types/apiDataTypes';
import miscStore from '@store/miscStore';
import userStore from '@store/userStore';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export const getMe = async (pathname?: string, router?: ReturnType<typeof useRouter>) => {
    if (pathname === Pages.LOGIN || pathname === Pages.SIGNUP) {
        miscStore.getState().setAppLoading(false);
        return;
    }
    miscStore.getState().setAppLoading(true);
    const [res] = await makeApiRequest<MeApiRes>({ url: EndPoints.PEOPLE_EMPLOYEES_ME });

    if (res) {
        userStore.getState().setUser(res);
    } else {
        Cookies.remove('access_token');
        Cookies.remove('refresh_token');
        router?.push(Pages.LOGIN);
    }
    miscStore.getState().setAppLoading(false);
};
