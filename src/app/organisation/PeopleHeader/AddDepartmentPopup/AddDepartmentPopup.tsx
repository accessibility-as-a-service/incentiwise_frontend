import React, { memo, useCallback, useState } from 'react';
import { CloseIcon } from '@contentful/f36-icons';
import {
    Button,
    Checkbox,
    Flex,
    Form,
    FormControl,
    Spinner,
    Text,
    TextInput,
} from '@contentful/f36-components';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { ApiResponse, Department, Employee, Team } from '@common/types/apiDataTypes';
import { EndPoints, Popups } from '@common/enum';
import { DepartmentPayload } from '@common/types/apiPayloadTypes';
import SearchBar from '@components/SearchBar/SearchBar';
import Card from '@components/Card/Card';
import cx from 'classnames';
import styles from './AddDepartmentPopup.module.scss';
import popupStore from '../../../../stores/popupStore';
import { useEffectOnce } from '@hooks/useEffectOnce';
import Notification from '@components/Notification';
import { debounce, getErrorMessage } from '@common/utils';
import organisationStore from '@store/organisationStore';

interface AddDepartmentPopupProps {
    closePopup: () => void;
}

const AddDepartmentPopup = ({ closePopup }: AddDepartmentPopupProps) => {
    const [employees, empLoading, empErr, setEmployees] = useApi<ApiResponse<Employee>>({
        url: EndPoints.PEOPLE_EMPLOYEES,
    });
    const [teams, teamsLoading] = useApi<ApiResponse<Team>>({ url: EndPoints.PEOPLE_TEAMS });

    const popup = popupStore((state) => state.popup);
    const popupData = popupStore((state) => state.data);
    const setAddNewDepartment = organisationStore((state) => state.setAddNewDepartment);

    const [formData, setFormData] = useState<Partial<DepartmentPayload>>({});
    const [allTeamMembers, setAllTeamMembers] = useState<{ employee: string; job_title: string }[]>(
        [],
    );
    const [error, setError] = useState<Partial<Record<keyof DepartmentPayload, string>>>({});
    const [loading, setLoading] = useState(false);
    useEffectOnce(() => {
        if (popup === Popups.DEPARTMENT && popupData) {
            const data = popupData as Department;
            setFormData((prev) => ({
                ...prev,
                name: data?.name,
                description: data?.description,
                lead_ids: data?.department_leads?.map((el) => el.id),
                team_ids: data?.teams?.map((el) => el.id),
                id: data?.id,
            }));
        }
    });

    const submitForm = async () => {
        setLoading(true);
        const payload = { ...formData };
        payload.lead_ids = [
            ...(formData.lead_ids ?? []),
            ...allTeamMembers.filter((emp) => emp.job_title === 'leads').map((el) => el.employee),
        ];

        const [res, err] = await makeApiRequest({
            method: payload.id ? 'PATCH' : 'POST',
            url: EndPoints.PEOPLE_DEPARTMENTS,
            requestConfig: { data: payload },
        });
        if (res) {
            Notification.success(`Department ${payload.id ? 'updated' : 'created'} successfully`);
            setFormData({});
            if (payload.id) {
                setAddNewDepartment(res as Department);
            }
            closePopup();
        } else {
            Notification.error(err?.message ?? 'Failed to create department');
            setError(getErrorMessage(err) as Partial<Record<keyof DepartmentPayload, string>>);
        }
        setFormData({});
        setLoading(false);
    };

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.currentTarget;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError((prev) => {
            if (name in prev) {
                delete prev[name as keyof DepartmentPayload];
            }
            return prev;
        });
    }, []);

    const handleSelectMember = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.currentTarget;
        // setAllTeamMembers((prev) => {
        //     if (checked) {
        //         return [...prev, { employee: value, job_title: 'leads' }];
        //     } else {
        //         return prev.filter((emp) => emp.employee !== value);
        //     }
        // });
        setFormData((prv) => {
            if (checked) {
                return {
                    ...prv,
                    lead_ids: [...(prv?.lead_ids ?? ''), value],
                };
            } else {
                return {
                    ...prv,
                    lead_ids: prv.lead_ids?.filter((id) => id != value),
                };
            }
        });
    }, []);

    const handleSelectTeam = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.currentTarget;
        setFormData((prev) => {
            const newTeams = checked
                ? [...(prev?.team_ids ?? []), value]
                : prev?.team_ids?.filter((el) => el !== value);
            return {
                ...prev,
                team_ids: newTeams,
            };
        });
    }, []);

    const searchEmployee = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const [empRes] = await makeApiRequest<ApiResponse<Employee>>({
                url: EndPoints.PEOPLE_EMPLOYEES,
                requestConfig: { params: { search: event.target.value } },
            });
            setEmployees(empRes);
        },
        [setEmployees],
    );

    return (
        <div className={styles.root}>
            <header className={styles.rootHeader}>
                <span> {formData?.id ? 'Update Department' : 'Create Department'}</span>
                <span onClick={closePopup}>
                    <CloseIcon variant={'secondary'} />
                </span>
            </header>
            <Form className={styles.rootBody} onSubmit={submitForm.bind(null)}>
                <FormControl>
                    <FormControl.Label>Department Name</FormControl.Label>
                    <TextInput
                        isInvalid={Boolean(error.name)}
                        name={'name'}
                        value={formData.name}
                        onChange={handleFormDataChange}
                        placeholder={'Design'}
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
                        placeholder={'Responsible for...'}
                    />
                    {Boolean(error.description) && (
                        <FormControl.ValidationMessage>
                            {error.description}
                        </FormControl.ValidationMessage>
                    )}
                </FormControl>
                <FormControl.Label>Add Leads and Managers</FormControl.Label>
                <SearchBar onChange={debounce(searchEmployee, 300)} />
                {empLoading ? (
                    <Flex className={styles.rootBodyEmpLoading}>
                        <Text marginRight="spacingXs">Employee list loading</Text>
                        <Spinner />
                    </Flex>
                ) : (
                    <Card className={styles.rootBodyEmployees}>
                        {employees?.results?.map((emp) => (
                            <div
                                key={emp.id}
                                className={cx(styles.rootBodyEmployeesEmployee, {
                                    [styles.rootBodyEmployeesEmployeeSelected]:
                                        allTeamMembers?.some((el) => el.employee === emp.id),
                                })}
                            >
                                <Checkbox
                                    onChange={handleSelectMember}
                                    value={emp.id}
                                    isChecked={
                                        allTeamMembers?.some((el) => el.employee === emp.id) ||
                                        formData?.lead_ids?.some((el) => el === emp.id)
                                    }
                                    className={styles.rootBodyEmployeesItem}
                                />
                                <div className={styles.rootBodyEmployeesItem}>
                                    <span>
                                        {emp.first_name} {emp.last_name}
                                    </span>
                                    <span>{emp.email}</span>
                                </div>
                                {/*{allTeamMembers?.some((el) => el.employee === emp.id) && (*/}
                                {/*    <Select*/}
                                {/*        className={styles.rootBodyEmployeesItem}*/}
                                {/*        onChange={handleSelectMemberRole}*/}
                                {/*        value={`${allTeamMembers.find((el) => el.employee === emp.id)?.job_title}_${emp.id}`}*/}
                                {/*    >*/}
                                {/*        {departmentRoles?.map((role) => (*/}
                                {/*            <Select.Option id={emp.id} key={role.id} value={`${role.id}_${emp.id}`}>*/}
                                {/*                {role.name}*/}
                                {/*            </Select.Option>*/}
                                {/*        ))}*/}
                                {/*    </Select>*/}
                                {/*)}*/}
                            </div>
                        ))}
                    </Card>
                )}

                <FormControl.Label>Add Teams</FormControl.Label>
                <SearchBar />

                {teamsLoading ? (
                    <Flex className={styles.rootBodyEmpLoading}>
                        <Text marginRight="spacingXs">Team list loading</Text>
                        <Spinner />
                    </Flex>
                ) : (
                    <Card className={styles.rootBodyEmployees}>
                        {teams?.results?.map((team) => (
                            <div
                                key={team.id}
                                className={cx(styles.rootBodyEmployeesEmployee, {
                                    [styles.rootBodyEmployeesEmployeeSelected]:
                                        formData?.team_ids?.some((el) => el === team.id),
                                })}
                            >
                                <Checkbox
                                    onChange={handleSelectTeam}
                                    value={team.id}
                                    isChecked={formData?.team_ids?.some((el) => el === team.id)}
                                    className={styles.rootBodyEmployeesItem}
                                />
                                <div className={styles.rootBodyEmployeesItem}>
                                    <span>{team.name}</span>
                                    <span>{team.description}</span>
                                </div>
                            </div>
                        ))}
                    </Card>
                )}

                <Button
                    endIcon={loading ? <Spinner variant="white" /> : <> </>}
                    variant="primary"
                    type="submit"
                >
                    {formData?.id ? 'Update Department' : 'Create Department'}
                </Button>
            </Form>
        </div>
    );
};
export default memo(AddDepartmentPopup);
