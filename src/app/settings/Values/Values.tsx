import React, { useCallback, useMemo } from 'react';
import Card from '@components/Card/Card';
import styles from './Values.module.scss';
import { Button, Modal } from '@contentful/f36-components';
import { PlusIcon } from '@contentful/f36-icons';
import SearchBar from '@components/SearchBar/SearchBar';
import ValueCard from '@components/ValueCard/ValueCard';
import AddValue from './AddValue/AddValue';
import { ValuePayload } from '@common/types/apiPayloadTypes';
import useApi, { makeApiRequest } from '@hooks/makeApiRequest';
import { OrgValueResponse } from '@common/types/apiDataTypes';
import { EndPoints } from '@common/enum';
import Notification from '@components/Notification';

const Values = () => {
    const [values, loading, err, setValues] = useApi<OrgValueResponse>({
        url: EndPoints.FEED_ORG_VALUES,
    });

    const [popup, setPopup] = React.useState(false);
    const [formData, setFormData] = React.useState<Partial<ValuePayload>>({ color: 'primary' });
    const [error, setError] = React.useState<Partial<ValuePayload>>({});
    const [loadingForm, setLoadingForm] = React.useState(false);

    const closePopup = useCallback(() => {
        setPopup(false);
        setFormData({});
    }, []);

    const openPopup = useCallback(() => {
        setPopup(true);
    }, []);

    const handleFormDataChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    }, []);

    const onPointChange = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        const label = e.currentTarget.getAttribute('aria-label');

        setFormData((prev) => {
            return {
                ...prev,
                points: label === 'plus' ? (prev.points || 0) + 1 : (prev.points || 0) - 1,
            };
        });
    }, []);

    const handleSelectColor = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        const color = e.currentTarget.getAttribute('data-value');
        setFormData((prev) => ({
            ...prev,
            color: color ?? 'primary',
        }));
    }, []);

    const suggestions = useMemo(() => {
        const vs = ['Leadership', 'Innovation', 'Integrity', 'Collaboration', 'Diversity'];
        const existing = values?.results?.map((v) => v.name.toLowerCase()) ?? [];
        return vs.filter((v) => !existing.includes(v.toLowerCase()));
    }, [values?.results]);

    const addSuggestedValue = useCallback((e: React.MouseEvent<HTMLSpanElement>) => {
        const value = e.currentTarget.innerText;
        setPopup(true);
        setFormData((prev) => ({
            ...prev,
            name: value,
        }));
    }, []);

    const deleteValue = useCallback(
        async (id: string) => {
            const [res] = await makeApiRequest({
                url: EndPoints.FEED_ORG_VALUES,
                method: 'DELETE',
            });
            if (res) {
                setValues((prev) => ({
                    previous: prev?.previous ?? null,
                    next: prev?.next ?? null,
                    results: prev?.results.filter((value) => value.id !== id) ?? [],
                }));
                Notification.success('Value deleted successfully');
            } else {
                Notification.error('Failed to delete value');
            }
        },
        [setValues],
    );

    const handleEditValue = useCallback(
        (id: string) => {
            const value = values?.results?.find((v) => v.id === id);
            if (value) {
                setFormData(value);
            }
            setPopup(true);
        },
        [values?.results],
    );

    const handleSubmitForm = useCallback(async () => {
        setLoadingForm(true);
        const [res] = await makeApiRequest<ValuePayload>({
            url: EndPoints.FEED_ORG_VALUES,
            method: formData?.id ? 'PUT' : 'POST',
            requestConfig: {
                data: formData,
            },
        });
        if (res) {
            setValues((prev) => {
                let newValue;

                if (formData?.id) {
                    newValue = (prev?.results ?? []).map((value) => {
                        if (value.id === formData?.id) {
                            return { ...value, ...formData };
                        }
                        return value;
                    });
                } else {
                    newValue = [...(prev?.results ?? []), res];
                }

                return {
                    previous: prev?.previous ?? null,
                    next: prev?.next ?? null,
                    results: newValue,
                };
            });
            setPopup(false);
            Notification.success(`Value ${formData?.id ? 'edited' : 'added'} successfully`);
        } else {
            Notification.error('Failed to add value');
        }
        setLoadingForm(false);
    }, [formData, setValues]);

    return (
        <>
            <Card id={'values'} className={styles.root}>
                <header className={styles.rootHeader}>
                    <span>Values</span>
                    <div className={styles.rootHeaderRight}>
                        <SearchBar />
                        <Button onClick={openPopup} startIcon={<PlusIcon />} variant="secondary">
                            Add Value
                        </Button>
                    </div>
                </header>
                {suggestions.length > 0 && (
                    <Card className={styles.rootTop}>
                        <h6>Your Company, Your Values</h6>
                        <p>
                            Define your {"organization's"} core values and empower your team to live
                            them daily with Incentiwise.
                        </p>
                        <div className={styles.rootTopValues}>
                            {suggestions.map((value) => (
                                <Button
                                    onClick={addSuggestedValue}
                                    key={value}
                                    startIcon={<PlusIcon />}
                                    variant="secondary"
                                >
                                    {value}
                                </Button>
                            ))}
                        </div>
                    </Card>
                )}
                <div className={styles.rootValuesCards}>
                    {values?.results?.map((value) => (
                        <ValueCard
                            key={value.id}
                            value={value}
                            editClick={handleEditValue}
                            deleteClick={deleteValue}
                        />
                    ))}
                </div>
            </Card>
            <Modal size={'636px'} isShown={popup} onClose={closePopup}>
                {() => (
                    <>
                        <Modal.Header title="Add Value" onClose={closePopup} />
                        <Modal.Content>
                            <AddValue
                                formData={formData}
                                error={error}
                                handleFormDataChange={handleFormDataChange}
                                onPointChange={onPointChange}
                                handleSelectColor={handleSelectColor}
                            />
                        </Modal.Content>
                        <Modal.Controls>
                            <Button
                                isLoading={loadingForm}
                                onClick={handleSubmitForm}
                                variant={'primary'}
                            >
                                {formData?.id ? ' Edit Value' : 'Add Value'}
                            </Button>
                        </Modal.Controls>
                    </>
                )}
            </Modal>
        </>
    );
};

export default Values;
