/**
 * @file types.ts
 * @description This file contains TypeScript type definitions and interfaces
 * @author BharatMaliya<https://github.com/BharatMaliya>
 *
 */
import { UserKeys } from '@common/keys';

export type UserTypes = {
    [UserKeys.FIRST_NAME]: string | null;
    [UserKeys.LAST_NAME]: string | null;
    [UserKeys.EMAIL]: string | null;
    [UserKeys.USERNAME]: string | null;
    [UserKeys.PASSWORD]: string | null;
    [UserKeys.PROFILE_PICTURE]: string | null;
    [UserKeys.DATE_OF_BIRTH]: string | null;
    [UserKeys.ADDRESS]: string | null;
    [UserKeys.PHONE_NUMBER]: string | null;
};

export type UUIDType = string;

export type DateString = string;

export type BadgeChipTypes =
    | 'negative'
    | 'positive'
    | 'primary'
    | 'secondary'
    | 'warning'
    | 'primary-filled'
    | 'featured';
