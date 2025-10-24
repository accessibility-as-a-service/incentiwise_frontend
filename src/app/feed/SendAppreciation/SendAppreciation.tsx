// import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
// import Card from '@components/Card/Card';
// import At from '@assets/ic-at.svg';
// import { Autocomplete, Button, Modal, Radio, TextInput } from '@contentful/f36-components';
// import SendAppreciationPopup from './SendAppreciationPopup/SendAppreciationPopup';
// import { Appreciations, EndPoints, UserRoles } from '@common/enum';
// import { Badge, BadgeResponse, Employee, OrgValueResponse } from '@common/types/apiDataTypes';
// import userStore from '../../../stores/userStore';
// import SelectWithSearch from '@components/SelectWithSearch/SelectWithSearch';
// import { AppreciationPayload } from '@common/types/apiPayloadTypes';
// import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
// import Notification from '@components/Notification';
// import { CheckCircleIcon, CloseIcon } from '@contentful/f36-icons';
// import cx from 'classnames';
// import { appreciationThemes } from '@common/constant';
// import { blendWithWhite, getErrorMessage } from '@common/utils';
// import BadgeCard from '@components/BadgeCard/BadgeCard';
// import feedStore from '@store/feedStore';
// import CurveLine from '@components/ui/CurveLine/CurveLine';
// import styles from './SendAppreciation.module.scss';
// import { Multiselect } from '@contentful/f36-multiselect';
// import BadgeComponent from '@components/ui/Badge/Badge';
//
// const SendAppreciation = () => {
//     const [badges] = useApi<BadgeResponse>({ url: EndPoints.BADGES, method: 'GET' });
//     const [tags] = useApi<OrgValueResponse>({ url: EndPoints.FEED_ORG_VALUES, method: 'GET' });
//
//     const badgeSelectInputRef = useRef<HTMLInputElement>(null);
//
//     const user = userStore((state) => state);
//     const setNewAppreciation = feedStore((state) => state.setNewAppreciation);
//
//     const [popup, setPopup] = useState(false);
//     const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
//     const [loading, setLoading] = React.useState(false);
//     const [value, setValue] = useState('enable_points');
//     const [receiver, setReceiver] = useState<Employee>();
//
//     //This is change if any change this
//     // recipient: selectedEmployee?.id ??,
//     const [appreciation, setAppreciation] = React.useState<Partial<AppreciationPayload>>({
//         recipients: [selectedEmployee?.id ?? ''],
//         values: [],
//         theme: '#036FE3',
//     });
//
//     const badgeAccessList = useMemo(() => {
//         if (user?.user_role === UserRoles.ADMIN) return badges?.results;
//         return badges?.results?.filter(
//             (badge) =>
//                 badge?.send_access_all ||
//                 user?.profile?.send_badges_access?.some((access) => access?.id === badge?.id),
//         );
//     }, [badges?.results, user?.profile?.send_badges_access, user?.user_role]);
//
//     const orgValues = useMemo(() => {
//         if (appreciation?.badge)
//             return badges?.results
//                 ?.find((badge) => badge?.id === appreciation?.badge)
//                 ?.org_values?.map((orgVal) => (
//                     <>
//                         <BadgeComponent>#{orgVal?.name}</BadgeComponent>{' '}
//                     </>
//                 ));
//         else return null;
//     }, [appreciation?.badge, badges?.results]);
//
//     const defaultRewardType = useMemo(() => {
//         return user?.organization?.enable_points
//             ? Appreciations.POINTS
//             : user?.organization?.enable_rewards
//               ? Appreciations.REWARDS
//               : Appreciations.BADGES;
//     }, [user?.organization?.enable_points, user?.organization?.enable_rewards]);
//
//     const closePopup = useCallback(() => {
//         setPopup(false);
//     }, []);
//
//     const openPopup = useCallback(() => {
//         setPopup(true);
//     }, []);
//
//     const AppreciationsOptions = useMemo(() => {
//         const result = Appreciations.getList().filter(
//             (el) => user?.organization?.[el.id as keyof typeof user.organization],
//         );
//         setValue(result[0]?.id as string);
//         return result;
//     }, [user]);
//
//     const handleSendAppreciation = React.useCallback(async () => {
//         // return !appreciation?.recipient;
//         setLoading(true);
//
//         const [response, error] = await makeApiRequest({
//             url: EndPoints.FEED_APPRECIATIONS,
//             method: 'POST',
//             requestConfig: { data: appreciation },
//         });
//         if (response) {
//             Notification.success('Appreciation sent successfully');
//             const res = {
//                 ...response,
//                 points: Number(appreciation?.points),
//             };
//             setNewAppreciation(res);
//             setAppreciation({ theme: '#036FE3' });
//             setSelectedEmployee(null);
//             closePopup();
//         } else {
//             const msg = getErrorMessage(error);
//             Notification.error(typeof msg === 'string' ? msg : 'Failed to send appreciation');
//         }
//
//         setLoading(false);
//         // setAppreciation({});
//     }, [appreciation, closePopup, setNewAppreciation]);
//
//     const handleSelectBadge = useCallback(
//         (badge: Badge) => {
//             const isPermission = receiver?.profile?.receive_badges_access?.some(
//                 (badgeId) => badgeId === badge?.id,
//             );
//             if (!isPermission && !badge.receive_access_all) {
//                 Notification.warning(
//                     `${receiver?.first_name} ${receiver?.last_name} dose not have permission to receive ${badge?.name} badge`,
//                 );
//                 setAppreciation((prev) => ({
//                     ...prev,
//                     badge: '',
//                 }));
//                 return;
//             }
//             if (setAppreciation) {
//                 setAppreciation((prev) => ({
//                     ...prev,
//                     badge: badge.id,
//                 }));
//             }
//         },
//         [receiver?.first_name, receiver?.last_name, receiver?.profile?.receive_badges_access],
//     );
//
//     const selectTheme = useCallback(
//         (e: React.MouseEvent<HTMLButtonElement>) => {
//             const theme = e.currentTarget.id;
//             if (setAppreciation) {
//                 setAppreciation((prev) => ({
//                     ...prev,
//                     theme,
//                 }));
//             }
//         },
//         [setAppreciation],
//     );
//
//     const handlePointsChange = useCallback(
//         (e: React.ChangeEvent<HTMLInputElement>) => {
//             const value = e.target.value;
//
//             if (value === '') {
//                 setAppreciation?.((prev) => ({ ...prev, points: undefined }));
//                 return;
//             }
//
//             const numericValue = parseInt(value, 10);
//
//             if (isNaN(numericValue)) return;
//
//             // if (numericValue > (points ?? 0)) {
//             //     Notification.error('Points exceed available limit.');
//             //     return;
//             // }
//
//             setAppreciation?.((prev) => ({
//                 ...prev,
//                 points: numericValue,
//             }));
//         },
//         [setAppreciation],
//     );
//
//     const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         if (setAppreciation) {
//             setAppreciation((prev) => ({
//                 ...prev,
//                 text: e.target.value,
//                 recipient: selectedEmployee?.id,
//             }));
//         }
//     };
//
//     const handleTagSelect = useCallback(
//         (selectedTag: string) => {
//             if (setAppreciation) {
//                 setAppreciation((prev) => ({
//                     ...prev,
//                     values: prev?.values?.includes(selectedTag)
//                         ? prev?.values?.filter((tag) => tag !== selectedTag)
//                         : [...(prev?.values ?? []), selectedTag],
//                 }));
//             }
//         },
//         [setAppreciation],
//     );
//
//     // const theme = useMemo(() => {
//     //     let color: string = post?.theme || appreciation?.theme || (`#002A8E` as string);
//     //
//     //     if (typeof color !== 'string') {
//     //         color = `#002A8E` as string;
//     //     }
//     //
//     //     return {
//     //         dark: color,
//     //         light: blendWithWhite(color, 45),
//     //         superLite: blendWithWhite(color, 37.5),
//     //         extraLite: blendWithWhite(color, 26),
//     //     };
//     // }, [post, appreciation]);
//
//     useEffect(() => {
//         if (badgeSelectInputRef.current) {
//             badgeSelectInputRef.current.focus();
//         }
//     }, [selectedEmployee]);
//
//     return (
//         <>
//             <Card
//                 style={{ background: blendWithWhite(appreciation?.theme ?? '#fffff', 10) }}
//                 className={styles.root}
//             >
//                 <CurveLine
//                     color={blendWithWhite(appreciation?.theme ?? '#fffff', 5)}
//                     className={styles.rootCurve}
//                 />
//                 <header className={styles.rootHeader}>
//                     <span className={styles.rootHeaderTitle}>Send an appreciation</span>
//                     {/*<small>*/}
//                     {/*    {(user?.points?.points ?? 0) === 0*/}
//                     {/*        ? 'No Points Available'*/}
//                     {/*        : (user?.points?.points ?? 0) + ' Points Available'}{' '}*/}
//                     {/*</small>*/}
//                     <div className={styles.rootTypeRadio}>
//                         {AppreciationsOptions.length > 1 &&
//                             AppreciationsOptions.map((el) => (
//                                 <Radio
//                                     key={String(el.id)}
//                                     id={el?.name}
//                                     name="radio-controlled"
//                                     value={String(el.id)}
//                                     isChecked={value === String(el.id)}
//                                     onChange={() => {
//                                         setValue(String(el.id));
//
//                                         setAppreciation({ theme: '#036FE3' });
//                                     }}
//                                 >
//                                     {el.name}
//                                 </Radio>
//                             ))}
//                     </div>
//                 </header>
//                 <div className={styles.rootType}></div>
//                 <div className={styles.rootBody}>
//                     <span className={styles.rootBodyAt}>
//                         <At />
//                     </span>
//
//                     <div
//                         className={cx(styles.rootBodyInputtag, {
//                             [styles.rootBodyPointsinput]: value === 'enable_points',
//                         })}
//                     >
//                         {!selectedEmployee && (
//                             <SelectWithSearch
//                                 url={EndPoints.PEOPLE_EMPLOYEES}
//                                 setSelectedEmployee={setSelectedEmployee}
//                                 setAppreciation={setAppreciation}
//                                 setReceiver={setReceiver}
//                             />
//                         )}
//                         {selectedEmployee && (
//                             <div className={styles.rootUser}>
//                                 {selectedEmployee?.first_name} {selectedEmployee?.last_name}
//                                 <span
//                                     onClick={() => setSelectedEmployee(null)}
//                                     className={styles.rootClose}
//                                 >
//                                     <CloseIcon size={'tiny'} variant={'muted'} />
//                                 </span>
//                             </div>
//                         )}
//                         {selectedEmployee &&
//                             (value === 'enable_points' ? (
//                                 <div className={styles.rootBodyPoints}>
//                                     <TextInput
//                                         autoFocus
//                                         className={styles.rootBodyInputtagInput}
//                                         type="number"
//                                         value={appreciation?.points?.toString()}
//                                         placeholder="Ex: 500"
//                                         onChange={handlePointsChange}
//                                         // max={points}
//                                     />
//                                 </div>
//                             ) : value === 'enable_rewards' ? (
//                                 <>{<h3>Coming soon</h3>}</>
//                             ) : (
//                                 <>
//                                     <Autocomplete<Badge>
//                                         placeholder={'Select Badge'}
//                                         inputRef={badgeSelectInputRef}
//                                         className={styles.rootBodyInputtagInput}
//                                         items={badgeAccessList || []}
//                                         onSelectItem={handleSelectBadge}
//                                         itemToString={(item) => item.name}
//                                         showClearButton={false}
//                                         inputValue={
//                                             appreciation?.badge
//                                                 ? (badgeAccessList?.find(
//                                                       (b) => b.id === appreciation.badge,
//                                                   )?.name ?? '')
//                                                 : ''
//                                         }
//                                         renderItem={(item) => (
//                                             <BadgeCard
//                                                 isSelected={appreciation?.badge === item.id}
//                                                 item={item}
//                                             />
//                                         )}
//                                     />
//                                 </>
//                             ))}
//                         {selectedEmployee && (appreciation?.badge || appreciation?.points) && (
//                             <>
//                                 <input
//                                     className={styles.rootBodyInputtagInput}
//                                     placeholder="Start writing message"
//                                     onChange={handleMessageChange}
//                                     // style={{ color: theme.dark as string }}
//                                     value={appreciation?.text ?? ''}
//                                     onKeyDown={(e) => {
//                                         if (e.key === 'Enter') {
//                                             void handleSendAppreciation();
//                                         }
//                                     }}
//                                 />
//                             </>
//                         )}
//                     </div>
//                 </div>
//                 <div className={cx(styles.rootOrgvalue)}>
//                     <div
//                         className={cx(
//                             value !== 'enable_badges'
//                                 ? styles.rootOrgvalueMulti
//                                 : styles.rootOrgvalueValue,
//                         )}
//                     >
//                         {value !== 'enable_badges' && (
//                             <Multiselect
//                                 placeholder={'Select one or more values'}
//                                 currentSelection={
//                                     tags?.results
//                                         ?.filter((e) => appreciation?.values?.includes(e.id))
//                                         ?.map((el) => el.name) || []
//                                 }
//                                 searchProps={{
//                                     searchPlaceholder: 'Search space tags',
//                                 }}
//                                 popoverProps={{ isFullWidth: true }}
//                                 className={styles.rootOrgvalueInput}
//                             >
//                                 {tags?.results?.map((el) => (
//                                     <Multiselect.Option
//                                         isChecked={appreciation?.values?.includes(el.id)}
//                                         key={el.id}
//                                         onSelectItem={() => handleTagSelect(el.id)}
//                                         label={el.name}
//                                         itemId={el.id}
//                                         value={el.name}
//                                     />
//                                 ))}
//                             </Multiselect>
//                         )}
//                         <div
//                             title={'Change appreciation theme'}
//                             className={styles.rootOrgvalueTheme}
//                         >
//                             {appreciationThemes.map((el) => (
//                                 <button
//                                     onClick={selectTheme}
//                                     style={{ background: el }}
//                                     key={el}
//                                     id={el}
//                                 >
//                                     {appreciation?.theme === el && (
//                                         <CheckCircleIcon variant={'white'} />
//                                     )}
//                                 </button>
//                             ))}
//                         </div>
//                         {value === 'enable_badges' && appreciation?.badge && (
//                             <div className={styles.rootOrgvalueOrg}>{orgValues}</div>
//                         )}
//                     </div>
//                     <Button
//                         isLoading={loading}
//                         onClick={() => {
//                             // if (!appreciation.text) {
//                             //     setAppreciation((prv) => ({
//                             //         ...prv,
//                             //         text: ' ',
//                             //     }));
//                             // }
//                             void handleSendAppreciation();
//                         }}
//                         isDisabled={!selectedEmployee}
//                         variant={'primary'}
//                     >
//                         Send Appreciation
//                     </Button>
//                 </div>
//             </Card>
//             <Modal
//                 style={{ padding: 0, border: '1px solid red' }}
//                 size={'764px'}
//                 isShown={popup}
//                 onClose={closePopup}
//             >
//                 {() => (
//                     <>
//                         <Modal.Header title="Send Appreciation" onClose={closePopup} />
//                         <Modal.Content>
//                             <SendAppreciationPopup
//                                 closePopup={closePopup}
//                                 selectedEmployee={selectedEmployee}
//                             />
//                         </Modal.Content>
//                     </>
//                 )}
//             </Modal>
//         </>
//     );
// };
//
// export default memo(SendAppreciation);
