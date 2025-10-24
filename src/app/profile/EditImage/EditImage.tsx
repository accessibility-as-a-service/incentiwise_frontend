'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Card from '@components/Card/Card';
import { Button, Modal, Paragraph } from '@contentful/f36-components';
import { EditIcon } from '@contentful/f36-icons';
import EditImagePopup from './EditImagePopup/EditImagePopup';
import styles from './EditImage.module.scss';
import userStore from '@store/userStore';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import User from '/public/assets/ic-user-placeholder.webp';
import miscStore from '@store/miscStore';
import ImageCropper from '@components/ImageCropper/ImageCropper';
import AvatarPalceholder from '@components/AvatarPlaceholder/AvatarPalceholder';

interface EditImageProps {
    className?: string;
}

const EditImage: React.FC<EditImageProps> = ({ className }) => {
    const user = userStore((state) => state);
    const setUserImage = miscStore((state) => state.setUserImage);
    const userImage = miscStore((state) => state.userImage);

    const [popup, setPopup] = useState(false);
    const [uploadedFile, setUploadedFile] = useState<{ profile_image: File | null }>();
    const [isCropped, setIsCropped] = useState<{
        profile_image: File | null;
        id: string | undefined;
    }>();

    const [loading, setLoading] = useState(false);
    const [image, setImage] = useState<string | undefined>(undefined);
    const [imagePopup, setImagePopup] = useState(false);

    const handleUploadImage = useCallback(async () => {
        setLoading(true);
        const formData = new FormData();

        if (isCropped?.profile_image) {
            formData.append('profile_image', isCropped.profile_image);
        }

        formData.append('id', user?.user?.id ?? '');

        const [res] = await makeApiRequest({
            url: EndPoints.ME_PROFILE_UPDATE,
            method: 'PATCH',
            requestConfig: {
                data: formData,
            },
        });
        if (res) {
            const previewURL = isCropped?.profile_image
                ? URL.createObjectURL(isCropped.profile_image)
                : undefined;

            setImage(previewURL);
            setUserImage(previewURL);

            Notification.success('Image uploaded successfully.');
        } else {
            Notification.error('Failed to uploaded image.');
        }
        setLoading(false);
        setPopup((prev) => !prev);
    }, [setUserImage, isCropped, user?.user?.id]);

    const openClosePopup = useCallback(() => {
        setPopup((prev) => !prev);
        setUploadedFile({ profile_image: null });
    }, []);

    const handleFileUpload = useCallback(
        async (file: File | null) => {
            const payload = { profile_image: file, id: user?.user?.id };
            setUploadedFile(payload);
        },
        [user?.user?.id],
    );

    const handleCroppedImage = useCallback(
        (blobOrFile: Blob | File) => {
            let file: File;
            if (blobOrFile instanceof File) {
                file = blobOrFile;
            } else {
                file = new File([blobOrFile], `${user?.user?.first_name}.jpg`, {
                    type: blobOrFile.type,
                });
            }
            setIsCropped({ profile_image: file, id: user?.user?.id });
        },
        [user?.user?.id, user?.user?.first_name],
    );

    useEffect(() => {
        if (isCropped) {
            handleUploadImage();
            setUploadedFile({ profile_image: null });
        }
    }, [isCropped, handleUploadImage]);

    return (
        <>
            <Card className={className}>
                <div className={styles.rootHeader}>
                    {}
                    {(userImage ?? user?.user?.profile_image) ? (
                        <img
                            onClick={() => setImagePopup(true)}
                            className={styles.rootHeaderImg}
                            src={userImage ?? user?.user?.profile_image ?? User.src}
                            alt="Profile"
                        />
                    ) : (
                        <AvatarPalceholder
                            className={styles.rootHeaderDiv}
                            name={`${user?.user?.first_name} ${user?.user?.last_name}`}
                        />
                    )}
                    <Button onClick={openClosePopup}>
                        <Paragraph marginBottom="none" className={styles.rootHeaderEdit}>
                            <EditIcon variant="secondary" />
                            <span>Edit Image</span>
                        </Paragraph>
                    </Button>
                </div>
                <div className={styles.rootBottom}>
                    <Paragraph marginBottom="none" className={styles.rootBottomName}>
                        <span>
                            {user?.user?.first_name} {user?.user?.last_name}
                        </span>
                    </Paragraph>
                    <Paragraph marginBottom="none" className={styles.rootBottomEmail}>
                        <span>{user?.user?.email}</span>
                    </Paragraph>
                </div>
            </Card>

            <Modal
                isShown={popup}
                onClose={openClosePopup}
                size="636px"
                // Disable closing on overlay click if a file is uploaded
                shouldCloseOnOverlayClick={!uploadedFile}
            >
                {() => (
                    <>
                        <Modal.Header title="Edit Profile Picture" onClose={openClosePopup} />
                        <Modal.Content>
                            {uploadedFile !== undefined && uploadedFile.profile_image !== null ? (
                                <ImageCropper
                                    imageBlob={uploadedFile.profile_image!}
                                    onCrop={handleCroppedImage}
                                />
                            ) : (
                                <EditImagePopup
                                    closePopup={openClosePopup}
                                    onFileUpload={handleFileUpload}
                                    image_file={userImage ?? user?.user?.profile_image}
                                    loading={loading}
                                />
                            )}
                        </Modal.Content>
                    </>
                )}
            </Modal>
            <Modal
                className={styles.modal}
                size={550}
                isShown={imagePopup}
                onClose={() => setImagePopup(false)}
            >
                <img
                    alt={'profile'}
                    className={styles.image}
                    src={user?.user?.profile_image ?? User.src}
                />
            </Modal>
        </>
    );
};

export default EditImage;
