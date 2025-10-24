/**
 * @file enum.ts
 * @description This file contains enumerations used throughout the project.
 * @author BharatMaliya<https://github.com/BharatMaliya>
 *
 */
import { PagesTypes, PermissionType } from '@common/enumTypes';

export abstract class EnumBase<T extends object> {
    static getList<T extends object>(this: T): Array<{ name: keyof T; id: T[keyof T] }> {
        const keys = Object.keys(this) as Array<keyof T>;
        return keys.map((key) => ({ name: key, id: this[key] }));
    }

    static getKeys<T extends object>(this: T): Array<keyof T> {
        return Object.keys(this) as Array<keyof T>;
    }

    static getValues<T extends object>(this: T): Array<T[keyof T]> {
        return Object.values(this) as Array<T[keyof T]>;
    }
}

export class SnackbarStatus extends EnumBase<typeof SnackbarStatus> {
    static SUCCESS = 'success';
    static ERROR = 'error';
    static WARNING = 'warning';
    static INFO = 'info';
}

export class NavListPages extends EnumBase<typeof SnackbarStatus> {
    // static OVERVIEW = 0;
    static FEED = 1;
    static REWARDS = 2;
    static ORGANISATION = 4;
    static CULTURE = 3;
    static LEADERBOARDS = 5;
    static NEW_LEADERBOARDS = 6;
    static SETTING = 7;
    static RESET_PASSWORD = 8;
    static LOGOUT = 9;
    static CATALOG = 10;
    static CART = 11;
    static ORDERS = 12;

    static getKey(value: PagesTypes): string {
        if (value === 0) return '/';
        return (
            Object.entries(NavListPages).find(([_, val]) => val === value)?.[0] ?? '/'
        ).toLowerCase();
    }
}

export class Popups {
    static MEMBERS = 'members';
    static ADMIN = 'admin';
    static ROLES = 'roles';
    static TEAMS = 'teams';
    static DEPARTMENT = 'department';
    static LEVEL = 'level';
    static IMPORT_CSV = 'importCSV';
    static CREATE_BADGE = 'createBadge';
    static CREATE_REWARD = 'createReward';
    static EDIT_BADGE = 'editBadge';
    static EDIT_REWARD = 'editReward';
}

export class EndPoints {
    static ROOT = '/';

    static LOGIN = '/auth/token';
    static LOGIN_BANNER = '/auth/login/banner';
    static FORGOT_PASSWORD = '/auth/forgot-password';

    // static LOGIN = "/token";
    static PEOPLE_DEPARTMENTS = '/people/departments';
    static PEOPLE_EMPLOYEES_ME = '/people/employees/me';
    static PEOPLE_EMPLOYEES_ME_BADGES = '/people/employees/me/badges-overview';
    static PEOPLE_EMPLOYEES_ME_POINTS = '/people/employees/me/points';
    static PEOPLE_EMPLOYEES = '/people/employees';
    static PEOPLE_SEARCH_USERS = '/feed/appreciations/user';
    static PEOPLE_TITLE = '/people/job-titles';
    static PEOPLE_TEAMS = '/people/teams';
    static PEOPLE_ADMIN = '/people/admin';
    static ME = '/me';
    static ME_BADGES = '/me/badge-overviews';
    static ME_PROFILE_UPDATE = '/people/employees/me';
    static FEED_APPRECIATIONS = '/feed/appreciations';
    static FEED_LEADERBOARDS = '/feed/leaderboard';
    static FEED_ORG_VALUES = '/feed/org-values';
    static PEOPLE_BULK_IMPORT = '/people/bulk-import';
    static APPROVE_BULK_USER = '/people/bulk-import/approve-bulk-user';
    static APPROVE_ALL_BULK_USER = '/people/bulk-import/approve-all-bulk-user';
    static BULK_IMPORTS_LOGS = '/people/bulk-import/bulk-user-logs';
    static MARK_UNMARK_TEAM_LEAD = '/people/teams/mark-unmark-team-lead';
    static FEED_APPRECIATIONS_REACTION_USERS = '/feed/appreciations/reactions';

    static NEW_FEED_APPRECIATIONS_REACT = '/feed/appreciations/react';
    static REACTION = 'org/reaction-types';

    static REWARDS_BADGE_BY_TYPE = '/rewards/badges/by-type';
    static BADGES_STATS = '/rewards/badges/stats';
    static BADGES = '/rewards/badges';
    static REWARDS_TRANSACTIONS = '/rewards/transactions';
    static REWARDS_TRANSACTIONS_ME = '/rewards/transactions/me';
    static BADGES_IMAGES = '/rewards/badges/images';
    static EMPLOYEE_BADGE_OVERVIEW = '/people/employees/badge-overview';

    static CULTURE_TEAM_BUDGET_REQUEST = 'culture/overview/team-budget-request';
    static CULTURE_TEAM_BUDGET_APPROVE = 'culture/overview/team-budget-approve';
    static CULTURE_DEPARTMENT_BUDGET_REQUEST = 'culture/overview/department-budget-request';
    static CULTURE_ALL_BUDGET_REQUEST = 'culture/overview/all-budget-request';
    static CULTURE_ALL_BUDGET_TRANSACTIONS = 'culture/budget-transactions';
    static CULTURE_BUDGET = 'culture/budget';

    static SETTING = '/settings';
    static SETTING_BANNER = '/settings/banner';

    static PIN = 'feed/appreciations/pin';
    static UNPIN = 'feed/appreciations/unpin';

    static NOTIFICATIONS = '/notifications';

    static FEED_EVENTS = 'feed/events';

    // Rewards
    static REWARDS_VOUCHERS = 'rewards/vouchers';
    static PLACE_ORDER = '/rewards/vouchers/place-order';
    static ADD_TO_CART = '/rewards/vouchers/add-to-cart';
    static YOUR_ORDERS = '/market-place/orders';
}

export class BeEndPoints {
    static ROOT = '/';

    // Auth
    static LOGIN = '/auth/token';
    static LOGIN_BANNER = '/settings/login-page-banner/'; // static LOGIN = "/token";
    static REFRESH_TOKEN = '/auth/token/refresh';
    static ME = '/me';
    static REWARDS_TRANSACTIONS_ME = '/appreciations/transactions/me';
    // Feed Page Appreciation
    static FEED_APPRECIATIONS = '/appreciations/details';
    static FEED_ORG_VALUES = '/appreciations/values';
    static REWARDS_TRANSACTIONS = '/appreciations/transactions';
    static REACTION = 'appreciations/reaction-types';
    static FEED_APPRECIATIONS_REACTION_USERS = '/appreciations';
    static PIN = '/pin';
    static UNPIN = '/unpin';
    static APPRECIATIONS_COMMENT = '/appreciations';
    static USER_TRANSACTION = '/appreciations/users';
    static FEED_BIRTHDAY = '/organizations/birthdays';
    static FEED_WORK_ANNIVERSARY = '/organizations/work-anniversaries';

    // Badges
    static BADGES = '/badges';
    static BADGES_STATS = '/badges/stats';

    // Leaderboard
    static LEADERBOARD = '/organizations/leaderboard';

    // Organizations
    static PEOPLE_DEPARTMENTS = '/departments/info';
    static PEOPLE_EMPLOYEES = '/organizations/users';
    static PEOPLE_TEAMS = '/teams';
    static MARK_UNMARK_TEAM_LEAD = '/teams/mark-unmark-team-lead';
    static PEOPLE_TITLE = '/departments/job-titles';
    static BULK_IMPORTS_LOGS = '/employees/csv-logs';
    static BULK_USER_IMPORT = '/employees/bulk-users-import';
    static APPROVE_BULK_USER = '/employees/users-approval';
    static APPROVE_ALL_BULK_USER = '/employees/approve-all-users';
    static EMPLOYEE_BADGE_OVERVIEW = '/badges/overview';

    // Rewards
    static REWARDS_VOUCHERS = '/rewards/vouchers';
    static PLACE_ORDER = '/rewards/purchase-voucher';
    static ADD_TO_CART = '/rewards/cart';
    static ORDER_HISTORY = '/rewards/redemptions/';
    // Setting
    static SETTING = '/settings';
    static SETTING_BANNER = '/settings/images';

    // Notification
    static NOTIFICATIONS = '/notifications/actions';
    static NOTIFICATIONS_UNREAD_COUNT = '/notifications/actions/unread-count';

    // Reset Password
    static CHANGE_PASSWORD = '/change-password';
    static FORGOT_PASSWORD = '/forgot-password';

    // static LOGIN = "/token"; Done
    // static REFRESH_TOKEN = '/auth/token/refresh'; Done
    // static PEOPLE_DEPARTMENTS = '/org/departments'; Done
    // static PEOPLE_EMPLOYEES_ME = '/people/employees/me' Done;
    // static PEOPLE_EMPLOYEES_ME_BADGES = '/people/employees/me/badges-overview' Done;
    // static PEOPLE_EMPLOYEES_ME_POINTS = '/people/employees/me/points' Done;
    // static PEOPLE_EMPLOYEES = '/org/users'; Done
    // static PEOPLE_TITLE = '/org/job-titles'; Done
    // static PEOPLE_TEAMS = '/org/teams'; Done
    static PEOPLE_TEAMS_EMPLOYEES = '/people/teams/employees';
    static PEOPLE_ADMIN = '/org/roles';
    // static FEED_APPRECIATIONS = '/org/appreciations'; Done
    // static FEED_LEADERBOARDS = '/org/leaderboard'; Done
    // static FEED_ORG_VALUES = '/org/org-values'; Done
    // static BULK_USER_IMPORT = '/org/bulk-users-import'; Done
    // static APPROVE_BULK_USER = '/org/approve-bulk-users'; Done
    // static APPROVE_ALL_BULK_USER = '/org/approve-all-users'; Done
    // static BULK_IMPORTS_LOGS = '/org/csv-logs'; Done
    // static FEED_APPRECIATIONS_REACTION_USERS = '/org/appreciations' Done;
    //
    static REWARDS_BADGE_BY_TYPE = '/rewards/badges/by-type';
    // static BADGES_STATS = '/rewards/badges/stats'; Done
    // static BADGES = '/org/badges'; Done
    // static REWARDS_TRANSACTIONS = '/org/transactions'; Done
    // static REWARDS_TRANSACTIONS_ME = '/org/transactions/me';
    static BADGES_IMAGES = '/rewards/badges/images';
    // static EMPLOYEE_BADGE_OVERVIEW = '/org/badge-overview' Done;
    //
    static CULTURE_TEAM_BUDGET_REQUEST = 'org/team-budget-request';
    static CULTURE_TEAM_BUDGET_APPROVE = 'org/team-budget-approve';
    static CULTURE_TEAM_BUDGET_APPROVE_ALL = 'org/approve-all-requests';
    static CULTURE_DEPARTMENT_BUDGET_REQUEST = 'org/department-budget-request';
    static CULTURE_ALL_BUDGET_REQUEST = 'org/department-budget-approve';
    static CULTURE_ALL_BUDGET_TRANSACTIONS = 'org/budget-transactions';
    static CULTURE_BUDGET = 'org/budget-allocations';
    // static CULTURE_TEAM_BUDGET_APPROVE = 'org/team-budget-approve';
    //
    // static SETTING = '/org/org-settings'; Done
    // static SETTING_BANNER = '/org/settings/images'; Done
    // static PIN = '/pin' done;
    // static UNPIN = '/unpin' done;
    //
    // static NOTIFICATIONS = '/notifications'; Done
    // static NOTIFICATIONS_UNREAD_COUNT = '/notifications/unread-count'; Done
    // static CHANGE_PASSWORD = '/change-password/' Done;
    static COMMENT_LIKE = '/appreciations/comments';
}

export class Status {
    static INVITED = 'invited';
    static ACTIVE = 'active';
    static INACTIVE = 'inactive';
}

export class Pages {
    static ROOT = '/';
    static LOGIN = '/login';
    static FORGOT_PASSWORD = '/forgot-password';
    static FORGOT_PASSWORD_CONFIRMATION = '/forgot-password/forgot-password-confirmation';
    static RESET_PASSWORD = '/reset-password';
    static SIGNUP = '/signup';
    static FEED = '/feed';
    static LEADERBOARDS = '/leaderboards';
    static NEW_LEADERBOARDS = '/new-leaderboard';

    static REWARDS_OVERVIEW = '/rewards/overview';
    static REWARDS_CATALOG = '/rewards/catalog';
    static REWARDS_BADGES = '/rewards/badges';
    static YOUR_REWARDS = '/rewards/overview/your-rewards';
    static AVAILABLE_REWARDS = '/rewards/overview/available-rewards';
    static REWARDS_TRANSACTIONS = '/rewards/transactions';

    static MARKET_PLACE = '/market-place/product';
    static CART = '/cart';
    static YOUR_ORDER = '/market-place/orders';

    static ORGANISATION_PEOPLE = '/organisation/people';
    static ORGANISATION_TEAMS = '/organisation/teams';
    static ORGANISATION_DEPARTMENTS = '/organisation/departments';
    static ORGANISATION_ADMINS = '/organisation/admins';
    static ORGANISATION_IMPORTS = '/organisation/imports';

    static CULTURE_OVERVIEW = '/culture/overview';
    static CULTURE_BUDGET = '/culture/budget';
    static CULTURE_TRANSACTIONS = '/culture/transactions';
    static CULTURE_VAULT = '/culture/vault';
    static CULTURE_RECEIVED_REQUEST = '/culture/received-request';
    static CULTURE_SUBMITTED_REQUEST = '/culture/submitted-request';
    static CULTURE_CREATE_TEAM_REQUEST = '/culture/create-team-request';

    static SETTINGS = '/settings';
    static NOTIFICATIONS = '/notifications';
    static PROFILE = '/profile';
}

export class Appreciations extends EnumBase<typeof Appreciations> {
    static POINTS = 'enable_points';
    static REWARDS = 'enable_rewards';
    static BADGES = 'enable_badges';
}

export class Reactions {
    static LOVE = 'love';
    static HAPPY = 'happy';
    static CLAP = 'clap';
    static CHEER = 'cheerful';
}

export class UserRoles {
    static EMPLOYEE = 'employee';
    static ADMIN = 'admin';
    static DEPARTMENT_LEAD = 'department-lead';
    static TEAM_LEAD = 'team-lead';
}

export class Permissions {
    static SEND_APPRECIATION = 'send_appreciation';
    static VIEW_REWARDS_NAVIGATION = 'view_rewards_navigation';
    static ORG_SETTINGS = 'organisation_settings';
    static VIEW_VALUES = 'view_values';
    static VIEW_DEPARTMENT_LEAD_CULTURE = 'view_department_lead_culture';
    static VIEW_ADMIN_CULTURE = 'view_admin_culture';
    static PIN_UNPIN_APPRECIATION = 'pin_unpin_appreciation';

    //page permissions
    static VIEW_FEED_PAGE = Pages.FEED;
    static VIEW_LEADERBOARD_PAGE = Pages.LEADERBOARDS;
    static VIEW_NEW_LEADERBOARD_PAGE = Pages.NEW_LEADERBOARDS;
    static VIEW_REWARDS_PAGE = Pages.REWARDS_OVERVIEW;
    static VIEW_CULTURE_PAGE = Pages.CULTURE_OVERVIEW;
    static VIEW_ORGANISATION_PAGE = Pages.ORGANISATION_PEOPLE;
    static VIEW_SETTING_PAGE = Pages.SETTINGS;
    static VIEW_RESET_PASSWORD = Pages.RESET_PASSWORD;
    static VIEW_CATALOG = Pages.MARKET_PLACE;
    static VIEW_CART = Pages.CART;
    static VIEW_YOUR_ORDER = Pages.YOUR_ORDER;
}

export const ROLE_PERMISSIONS: Record<string, PermissionType[]> = {
    [UserRoles.EMPLOYEE]: [
        Permissions.VIEW_FEED_PAGE,
        Permissions.SEND_APPRECIATION,

        //page permissions
        Permissions.VIEW_LEADERBOARD_PAGE,
        Permissions.VIEW_REWARDS_PAGE,
        Permissions.VIEW_NEW_LEADERBOARD_PAGE,
        Permissions.VIEW_RESET_PASSWORD,
        Permissions.VIEW_CATALOG,
        Permissions.VIEW_CART,
        Permissions.VIEW_YOUR_ORDER,
    ],
    [UserRoles.TEAM_LEAD]: [
        Permissions.SEND_APPRECIATION,
        Permissions.VIEW_REWARDS_NAVIGATION,

        //page permissions
        Permissions.VIEW_FEED_PAGE,
        Permissions.VIEW_REWARDS_PAGE,
        Permissions.VIEW_LEADERBOARD_PAGE,
        Permissions.VIEW_CULTURE_PAGE,
        Permissions.PIN_UNPIN_APPRECIATION,
        Permissions.VIEW_NEW_LEADERBOARD_PAGE,
        Permissions.VIEW_RESET_PASSWORD,
        Permissions.VIEW_CATALOG,
        Permissions.VIEW_CART,
        Permissions.VIEW_YOUR_ORDER,
    ],
    [UserRoles.DEPARTMENT_LEAD]: [
        Permissions.SEND_APPRECIATION,
        Permissions.VIEW_REWARDS_NAVIGATION,
        Permissions.VIEW_VALUES,

        //page permissions
        Permissions.VIEW_FEED_PAGE,
        Permissions.VIEW_REWARDS_PAGE,
        Permissions.VIEW_LEADERBOARD_PAGE,
        Permissions.VIEW_CULTURE_PAGE,
        Permissions.VIEW_DEPARTMENT_LEAD_CULTURE,
        Permissions.PIN_UNPIN_APPRECIATION,
        Permissions.VIEW_NEW_LEADERBOARD_PAGE,
        Permissions.VIEW_RESET_PASSWORD,
        Permissions.VIEW_CATALOG,
        Permissions.VIEW_CART,
        Permissions.VIEW_YOUR_ORDER,
    ],
    [UserRoles.ADMIN]: [
        Permissions.SEND_APPRECIATION,
        Permissions.VIEW_REWARDS_NAVIGATION,
        Permissions.ORG_SETTINGS,
        Permissions.VIEW_VALUES,

        //page permissions
        Permissions.VIEW_FEED_PAGE,
        Permissions.VIEW_REWARDS_PAGE,
        Permissions.VIEW_CULTURE_PAGE,
        Permissions.VIEW_LEADERBOARD_PAGE,
        Permissions.VIEW_ORGANISATION_PAGE,
        Permissions.VIEW_ADMIN_CULTURE,
        Permissions.PIN_UNPIN_APPRECIATION,
        Permissions.VIEW_NEW_LEADERBOARD_PAGE,
        Permissions.VIEW_SETTING_PAGE,
        Permissions.VIEW_RESET_PASSWORD,
        Permissions.VIEW_CATALOG,
        Permissions.VIEW_CART,
        Permissions.VIEW_YOUR_ORDER,
    ],
};

export class QUARTER {
    static Q1 = 1;
    static Q2 = 2;
    static Q3 = 3;
    static Q4 = 4;
}

export const NOTIFICATION_TYPE = {
    APPRECIATION: 'appreciation',
    NEW_MEMBER_ADDED: 'new_member_added',
    LOW_BUDGET: 'low_budget',
    BUDGET_REQUEST: 'budget_request',
    BUDGET_ACTION: 'budget_action',
    REMINDER: 'reminder',
    ANNOUNCEMENT: 'announcement',
    OTHER: 'other',
    BADGE_PERMISSION: 'badge_permission',
};

export const VoucherCategoryCode = {
    APPAREL_FASHION_ACCESSORIES: 'apparel_fashion_accessories',
    AUTOMOBILE: 'automobile',
    BABY_KIDS: 'baby_kids',
    BEAUTY_HEALTH_WELLNESS: 'beauty_health_wellness',
    BOOKS_MAGAZINES_SUBSCRIPTIONS: 'books_magazines_subscriptions',
    CANVAS_CATEGORY: 'canvascategory',
    CASH_CARDS: 'cash_cards',
    CAT1: 'cat1',
    CAT2: 'cat2',
    CHARITY: 'charity',
    DEALS_SUBSCRIPTIONS: 'deals_subscriptions',
    E_LEARNING: 'e_learning',
    ECOMMERCE: 'ecommerce',
    ELECTRONICS: 'electronics',
    EXPERIENCES_TEST: 'experiences_test',
    FEB27: 'feb27',
    FEB271: 'feb271',
    FINANCIAL_SERVICES: 'financial_services',
    FINTECH: 'fintech',
    GROCERY_AND_RETAIL: 'grocery_and_retail',
    HEALTH_AND_WELLNESS: 'health_and_wellness',
    HOME_LIVING: 'home_living',
    IN_HOUSE_BENEFITS: 'in_house_benefits',
    INSURANCE: 'insurance',
    JEWELRY_LIFESTYLE: 'jewelry_lifestyle',
    LEARNING: 'learning',
    LISTS_OF_COMMON_CATEGORY: 'lists_of_common_category',
    MOBILE_RECHARGES: 'mobile_recharges',
    MUSIC_MOVIES_AND_ENTERTAINMENT: 'music_movies_and_entertainment',
    NEWCAT: 'newcat',
    NEWCTY: 'newcty',
    NEWS: 'news',
    ONLINE_GIFTS: 'online_gifts',
    PAPERS_AND_BOOKS: 'papers_and_books',
    PHILANTHROPY: 'philanthropy',
    PREPAID_CARDS: 'prepaid_cards',
    QUICK_COMMERCE: 'quick_commerce',
    RESTAURANTS_FOODS_AND_DRINKS: 'restaurants_foods_and_drinks',
    SOFTWARE_AND_LICENSING: 'software_and_licensing',
    SPORTS_AND_FITNESS: 'sports_and_fitness',
    TRAVEL_AND_TOURISM: 'travel_and_tourism',
    WHITELIST_PRODUCTION: 'whitelist_production',
} as const;

export const ProductCategoryCode = {
    ADVENTURE: 'adventure',
    EDU_TOURS: 'edu_tours',
    GOURMET: 'gourmet',
    HEALTH_AND_WELLNESS: 'health_and_wellness',
    HOBBIES_AND_ACTIVITIES: 'hobbies_and_activities',
    TOURS_AND_GETAWAYS: 'tours_and_getaways',
} as const;
