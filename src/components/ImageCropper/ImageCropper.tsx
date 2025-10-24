import React, { useRef, useState, useCallback } from 'react';
import ReactCrop, { Crop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import style from './ImageCropper.module.scss';
import { Button } from '@contentful/f36-components';

const ImageCropper = ({ imageBlob, onCrop }: { imageBlob: Blob; onCrop: (blob: Blob) => void }) => {
    const [crop, setCrop] = useState<Crop>({ unit: '%', x: 0, y: 0, width: 100, height: 100 });
    const [completedCrop, setCompletedCrop] = useState<Crop | null>(null);
    const [croppedImage, setCroppedImage] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState<Blob | null>(null);

    const imageRef = useRef<HTMLImageElement>(null);

    const url = URL.createObjectURL(imageBlob);

    const getCroppedImage = useCallback(() => {
        const canvas = document.createElement('canvas');
        const image = imageRef.current;
        if (!image || !completedCrop?.width || !completedCrop.height) return;

        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;
        canvas.width = completedCrop.width;
        canvas.height = completedCrop.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(
            image,
            completedCrop.x * scaleX,
            completedCrop.y * scaleY,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
            0,
            0,
            completedCrop.width,
            completedCrop.height,
        );

        canvas.toBlob((blob) => {
            if (blob) {
                const url = URL.createObjectURL(blob);
                setCroppedImage(url);
                setIsUploading(blob);
            }
        });
    }, [completedCrop]);

    const handleUpload = useCallback(() => {
        onCrop(isUploading || imageBlob);
    }, [isUploading, onCrop, imageBlob]);

    return (
        <div className={style.root}>
            <div className={style.rootCropperContainer}>
                <ReactCrop
                    crop={crop}
                    onChange={(newCrop) => setCrop(newCrop)}
                    onComplete={(c) => setCompletedCrop(c)}
                    className={style.rootCropperContainerCrop}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        ref={imageRef}
                        alt="source"
                        src={url}
                        className={style.rootCropperContainerCropImg}
                        // onLoad={onImageLoad}
                    />
                </ReactCrop>
                <Button className={style.rootCropperContainerCropButton} onClick={getCroppedImage}>
                    Crop
                </Button>
            </div>
            <div className={style.rootUploadContainer}>
                <div>
                    <img
                        className={style.rootUploadContainerImg}
                        src={croppedImage ? croppedImage : url}
                        alt="cropped"
                    />
                </div>
                <Button onClick={handleUpload}>Upload</Button>
            </div>
        </div>
    );
};

export default ImageCropper;
