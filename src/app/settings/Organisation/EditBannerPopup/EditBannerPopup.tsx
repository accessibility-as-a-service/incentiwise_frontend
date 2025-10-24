import React, { useCallback, useEffect, useState } from 'react';
import { ApiResponse, Banner } from '@common/types/apiDataTypes';
import Image from 'next/image';
import styles from './EditBannerPopup.module.scss';
import UploadFile from '@components/ui/UploadFile/UploadFile';
import { CloseIcon } from '@contentful/f36-icons';
import { Button } from '@contentful/f36-components';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';

// import Close from

interface Props {
    slides: Banner[];
    setBanner: React.Dispatch<React.SetStateAction<ApiResponse<Banner> | undefined>>;
    setPopup: React.Dispatch<React.SetStateAction<boolean>>;
}

const EditBannerPopup: React.FC<Props> = ({ slides, setPopup }) => {
    const [prvImage, setPrvImage] = useState<Banner[]>();
    const [images, setImages] = useState<File[]>();
    const [loading, setLoading] = useState(false);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = e.target.files;
        if (selectedFiles && selectedFiles.length > 0) {
            setImages((prv) => {
                const data = Array.from(selectedFiles);
                return [...(prv ?? []), ...data];
            });
        }
    }, []);

    const handleImageDelete = useCallback(
        async (e: React.MouseEvent<HTMLDivElement>, i?: number) => {
            const id = e.currentTarget?.id;

            if (id) {
                const [res] = await makeApiRequest({
                    method: 'DELETE',
                    url: EndPoints.SETTING_BANNER,
                    requestConfig: {
                        params: {
                            id: id,
                        },
                    },
                });
                if (res) Notification.success('Image delete successfully');
                setPrvImage((prv) => {
                    if (!prv) return prv;
                    return prv.filter((im) => im?.id != id);
                });
            } else {
                setImages((prv) => {
                    if (!prv) return prv;
                    return prv.filter((im, idx) => idx !== i);
                });
            }
        },
        [],
    );

    const handleSubmitImages = useCallback(async () => {
        setLoading(true);
        const payload = new FormData();
        if (images && Array.isArray(images)) {
            images.forEach((img) => {
                payload.append('images', img);
            });
        }
        const [res, err] = await makeApiRequest({
            method: 'POST',
            url: EndPoints.SETTING_BANNER,
            requestConfig: {
                data: payload,
            },
        });
        if (!err) {
            Notification.success('Banner uploaded successfully');
            setPopup(false);
        } else {
            Notification.error(getErrorMessage(err) as string);
        }
        setLoading(false);
    }, [images, setPopup]);

    useEffect(() => {
        setPrvImage(slides);
    }, [slides]);

    return (
        <div className={styles.root}>
            <div className={styles.rootImages}>
                {prvImage?.map((img) => {
                    return (
                        <div className={styles.rootImagesImg} key={img?.id}>
                            <Image width={600} height={150} src={img.image} alt={'first'} />
                            <div
                                id={img?.id}
                                onClick={handleImageDelete}
                                className={styles.rootImagesImgClose}
                            >
                                <CloseIcon size={'medium'} variant={'white'} />
                            </div>
                        </div>
                    );
                })}
                {images?.map((img, i) => {
                    const prvImage = URL.createObjectURL(img);
                    return (
                        <div className={styles.rootImagesImg} key={i}>
                            <Image width={600} height={150} src={prvImage} alt={'first'} />
                            <div
                                onClick={(e) => handleImageDelete(e, i)}
                                className={styles.rootImagesImgClose}
                            >
                                <CloseIcon size={'medium'} variant={'white'} />
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className={styles.rootImagesInput}>
                {/*<TextInput type={'file'} multiple={true} />*/}
                <UploadFile
                    inputProps={{
                        onChange: handleFileChange,
                        name: 'file',
                        // value: file?.name ?? '',
                        accept: 'image/*',
                    }}
                    isMultiple={true}
                    text1="Click here to upload or select a file from your computer"
                    text2=".JPEG or .PNG files up to 5MB are allowed"
                    text3="Supported aspect ratio: 1:1 (Square)"
                />
                <Button
                    onClick={handleSubmitImages}
                    className={styles.rootImagesInputButton}
                    variant={'primary'}
                    isDisabled={!images || !prvImage}
                    isLoading={loading}
                >
                    Upload Images
                </Button>
            </div>
        </div>
    );
};

export default EditBannerPopup;
