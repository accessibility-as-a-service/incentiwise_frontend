'use client';

import React, { memo, useCallback, useEffect, useState } from 'react';
import { CloseIcon } from '@contentful/f36-icons';
import {
    Accordion,
    Button,
    Checkbox,
    Form,
    FormControl,
    FormLabel,
    Spinner,
} from '@contentful/f36-components';
import { AdminPayload, AdminPostPayload } from '@common/types/apiPayloadTypes';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { DepartmentResponse, Employee } from '@common/types/apiDataTypes';

import { EndPoints } from '@common/enum';
import styles from './AddAdminPopup.module.scss';
import SelectWithSearch from '@components/SelectWithSearch/SelectWithSearch';
import Card from '@components/Card/Card';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';

interface AddMemberPopupProps {
    closePopup: () => void;
}

const AddAdminPopup = ({ closePopup }: AddMemberPopupProps) => {
    const [departmentsRes] = useApi<DepartmentResponse>({
        method: 'GET',
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });

    const [formData, setFormData] = useState<Partial<AdminPostPayload>>({});
    const [loading, setLoading] = useState(false);
    const [newMember, setNewMember] = useState<Employee>();
    const [accordionState, setAccordionState] = useState<{ [key: number]: boolean }>({ 0: true });
    const [error, setError] = useState<Partial<Record<keyof AdminPayload, string>>>({});
    const handleExpand = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: true }));
    };

    const handleCollapse = (itemIndex: number) => () => {
        setAccordionState((state) => ({ ...state, [itemIndex]: false }));
    };

    const handleDepartmentChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const unique = (arr: string[] | undefined) => Array.from(new Set(arr));
            const { name, id: ids, checked } = e.target;
            const [depId, teamId] = ids.split('_');
            const depasTeams =
                departmentsRes?.results
                    ?.find((dep) => dep.id === depId)
                    ?.teams?.map((team) => team.id) ?? [];
            setFormData((prev) => {
                const newAccessList: Partial<AdminPostPayload> = {
                    teams: prev?.teams ? [...prev?.teams] : [],
                    departments: prev?.departments ? [...prev?.departments] : [],
                };
                if (checked) {
                    if (name === 'department') {
                        newAccessList.departments = [...(newAccessList?.departments ?? []), depId];
                        newAccessList.teams = newAccessList.teams?.filter(
                            (t) => !depasTeams.includes(t),
                        );
                    } else {
                        const isAllDepIncluded = depasTeams.every((t) =>
                            [...(newAccessList?.teams ?? []), teamId].includes(t),
                        );
                        if (isAllDepIncluded) {
                            newAccessList.departments = [
                                ...(newAccessList.departments ?? []),
                                depId,
                            ];
                            newAccessList.teams = newAccessList.teams?.filter(
                                (t) => !depasTeams.includes(t),
                            );
                        } else {
                            newAccessList.teams = [...(newAccessList.teams ?? []), teamId];
                        }
                    }
                } else {
                    if (name === 'department') {
                        newAccessList.departments = newAccessList.departments?.filter(
                            (d) => d !== depId,
                        );
                    } else {
                        const isTeamIdInTeams = newAccessList?.teams?.includes(teamId);
                        if (isTeamIdInTeams) {
                            newAccessList.teams = newAccessList.teams?.filter((t) => t !== teamId);
                        } else {
                            newAccessList.departments = newAccessList.departments?.filter(
                                (d) => d !== depId,
                            );
                            newAccessList.teams = [
                                ...(newAccessList?.teams ?? []),
                                ...depasTeams.filter((el) => el !== teamId),
                            ];
                        }
                    }
                }
                return {
                    ...prev,
                    teams: unique(newAccessList?.teams),
                    departments: unique(newAccessList?.departments),
                };
            });
        },
        [departmentsRes],
    );

    const submitForm = async () => {
        setLoading(true);
        const [res, err] = await makeApiRequest({
            method: 'POST',
            url: EndPoints.PEOPLE_ADMIN,
            requestConfig: { data: formData },
        });

        if (res) {
            setFormData({});
            Notification.success('Member invited successfully');
            closePopup();
        } else {
            Notification.error('Failed to invited member');
            setError(getErrorMessage(err) as Partial<Record<keyof AdminPayload, string>>);
        }
        setLoading(false);
    };

    const handleCheckboxChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.name;
        const isChecked = e.target.checked;
        setFormData((prev) => ({
            ...prev,
            [name]: isChecked,
        }));
    }, []);

    useEffect(() => {
        setFormData((prv) => {
            return {
                ...prv,
                user: newMember?.id ?? '',
            };
        });
    }, [newMember]);

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span>Create Admin</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootBody} onSubmit={submitForm}>
                <FormControl>
                    <FormLabel>Select Employee</FormLabel>
                    <SelectWithSearch
                        url={EndPoints.PEOPLE_EMPLOYEES}
                        setSelectedEmployee={setNewMember}
                        className={styles.rootTwoInput}
                        isInvalid={!!error.user}
                    />
                    {!!error?.user && (
                        <FormControl.ValidationMessage>{error?.user}</FormControl.ValidationMessage>
                    )}
                </FormControl>
                <div>
                    <FormControl.Label>Select Departments or Teams</FormControl.Label>
                    <Card className={styles.rootDepas}>
                        <Accordion className={styles.rootDepasAcco}>
                            {departmentsRes?.results?.map((dep, idx) => {
                                const isIndeterminate = dep.teams?.some((team) =>
                                    formData?.teams?.includes(team.id),
                                );
                                return (
                                    <Accordion.Item
                                        isExpanded={accordionState?.[idx] ?? false}
                                        onExpand={handleExpand(idx)}
                                        onCollapse={handleCollapse(idx)}
                                        key={dep.id}
                                        className={styles.rootDepasAccoItemHeading}
                                        title={
                                            <Checkbox
                                                className={styles.rootDepasAccoItemHeadingRight}
                                                isChecked={formData?.departments?.includes(dep.id)}
                                                name={'department'}
                                                isIndeterminate={isIndeterminate}
                                                id={dep.id}
                                                onChange={handleDepartmentChange}
                                            >
                                                {dep.name}
                                            </Checkbox>
                                        }
                                    >
                                        <div className={styles.rootDepasAccoItemBody}>
                                            {dep?.teams?.map((team) => {
                                                const isChecked =
                                                    (!isIndeterminate &&
                                                        formData?.departments?.includes(dep.id)) ||
                                                    formData?.teams?.includes(team.id);
                                                return (
                                                    <div
                                                        key={team.id}
                                                        className={styles.rootDepasAccoItemBodyItem}
                                                    >
                                                        <Checkbox
                                                            id={`${dep.id}_${team.id}`}
                                                            name={'teams'}
                                                            className={
                                                                styles.rootDepasAccoItemBodyItemElement
                                                            }
                                                            isChecked={isChecked}
                                                            onChange={handleDepartmentChange}
                                                        >
                                                            {team.name}
                                                        </Checkbox>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </Accordion.Item>
                                );
                            })}
                        </Accordion>
                    </Card>
                </div>
                <div className={styles.rootChekboxGrid}>
                    <FormControl className={styles.rootChekboxGridCheckbox}>
                        <Checkbox
                            onChange={handleCheckboxChange}
                            id="send_rewards"
                            name="send_rewards"
                            isChecked={formData?.send_rewards}
                        >
                            Send Rewards
                        </Checkbox>
                        <Checkbox
                            id="manage_budget"
                            name="manage_budget"
                            onChange={handleCheckboxChange}
                            isChecked={formData?.manage_budget}
                        >
                            Manage Budget
                        </Checkbox>
                        <Checkbox
                            id="manage_people"
                            name="manage_people"
                            onChange={handleCheckboxChange}
                            isChecked={formData?.manage_people}
                        >
                            Manage People
                        </Checkbox>
                        <Checkbox
                            id="view_analytics"
                            name="view_analytics"
                            onChange={handleCheckboxChange}
                            isChecked={formData?.view_analytics}
                        >
                            View Analytics
                        </Checkbox>
                        <Checkbox
                            id="manage_catalogue"
                            name="manage_catalogue"
                            onChange={handleCheckboxChange}
                            isChecked={formData?.manage_catalogue}
                        >
                            Manage Catalogue
                        </Checkbox>
                    </FormControl>
                </div>

                <Button
                    endIcon={loading ? <Spinner variant="white" /> : <> </>}
                    variant="primary"
                    type="submit"
                >
                    Create Admin
                </Button>
            </Form>
        </div>
    );
};

export default memo(AddAdminPopup);
