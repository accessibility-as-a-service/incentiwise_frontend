import { UUIDType } from '@common/types';
import { Department, Team } from '@common/types/apiDataTypes';

export interface JobTitlePayload {
    id: string;
    employee_count: number;
    name: string;
}

export interface EmployeePayload {
    first_name: string;
    last_name: string;
    email: string;
    status: 'created' | 'active' | 'inactive';
    date_of_joining: string;
    profile: {
        phone_number: string;
    };
    emp_id: string;
    job_titles: UUIDType[];
    teams_list: UUIDType[];
    departments_list: UUIDType[];
    manager: UUIDType;
}

export interface TeamPayload {
    name: string;
    description: string;
    is_active: boolean;
    team_leads: UUIDType[];
    department: UUIDType;
    members: string[];
}

export interface BadgePayload {
    id?: UUIDType;
    name: string;
    description: string;
    is_active: boolean;
    points: number;
    badge_photo: File | string;
    badge_type: 'common' | 'rare' | 'epic' | 'legendary';
    sender_access_list: {
        teams: UUIDType[];
        departments: UUIDType[];
        users: UUIDType[];
    };
    receiver_access_list: {
        teams: UUIDType[];
        departments: UUIDType[];
        users: UUIDType[];
    };
    remove_sender_access_list?: {
        teams: UUIDType[];
        departments: UUIDType[];
        users: UUIDType[];
    };
    remove_receiver_access_list?: {
        teams: UUIDType[];
        departments: UUIDType[];
        users: UUIDType[];
    };
    s3key: string;
    url: string;
    send_access_all: boolean;
    receive_access_all: boolean;
    send_limit: number;
    badge_level: string;
    send_period: string;
    org_values: UUIDType[];
}

export interface RewardPayload {
    name: string;
    description: string;
    is_active: boolean;
    points: number;
    file: File;
    theme: string;
}

export interface DepartmentPayload {
    id: string;
    name: string;
    description: string;
    is_active: boolean;
    lead_ids: UUIDType[];
    // managers: UUIDType[];
    team_ids: UUIDType[];
}

export interface AppreciationPayload {
    recipients: UUIDType[];
    text: string;
    theme: string;
    values: string[];
    badge?: UUIDType;
    points?: number;
    pinned?: boolean;
    media: File[];
}

export interface AdminPayload {
    id?: string;
    departments?: Department[];
    is_active?: boolean;
    manage_budget?: boolean;
    manage_catalogue?: boolean;
    manage_people?: boolean;
    organization?: UUIDType;
    send_rewards?: boolean;
    teams?: Team[];
    user?: UUIDType;
    user_details?: {
        email: string;
        id: string;
        name: string;
    };
    view_analytics?: boolean;
}

export interface AdminPostPayload {
    departments?: UUIDType[];
    is_active?: boolean;
    manage_budget?: boolean;
    manage_catalogue?: boolean;
    manage_people?: boolean;
    organization?: UUIDType;
    send_rewards?: boolean;
    teams?: UUIDType[];
    user?: UUIDType;
    user_details?: {
        email?: string;
        id?: string;
        name?: string;
    };
    view_analytics?: boolean;
}

export interface ValuePayload {
    name: string;
    description: string | null;
    points: number;
    id: UUIDType;
    color: string;
}

export interface OrgSettingsPayload {
    name: string;
    slug: string;
    description: string;
    logo: string | null | File;
    website: string;
    owner: string;
    is_active: boolean;
    enable_points: boolean;
    enable_rewards: boolean;
    enable_badges: boolean;
    budget_bound: boolean;
    minimum_points_required: number;
    minimum_employment_duration: number;
    redemption_period_duration: number;
    restrict_reward_redemption: string[];
    image_gallery: string;
    theme: {
        primary_color: string;
        secondary_color: string;
    };
    login_page_banner: string | null | File;
}

export interface PlaceOrderPayload {
    product_id: number;
    denomination: number;
    quantity: number;
    phone_number?: string;
    id?: string;
    name?: string;
}
