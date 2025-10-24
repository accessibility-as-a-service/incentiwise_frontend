import { DateString, UUIDType } from '@common/types';
import { StatusType } from '@common/enumTypes';
import { JobTitlePayload, ValuePayload } from '@common/types/apiPayloadTypes';
import Notification from '@components/Notification';

interface EmployeeProfile {
    id: UUIDType;
    bio: string;
    phone_number: string;
    properties: Record<string, string>;
    profile_pic_url: string | null;
}

export interface User {
    id: UUIDType;
    name: string;
    first_name: string;
    last_name: string;
    email: string;
    profile: EmployeeProfile;
    created_at: DateString;
    profile_image: string;
    phone_number: string;
    status?: string;
    job_titles: string[];
    departments: string[];
    teams: string[];
}

export interface JobTitle {
    name: string;
    employee_count: number;
    id: UUIDType;
}

export interface EmployeePoints {
    current_position_in_dept: number;
    points: number;
    points_earned_last_week: number;
    percentage_change: number;
    points_earned_current_week?: {
        points: 0;
        percent_change: 0;
    };
    total_points_earned?: 0;
    total_points_redeemed?: {
        points: 0;
        percent_change: 0;
    };
}

export interface Employee_Old {
    id: string;
    emp_id: string;
    status: StatusType;
    date_of_joining: DateString;
    user: User;
    manager: UUIDType | null;
    department: Department[] | null;
    job_titles: JobTitle[];
    teams: Team[];
    created_at: DateString;
    points: number | EmployeePoints;
    is_deleted: boolean;
    is_lead: boolean;
}

export interface EmployeeResponse_old {
    next: string;
    previous: string;
    results: Employee[];
}

export interface EmployeeProfileResponse {
    id: UUIDType;
    emp_id: string;
    status: StatusType;
    date_of_joining: DateString;
    user: User;
    department_list: Department[] | null;
    job_titles_list: JobTitle[];
    teams_list: Team[];
    points: EmployeePoints;
    owned_badges: {
        id: string;
        name: string;
        badge_type: string;
        url: string;
        count: number;
    }[];
    position: number;
    total_badges_earned: number;
    created_at: DateString;
}

export type Role = JobTitlePayload;

export interface RoleResponse {
    next: string;
    previous: string;
    results: Role[];
}

export interface Team_old {
    id: UUIDType;
    name: string;
    description: string;
    is_active: boolean;
    leads: UUIDType[];
    managers: UUIDType[];
    departments: Department[];
}

export interface TeamResponse {
    next: string;
    previous: string;
    results: Team[];
}

export interface Department_old {
    id: UUIDType;
    name: string;
    description: string;
    is_active: boolean;
    employee_count: number;
    leads: {
        id: UUIDType;
        emp_id: string;
        user: User;
    }[];
    managers: {
        id: UUIDType;
        emp_id: string;
        user: UUIDType;
    }[];
    teams: {
        id: UUIDType;
        name: string;
        description: string;
        is_active: boolean;
        employee_count: number;
        designations: string[];
        total_points_earned: number;
    }[];
    stats: OrgStatsTypes;
    lead_by: string[];
}

export interface DepartmentResponse {
    next: string;
    previous: string;
    results: Department[];
}

export interface BadgesImagesResponse {
    count: number;
    next: null;
    previous: null;
    results: [{ key: string; url: string }];
}

export type OrgValue = ValuePayload;

export interface OrgValueResponse {
    next: string | null;
    previous: string | null;
    results: ValuePayload[];
}

export interface AppreciationPost {
    id: UUIDType;
    sender: Employee;
    recipients: Employee[];
    text: string;
    theme: string;
    values: OrgValue[];
    pinned: boolean;
    points?: number;
    comments_count: number;
    reacted_users: {
        id: UUIDType;
        name: string;
        profile_image: string;
    }[];
    reactions: {
        count: number;
        reaction_type_id: string;
        reaction_type: string;
        icon: string;
    }[];
    reactions_count: number;
    created_at: string;
    appreciation_reward: {
        id: UUIDType;
        badge: {
            badge_photo: string;
            badge_type: string;
            id: string;
            name: string;
        };
        points: number;
        coupon: null | UUIDType;
    };

    your_reaction: {
        reaction_type_id: UUIDType;
        reaction_type: string;
        icon: string;
    };
    media: { id: string; file: string }[];
}

export interface FeedResponse {
    count: string;
    next: string | null;
    previous: string | null;
    results: AppreciationPost[];
}

export interface Badge {
    id: UUIDType;
    name: string;
    badge_type: 'legendary' | 'rare' | 'common' | 'epic';
    description: string;
    points: number;
    url: string;
    created_by: { id: string; name: string };
    badge_photo: string;
    count: number;
    sender_access_list: {
        departments: { id: string; name: string }[];
        teams: { id: string; name: string }[];
        users: { id: string; name: string }[];
    };
    receiver_access_list: {
        departments: { id: string; name: string }[];
        teams: { id: string; name: string }[];
        users: { id: string; name: string }[];
    };
    created_at: DateString;
    total_owners: number;
    owners_percent_change: number;
    total_awarded: number;
    percent_change: number;
    this_quarter_count: number;
    send_access_all: boolean;
    receive_access_all: boolean;
    send_limit: number;
    send_period: string;
    badge_level: string;
    //below two property added to just fix build error need to verify
    total_distribution_count?: number;
    quarter_stats?: {
        distribution_count: number;
        distribution_percent_change: number;
        points_spent: number;
    };
    owned_badges: MeBadge[];
    org_values: { id: UUIDType; name: string }[];
}

export interface BadgeDetail {
    id: UUIDType;
    name: string;
    badge_type: 'legendary' | 'rare' | 'common' | 'epic';
    description: string;
    points: number;
    created_by: { id: string; name: string };
    badge_photo: string;
    sender_access_list: {
        departments: UUIDType[];
        teams: UUIDType[];
        users: UUIDType[];
    };
    receiver_access_list: {
        departments: UUIDType[];
        teams: UUIDType[];
        users: UUIDType[];
    };
    total_awarded: number;
    quarter_stats: {
        distribution_count: number;
        distribution_percent_change: number;
        points_spent: number;
    };
    url: string;
    created_at: DateString;
    this_quarter_count: number;
    percent_change: number;
    send_access_all: boolean;
    receive_access_all: boolean;
    send_limit: number;
    send_period: string;
    badge_level: string;
    org_values: { id: UUIDType; name: string }[];
}

export interface BadgeResponse {
    next: string | null;
    previous: string | null;
    results: Badge[];
}

export interface BadgeOverview {
    total_badges_earned: number;
    total_points: number;
    badges: Badge[];
}

export interface BadgeOverviewResponse {
    next: string | null;
    previous: string | null;
    results: BadgeOverview;
}

export interface LeaderBoardRes {
    id: UUIDType;
    name: string;
    total_badges_owned?: number;
    departments: { id: UUIDType; name: string };
    job_title: string;
    teams: { id: UUIDType; name: string };
    total_badges_received?: number;
    position: string;
    rank: number;
    badge_count?: number;
    total_points: number;
    profile_image: string;
    badges: [
        {
            name: string;
            count: number;
            badge_photo: string;
        },
    ];
    prev_rank: number;
}

export interface BadgesStatsRes {
    total_badges_given: {
        count: number;
        percent_change: number;
    };
    badges_given_this_week: {
        count: number;
        percent_change: number;
    };
}

export interface BadgesByTypeRes {
    id: UUIDType;
    name: string;
    badge_type: string;
    description: string;
    points: number;
    created_by: UUIDType;
    url: string;
    access_list: {
        departments: UUIDType[];
    };
    created_at: DateString;
    count: number;
}

export interface MeBadge {
    id: UUIDType;
    name: string;
    badge_type: 'legendary' | 'rare' | 'common' | 'epic';
    points: number;
    owned_badges: string;
    badges_count: string;
}

export interface MeApiRes {
    id: UUIDType;
    emp_id: string;
    status: string;
    date_of_joining: DateString | null;
    user: User;
    first_name: string;
    manager: UUIDType | null;
    department: Department[];
    total_points: number;
    job_titles: {
        id: UUIDType;
        name: string;
        employee_count: number;
    }[];
    teams: Team[];
    points: {
        points: number;
        percentage_change: number;
        points_earned_last_week: number;
        current_position_in_dept?: number;
    };
    profile: {
        bio: string;
        date_joined: string;
        phone_number: string;
        send_badges_access: { id: string; name: string }[];
        receive_badges_access: { id: string; name: string }[];
    };
    owned_badges: MeBadge[];
    created_at: DateString;
    user_role: string;
    organization: {
        name: string;
        slug: string;
        description: string;
        logo: string;
        website: string;
        enable_points: boolean;
        enable_rewards: boolean;
        enable_badges: boolean;
        budget_bound: boolean;

        // 'theme': {}
    };
}

export interface MyBadge {
    id: UUIDType;
    name: string;
    badge_type: string;
    description: string;
    points: number;
    created_by: UUIDType;
    url: string;
    access_list: {
        departments: UUIDType[];
    };
    created_at: DateString;
    count: number;
}

export interface MyBadgesApiRes {
    count: 0;
    next: null;
    previous: null;
    results: MyBadge[];
}

export interface BadgesByTypeApiRes {
    id: UUIDType;
    name: string;
    badge_type: string;
    description: string;
    points: number;
    created_by: UUIDType;
    url: string;
    access_list: {
        departments: UUIDType[];
    };
    created_at: DateString;
    count: number;
}

export interface BadgesStats {
    total_badges_given: {
        count: number;
        percent_change: number;
    };
    badges_given_this_week: {
        count: number;
        percent_change: number;
    };
    legendary_badge_count: number;
    rare_badge_count: number;
}

export interface TeamsEmployeesRes {
    next: string | null;
    previous: string | null;
    results: TeamEmployee[];
}

export type OrgStatsTypes = Partial<{
    budget: {
        allocated: number;
        percent_change: number;
    };
    rewards_received: {
        count: number;
        percent_change: number;
    };
    budget_used: {
        total: number;
        percent_change: number;
    };
    redemption_ratio: {
        total_in_percent: number;
        percent_change: number;
    };
    designation_count: number;
    appreciations_received: {
        count: number;
        percent_change: number;
    };
    appreciations_given?: {
        count: number;
        percent_change: number;
    };
}>;

export interface TeamEmployee_ {
    id: UUIDType;
    name: string;
    description: string;
    employees: Employee[];
    is_deleted: boolean;
    created_at: DateString;
    stats: OrgStatsTypes;
    employee_count: number;
}

export interface BadgeTransaction {
    count: number;
    next: string | null;
    previous: string | null;
    results: BadgeTransactionResult[];
}

export interface BadgeTransactionResult {
    id: UUIDType;
    badge: UUIDType;
    total_points: number;
    sender_details: {
        name: string;
        id: UUIDType;
        email: string;
        profile_image: string;
        organization: { id: UUIDType; name: string };
        job_title: string;
    };
    recipients_details: {
        name: string;
        id: UUIDType;
        email: string;
        profile_image: string;
        organization: { id: UUIDType; name: string };
        job_title: string;
    }[];
    created_at: DateString;
    badge_details: {
        id: string;
        name: string;
        points: number;
        description: string;
        image: string;
    };
}

export interface BadgeReadTransactionResult {
    id: UUIDType;
    created_at: DateString;
    points: number;
    awarded_by: {
        id: string;
        name: string;
        role: string;
        lead: string;
    };
    awarded_to: {
        id: string;
        name: string;
        role: string;
    }[];
    badge: Badge;
}

//////////////////////////////////////////////////////////////

// User Profile TypeScript Interfaces

export interface ApiResponse<T> {
    count: number;
    next: string;
    previous: string;
    results: T[];
}

interface PointsStat {
    value: number;
    percentage_change: number;
}

export interface Employee {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    name: string;
    role: string;
    is_active: boolean;
    profile_image: string;
    job_title: string;
    total_points: number;
    emp_id: string;
    total_badges_earned: number;
    position: number;
    badges: Badge[];
    send_badges_access: [];
    receive_badges_access: [];
    stats: {
        points_earned_this_week: PointsStat;
        points_redeemed: PointsStat;
        total_badges_earned: number;
        position_in_department: number;
    };
    user_details: {
        name: string;
        id: string;
        email: string;
    };
    profile: {
        bio: string;
        date_joined: string;
        phone_number: string;
        send_badges_access: [];
        receive_badges_access: [];
    };
    points: EmployeePoints;
    departments: Record<
        string,
        {
            id: string;
            name: string;
            description: string;
        }
    >;
    departments_list: Array<{
        id: string;
        name: string;
        description: string;
    }>;
    job_titles: Record<
        string,
        {
            id: string;
            title: string;
        }
    >;
    job_titles_list: Array<{
        id: string;
        created_at: string;
        department: string;
        description: string;
        is_active: boolean;
        modified_by: string;
        name: string;
    }>;
    teams: Record<
        string,
        {
            name: string;
            description: string;
            department: string;
            department_name: string;
            organization: string;
            created_at: string;
            modified_at: string;
            members: Array<{
                id: string;
                email: string;
                first_name: string;
                last_name: string;
            }>;
        }
    >;
    teams_list: Array<{
        id: string;
        name: string;
        description: string;
        department: string;
        department_name: string;
        organization: string;
        created_at: string;
        modified_at: string;
        members: Array<{
            id: string;
            email: string;
            first_name: string;
            last_name: string;
        }>;
    }>;
    managers: Record<
        string,
        {
            id: string;
            email: string;
            first_name: string;
            last_name: string;
        }
    >;
    managers_list: Array<{
        id: string;
        email: string;
        first_name: string;
        last_name: string;
    }>;
}

export interface TeamEmployee {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    job_titles: { id: string; name: string }[];
    joining_date: string;
    is_team_lead: boolean;
    total_points: number;
    profile_image: string;
}

export interface Team {
    id: string;
    name: string;
    description: string;
    department: string;
    department_name: string;
    organization: string;
    created_at: string;
    modified_at: string;
    members: Array<TeamEmployee>;
    stats: OrgStatsTypes;
    member_count: number;
    team_leads: Array<{
        id: UUIDType;
        email: string;
        first_name: string;
        last_name: string;
        name: string;
    }>;
    leads: string[];
    total_members: number;
}

export interface DepartmentsTeams {
    id: string;
    name: string;
    description: string;
    member_count: number;
    job_titles: string[];
    team_leads: {
        id: string;
        email: string;
        first_name: string;
        last_name: string;
    }[];
    created_at: string;
    modified_at: string;
    total_points: number;
    members: Array<{
        email: string;
        first_name: string;
        last_name: string;
        id: UUIDType;
    }>;
}

export interface Department {
    id: string;
    name: string;
    description: string;
    is_active: boolean;
    department_leads: {
        id: string;
        email: string;
        first_name: string;
        last_name: string;
        name: string;
    }[];
    created_at: string;
    modified_at: string;
    teams: DepartmentsTeams[];
    team_count: number;
    member_count: number;
    lead_count: number;
    stats: OrgStatsTypes;
    employees?: Employee[];
}

export interface Reaction {
    id: string;
    created_at: string;
    name: string;
    icon: string;
}

export interface ReactionRes {
    count: number;
    next: string;
    previous: string;
    results: Reaction[];
}

export interface TeamBudgetRequest {
    id: string;
    team: Partial<Team>;
    created_by: string;
    request_points: number | string;
    received_points: number;
    details: string;
    created_at: string;
    quarter: number;
    year: number;
    status: 'pending' | 'approved' | 'rejected';
    reviewed_by?: string | null;
    comment?: string | null;
    reviewed_at?: string | null;
}

export interface TeamLead {
    id: string;
    name: string;
    email: string;
    leads: Array<{
        id: UUIDType;
        email: string;
        name: string;
    }>;
}

export interface TeamRequest {
    id: string;
    team: Team;
    requested_by: TeamLead[];
    request_points: number;
    received_points: number;
    details: string;
    created_at: string;
    quarter: number;
    year: number;
    status: 'pending' | 'approved' | 'rejected';
    reviewed_by: string | null;
    comment: string | null;
    reviewed_at: string | null;
    total_members: number;
    used_points: number;
}

export interface OrganizationData {
    department: Department;
    total_members?: number;
    team_request?: TeamRequest[];
    requests?: Quarter[];
    // status: 'pending' | 'approved' | 'rejected';
}

export interface Quarter {
    quarter: number;
    year: number;
    team_request: TeamRequest[];
}

export interface DepartmentRequest {
    id: string;
    department: TeamLead;
    requested_by: TeamLead[];
    team_request: TeamRequest[];
    status: 'pending' | 'approved' | 'rejected';
    reviewed_by: string | null;
    reviewed_at: string | null;
    comment: string | null;
    created_at: string;
    total_requested_points: number;
    total_received_points: number;
    total_department_members: number;
    used_points: number;
}

export interface OrganizationProfile {
    id: number;
    organization: {
        id: string;
        name: string;
        slug: string;
        description: string;
        logo: string | null;
        website: string;
        owner: string;
        is_active: boolean;
    };
    minimum_points_required: number;
    minimum_employment_duration: number;
    redemption_period_duration: number;
    restrict_reward_redemption: string[];
    theme: {
        primary_color: string;
        secondary_color: string;
    };
}

export interface TeamRequestDataType {
    description: string;
    id: string;
    name: string;
    requests: TeamRequest[];
    team_leads: TeamLead[];
    total_members: number;
}

interface UserTransaction {
    id: string;
    name: string;
    email: string;
}

export interface TeamRequestTransaction {
    id: string;
    team_id: string;
    name: string;
}

export interface AdminRequestTransaction {
    id: string;
    user: UserTransaction;
    role: string;
    team_request: TeamRequestTransaction;
    department_request: string;
    points: number;
    comment: string;
    created_at: string;
    lead: UserTransaction;
}

export interface CultureBudget {
    approved_by: UserTransaction[];
    departments: Array<{
        department: string;
        department_lead: UserTransaction;
        total_points: number;
        total_used_points: number;
        disbursed_on: string;
        teams: Array<{
            disbursed_on: string;
            created_at: string;
            received_points: number;
            team: string;
            team_lead: UserTransaction;
            used_points: number;
        }>;
    }>;
    quarter: string;
    // total_budget_allocated: number;
    // total_budget_used: number;
    budget: OrgStatsTypes;
    year: number;
}

export interface NotificationData {
    id: string;
    notification: NotificationDetails;
    is_read: boolean;
    created_at: string;
}

export interface NotificationDetails {
    id: string;
    content_object: ContentObject;
    type: string;
    priority: string;
    created_at: string;
}

export interface ContentObject {
    id: string;
    // badge: string;
    total_points: number;
    created_at: string;
    sender: UserDetails;
    recipients: UserDetails[] | UserDetails;
    appreciation_reward: {
        badge: Partial<BadgeDetail>;
        coupon: unknown;
        id: string;
        points: number;
    };
}

export interface UserDetails {
    id: string;
    name: string;
    email: string;
    organization: { id: string; name: string };
    profile_image: string;
}

export interface ImportResponse {
    id: string;
    name: string;
    status: 'success' | 'failed' | 'pending'; // adjust if other statuses exist
    imported_by: {
        id: string;
        name: string;
        email: string;
    };
    entries_count: number;
    entries_updated: number;
    errors: any | null;
    created_at: string;
}

export interface TempEmployeeBadgeOverview {
    badges: BadgeOverview;
}

export interface ReactionUser {
    user: {
        id: string;
        name: string;
        profile_image: string;
    };
    user_details?: {
        id: string;
        name: string;
        profile_image: string;
        email: string;
    };
    reaction_icon: string;
}

export interface Banner {
    id: UUIDType;
    text?: string;
    image: string;
}

export type WebSocketData = Notification | LeaderBoardRes;

export interface NotificationCount {
    unread_count: number;
}

export type NotificationPayload = {
    op: number;
    payload: WebSocketResponseType<NotificationData>;
    unread_count: number;
};

export interface WebSocketResponseType<T> {
    count: number;
    total_pages: number;
    page_size: number;
    page: number;
    results: T[];
}

export type LeaderboardPayload = {
    op: number;
    payload: WebSocketResponseType<LeaderBoardRes>;
};

export interface InitialWSRes {
    op: number;
    unread_count?: number;
}

export interface SendAppreciationWSres {
    op: number;
    payload: {
        notification: NotificationDetails;
        leaderboard: LeaderBoardRes[];
    };
}

export type WebSocketDataType = InitialWSRes | SendAppreciationWSres;

export interface Comment {
    id: string;
    user_details: {
        id: string;
        email: string;
        name: string;
        profile_image: string;
    };
    replies: Comment[];
    parent_comment: string;
    message: string;
    replies_count: number;
    likes_count: number;
    created_at: string;
    is_liked: boolean;
}

export interface EventUserProfile {
    id: string;
    name: string;
    profile_image: string | null;
    date_joined: string; // ISO format date string (e.g., "2025-06-24")
    job_title: string | null;
    date: string; // Day of the month as a string (e.g., "24")
    day_name: string; // Day of the week (e.g., "Tuesday")
}

export interface VoucherProduct {
    id: string;
    product_id: number;
    name: string;
    description: string;
    denominations: {
        amount: string;
    }[];
    last_update: string;
    image_url: string;
    value_type: 'fixed_denomination' | 'open_value'; // or string if uncertain
    value_denominations: string;
    currency_code: string;
    currency_name: string;
    countries: Country[];
    order_quantity_limit: number;
    terms_and_conditions: string;
    redemption_instructions: string;
    categories: string;
    meta: VoucherMeta;
}

export interface Country {
    code: string;
    name: string;
}

export interface VoucherMeta {
    modified_at: string;
    is_deleted: boolean;
    usage_type: string;
    delivery_type: 'instant' | 'delayed' | string;
    tat_in_days: string;
    fee: string;
    discount: string;
    exchange_rate: string;
    is_recommended: boolean;
    is_phone_number_mandatory: boolean;
    filter_group_code: string;
    product_meta: string;
    meta_data: any; // could be more specific if you know the structure
    loyalty_name: string | null;
    loyalty_conversion: number | null;
    show_discount_percent: boolean;
    brand: any[]; // define if brand structure is known
    product_images: string[]; // define if image structure is known
}

export interface FilterDataType {
    categories?: string[] | string;
    min_price?: number | null;
    max_price?: number | null;
    search?: string;
    country?: string;
    currency_code?: string;
    delivery_type?: string;
    redemption_type?: string;
    value_type?: string;
    ordering?: string;
}

export interface CartDataType {
    id: UUIDType;
    voucher: Partial<VoucherProduct>;
    denomination: string;
    created_at: string;
    quantity: number;
}

export interface CategoryFilter {
    count: number;
    categories: {
        category: string;
        count: number;
    }[];
}

export interface VoucherDetails {
    orderId: number;
    productId: number;
    productName: string;
    currencyCode: string;
    denomination: number;
    productStatus: string;
}

export interface OrderMeta {
    email: string;
}

export interface PlaceOrderData {
    tag: string;
    orderId: number;
    quantity: number;
    vouchers: any[]; // or a more specific type if known
    orderMeta: OrderMeta;
    orderTotal: number;
    orderStatus: string;
    currencyCode: string;
    amountCharged: number;
    currencyValue: number;
    orderDiscount: string;
    rawOrderTotal: number;
    deliveryStatus: string;
    voucherDetails: VoucherDetails[];
    discountPercent: string;
    rawOrderDiscount: string;
}

export interface PlaceOrder {
    data: PlaceOrderData;
    status: number;
}

export interface ResponseData {
    data: {
        placeOrder: PlaceOrder;
    };
}

export interface Voucher {
    id: string;
    product_id: number;
    name: string;
    image_url: string;
    value_type: string;
    currency_code: string;
    currency_name: string;
    order_quantity_limit: number;
    tat_in_days: string;
    value_denominations: string;
}

export interface VoucherTransaction {
    id: string;
    user: string;
    voucher: Voucher;
    denomination: string;
    quantity: number;
    status: string;
    po_number: string;
    response_data: ResponseData;
    created_at: string;
}
