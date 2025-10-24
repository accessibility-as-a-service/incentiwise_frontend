import React, { memo, useCallback, useState } from 'react';
import { Button, FormControl, Modal, Spinner, TextInput } from '@contentful/f36-components';
import { CloseIcon, FolderCreateIcon } from '@contentful/f36-icons';
import styles from './ImportCsvPopup.module.scss';
import Card from '@components/Card/Card';
import ConfirmImport from './ConfirmImport/ConfirmImport';
import { makeApiRequest } from '@hooks/makeApiRequest';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';
import { getErrorMessage } from '@common/utils';

interface ImportCsvPopupProps {
    closePopup: () => void;
}

const ImportCsvPopup = ({ closePopup }: ImportCsvPopupProps) => {
    const [formData, setFormData] = useState<File>();
    const [error, setError] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [popup, setPopup] = useState(false);

    const submitForm = async () => {
        setLoading(true);
        const payload = new FormData();
        payload.append('file', formData ?? '');
        setPopup(true);
        const [res, err] = await makeApiRequest({
            method: 'POST',
            url: EndPoints.PEOPLE_BULK_IMPORT,
            requestConfig: { data: payload },
        });
        if (res) {
            Notification.success('Member invited successfully');
            setFormData(undefined);

            // closePopup();
        } else {
            Notification.error('Failed to invited member');
            setError(getErrorMessage(err) as Partial<Record<keyof ImportCsvPopupProps, string>>);
        }
        setLoading(false);
    };

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setFormData(e.target.files[0]);
            setError((prev) => {
                const updatedErrors = { ...prev };
                delete updatedErrors.file;
                return updatedErrors;
            });
        }
    }, []);

    const closeConfirmPopup = useCallback(() => {
        setPopup(false);
    }, []);

    return (
        <>
            <div className={styles.root}>
                <header className={styles.rootHeader}>
                    <span>Bulk Import</span>
                    <span onClick={closePopup}>
                        <CloseIcon variant={'secondary'} />
                    </span>
                </header>
                <FormControl.Label>Upload File</FormControl.Label>
                <Card className={styles.rootUpload}>
                    <FolderCreateIcon size="medium" />
                    {formData ? (
                        <>{formData?.name}</>
                    ) : (
                        <>
                            <div className={styles.rootUploadBottom}>
                                <span>
                                    Click here to upload or select a file from your computer
                                </span>
                                <span>.CSV files up to 1MB are allowed</span>
                            </div>
                            <TextInput
                                accept=".csv"
                                className={styles.rootUploadInput}
                                type={'file'}
                                isInvalid={Boolean(error.file)}
                                onChange={handleFormDataChange}
                            />
                        </>
                    )}
                    {Boolean(error.name) && (
                        <FormControl.ValidationMessage>{error.name}</FormControl.ValidationMessage>
                    )}
                </Card>

                {/*<div className={styles.rootBody}>*/}
                {/*    <FormControl.Label>Configure Data</FormControl.Label>*/}
                {/*    <Card*/}
                {/*        className={cx(styles.rootBodyCard, {*/}
                {/*            [styles.rootBodyDesabled]: !formData,*/}
                {/*        })}*/}
                {/*    >*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Name</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Email</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Phone Number</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Department</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*    </Card>*/}
                {/*</div>*/}

                {/*<div className={styles.rootBody}>*/}
                {/*    <FormControl.Label>Configure Data</FormControl.Label>*/}
                {/*    <Card*/}
                {/*        className={cx(styles.rootBodyCard, {*/}
                {/*            [styles.rootBodyDesabled]: !formData,*/}
                {/*        })}*/}
                {/*    >*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Joining Date</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*        <div className={styles.rootBodyCardItem}>*/}
                {/*            <label>Awards</label>*/}
                {/*            <Select>*/}
                {/*                <Select.Option isDisabled={!formData} id={''} value="optionOne">*/}
                {/*                    Option 1*/}
                {/*                </Select.Option>*/}
                {/*            </Select>*/}
                {/*        </div>*/}
                {/*    </Card>*/}
                {/*</div>*/}

                <div className={styles.rootButtons}>
                    <Button
                        className={styles.rootFooter}
                        endIcon={loading ? <Spinner variant="white" /> : <> </>}
                        variant="primary"
                        onClick={() => {
                            void submitForm();
                        }}
                        isDisabled={!formData}
                    >
                        Confirm Import
                    </Button>
                    <Button
                        className={styles.rootFooter}
                        endIcon={loading ? <Spinner variant="white" /> : <> </>}
                        variant="primary"
                        onClick={() => {
                            setPopup(true);
                        }}
                    >
                        Pending User
                    </Button>
                </div>
            </div>
            <Modal size={'1040px'} isShown={popup} onClose={closePopup}>
                <ConfirmImport data={formData} closePopup={closeConfirmPopup} />
            </Modal>
        </>
    );
};

export default memo(ImportCsvPopup);
