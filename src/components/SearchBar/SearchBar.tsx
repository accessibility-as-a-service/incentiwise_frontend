import React, { memo } from 'react';
import { TextInput } from '@contentful/f36-components';
import { SearchIcon } from '@contentful/f36-icons';
import cx from 'classnames';
import styles from './SearchBar.module.scss';

interface SearchBarProps {
    className?: string;
    placeholder?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    value?: string;
    onClick?: () => void;
    Icon?: React.ReactNode;
    isDisabled?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
    className,
    placeholder,
    onChange,
    value,
    onClick,
    Icon,
    isDisabled,
}) => {
    return (
        <div className={cx(styles.search, className)}>
            <TextInput
                isDisabled={isDisabled}
                value={value}
                onChange={onChange}
                className={styles.searchInput}
                placeholder={placeholder ?? 'Search'}
                size="medium"
            />
            <button disabled={isDisabled} onClick={onClick} className={styles.searchIcon}>
                {Icon ?? <SearchIcon variant="muted" />}
            </button>
        </div>
    );
};

export default memo(SearchBar);
