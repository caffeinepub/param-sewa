import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface VerificationData {
    status: VerificationStatus;
    request: VerificationRequest;
    submittedAt: Time;
    reviewedAt?: Time;
    notes?: string;
    reviewer?: Principal;
}
export interface VerificationRequest {
    dateOfBirth: string;
    aadhaarCardPhoto?: ExternalBlob;
    address: string;
    panOrTinCardPhoto?: ExternalBlob;
    lastName: string;
    firstName: string;
}
export type Time = bigint;
export interface Grievance {
    id: bigint;
    submitter: Principal;
    subject: string;
    campaignId: CampaignId;
    message: string;
    timestamp: Time;
}
export type CampaignId = bigint;
export interface UpdateCampaignRequest {
    title?: string;
    goalAmount?: bigint;
    description?: string;
    organizationContact?: CampaignContact;
}
export interface UserInfo {
    principal: Principal;
    approvalStatus: ApprovalStatus;
    verificationStatus: VerificationStatus;
    profile?: UserProfile;
}
export interface DonationRequest {
    campaignId: CampaignId;
    amount: bigint;
}
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface Donation {
    campaignId: CampaignId;
    timestamp: Time;
    amount: bigint;
    donor: Principal;
}
export interface CampaignRequest {
    title: string;
    goalAmount: bigint;
    description: string;
    organizationContact?: CampaignContact;
}
export interface Campaign {
    id: CampaignId;
    title: string;
    goalAmount: bigint;
    owner: Principal;
    createdAt: Time;
    description: string;
    totalDonations: bigint;
    organizationContact?: CampaignContact;
}
export interface CampaignContact {
    organizationName: string;
    contactPerson?: string;
    email?: string;
    website?: string;
    postalAddress?: string;
    phone?: string;
}
export interface UserProfile {
    name: string;
}
export interface GrievanceSubmission {
    subject: string;
    campaignId: CampaignId;
    message: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum VerificationStatus {
    submitted = "submitted",
    pendingSubmission = "pendingSubmission",
    approved = "approved",
    rejected = "rejected"
}
export interface backendInterface {
    approveVerification(user: Principal, notes: string | null): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCampaign(request: CampaignRequest): Promise<Campaign>;
    donate(request: DonationRequest): Promise<void>;
    getAllUserInfo(): Promise<Array<UserInfo>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCampaign(campaignId: CampaignId): Promise<Campaign | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVerificationData(user: Principal): Promise<VerificationData | null>;
    getVerificationStatus(user: Principal): Promise<VerificationStatus>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    isVerified(user: Principal): Promise<boolean>;
    listAllCampaigns(): Promise<Array<Campaign>>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    listCampaignGrievances(campaignId: CampaignId): Promise<Array<Grievance>>;
    listDonations(campaignId: CampaignId): Promise<Array<Donation>>;
    listMyCampaigns(): Promise<Array<Campaign>>;
    rejectVerification(user: Principal, notes: string | null): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    setPending(user: Principal, notes: string | null): Promise<void>;
    submitGrievance(grievance: GrievanceSubmission): Promise<void>;
    submitVerification(request: VerificationRequest): Promise<void>;
    updateCampaign(id: CampaignId, request: UpdateCampaignRequest): Promise<Campaign>;
}
