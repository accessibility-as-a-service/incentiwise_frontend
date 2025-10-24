// import React from 'react';
// import FeedCard from '../../FeedContainer/FeedCard/FeedCard';
// import styles from './SendAppreciationPopup.module.scss';
// import { Button } from '@contentful/f36-components';
// import { BadgeResponse, Employee, OrgValueResponse, ReactionRes } from '@common/types/apiDataTypes';
// import { AppreciationPayload } from '@common/types/apiPayloadTypes';
// import { EndPoints } from '@common/enum';
// import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
// import userStore from '../../../../stores/userStore';
// import Notification from '@components/Notification';
//
// interface SendAppreciationPopupProps {
//     selectedEmployee: Employee | null;
//     closePopup: () => void;
// }
//
// const SendAppreciationPopup: React.FC<SendAppreciationPopupProps> = ({
//     selectedEmployee,
//     closePopup,
// }) => {
//     const user = userStore((state) => state);
//
//     const [tags] = useApi<OrgValueResponse>({ url: EndPoints.FEED_ORG_VALUES, method: 'GET' });
//     const [badges] = useApi<BadgeResponse>({ url: EndPoints.BADGES, method: 'GET' });
//     const [loading, setLoading] = React.useState(false);
//
//     //This is change if any change this
//     // recipient: selectedEmployee?.id ??,
//     const [appreciation, setAppreciation] = React.useState<Partial<AppreciationPayload>>({
//         recipients: [selectedEmployee?.id ?? ''],
//         values: [],
//         theme: '#036FE3',
//     });
//
//     const [reactions] = useApi<ReactionRes>({
//         method: 'GET',
//         url: EndPoints.NEW_FEED_APPRECIATIONS_REACT,
//     });
//
//     const handleSendAppreciation = React.useCallback(async () => {
//         setLoading(true);
//         const [response, error] = await makeApiRequest({
//             url: EndPoints.FEED_APPRECIATIONS,
//             method: 'POST',
//             requestConfig: { data: appreciation },
//         });
//         if (response) {
//             Notification.success('Appreciation sent successfully');
//             closePopup();
//         } else {
//             Notification.error('Failed to send appreciation');
//         }
//         setLoading(false);
//     }, [appreciation, closePopup]);
//
//     return (
//         <div className={styles.root}>
//             <FeedCard
//                 reactions={reactions}
//                 badges={badges?.results ?? []}
//                 tags={tags?.results ?? []}
//                 appreciation={appreciation}
//                 setAppreciation={setAppreciation}
//                 selectedEmployee={selectedEmployee}
//                 pointsAvailable={user?.points?.points ?? 0}
//                 isEdit
//             />
//             <footer className={styles.rootFooter}>
//                 <Button isLoading={loading} onClick={handleSendAppreciation} variant="primary">
//                     Send Appreciation
//                 </Button>
//             </footer>
//         </div>
//     );
// };
//
// export default SendAppreciationPopup;
