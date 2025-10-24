import React, { useCallback, useEffect, useRef, useState } from 'react';
import Card from '@components/Card/Card';
import { debounce, getErrorMessage } from '@common/utils';
import userStore from '@store/userStore';
import { Avatar, Button, Modal, Popover, Skeleton, TextInput } from '@contentful/f36-components';
import styles from './NewSendAppreciation.module.scss';
import ImageIcon from '@assets/ic-image.svg';
import BadgeIcon from '@assets/ic-badge.svg';
import Star from '@assets/ic-3d-star.svg';
import { EndPoints } from '@common/enum';
import { ApiResponse, Badge, BadgeResponse, Employee } from '@common/types/apiDataTypes';
import { AppreciationPayload } from '@common/types/apiPayloadTypes';
import { makeApiRequest } from '@hooks/makeApiRequest';
import UserName from '@components/UserName/UserName';
import Image from 'next/image';
import Notification from '@components/Notification';
import useInfinityScrolling from '@hooks/infiniteScrolling';
import feedStore from '@store/feedStore';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@contentful/f36-icons';
import cx from 'classnames';
import AvatarPlaceholder from '@components/AvatarPlaceholder/AvatarPalceholder';
import miscStore from '@store/miscStore';
import { Award, ImageDown } from 'lucide-react';

interface Props {
    badges: BadgeResponse | undefined;
}

const NewSendAppreciation = ({ badges }: Props) => {
    const textInputRef = useRef<HTMLInputElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // const [badges] = useApi<BadgeResponse>({ url: EndPoints.BADGES, method: 'GET' });

    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const user = userStore((state) => state.user);
    const fetchNext = userStore((state) => state.fetchNext);
    const setFetchNext = userStore((state) => state.setFetchNext);
    const setNewAppreciation = feedStore((state) => state.setNewAppreciation);
    const userImage = miscStore((state) => state.userImage);
    const setBadges = feedStore((state) => state.setBadges);
    const [loading, setLoading] = React.useState(false);
    const [popup, setPopup] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState<Employee[] | null>(null);
    const [employees, setEmployees] = useState<Employee[] | null>(null);
    const [filterEmployees, setFilterEmployees] = useState<Employee[] | null>(null);
    const [popOver, setPopOver] = React.useState(false);
    const [images, setImages] = useState<File[]>([]);
    const [previewUrls, setPreviewUrls] = useState<string[]>();
    const [modal, setModal] = useState('');
    const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
    const [empLoading, setEmpLoading] = useState(false);
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);
    const [appreciation, setAppreciation] = React.useState<Partial<AppreciationPayload>>({
        recipients: selectedEmployee?.map((emp) => emp?.id),
        values: [],
        theme: '#036FE3',
    });

    useInfinityScrolling({ scrollContainerRef, fetchNext, setFetchNext });

    const [inputText, setInputText] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const debouncedSearch = useCallback(
        debounce((query: string) => {
            setSearchQuery(query);
            void fetchEmployees(query);
        }, 500),
        [],
    );

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputText(value);
        setFocusedIndex(-1); // reset focus on typing

        // Check for "@" symbol
        const atIndex = value.lastIndexOf('@');
        if (atIndex !== -1) {
            setFilterEmployees(null);
            const afterAt = value.slice(atIndex + 1);
            const valueSpace = afterAt.split(' ');
            if (valueSpace.length < 3) {
                setPopOver(true);
                if ((employees?.length ?? 0) < 1 || afterAt) {
                    setEmpLoading(true);
                    debouncedSearch(afterAt);
                }
            } else {
                setAppreciation((prv) => ({
                    ...prv,
                    text: value,
                }));
                setPopOver(false);
            }
        } else {
            setAppreciation((prv) => ({
                ...prv,
                text: value,
            }));
            setPopOver(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (popOver && (filterEmployees?.length ?? employees?.length)) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();

                setFocusedIndex((prev) => {
                    const newValue = Math.min(
                        prev + 1,
                        ((filterEmployees ?? employees)?.length ?? 0) - 1,
                    );
                    if (newValue > 7) {
                        scrollContainerRef.current?.scrollBy({ top: 35, behavior: 'smooth' });
                    }
                    return prev < (filterEmployees?.length ?? employees?.length ?? 0) - 1
                        ? prev + 1
                        : 0;
                });
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setFocusedIndex((prev) => {
                    const newValue = Math.min(
                        prev + 1,
                        ((filterEmployees ?? employees)?.length ?? 0) - 1,
                    );
                    if (newValue > 7) {
                        scrollContainerRef.current?.scrollBy({ top: -35, behavior: 'smooth' });
                    }
                    return prev > 0
                        ? prev - 1
                        : (filterEmployees?.length ?? employees?.length ?? 0) - 1;
                });
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (
                    focusedIndex >= 0 &&
                    (filterEmployees?.[focusedIndex] ?? employees?.[focusedIndex])
                ) {
                    handleSelectEmployee(
                        filterEmployees?.[focusedIndex] ?? employees?.[focusedIndex],
                    );
                }
            }
        }
    };

    const fetchEmployees = useCallback(async (value: string) => {
        const [res, err] = await makeApiRequest<ApiResponse<Employee>>({
            url: EndPoints.PEOPLE_SEARCH_USERS,
            method: 'GET',
            requestConfig: { params: { search: value } },
        });
        if (res) {
            if (value) {
                setFilterEmployees(res?.results);
            } else {
                setEmployees(res?.results);
            }
        } else {
            Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
        }
        setEmpLoading(false);
        setFetchNext(false);
    }, []);

    const handlePopOverOpen = useCallback(() => {
        setPopOver((prevState) => !prevState);
    }, []);

    const handleSelectEmployee = useCallback(
        (emp: Employee | undefined) => {
            const atIndex = inputText.lastIndexOf('@');

            if (user?.id === emp?.id) {
                Notification.warning('You cannot tag yourself in this action.');
                return;
            }

            const isPresentEmp = appreciation?.recipients?.some((id) => id === emp?.id);
            if (isPresentEmp) {
                return Notification.warning(`${emp?.name} is already selected.`);
            }
            if (selectedBadge) {
                const isBadgePermission = emp?.receive_badges_access?.some(
                    (e) => e === selectedBadge?.id,
                );
                if (!isBadgePermission) {
                    return Notification.warning(
                        `${emp?.name} does not have permission to receive a badge.`,
                    );
                }
            }
            let updatedText = inputText;
            if (atIndex !== -1) {
                updatedText = inputText.slice(0, atIndex);
                // const fullName = ${emp.first_name} ${emp.last_name};
                // const newText = `${textBeforeAt}${fullName} `;
                setInputText(updatedText);
            }

            setAppreciation((prev) => ({
                ...prev,
                text: updatedText,
                recipients: [...(prev?.recipients ?? []), emp?.id ?? ''],
            }));
            if (emp) {
                setSelectedEmployee((prv) => {
                    return [...(prv ?? []), emp];
                });
            }

            setPopOver(false);
        },
        [appreciation?.recipients, inputText, selectedBadge, user?.id],
    );

    const handleSelectBadge = useCallback(
        (badge: Badge) => {
            const isNotPermission = selectedEmployee?.find((emp) => {
                const res = emp?.receive_badges_access?.find((badgeID) => badgeID === badge?.id);
                if (!res) {
                    return emp;
                }
                return false;
            });

            if (isNotPermission && !badge.receive_access_all) {
                Notification.warning(
                    `${isNotPermission?.name} dose not have permission to receive ${badge?.name} badge`,
                );
                return;
            }
            setAppreciation((prev) => ({
                ...prev,
                badge: badge.id,
            }));
            setSelectedBadge(badge);
            setPopup('');
        },
        [selectedEmployee],
    );

    const handleBadgePopup = useCallback(() => {
        if ((appreciation?.recipients?.length ?? 0) < 1) {
            Notification.warning('Kindly tag an employee before proceeding to add a badge.');
        } else {
            setPopup('badges');
        }
    }, [appreciation]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const fileArray = Array.from(files);
            setImages(fileArray);
            setAppreciation((prv) => ({
                ...prv,
                media: fileArray,
            }));
            const urls = fileArray.map((file) => URL.createObjectURL(file));
            setPreviewUrls(urls);
        } else {
            setImages([]);
            setPreviewUrls([]);
        }
    };

    const handleScrollImage = useCallback((name: string) => {
        if (scrollRef.current) {
            if (name === 'right') {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft + 350,
                    behavior: 'smooth',
                });
            } else {
                scrollRef.current?.scrollTo({
                    left: scrollRef.current.scrollLeft - 350,
                    behavior: 'smooth',
                });
            }
        }
    }, []);

    const handleExpandClick = () => {
        setIsExpanded(true);
    };

    const handleRemoveImage = useCallback((idx: number) => {
        setPreviewUrls((prv) => prv?.filter((img, index) => idx !== index));
        setImages((prv) => prv?.filter((img, index) => idx !== index));
    }, []);

    const handleSendAppreciation = React.useCallback(async () => {
        // return (appreciation?.recipients?.length ?? 0) < 1;
        setPopOver(false);
        setLoading(true);

        const formData = new FormData();
        formData.append('badge', appreciation?.badge ?? '');
        formData.append('text', appreciation?.text ?? '');
        formData.append('theme', appreciation.theme ?? '#036FE3');
        if (appreciation?.recipients)
            formData.append('recipients', JSON.stringify(appreciation.recipients));
        formData.append('points', (appreciation.points || 0).toString());
        formData.append('pinned', (appreciation.pinned || false).toString());
        if (appreciation.media && appreciation.media.length > 0) {
            appreciation.media.forEach((file) => {
                formData.append('media', file);
            });
        }

        const [response, error] = await makeApiRequest({
            url: EndPoints.FEED_APPRECIATIONS,
            method: 'POST',
            requestConfig: { data: formData },
        });

        if (response) {
            Notification.success('Appreciation sent successfully');
            const res = {
                ...response,
                points: Number(appreciation?.points),
            };
            setNewAppreciation(res);
            setAppreciation({ theme: '#036FE3' });
            setSelectedEmployee(null);
            setSelectedBadge(null);
            setImages([]);
            setPreviewUrls([]);
            setInputText('');
            // closePopup();
        } else {
            const msg = getErrorMessage(error);
            Notification.error(typeof msg === 'string' ? msg : 'Failed to send appreciation');
        }

        setLoading(false);
        // setAppreciation({});
    }, [appreciation, setNewAppreciation]);

    const handleRemoveEmployee = useCallback(
        (id: string) => {
            const recipients = appreciation?.recipients?.filter((emp) => emp !== id);
            setSelectedEmployee((prv) => prv?.filter((emp) => emp?.id !== id) ?? []);
            setAppreciation({ ...appreciation, recipients: recipients });
        },
        [appreciation],
    );

    useEffect(() => {
        if (fetchNext) {
            fetchEmployees(searchQuery);
        }
    }, [fetchNext]);

    useEffect(() => {
        if (popOver) {
            requestAnimationFrame(() => {
                textInputRef.current?.focus();
            });
        }
    }, [popOver, empLoading]);

    return (
        // <Card className={styles.root} style={{ background: blendWithWhite('#036FE3', 10) }}>
        <div
            onClick={handleExpandClick}
            className={cx(styles.root, { [styles.rootExpand]: isExpanded })}
        >
            <div className={styles.rootTags}>
                {/* {selectedEmployee?.map((emp) => (
                    <span key={emp?.id}>
                        {${emp?.first_name} ${emp?.last_name}}{' '}
                        <span
                            onClick={() => handleRemoveEmployee(emp?.id)}
                            className={styles.rootTagsClose}
                        >
                            <CloseIcon size={'tiny'} variant={'secondary'} />
                        </span>
                    </span>
                ))} */}
                {selectedEmployee && selectedEmployee.length > 0 && (
                    <div className={styles.rootTagsRecipientsList}>
                        {selectedEmployee?.map((emp) => (
                            <div
                                key={emp?.id}
                                className={styles.rootTagsRecipientsListRecipientTag}
                            >
                                <span
                                    className={
                                        styles.rootTagsRecipientsListRecipientTagRecipientName
                                    }
                                >
                                    {`${emp?.name}`}
                                </span>
                                <button
                                    onClick={() => handleRemoveEmployee(emp?.id)}
                                    className={
                                        styles.rootTagsRecipientsListRecipientTagRemoveButton
                                    }
                                >
                                    <CloseIcon size={'tiny'} variant={'secondary'} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className={styles.rootBody}>
                <div className={styles.rootLeft}>
                    {user?.profile_image ? (
                        <Avatar
                            alt={'profile'}
                            size={'large'}
                            src={userImage ?? user?.profile_image}
                        />
                    ) : (
                        <AvatarPlaceholder className={styles.rootLeftDiv} name={`${user?.name}`} />
                    )}
                </div>
                <div className={styles.rootRight}>
                    <div className={styles.rootRightTop}>
                        <Popover isOpen={popOver} onClose={handlePopOverOpen}>
                            <Popover.Trigger>
                                <TextInput
                                    ref={textInputRef}
                                    onInput={handleInput}
                                    type={'text'}
                                    placeholder={'write about your post.... '}
                                    value={inputText}
                                    onKeyDown={handleKeyDown}
                                />
                            </Popover.Trigger>
                            {!empLoading &&
                                (filterEmployees?.length ?? employees?.length ?? 0) > 0 && (
                                    <Popover.Content
                                        onMouseDown={(e: React.MouseEvent<HTMLDivElement>) =>
                                            e.preventDefault()
                                        }
                                    >
                                        <div
                                            ref={scrollContainerRef}
                                            className={styles.rootRightTopUser}
                                        >
                                            {(filterEmployees ?? employees)?.map((emp, idx) => (
                                                <div
                                                    onClick={() => handleSelectEmployee(emp)}
                                                    key={emp?.id}
                                                    className={cx({
                                                        [styles.rootRightTopUserHightlighted]:
                                                            idx === focusedIndex,
                                                    })}
                                                >
                                                    <UserName
                                                        key={emp.id}
                                                        name={`${emp.name}`}
                                                        id={emp.id}
                                                        isImage={true}
                                                        image={emp.profile_image}
                                                        isOpenProfile={false}
                                                        email={emp?.job_title}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </Popover.Content>
                                )}
                            {empLoading && (
                                <Popover.Content
                                    onMouseDown={(e: React.MouseEvent<HTMLDivElement>) =>
                                        e.preventDefault()
                                    }
                                >
                                    <div
                                        ref={scrollContainerRef}
                                        className={styles.rootRightTopUser}
                                    >
                                        {[...Array(9)].map((_, idx) => (
                                            <div
                                                key={idx}
                                                className={styles.rootRightTopUserSkeleton}
                                            >
                                                <Skeleton.Container>
                                                    <Skeleton.Image
                                                        width={32}
                                                        height={32}
                                                        radiusX={100}
                                                        radiusY={100}
                                                    />
                                                </Skeleton.Container>
                                                <Skeleton.Container>
                                                    <Skeleton.Image width={144} height={32} />
                                                </Skeleton.Container>
                                            </div>
                                        ))}
                                    </div>
                                </Popover.Content>
                            )}
                        </Popover>
                    </div>
                    <div className={styles.rootRightTopWrapper}>
                        {(previewUrls?.length ?? 0) > 1 && (
                            <span
                                onClick={() => handleScrollImage('left')}
                                className={styles.rootRightTopWrapperLeftarr}
                            >
                                <ChevronLeftIcon size={'medium'} />
                            </span>
                        )}
                        <div
                            ref={scrollRef}
                            className={cx(
                                (previewUrls?.length ?? 0) > 1
                                    ? styles.rootRightTopWrapperGrid
                                    : styles.rootRightTopWrapperImage,
                            )}
                        >
                            {previewUrls &&
                                previewUrls?.map((img, idx) => (
                                    <div
                                        key={idx}
                                        className={cx(
                                            (previewUrls?.length ?? 0) > 1
                                                ? styles.rootRightTopWrapperGridImg
                                                : styles.rootRightTopWrapperImageImg,
                                        )}
                                    >
                                        <Image
                                            onClick={() => setModal(img)}
                                            src={img ?? ''}
                                            alt={'image'}
                                            width={500}
                                            height={500}
                                        />
                                        <span onClick={() => handleRemoveImage(idx)}>
                                            <CloseIcon variant={'white'} />
                                        </span>
                                    </div>
                                ))}
                        </div>
                        {(previewUrls?.length ?? 0) > 1 && (
                            <span
                                onClick={() => handleScrollImage('right')}
                                className={styles.rootRightTopWrapperRightarr}
                            >
                                <ChevronRightIcon size={'medium'} />
                            </span>
                        )}
                    </div>
                    {selectedBadge && (
                        <div className={styles.rootRightBadgeSection}>
                            <div className={styles.rootRightBadgeSectionDisplay}>
                                <Avatar
                                    size={'large'}
                                    alt={selectedBadge?.name}
                                    src={selectedBadge?.badge_photo}
                                    className={styles.rootRightBadgeSectionDisplayAvatar}
                                />
                                <div className={styles.rootRightBadgeSectionDisplayInfo}>
                                    <span className={styles.rootRightBadgeSectionDisplayInfoName}>
                                        {selectedBadge?.name}
                                    </span>
                                    <span className={styles.rootRightBadgeSectionDisplayInfoPoints}>
                                        <Star
                                            className={
                                                styles.rootRightBadgeSectionDisplayInfoPointsStarIcon
                                            }
                                        />
                                        {selectedBadge?.points} points
                                    </span>
                                </div>
                                <button
                                    onClick={() => {
                                        setAppreciation((prv) => ({
                                            ...appreciation,
                                            badge: '',
                                        }));
                                        setSelectedBadge(null);
                                    }}
                                    className={styles.rootRightBadgeSectionDisplayRemoveButton}
                                >
                                    <CloseIcon variant={'secondary'} />
                                </button>
                            </div>
                        </div>
                    )}
                    <div className={styles.rootRightBottom}>
                        <div className={styles.rootRightBottomLeft}>
                            <Button
                                className={styles.rootRightBottomLeftImage}
                                onClick={handleButtonClick}
                                variant="transparent"
                            >
                                {/* <ImageIcon /> */}
                                <ImageDown size={20} /> Photo
                            </Button>
                            <input
                                type="file"
                                multiple={true}
                                onChange={handleFileChange}
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                            />
                            <Button onClick={handleBadgePopup}>
                                <Award size={20} /> Badge
                            </Button>
                        </div>
                        <div className={styles.rootRightBottomRight}>
                            <Button
                                variant={'primary'}
                                onClick={() => {
                                    // if (!appreciation.text) {
                                    //     setAppreciation((prv) => ({
                                    //         ...prv,
                                    //         text: ' ',
                                    //     }));
                                    // }
                                    void handleSendAppreciation();
                                }}
                                isLoading={loading}
                                isDisabled={
                                    !appreciation.text &&
                                    !appreciation?.badge &&
                                    !appreciation?.recipients
                                }
                            >
                                Post
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Modal size={600} isShown={!!modal} onClose={() => setModal('')}>
                <div>
                    <Image
                        style={{ borderRadius: '12px' }}
                        width={550}
                        height={550}
                        src={modal}
                        alt={'image'}
                    />
                </div>
            </Modal>

            <Modal
                size={'large'}
                className={styles.modal}
                onClose={() => setPopup('')}
                title={'Select Badge'}
                isShown={popup === 'badges'}
            >
                <div className={styles.modalContent}>
                    {/* <div className={styles.modalContentSearch}>
                        <div className={styles.modalContentSearchInput}>
                            <input
                                type="text"
                                placeholder="Search badges..."
                                className={styles.modalContentSearchInputField}
                            />
                        </div>
                    </div> */}

                    <div className={styles.modalContentGrid}>
                        {badges?.results?.map((badge) => (
                            <div
                                key={badge.id}
                                onClick={() => handleSelectBadge(badge)}
                                className={styles.modalContentGridOption}
                            >
                                <div className={styles.modalContentGridOptionImage}>
                                    <Avatar
                                        size={'large'}
                                        alt={badge?.name}
                                        src={badge?.badge_photo}
                                        className={styles.modalContentGridOptionImageAvatar}
                                    />
                                    <div className={styles.modalContentGridOptionImageOverlay}>
                                        <span
                                            className={
                                                styles.modalContentGridOptionImageOverlaySelect
                                            }
                                        >
                                            Select
                                        </span>
                                    </div>
                                </div>
                                <div className={styles.modalContentGridOptionInfo}>
                                    <h4 className={styles.modalContentGridOptionInfoName}>
                                        {badge?.name}
                                    </h4>
                                    <div className={styles.modalContentGridOptionInfoDetails}>
                                        <span
                                            className={
                                                styles.modalContentGridOptionInfoDetailsPoints
                                            }
                                        >
                                            <Star
                                                className={
                                                    styles.modalContentGridOptionInfoDetailsPointsStarIcon
                                                }
                                            />
                                            {badge?.points} points
                                        </span>
                                        {badge?.description && (
                                            <p
                                                className={
                                                    styles.modalContentGridOptionInfoDetailsDescription
                                                }
                                            >
                                                {badge.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.modalContentGridOptionBadge}>
                                    <div className={styles.modalContentGridOptionBadgeIcon}>🏆</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default NewSendAppreciation;
