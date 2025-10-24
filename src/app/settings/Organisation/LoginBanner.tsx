'use client';

import UploadFile from '@components/ui/UploadFile/UploadFile';
import React, { useEffect, useState } from 'react';
import { Button } from '@contentful/f36-components';
import styles from './LoginBanner.module.scss';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import { ApiResponse } from '@common/types/apiDataTypes';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';

interface LoginBannerResponse {
    id: string | null;
    file: string | null | File;
}

interface LoginBannerProps {
    formData?: any;
    setFormData?: any;
}

function LoginBanner({ formData, setFormData }: LoginBannerProps) {
    const [bannerData, setBannerData] = useState<Partial<LoginBannerResponse>>({
        file: null,
        id: null,
    });
    const [loading, setLoading] = useState(false);
    const [originalFile, setOriginalFile] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            const allowedTypes = [
                'image/jpeg',
                'image/jpg',
                'image/png',
                'image/webp',
                'image/svg+xml',
            ];
            if (!allowedTypes.includes(file.type)) {
                Notification.error('Please select a valid image file (JPEG, PNG, WebP, or SVG)');
                return;
            }

            // Validate file size (5MB limit)
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (file.size > maxSize) {
                Notification.error('File size must be less than 5MB');
                return;
            }

            // Validate image dimensions for non-SVG files
            if (file.type !== 'image/svg+xml') {
                const img = new Image();
                img.onload = () => {
                    setBannerData((prev) => ({ ...prev, file: file }));
                };
                img.onerror = () => {
                    console.error('Image failed to load');
                    Notification.error('Invalid image file');
                };
                img.src = URL.createObjectURL(file);
            } else {
                // SVG files don't need dimension validation
                setBannerData((prev) => ({ ...prev, file: file }));
            }
        }
    };

    const handleSaveBanner = async () => {
        if (!bannerData.file || bannerData.file === originalFile) {
            Notification.error('No changes to save');
            return;
        }

        setLoading(true);
        try {
            const payload = new FormData();
            if (bannerData.file instanceof File) {
                payload.append('file', bannerData.file);
            }

            const [response, error] = await makeApiRequest({
                url: EndPoints.LOGIN_BANNER,
                method: 'POST',
                requestConfig: {
                    data: payload,
                },
            });

            if (response) {
                Notification.success('Login banner updated successfully');
                // Update the original file to track changes
                if (bannerData.file instanceof File) {
                    const objectUrl = URL.createObjectURL(bannerData.file);
                    setOriginalFile(objectUrl);
                    setBannerData((prev) => ({ ...prev, file: objectUrl }));
                }
            } else {
                Notification.error(
                    (getErrorMessage(error) as string) || 'Failed to update login banner',
                );
            }
        } catch (err) {
            Notification.error('An error occurred while saving the banner');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const fetchLoginBanner = async () => {
            const [response, error] = await makeApiRequest<ApiResponse<LoginBannerResponse>>({
                url: EndPoints.LOGIN_BANNER,
            });
            if (response) {
                const bannerFile = response?.results?.[0]?.file;
                setBannerData((prev) => ({
                    ...prev,
                    file: bannerFile,
                    id: response?.results?.[0]?.id,
                }));
                setOriginalFile(bannerFile as string);
            }
            if (error) {
                console.error('Error fetching login banner:', error);
            }
        };
        fetchLoginBanner();
    }, []);

    return (
        <div className={styles.root}>
            <UploadFile
                label={'Login page banner'}
                text1={'Click here to upload or select a file from your computer'}
                text2={'PNG, Webp or SVG for optimal quality and scaling.'}
                text3={'Maximum Height: 300px, Maximum Width: 500px.'}
                inputProps={{
                    onChange: handleChange,
                    name: 'login-banner-file',
                    type: 'file',
                    accept: 'image/*',
                }}
                selectedFile={bannerData?.file}
            />
            <div className={styles.rootButton}>
                <Button
                    variant="primary"
                    onClick={handleSaveBanner}
                    isLoading={loading}
                    isDisabled={!bannerData?.file || bannerData.file === originalFile}
                >
                    Save banner
                </Button>
                {bannerData?.file !== originalFile && (
                    <Button
                        variant="secondary"
                        onClick={() => {
                            setBannerData((prev) => ({ ...prev, file: originalFile }));
                            Notification.info('Changes reverted to original banner');
                        }}
                    >
                        Reset
                    </Button>
                )}
            </div>
        </div>
    );
}

export default LoginBanner;
