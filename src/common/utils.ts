/**
 * @file utils.ts
 * @description This file contains utility functions that are used throughout
 * the project.
 * @author BharatMaliya<https://github.com/BharatMaliya>
 *
 */
import axios, { AxiosResponse } from 'axios';
import { PermissionType } from '@common/enumTypes';
import { ROLE_PERMISSIONS, UserRoles } from '@common/enum';
import { getMonth } from 'date-fns';
import { UUIDType } from '@common/types';

interface AccessList {
    teams: UUIDType[];
    departments: UUIDType[];
    users: UUIDType[];
}

export function handleAxiosError(error: unknown) {
    if (axios.isAxiosError(error)) {
        return new Response(JSON.stringify(error.response?.data || {}), {
            status: error.response?.status || 500,
        });
    } else {
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
        });
    }
}

export const handleAxiosResponse = (response: AxiosResponse) => {
    if (response?.data) {
        return new Response(JSON.stringify(response.data), {
            status: response.status,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    } else {
        return new Response(null, {
            status: response.status,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }
};

export const requestHeader = (request: Request) => {
    try {
        const cookies = request.headers.get('cookie')?.split('; ') ?? [];
        const raw = cookies?.find((el) => el?.includes('access_token='));
        const accessToken = raw?.split('=')[1];
        return {
            target: 'server',
            Authorization: request.headers.get('authorization') ?? `Bearer ${accessToken}`,
            Referer: request.headers.get('Referer') || request.headers.get('referer'),
        };
    } catch (e) {
        return {};
    }
};

export const selectedOptions = <T extends Record<string, any>>(
    data: T[],
    selectedList: string[],
    key: keyof T = 'name',
): string[] => {
    return data.filter((el) => selectedList.includes(el.id)).map((el) => el?.[key]);
};

export const debounce = <T extends (...args: any[]) => void>(func: T, wait?: number): T => {
    let timeout: NodeJS.Timeout | null = null;
    return ((...args: Parameters<T>): void => {
        if (timeout) {
            clearTimeout(timeout);
        }
        timeout = setTimeout(() => func(...args), wait ?? 300);
    }) as T;
};

export const timeAgo = (dateString?: string) => {
    if (!dateString) {
        return '';
    }
    const now = new Date().getTime();
    const inputDate = new Date(dateString).getTime();
    const diffInSeconds = Math.floor((now - inputDate) / 1000);

    // Define time units
    const minute = 60;
    const hour = 60 * minute;
    const day = 24 * hour;

    // Relative time logic
    if (diffInSeconds < 60) {
        return diffInSeconds === 1 ? '1 second ago' : `${diffInSeconds} seconds ago`;
    } else if (diffInSeconds < hour) {
        const minutes = Math.floor(diffInSeconds / minute);
        return minutes === 1 ? '1 minute ago' : `${minutes} minutes ago`;
    } else if (diffInSeconds < day) {
        const hours = Math.floor(diffInSeconds / hour);
        return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    } else {
        const days = Math.floor(diffInSeconds / day);
        return days === 1 ? '1 day ago' : `${days} days ago`;
    }
};

// Format a date like "21st Nov, 2024" if it's more than 12 hours ago
export const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
};

export const formatTime = (dateString: string) => {
    const now: number = new Date().getTime();
    const inputDate: number = new Date(dateString).getTime();
    const diffInSeconds = Math.floor((now - inputDate) / 1000);
    const twelveHoursInSeconds = 12 * 60 * 60;

    // If more than 12 hours ago, show full date
    if (diffInSeconds > twelveHoursInSeconds) {
        return formatDate(dateString);
    }

    // Otherwise, show relative time (e.g., "5 minutes ago")
    return timeAgo(dateString);
};

export const dateFormated = (originalDate: string) => {
    if (!originalDate) return '';
    const date = new Date(originalDate);
    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

export const blendWithWhite = (hexColor: string, percentage: number): string => {
    // Ensure the percentage is between 0 and 100
    if (percentage < 0 || percentage > 100) {
        throw new Error('Percentage must be between 0 and 100');
    }

    // Convert a hex color to an RGB object
    const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
        if (hex.startsWith('#')) hex = hex.slice(1);
        if (hex.length !== 6) throw new Error('Invalid HEX color format');
        return {
            r: parseInt(hex.substring(0, 2), 16),
            g: parseInt(hex.substring(2, 4), 16),
            b: parseInt(hex.substring(4, 6), 16),
        };
    };

    // Convert an RGB object to a hex string
    const rgbToHex = (rgb: { r: number; g: number; b: number }): string => {
        const toHex = (component: number): string => component.toString(16).padStart(2, '0');
        return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
    };

    // Blend two colors by a percentage
    const blend = (
        color1: { r: number; g: number; b: number },
        color2: { r: number; g: number; b: number },
        blendPercentage: number,
    ): { r: number; g: number; b: number } => {
        const ratio = blendPercentage / 100;
        return {
            r: Math.round(color1.r * ratio + color2.r * (1 - ratio)),
            g: Math.round(color1.g * ratio + color2.g * (1 - ratio)),
            b: Math.round(color1.b * ratio + color2.b * (1 - ratio)),
        };
    };

    // Define white color in RGB
    const white = { r: 255, g: 255, b: 255 };

    // Calculate the blended color
    const originalRgb = hexToRgb(hexColor);
    const blendedRgb = blend(originalRgb, white, percentage);

    // Return the blended color as hex
    return rgbToHex(blendedRgb);
};

export const addOrdinalSuffix = (num: number) => {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const remainder = num % 100;

    // Check for special cases (11th, 12th, 13th)
    if (remainder >= 11 && remainder <= 13) {
        return `${num}th`;
    }

    // Determine the correct suffix based on the last digit
    const lastDigit = num % 10;
    const suffix = suffixes[lastDigit] || 'th';

    return `${num}${suffix}`;
};

/**
 * Check if a role has a specific permission
 * @param permission The permission to check
 * @param role The user role
 * @returns Boolean indicating if the role has the permission
 */
export const hasPermission = (
    permission: PermissionType,
    role: string = UserRoles.EMPLOYEE,
): boolean => {
    return ROLE_PERMISSIONS[role]?.includes(permission) || false;
};

/**
 * Get all permissions for a specific role
 * @param role The user role
 * @returns Array of permissions
 */
export const getRolePermissions = (role: string): PermissionType[] => {
    return ROLE_PERMISSIONS[role] || [];
};

export const getErrorMessage = (error: unknown): string | unknown => {
    if (axios.isAxiosError(error)) {
        if (Array.isArray(error.response?.data)) {
            return error.response?.data[0] || 'An error occurred';
        } else if (typeof error.response?.data === 'object') {
            let err: unknown = {};
            if ('message' in error?.response?.data) return error?.response?.data?.message;
            if ('error' in error?.response?.data) return error?.response?.data?.error;
            Object.entries(error?.response?.data ?? {})?.forEach(([key, val]) => {
                err = {
                    ...(err as object),
                    [key]: Array.isArray(val) ? val?.[0] : val,
                };
            });
            return err;
        }

        return error.response?.data?.message || 'An error occurred';
    } else if (error instanceof Error) {
        return error.message;
    } else {
        return 'An unknown error occurred';
    }
};

export const currentQuarter = () => {
    const date = new Date();
    const month = getMonth(date);
    if (month >= 0 && month <= 2) {
        return 1;
    }
    if (month >= 3 && month <= 5) {
        return 2;
    }
    if (month >= 6 && month <= 8) {
        return 3;
    }
    if (month >= 9 && month <= 11) {
        return 4;
    }
    return 1;
};

export const jointNamesFromArray = (array: string[]) => {
    if (array?.length > 1) {
        return array.slice(0, 1).join(', ') + ` and ${array.length - 1}  more`;
    } else if (array?.length === 1) {
        return array?.join(', ');
    } else {
        return 'N/A';
    }
};

export const setFormDataFunction = (
    newAccessList: AccessList,
    checked: boolean,
    depId: string,
    teamId: string,
    empId: string,
    depasTeams: string[],
    sectionName: string,
    teamsMembers: (string | undefined)[],
) => {
    if (checked) {
        if (sectionName === 'department') {
            newAccessList.departments = [...(newAccessList?.departments ?? []), depId];
            newAccessList.teams = newAccessList?.teams?.filter((t) => !depasTeams.includes(t));
            newAccessList.users = newAccessList?.users?.filter((m) => !teamsMembers?.includes(m));
        } else if (sectionName === 'team') {
            const isAllDepTeamIncluded = depasTeams.every((t) =>
                [...(newAccessList?.teams ?? []), teamId].includes(t),
            );
            newAccessList.users = newAccessList?.users?.filter((m) => !teamsMembers?.includes(m));
            if (isAllDepTeamIncluded) {
                newAccessList.departments = [...(newAccessList?.departments ?? []), depId];
                newAccessList.teams = newAccessList?.teams?.filter((t) => !depasTeams.includes(t));
            } else {
                newAccessList.teams = [...(newAccessList?.teams ?? []), teamId];
            }
        } else {
            const isAllTeamMembersInclude = teamsMembers?.every((m) =>
                [...(newAccessList?.users ?? []), empId].includes(m ?? ''),
            );
            if (isAllTeamMembersInclude) {
                const isAllDepTeamIncluded = depasTeams.every((t) =>
                    [...(newAccessList?.teams ?? []), teamId].includes(t),
                );
                if (isAllDepTeamIncluded) {
                    newAccessList.departments = [...(newAccessList?.departments ?? []), depId];
                    newAccessList.teams = newAccessList?.teams?.filter(
                        (t) => !depasTeams.includes(t),
                    );
                    newAccessList.users = newAccessList?.users?.filter(
                        (m) => !teamsMembers?.includes(m ?? ''),
                    );
                } else {
                    newAccessList.teams = [...(newAccessList?.teams ?? []), teamId];
                    newAccessList.users = teamsMembers?.filter(
                        (m) => !teamsMembers?.includes(m),
                    ) as string[];
                }
            } else {
                newAccessList.users = [...(newAccessList?.users ?? []), empId];
            }
        }
    } else {
        if (sectionName === 'department') {
            newAccessList.departments = newAccessList?.departments?.filter((d) => d !== depId);
        } else if (sectionName === 'team') {
            const isTeamIdInTeams = newAccessList?.teams?.includes(teamId);
            if (isTeamIdInTeams) {
                newAccessList.teams = newAccessList?.teams?.filter((t) => t !== teamId);
            } else {
                newAccessList.departments = newAccessList?.departments?.filter((d) => d !== depId);
                newAccessList.teams = [
                    ...(newAccessList?.teams ?? []),
                    ...depasTeams.filter((el) => el !== teamId),
                ];
            }
        } else {
            const isDepartmentInDept = newAccessList?.departments?.includes(depId);
            const isTeamInTeam = newAccessList?.teams?.includes(teamId);
            // const isMembersInMem = newAccessList.employees
            if (isDepartmentInDept) {
                newAccessList.departments = newAccessList?.departments?.filter((d) => d !== depId);
                newAccessList.teams = depasTeams?.filter((t) => t !== teamId);
                newAccessList.users = teamsMembers?.filter((m) => m && m !== empId) as string[];
            } else if (isTeamInTeam) {
                newAccessList.teams = newAccessList?.teams?.filter((t) => t !== teamId);
                newAccessList.users = teamsMembers?.filter((m) => m !== empId) as string[];
            } else {
                newAccessList.users = newAccessList?.users?.filter((m) => m !== empId) ?? [];
            }
        }
    }
    return newAccessList;
};

export const isValidPassword = (password: string) =>
    /[A-Za-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password) &&
    password.length >= 8;

export function extractNextPage(next: string | undefined): number | null {
    if (!next) return null;
    const url = new URL(next);
    const page = url.searchParams.get('page');
    return page ? Number(page) : null;
}
