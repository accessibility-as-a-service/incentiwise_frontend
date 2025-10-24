/**
 * @file constant.ts
 * @description This file contains constants used across the project. Constants
 * defined here are used to avoid magic numbers and hard-coded values, making
 * the code more maintainable and readable.
 * @author BharatMaliya<https://github.com/BharatMaliya>
 *
 */
import Heart from '@assets/ic-heart-filled.svg';
import Cheer from '@assets/ic-cheer.svg';
import Booke from '@assets/ic-booke.svg';
import Happy from '@assets/ic-happy.svg';
import { Reactions } from '@common/enum';

export const teamRoles = [
    { name: 'Member', id: 'employees' },
    { name: 'Lead', id: 'lead' },
    // { name: "Manager", id: "managers" }
];

export const departmentRoles = [
    { name: 'Lead', id: 'leads' },
    { name: 'Manager', id: 'managers' },
];

export const appreciationThemes = ['#036FE3', '#8553E7', '#008539', '#CC4500'];

export const reactions = [
    {
        id: Reactions.HAPPY,
        name: 'wow',
        Icon: Happy,
        created_at: '2024-10-23T07:59:02.078626Z',
    },
    {
        id: Reactions.CLAP,
        name: 'clap',
        Icon: Cheer,
        created_at: '2024-10-23T07:54:00.365632Z',
    },
    {
        id: Reactions.LOVE,
        name: 'love',
        Icon: Heart,
        created_at: '2024-10-23T07:54:00.363248Z',
    },
    {
        id: Reactions.CHEER,
        name: 'like',
        Icon: Booke,
        created_at: '2024-10-23T07:54:00.359416Z',
    },
];

export const badgeVariant = [
    { name: 'primary', value: '#ceecff' },
    { name: 'positive', value: '#cdf3c6' },
    { name: 'negative', value: '#ffe0e0' },
    { name: 'warning', value: '#fde5c0' },
    { name: 'secondary', value: '#e7ebee' },
    { name: 'featured', value: '#ede3ff' },
];
