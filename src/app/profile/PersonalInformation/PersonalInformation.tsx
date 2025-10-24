import React, { useMemo } from 'react';
import Card from '@components/Card/Card';
import styles from './PersonalInformation.module.scss';
import userStore from '@store/userStore';
import { Tooltip } from '@contentful/f36-components';
import { jointNamesFromArray } from '@common/utils';

const PersonalInformation = () => {
    const currUser = userStore((state) => state);

    const department = useMemo(() => {
        const departments = currUser?.department ?? [];
        return jointNamesFromArray(departments?.map((department) => department.name)) || 'N/A';
    }, [currUser?.department]);

    const teams = useMemo(() => {
        const teams = currUser?.teams ?? [];
        return jointNamesFromArray(teams?.map((team) => team?.name)) || 'N/A';
    }, [currUser?.teams]);

    const designation = useMemo(() => {
        const designations = currUser?.job_titles ?? [];
        return jointNamesFromArray(designations?.map((designation) => designation.name)) || 'N/A';
    }, [currUser?.job_titles]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Personal Information</span>
                <div className={styles.rootHeaderLine} />
            </header>
            <Card className={styles.rootBody}>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Name</span>
                        <span className={styles.rootBodyPrimary}>
                            {currUser?.user?.first_name} {currUser?.user?.last_name}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Email</span>
                        <span className={styles.rootBodyPrimary}>{currUser?.user?.email}</span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Phone Number</span>
                        <span className={styles.rootBodyPrimary}>
                            {currUser?.profile?.phone_number}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Department</span>
                        <span className={styles.rootBodyPrimary}>
                            <Tooltip
                                placement="bottom"
                                content={currUser?.department?.map((el) => el.name).join(', ')}
                            >
                                <span>{department}</span>
                            </Tooltip>
                        </span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Teams</span>
                        <span className={styles.rootBodyPrimary}>
                            <Tooltip
                                className={styles.rootBodyPrimaryTooltip}
                                placement="bottom"
                                content={currUser?.teams?.map((el) => el.name).join(', ')}
                            >
                                <span>{teams}</span>
                            </Tooltip>
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Designations</span>
                        <span className={styles.rootBodyPrimary}>
                            <Tooltip
                                placement="bottom"
                                content={currUser?.job_titles?.map((el) => el.name).join(', ')}
                            >
                                <span>{designation}</span>
                            </Tooltip>
                        </span>
                    </div>
                </div>
            </Card>
        </Card>
    );
};

export default PersonalInformation;
