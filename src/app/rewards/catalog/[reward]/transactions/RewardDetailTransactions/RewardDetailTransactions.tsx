import React from 'react';
import Card from '@components/Card/Card';
import cx from 'classnames';
import SearchBar from '@components/SearchBar/SearchBar';
import { Button, Checkbox, Select } from '@contentful/f36-components';
import Star from '@assets/ic-3d-star.svg';
import { MoreVerticalIcon } from '@contentful/f36-icons';
import styles from './RewardDetailTransactions.module.scss';

interface BadgeDetailTransactionsProps {
    className?: string;
}

const RewardDetailTransactions: React.FC<BadgeDetailTransactionsProps> = ({ className }) => {
    return (
        <Card className={cx(styles.root, className)}>
            <header className={styles.rootHeader}>
                <span>showing 138 transactions</span>
                <div className={styles.rootHeaderRight}>
                    <SearchBar />
                    <Select>
                        <Select.Option value="optionOne">All Levels</Select.Option>
                        <Select.Option value="optionTwo">Developer Team</Select.Option>
                    </Select>
                    <Select>
                        <Select.Option value="optionOne">All Levels</Select.Option>
                        <Select.Option value="optionTwo">Developer Team</Select.Option>
                    </Select>
                </div>
            </header>
            <Card className={styles.rootBody}>
                <header className={styles.rootBodyHeader}>
                    <Checkbox />
                    <span>Awarded by</span>
                    <span>Awarded to</span>
                    <span>Items</span>
                    <span>Points Transacted</span>
                    <span>Awarded On</span>
                    <span>Actions</span>
                </header>
                {[...Array(48)].map((_, idx) => (
                    <div key={idx} className={styles.rootBodyItem}>
                        <Checkbox className={styles.rootBodyItemElement} />
                        <div className={styles.rootBodyItemElement}>
                            <span>{'Yukeshvar k'}</span>
                            <span>{'Art Director'}</span>
                        </div>
                        <div className={styles.rootBodyItemElement}>
                            <span>{'Yukeshvar k'}</span>
                            <span>{'Art Director'}</span>
                        </div>
                        <span className={styles.rootBodyItemElement}>
                            {' '}
                            Points, Silver medal, Gift Voucher{' '}
                        </span>
                        <span className={styles.rootBodyItemElement}>
                            <Star />
                            <span>1200</span>
                        </span>
                        <span className={styles.rootBodyItemElement}>July 13 2024</span>
                        <span className={styles.rootBodyItemElement}>
                            <Button variant={'transparent'}>
                                <MoreVerticalIcon variant={'secondary'} />
                            </Button>
                        </span>
                    </div>
                ))}
            </Card>
        </Card>
    );
};

export default RewardDetailTransactions;
