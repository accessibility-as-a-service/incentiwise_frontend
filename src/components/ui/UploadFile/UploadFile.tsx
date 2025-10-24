import React, { memo, useEffect, useState, useId } from 'react';
import { FormControl, TextInput } from '@contentful/f36-components';
import Card from '@components/Card/Card';
import { EditIcon, FolderCreateIcon } from '@contentful/f36-icons';
import styles from './UploadFile.module.scss';
import cx from 'classnames';
import Image from 'next/image';

interface UploadFileProps {
    error?: string;
    text1?: string;
    text2?: string;
    text3?: string;
    inputProps?: React.DetailedHTMLProps<
        React.InputHTMLAttributes<HTMLInputElement>,
        HTMLInputElement
    >;
    label?: string;
    classNames?: string;
    selectedFile?: File | null | string;
    isMultiple?: boolean;
}

const UploadFile: React.FC<UploadFileProps> = ({
    label,
    error,
    text1,
    text2,
    text3,
    inputProps,
    classNames,
    selectedFile,
    isMultiple = false,
}) => {
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const uniqueId = useId(); // Generate unique ID for this instance

    useEffect(() => {
        if (selectedFile) {
            let objectUrl: string;

            if (selectedFile instanceof File) {
                // Handle File object
                objectUrl = URL.createObjectURL(selectedFile);
                setPreviewUrl(objectUrl);

                // Cleanup function to revoke the object URL
                return () => {
                    if (objectUrl) {
                        URL.revokeObjectURL(objectUrl);
                    }
                };
            } else if (typeof selectedFile === 'string' && selectedFile.trim() !== '') {
                // Handle string URL
                setPreviewUrl(selectedFile);
            } else {
                // Handle null or empty string
                setPreviewUrl('');
            }
        } else {
            // Handle null/undefined
            setPreviewUrl('');
        }
    }, [selectedFile]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (previewUrl && previewUrl.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    return (
        <div>
            {label && <FormControl.Label>{label}</FormControl.Label>}
            <Card className={cx(styles.rootUpload, classNames)}>
                {previewUrl ? (
                    <>
                        <Image
                            width={150}
                            height={150}
                            alt={inputProps?.value?.toString() ?? text1 ?? ''}
                            src={previewUrl}
                        />
                        <label htmlFor={`file-upload-${uniqueId}`} className={styles.iconLabel}>
                            <EditIcon variant="primary" />
                        </label>

                        <input
                            id={`file-upload-${uniqueId}`}
                            type="file"
                            accept={inputProps?.accept}
                            name={inputProps?.name}
                            className={styles.hiddenInput}
                            onChange={(e) => {
                                inputProps?.onChange?.(e);
                                ``;
                            }}
                            key={`hidden-${uniqueId}`}
                            onClick={(e) => {
                                // Reset the input value to allow selecting the same file again
                                (e.target as HTMLInputElement).value = '';
                            }}
                        />
                    </>
                ) : (
                    <>
                        <FolderCreateIcon size="medium" />
                        <div className={styles.rootUploadBottom}>
                            {text1 && <span>{text1}</span>}
                            {text2 && <span>{text2}</span>}
                            {text3 && <span>{text3}</span>}
                        </div>
                        <TextInput
                            multiple={isMultiple}
                            accept={inputProps?.accept}
                            defaultValue={''}
                            className={styles.rootUploadInput}
                            type={'file'}
                            isInvalid={!!error}
                            onChange={(e) => {
                                const target = e.target as HTMLInputElement;
                                inputProps?.onChange?.(e as React.ChangeEvent<HTMLInputElement>);
                            }}
                            name={inputProps?.name}
                            key={`text-${uniqueId}`}
                        />
                        {Boolean(error) && (
                            <FormControl.ValidationMessage>{error}</FormControl.ValidationMessage>
                        )}
                    </>
                )}
            </Card>
        </div>
    );
};

export default memo(UploadFile);
