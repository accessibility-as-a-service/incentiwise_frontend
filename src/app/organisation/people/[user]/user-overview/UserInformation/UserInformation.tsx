import React, { useMemo } from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import styles from './UserInformation.module.scss';
import employeeStore from '@store/employeeStore';
import { dateFormated, jointNamesFromArray } from '@common/utils';

const UserInformation = () => {
    const employee = employeeStore((state) => state.employee);

    const teams = useMemo(() => {
        const teams = employee?.teams_list ?? [];

        return jointNamesFromArray(teams?.map((team) => team?.name));
    }, [employee?.teams_list]);

    const department = useMemo(() => {
        const teams = employee?.departments_list ?? [];
        return jointNamesFromArray(teams?.map((team) => team.name));
    }, [employee?.departments_list]);

    const designations = useMemo(() => {
        const teams = employee?.job_titles_list ?? [];
        return jointNamesFromArray(teams?.map((team) => team.name));
    }, [employee?.job_titles_list]);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <span className={styles.rootHeaderTitle}>Personal Information</span>
                <div className={styles.rootHeaderLine} />
            </header>
            <Card className={styles.rootBody}>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}> Name</span>
                        <span className={styles.rootBodyPrimary}>
                            {employee?.first_name} {employee?.last_name}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Email</span>
                        <span className={styles.rootBodyPrimary}>{employee?.email}</span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Phone Number</span>
                        <span className={styles.rootBodyPrimary}>
                            {employee?.profile?.phone_number}
                        </span>
                    </div>
                    <div className={styles.rootBodyItem}>
                        <span className={styles.rootBodySecondary}>Department</span>
                        <span className={styles.rootBodyPrimary}>{department}</span>
                    </div>
                </div>
                <div className={styles.rootBodyItems}>
                    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                        <span className={styles.rootBodySecondary}>Teams</span>
                        <span className={styles.rootBodyPrimary}>{teams ?? 'N/A'}</span>
                    </div>
                    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                        <span className={styles.rootBodySecondary}>Designations</span>
                        <span className={styles.rootBodyPrimary}>{designations}</span>
                    </div>
                </div>
                {/*<div className={styles.rootBodyItems}>*/}
                {/*    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>*/}
                {/*        <span className={styles.rootBodySecondary}>Team 2</span>*/}
                {/*        <span className={styles.rootBodyPrimary}>Software Development</span>*/}
                {/*    </div>*/}
                {/*    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>*/}
                {/*        <span className={styles.rootBodySecondary}>Designation 2</span>*/}
                {/*        <span className={styles.rootBodyPrimary}>Developer</span>*/}
                {/*    </div>*/}
                {/*</div>*/}
            </Card>
            <header className={cx(styles.rootHeader, styles.rootHeaderSecond)}>
                <span className={styles.rootHeaderTitle}>Metadata</span>
                <div className={cx(styles.rootHeaderLine, styles.rootHeaderLineSecond)} />
            </header>
            <Card className={styles.rootBody}>
                <div className={cx(styles.rootBodyItems, styles.rootBodyBorderBottom)}>
                    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                        <span className={styles.rootBodySecondary}> Joining Date</span>
                        <span className={styles.rootBodyPrimary}>
                            {dateFormated(employee?.profile?.date_joined ?? '')}
                        </span>
                    </div>
                    <div className={cx(styles.rootBodyItem, styles.rootBodyBorderBottom)}>
                        <span className={styles.rootBodySecondary}>Previous Company</span>
                        <span className={styles.rootBodyPrimary}>N/A</span>
                    </div>
                </div>
            </Card>
        </Card>
    );
};

export default UserInformation;
