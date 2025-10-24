import React, { memo, useCallback, useEffect, useState } from 'react';
import { CloseIcon } from '@contentful/f36-icons';
import {
    Button,
    Checkbox,
    Flex,
    Form,
    FormControl,
    Select,
    Spinner,
    TextInput,
} from '@contentful/f36-components';
import { ApiResponse, Department, Employee, Team, TeamEmployee } from '@common/types/apiDataTypes';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { TeamPayload } from '@common/types/apiPayloadTypes';
import styles from './AddTeamPopup.module.scss';
import Card from '@components/Card/Card';
import SearchBar from '@components/SearchBar/SearchBar';
import { teamRoles } from '@common/constant';
import cx from 'classnames';
import popupStore from '@store/popupStore';
import { useEffectOnce } from '@hooks/useEffectOnce';
import SkeletonCard from '@components/ui/SkeletonCard/SkeletonCard';
import Notification from '@components/Notification';
import { useDebounce } from '@hooks/useDebounce';
import { getErrorMessage } from '@common/utils';
import organisationStore from '@store/organisationStore';

interface AddTeamPopupProps {
    closePopup: () => void;
}

const AddTeamPopup = ({ closePopup }: AddTeamPopupProps) => {
    const [_, empLoading] = useApi<ApiResponse<Employee>>({
        url: EndPoints.PEOPLE_EMPLOYEES,
    });
    const [departments] = useApi<ApiResponse<Department>>({
        url: EndPoints.PEOPLE_DEPARTMENTS,
    });

    const popupData = popupStore((state) => state.data) as Team | null;
    const setAddNewTeam = organisationStore((state) => state.setAddNewTeam);

    const [formData, setFormData] = useState<Partial<TeamPayload>>({});
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [searchVal, setSearchVal] = useState('');

    // const [allTeamMembers, setAllTeamMembers] = useState<{ employee: string; job_title: string }[]>(
    //     [],
    // );
    const [error, setError] = useState<Partial<Record<keyof TeamPayload, string>>>({});
    const [loading, setLoading] = useState(false);

    const submitForm = useCallback(async () => {
        setLoading(true);
        const payload = { ...formData, id: popupData?.id };
        // payload.team_leads = allTeamMembers
        //     .filter((emp) => emp.job_title === 'lead')
        //     .map((el) => el.employee);
        // payload.members = allTeamMembers.map((el) => el.employee);

        const method = payload?.id ? 'PATCH' : 'POST';
        let url;
        if (payload.id) {
            url = EndPoints.PEOPLE_TEAMS + '/' + payload.id;
        } else {
            url = EndPoints.PEOPLE_TEAMS;
        }
        const [res, err] = await makeApiRequest({
            method: method,
            url: url,
            requestConfig: { data: payload },
        });
        if (res) {
            Notification.success(`Team ${method === 'POST' ? 'created' : 'updated'} successfully`);
            if (method === 'PATCH') {
                setAddNewTeam(res as Team);
            }
            setFormData({});
            closePopup();
        } else {
            Notification.error('Failed to create team');
            setError(getErrorMessage(err) as Partial<Record<keyof TeamPayload, string>>);
        }
        setLoading(false);
    }, [closePopup, formData, popupData?.id]);

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.currentTarget;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError((prev) => {
            if (name in prev) {
                delete prev[name as keyof TeamPayload];
            }
            return prev;
        });
    }, []);

    const handleSelectMember = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.currentTarget;
        setFormData((prev) => {
            const prevMembers = prev?.members ?? [];
            return {
                ...prev,
                members: prevMembers.includes(value)
                    ? prevMembers.filter((el) => el !== value)
                    : [...(prev?.members ?? []), value],
            };
        });
    }, []);

    const handleDepartmentChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.currentTarget;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }, []);

    const handleSelectMemberRole = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        const { value } = e.currentTarget;
        const role = value.split('_')[0];
        const emp = value.split('_')[1];
        setFormData((prev) => {
            let prevLeads = prev?.team_leads ?? [];

            if (role === 'lead') {
                prevLeads = prevLeads.includes(emp)
                    ? prevLeads.filter((el) => el !== emp)
                    : [...prevLeads, emp];
            } else {
                prevLeads = prevLeads.filter((el) => el !== emp);
            }

            return {
                ...prev,
                team_leads: prevLeads,
            };
        });
    }, []);

    const fetchEmployees = useCallback(async (search: string) => {
        const [empRes] = await makeApiRequest<ApiResponse<Employee>>({
            url: EndPoints.PEOPLE_EMPLOYEES,
            requestConfig: { params: { search } },
        });
        setEmployees(empRes?.results ?? []);
    }, []);

    const handleSearchEmp = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = e.currentTarget;
        setSearchVal(value);
    }, []);

    const allTeamMembers = (formData?.members ?? [])?.concat(formData.team_leads ?? []);

    const fetchTeamsMembers = useCallback(async (teamId: string) => {
        let page = 1;
        let allResults: TeamEmployee[] = [];
        let hasNext = true;

        while (hasNext) {
            const [res, err] = await makeApiRequest<ApiResponse<TeamEmployee>>({
                url: EndPoints.PEOPLE_TEAMS + '/' + teamId,
                requestConfig: {
                    params: {
                        page,
                        teamId,
                    },
                },
            });

            if (res) {
                allResults = [...allResults, ...(res.results || [])];
                hasNext = Boolean(res.next);
                page++;
            } else {
                Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
                hasNext = false;
            }
        }

        setFormData((prv) => ({
            ...prv,
            members: allResults.map((emp) => emp?.id),
        }));
    }, []);

    useEffectOnce(() => {
        if (popupData) {
            setFormData({
                name: popupData?.name,
                description: popupData?.description,
                department: popupData?.department,
                // members: popupData?.members?.map((el) => el.id),
                team_leads: popupData?.team_leads?.map((el) => el.id),
            });
            fetchTeamsMembers(popupData?.id);
        }
    });

    const debouncedFetch = useDebounce(() => fetchEmployees(searchVal), 300);

    useEffect(() => {
        void debouncedFetch();
    }, [searchVal]);

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span> {popupData ? 'Edit Team' : 'Create Team'}</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootBody} onSubmit={submitForm.bind(null)}>
                <FormControl>
                    <FormControl.Label>Team Name</FormControl.Label>
                    <TextInput
                        isInvalid={Boolean(error.name)}
                        name={'name'}
                        value={formData.name}
                        onChange={handleFormDataChange}
                        placeholder={'Cricstats'}
                    />
                    {Boolean(error.name) && (
                        <FormControl.ValidationMessage>{error.name}</FormControl.ValidationMessage>
                    )}
                </FormControl>

                <FormControl>
                    <FormControl.Label>Description</FormControl.Label>
                    <TextInput
                        isInvalid={Boolean(error.description)}
                        name={'description'}
                        value={formData.description}
                        onChange={handleFormDataChange}
                        placeholder={'Cricstats is responsible for...'}
                    />
                    {Boolean(error.description) && (
                        <FormControl.ValidationMessage>
                            {error.description}
                        </FormControl.ValidationMessage>
                    )}
                </FormControl>

                <FormControl>
                    <FormControl.Label>Departments</FormControl.Label>
                    <Select
                        value={formData.department}
                        name={'department'}
                        onChange={handleDepartmentChange}
                    >
                        <Select.Option value="" hidden>
                            Select Department
                        </Select.Option>
                        {departments?.results.map((department) => (
                            <Select.Option
                                value={department?.id}
                                key={department?.id}
                                id={department?.id}
                            >
                                {department?.name}
                            </Select.Option>
                        ))}
                    </Select>
                </FormControl>

                <FormControl.Label>Member List</FormControl.Label>
                <SearchBar onChange={handleSearchEmp} />

                <Card className={styles.rootBodyEmployees}>
                    {empLoading ? (
                        <Flex flexDirection={'column'} gap={'8px'}>
                            {[1, 2, 3, 4, 5].map((el) => (
                                <SkeletonCard minHeight={'52px'} maxHeight={'52px'} key={el} />
                            ))}
                        </Flex>
                    ) : (
                        employees?.map((emp) => (
                            <div
                                key={emp.id}
                                className={cx(styles.rootBodyEmployeesEmployee, {
                                    [styles.rootBodyEmployeesEmployeeSelected]:
                                        allTeamMembers?.some((el) => el === emp.id),
                                })}
                            >
                                <Checkbox
                                    onChange={handleSelectMember}
                                    value={emp.id}
                                    isChecked={allTeamMembers?.some((el) => el === emp.id)}
                                    className={styles.rootBodyEmployeesItem}
                                />
                                <div className={styles.rootBodyEmployeesItem}>
                                    <span>
                                        {emp.first_name} {emp.last_name}
                                    </span>
                                    <span>{emp.email}</span>
                                </div>
                                {allTeamMembers?.some((el) => el === emp.id) && (
                                    <Select
                                        className={styles.rootBodyEmployeesItem}
                                        onChange={handleSelectMemberRole}
                                        value={`${formData?.team_leads?.some((el) => el === emp.id) ? 'lead' : 'member'}_${emp.id}`}
                                    >
                                        {teamRoles?.map((role) => (
                                            <Select.Option
                                                id={emp.id}
                                                key={role.id}
                                                value={`${role.id}_${emp.id}`}
                                            >
                                                {role.name}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                )}
                            </div>
                        ))
                    )}
                </Card>

                <Button
                    endIcon={loading ? <Spinner variant="white" /> : <> </>}
                    variant="primary"
                    type="submit"
                >
                    {popupData ? 'Edit Team' : 'Create Team'}
                </Button>
            </Form>
        </div>
    );
};

export default memo(AddTeamPopup);
