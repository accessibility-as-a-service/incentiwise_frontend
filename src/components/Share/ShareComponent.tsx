import { CloseIcon, CopyIcon } from '@contentful/f36-icons';
import { Caption } from '@contentful/f36-components';
import SearchBar from '@components/SearchBar/SearchBar';
import facebook from '@images/facebook.webp';
import twitter from '@images/twitter (2).webp';
import gmail from '@images/gmail 1.webp';
import slack from '@images/slack.webp';
import whatsapp from '@images/whatsapp.webp';
import Image from 'next/image';
import React, { useCallback, useState } from 'react';
import Notification from '@components/Notification';
import { UUIDType } from '@common/types';
import styles from './ShareComponant.module.scss';

type ShareComponentProps = {
    closePopup: () => void;
    id: UUIDType;
    title?: string; // Optional title for sharing
};

const ShareComponent: React.FC<ShareComponentProps> = ({
    closePopup,
    id,
    title = 'Check this out!',
}) => {
    const shareUrl = `${window.location.href}?id=${id}`;
    const [copiedLink, setCopiedLink] = useState(shareUrl);

    const shareOnPlatform = useCallback(
        (platform: string) => {
            let shareLink = '';
            const encodedUrl = encodeURIComponent(shareUrl);
            const encodedTitle = encodeURIComponent(title);

            switch (platform) {
                case 'facebook':
                    shareLink = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                    break;
                case 'twitter':
                    shareLink = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
                    break;
                case 'whatsapp':
                    shareLink = `https://wa.me/?text=${encodedTitle} ${encodedUrl}`;
                    break;
                case 'gmail':
                    shareLink = `mailto:?subject=${encodedTitle}&body=${encodedUrl}`;
                    break;
                case 'slack':
                    // Note: Slack sharing requires their workspace integration
                    Notification.warning('Slack sharing requires workspace integration');
                    return;
            }

            // Open share link in a new window
            window.open(shareLink, '_blank', 'noopener,noreferrer');
        },
        [shareUrl, title],
    );

    const handleCopyLink = useCallback(() => {
        navigator.clipboard
            .writeText(copiedLink)
            .then(() => {
                Notification.success('Link Copied!');
            })
            .catch((err) => {
                Notification.error('Failed to copy link');
            });
    }, [copiedLink]);

    return (
        <div className={styles.root}>
            <div className={styles.rootHeader}>
                <span className={styles.rootHeaderLeft}>
                    <Caption
                        marginBottom="none"
                        fontSize={'fontSizeXl'}
                        fontWeight={'fontWeightMedium'}
                    >
                        Share Appreciation
                    </Caption>
                </span>
                <span className={styles.rootHeaderRight} onClick={closePopup}>
                    <CloseIcon variant="secondary" size="medium" />
                </span>
            </div>
            <div className={styles.rootBody}>
                <span className={styles.rootBodyHeading}>
                    <Caption
                        marginBottom="none"
                        fontSize={'fontSizeL'}
                        fontWeight={'fontWeightMedium'}
                    >
                        Share via
                    </Caption>
                </span>
                <div className={styles.rootBodyGrid}>
                    {[
                        { platform: 'facebook', icon: facebook },
                        { platform: 'twitter', icon: twitter },
                        { platform: 'slack', icon: slack },
                        { platform: 'gmail', icon: gmail },
                        { platform: 'whatsapp', icon: whatsapp },
                    ].map(({ platform, icon }) => (
                        <div
                            key={platform}
                            className={styles.rootBodyGridBox}
                            onClick={() => shareOnPlatform(platform)}
                        >
                            <div className={styles.rootBodyGridBoxIcon}>
                                <Image src={icon} alt={platform} />
                            </div>
                            <span className={styles.rootBodyGridBoxText}>
                                <Caption marginBottom="none" fontSize={'fontSizeM'}>
                                    {platform === 'twitter'
                                        ? 'X (Twitter)'
                                        : platform.charAt(0).toUpperCase() + platform.slice(1)}
                                </Caption>
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            <hr className={styles.rootHorizontal} />
            <div className={styles.rootFooter}>
                <span className={styles.rootFooterHeading}>
                    <Caption
                        marginBottom="none"
                        fontSize={'fontSizeL'}
                        fontWeight={'fontWeightMedium'}
                    >
                        Copy Embed Link
                    </Caption>
                </span>
                <div className={styles.rootFooterInputbox}>
                    <SearchBar
                        value={copiedLink}
                        onClick={handleCopyLink}
                        Icon={<CopyIcon />}
                        placeholder="Copy Link"
                        onChange={(e) => setCopiedLink(e.target.value)}
                    />
                </div>
            </div>
        </div>
    );
};

export default ShareComponent;
