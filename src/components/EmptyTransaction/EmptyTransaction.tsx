import React from 'react';
import Image, { StaticImageData } from 'next/image';
import ic_transaction from '@assets/ic-transaction.webp';
import styles from './EmptyTransaction.module.scss';

interface EmptyTransactionProps {
    text1?: string;
    text2?: React.ReactNode;
    img?: StaticImageData;
    button?: React.ReactNode;
}

const EmptyTransaction: React.FC<EmptyTransactionProps> = ({ button, img, text1, text2 }) => {
    return (
        <div className={styles.root}>
            <Image width={'77'} height={'77'} src={img ?? ic_transaction} alt={'ic_transaction'} />
            <span className={styles.rootText1}>
                {text1 ?? 'No reward transactions recorded yet.'}
            </span>
            <span className={styles.rootText2}>
                {text2 ?? (
                    <>
                        As rewards are shared, this space will fill with <br /> valuable insights!
                    </>
                )}
            </span>
            {button ?? null}
        </div>
    );
};

export default EmptyTransaction;
