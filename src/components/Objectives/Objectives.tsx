import React, { memo, useCallback, useState } from 'react';
import Card from '@components/Card/Card';
import { Badge, Collapse, Select } from '@contentful/f36-components';
import SearchBar from '@components/SearchBar/SearchBar';
import styles from './Objectives.module.scss';
import ObjectiveCard from '@components/Objectives/ObjectiveCard/ObjectiveCard';
import cx from 'classnames';

const Objectives = () => {
    const [selectValue, setSelectValue] = useState('All Teams');
    const [isExpanded, setIsExpanded] = React.useState<number[]>([]);

    const handleOnChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectValue(event.target.value);
    }, []);

    const quats = ['Q4 2024', 'Q3 2024', 'Q2 2024', 'Q1 2024'];

    const onQClick = useCallback((idx: number) => {
        setIsExpanded((prev) => {
            if (prev.includes(idx)) {
                return prev.filter((el) => el !== idx);
            } else {
                return [...prev, idx];
            }
        });
    }, []);

    return (
        <Card className={styles.root}>
            <header className={styles.rootHeader}>
                <div className={styles.rootHeaderTop}>
                    <h3>Objectives</h3>
                    <div className={styles.rootHeaderTopRight}>
                        <SearchBar className={styles.rootHeaderSearch} />
                        <Select
                            className={styles.rootHeaderSelect}
                            id="optionSelect-controlled"
                            name="optionSelect-controlled"
                            value={selectValue}
                            onChange={handleOnChange}
                        >
                            <Select.Option value="optionOne">All Teams</Select.Option>
                            <Select.Option value="optionTwo">Developer Team</Select.Option>
                        </Select>
                    </div>
                </div>
                <div className={styles.rootHeaderBottom}>
                    <Badge variant="primary">ON TRACK</Badge>
                    <Badge variant="negative">BEHIND</Badge>
                    <Badge variant="positive">COMPLETED</Badge>
                </div>
            </header>
            <div className={styles.rootBody}>
                {quats.map((el, idx) => (
                    <React.Fragment key={el}>
                        <div className={styles.rootBodyDivider}>
                            <button
                                className={cx(styles.rootBodyChe, {
                                    [styles.rootBodyCheveron]: !isExpanded.includes(idx),
                                })}
                                onClick={onQClick.bind(null, idx)}
                            >
                                X
                            </button>
                            <span>{el}</span>
                            <div className={styles.rootBodyDividerHorizontalLine} />
                        </div>
                        <Collapse isExpanded={!isExpanded.includes(idx)}>
                            <div className={styles.rootBodyQuarter}>
                                <ObjectiveCard completed />
                                <ObjectiveCard completed={false} />
                                <ObjectiveCard completed={false} />
                                <ObjectiveCard completed={false} />
                            </div>
                        </Collapse>
                    </React.Fragment>
                ))}
            </div>
        </Card>
    );
};

export default memo(Objectives);
