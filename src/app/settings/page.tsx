'use client';

import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import PageTitle from '@components/PageTitle/PageTitle';
import { ChevronLeftIcon } from '@contentful/f36-icons';
import { useRouter } from 'next/navigation';
import Organisation from './Organisation/Organisation';
import Values from './Values/Values';
import Rewards from './Rewards/Rewards';
import Notifications from './Notifications/Notifications';
import userStore from '@store/userStore';
import { hasPermission } from '@common/utils';
import { EndPoints, Permissions } from '@common/enum';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { OrganizationProfile } from '@common/types/apiDataTypes';
import { OrgSettingsPayload } from '@common/types/apiPayloadTypes';
import { Button, Flex, Skeleton } from '@contentful/f36-components';
import styles from './settings.module.scss';
import Notification from '@components/Notification';
import { getMe } from '../../services/userServices';
import LoginBanner from './Organisation/LoginBanner';

const Page = () => {
    const router = useRouter();

    const [settings, loading] = useApi<OrganizationProfile>({
        url: EndPoints.SETTING,
    });

    const dataRef = useRef<Partial<OrgSettingsPayload>>(null);

    const userRole = userStore((state) => state.user_role);
    const [formData, setFormData] = React.useState<Partial<OrgSettingsPayload>>({});
    const [formDataLoading, setFormDataLoading] = React.useState(false);

    const [activeSection, setActiveSection] = React.useState('organisation');

    const isDataChanged = useMemo(() => {
        if (!dataRef.current || !formData) return false;
        return Object.entries(dataRef.current).some(
            ([key, value]) => value !== formData?.[key as keyof typeof formData],
        );
    }, [formData]);

    const sections = useMemo(() => {
        const settings = [];
        if (hasPermission(Permissions.ORG_SETTINGS, userRole)) {
            settings.push({ name: 'Organisation', id: 'organisation' });
        }
        if (hasPermission(Permissions.VIEW_VALUES, userRole)) {
            settings.push({ name: 'Values', id: 'values' });
        }
        if (hasPermission(Permissions.ORG_SETTINGS, userRole)) {
            settings.push({ name: 'Rewards', id: 'rewards' });
        }
        settings.push({ name: 'Notifications', id: 'notifications' });
        setActiveSection(settings[0].id);
        return settings;
    }, [userRole]);

    const handleSaveChanges = useCallback(async () => {
        const formPayload = new FormData();

        Object.entries(formData).forEach(([key, val]) => {
            if (val !== undefined && key !== 'logo' && key !== 'login_page_banner') {
                if (
                    typeof val === 'string' ||
                    typeof val === 'boolean' ||
                    typeof val === 'number'
                ) {
                    formPayload.append(key, val?.toString());
                } else if (typeof val === 'object') {
                    let append = false;
                    if (Array.isArray(val)) {
                        if (val.length > 0) {
                            append = true;
                        }
                    } else if (Object.values(val ?? {}).length > 0) {
                        append = true;
                    }
                    if (append) formPayload.append(key, JSON.stringify(val));
                }
            }
        });

        if (formData.logo && formData.logo instanceof File) {
            formPayload.append('logo', formData.logo);
        }
        if (formData.login_page_banner && formData.login_page_banner instanceof File) {
            formPayload.append('login_page_banner', formData.login_page_banner);
        }
        setFormDataLoading(true);
        const [response, error] = await makeApiRequest({
            url: EndPoints.SETTING,
            method: 'PATCH',
            requestConfig: {
                data: formPayload,
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            },
        });
        if (response) {
            void getMe();
            Notification.success('Settings updated successfully');
        } else {
            Notification.error('Error updating settings');
        }
        setFormDataLoading(false);
    }, [formData]);

    useEffect(() => {
        const sets = {
            ...(settings?.organization ?? {}),
            ...settings,
        };
        delete sets?.organization;
        dataRef.current = sets;
        setFormData(sets);
    }, [settings]);

    return (
        <div className={styles.root}>
            <div className={styles.rootHeader}>
                <button onClick={router.back} className={styles.rootHeaderLeft}>
                    <ChevronLeftIcon variant="muted" />
                    <span>Back</span>
                </button>
                <PageTitle
                    header={'Settings'}
                    subHeader={
                        'Access and manage organisational settings, values, and preferences.'
                    }
                />
                {isDataChanged && hasPermission(Permissions.ORG_SETTINGS, userRole) && (
                    <Button
                        variant={'primary'}
                        isLoading={formDataLoading}
                        onClick={handleSaveChanges}
                        className={styles.rootSave}
                    >
                        Save Changes
                    </Button>
                )}
            </div>

            <div className={styles.rootBody}>
                <Card className={styles.rootItem}>
                    {sections.map((section) => (
                        <a
                            key={section.id}
                            className={cx(styles.rootNav, {
                                [styles.rootNavActive]: activeSection === section.id,
                            })}
                            href={`#${section.id}`}
                            onClick={() => setActiveSection(section.id)}
                        >
                            {section.name}
                        </a>
                    ))}
                </Card>
                {loading ? (
                    <SettingsSkeleton />
                ) : (
                    <Card className={styles.rootItem}>
                        {hasPermission(Permissions.ORG_SETTINGS, userRole) && (
                            <>
                                <Organisation formData={formData} setFormData={setFormData} />
                                <LoginBanner formData={formData} setFormData={setFormData} />
                            </>
                        )}
                        {hasPermission(Permissions.VIEW_VALUES, userRole) && <Values />}
                        {hasPermission(Permissions.ORG_SETTINGS, userRole) && (
                            <Rewards formData={formData} setFormData={setFormData} />
                        )}
                        <Notifications />
                    </Card>
                )}
            </div>
        </div>
    );
};

export default Page;

const SettingsSkeleton = () => {
    return (
        <Flex flexDirection="column" gap="spacingM">
            <Card>
                <Skeleton.Container>
                    <Skeleton.BodyText numberOfLines={10} />
                </Skeleton.Container>
            </Card>
        </Flex>
    );
};
