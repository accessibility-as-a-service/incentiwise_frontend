import React, { useCallback, useMemo, useState } from 'react';
import Card from '@components/Card/Card';
import { Button, Modal, Textarea, TextInput } from '@contentful/f36-components';
import UploadFile from '@components/ui/UploadFile/UploadFile';
import styles from './Organisation.module.scss';
import PageTitle from '@components/PageTitle/PageTitle';
import { OrgSettingsPayload } from '@common/types/apiPayloadTypes';
import Carousel from '@components/ImageCarousle/Carousel';
import { ApiResponse, Banner } from '@common/types/apiDataTypes';
import useApi from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import EditBannerPopup from './EditBannerPopup/EditBannerPopup';
import NavigationBar from '@components/NavigationBar/NavigationBar';

interface Props {
    formData: Partial<OrgSettingsPayload>;
    setFormData: React.Dispatch<React.SetStateAction<Partial<OrgSettingsPayload>>>;
}

const Organisation: React.FC<Props> = ({ formData, setFormData }) => {
    const [popup, setPopup] = useState(false);

    const [banner, loading, error, setBanner] = useApi<ApiResponse<Banner>>({
        url: EndPoints.SETTING_BANNER,
    });

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const { name, value, files } = e.target as HTMLInputElement;

            // Map the organisation-logo name back to logo for formData
            const fieldName = name === 'organisation-logo' ? 'logo' : name;

            setFormData((prev) => ({
                ...prev,
                [fieldName]: files ? files?.[0] : value,
            }));
        },
        [setFormData],
    );

    const imageSlides = useMemo(() => {
        return banner?.results as Banner[];
    }, [banner]);

    return (
        <>
            <Card id={'organisation'} className={styles.root}>
                <header className={styles.rootHeader}>organization</header>
                <div className={styles.rootInput}>
                    <h3>Organisation Name</h3>
                    <TextInput
                        name="name"
                        placeholder="Organisation Name"
                        value={formData?.name}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.rootInput}>
                    <h3>Organisation Vision</h3>
                    <Textarea
                        name="description"
                        placeholder="To make sustainable living commonplace, empowering people to improve their health, wellbeing, and the planet through our products."
                        value={formData?.description}
                        onChange={handleChange}
                    />
                </div>
                <div className={styles.rootInput}>
                    <h3>Image gallery url</h3>
                    <TextInput
                        name="image_gallery"
                        placeholder="Image gallery url"
                        value={formData?.image_gallery}
                        onChange={handleChange}
                    />
                </div>
                <UploadFile
                    label={'Organisation Logo'}
                    text1={'Click here to upload or select a file from your computer'}
                    text2={'PNG or SVG for optimal quality and scaling.'}
                    text3={'Maximum Height: 300px, Maximum Width: 500px.'}
                    inputProps={{
                        onChange: handleChange,
                        name: 'organisation-logo',
                        value: (formData?.logo as string) ?? '',
                        accept: 'image/*',
                    }}
                    selectedFile={formData?.logo}
                />
                <div className={styles.rootBanner}>
                    <h3>Organisation Banners</h3>
                    <div className={styles.rootBannerImage}>
                        <Carousel slides={imageSlides} interval={4500} isDisableBtn={false} />
                    </div>
                    <div className={styles.rootBannerButton}>
                        <Button onClick={() => setPopup(true)} variant={'primary'}>
                            Edit Banners
                        </Button>
                    </div>
                </div>
                <div className={styles.rootInput}>
                    <h3> Personalisation </h3>
                    <Card className={styles.rootPersonalisation}>
                        <Card className={styles.rootPersonalisationCard}>
                            <NavigationBar
                            // className={styles.rootPersonalisationNav}
                            // contentClassName={styles.rootPersonalisationNavContent}
                            />
                            <div className={styles.rootPersonalisationTitle}>
                                <PageTitle
                                    header={'Welcome'}
                                    subHeader={
                                        'How about we start an day by sending an appreciation'
                                    }
                                />
                            </div>
                        </Card>
                    </Card>
                    {/*<h3>Brand Color</h3>*/}
                </div>
            </Card>
            <Modal
                size={670}
                title={'Upload banners'}
                isShown={popup}
                onClose={() => setPopup(false)}
            >
                <EditBannerPopup setPopup={setPopup} setBanner={setBanner} slides={imageSlides} />
            </Modal>
        </>
    );
};

export default Organisation;
