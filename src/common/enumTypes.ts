/**
 * This file declares TypeScript types for various enum classes used in the project.
 *
 * The types are derived from the static values of the enum classes defined in the project,
 * ensuring type safety and consistency across the application. This file provides a central
 * location for type definitions, making it easier to manage and update enum values.
 *
 * @file TypeScript types for enum classes.
 * @version 1.0.0
 * @date 2024-08-17
 * @author BharatMaliya<https://github.com/BharatMaliya>
 */
import {
    Appreciations,
    NavListPages,
    Permissions,
    Popups,
    SnackbarStatus,
    Status,
    UserRoles,
} from '@common/enum';

export type SnackbarStatusTypes = (typeof SnackbarStatus)[keyof typeof SnackbarStatus];

export type PagesTypes = (typeof NavListPages)[keyof typeof NavListPages];

export type PeoplePopupsTypes = (typeof Popups)[keyof typeof Popups];

export type StatusType = (typeof Status)[keyof typeof Status];

export type AppreciationsTypes = (typeof Appreciations)[keyof typeof Appreciations];

export type UserRoleType = (typeof UserRoles)[keyof typeof UserRoles];

export type PermissionType = (typeof Permissions)[keyof typeof Permissions];
