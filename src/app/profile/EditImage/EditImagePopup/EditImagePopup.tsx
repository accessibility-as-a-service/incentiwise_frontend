'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { FormControl, Heading } from '@contentful/f36-components';
import UploadFile from '@components/ui/UploadFile/UploadFile';
import styles from './EditImagePopup.module.scss';
import User from '/public/assets/ic-user-placeholder.webp';
import miscStore from '@store/miscStore';
import { DeleteIcon } from '@contentful/f36-icons';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';

interface EditImagePopupProps {
    closePopup: () => void;
    onFileUpload: (file: File | null) => void;
    // handleUploadImage: () => void;
    image_file?: string | undefined;
    loading?: boolean;
}

const EditImagePopup: React.FC<EditImagePopupProps> = ({
    closePopup,
    onFileUpload,
    // handleUploadImage,
    image_file,
    loading,
}) => {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const userImage = miscStore((state) => state.userImage);
    const setUserImage = miscStore((state) => state.setUserImage);
    // Handle file selection and notify parent
    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const selectedFile = e.target.files?.[0];
            setFile(selectedFile || null);
            onFileUpload(selectedFile || null);
        },
        [onFileUpload],
    );

    const handleDeleteProfile = useCallback(async () => {
        const [res, err] = await makeApiRequest({
            url: EndPoints.ME,
            method: 'PATCH',
            requestConfig: {
                data: { profile_image: null },
            },
        });
        if (res) {
            setUserImage(User.src);
            setPreviewUrl(User.src);
        } else {
            Notification.error((getErrorMessage(err) as string) ?? 'Internal server error');
        }
    }, [setUserImage]);

    useEffect(() => {
        if (file || image_file) {
            if (file) {
                const objectUrl = URL.createObjectURL(file);
                setPreviewUrl(objectUrl);
                return () => URL.revokeObjectURL(objectUrl);
            } else {
                setPreviewUrl(image_file ?? '');
            }
        } else {
            setPreviewUrl(User.src);
        }
    }, [file, image_file]);

    return (
        <div className={styles.root}>
            <Heading as="h3" className={styles.rootSubheading}>
                Preview
            </Heading>
            <div className={styles.rootPreviewImage}>
                <img
                    src={
                        userImage === previewUrl ? userImage || undefined : previewUrl || undefined
                    }
                    alt="Profile Preview"
                />
                {previewUrl && (
                    <span onClick={handleDeleteProfile} className={styles.rootPreviewImageIcon}>
                        <DeleteIcon variant={'muted'} size={'medium'} />
                    </span>
                )}
            </div>
            <FormControl.Label className={styles.rootUploadLabel}>Upload Image</FormControl.Label>
            <UploadFile
                classNames={styles.rootUploadBox}
                inputProps={{
                    onChange: handleFileChange,
                    name: 'file',
                    value: file?.name ?? '',
                    accept: 'image/*',
                }}
                text1="Click here to upload or select a file from your device"
                text2=".JPEG or .PNG files up to 5MB are allowed"
                text3="Supported aspect ratio: 1:1 (Square)"
            />
            {/* <div className={styles.rootFooter}>
                <Button
                    variant="primary"
                    onClick={handleUploadImage}
                    className={styles.rootSaveButton}
                    isDisabled={!file}
                    isLoading={loading}
                >
                    Save Changes
                </Button>
            </div> */}
        </div>
    );
};

export default EditImagePopup;
