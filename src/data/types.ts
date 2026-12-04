export type UserRole = 'brand' | 'creator' | 'editor';
export type CampaignStatus = 'draft' | 'open' | 'in_progress' | 'in_review' | 'completed';

export interface Brand {
  id: string;
  name: string;
  industry: string;
  budgetRangeInr: string;
  gstRegistered: boolean;
  city: string;
}

export interface Creator {
  id: string;
  name: string;
  handle: string;
  niche: string;
  language: 'Hindi' | 'English' | 'Hinglish';
  followers: number;
  engagementRate: number;
  ratePerReelInr: number;
  city: string;
  verified: boolean;
}

export interface Editor {
  id: string;
  name: string;
  specialty: string;
  turnaroundHours: 24 | 48;
  tools: string[];
  ratePerEditInr: number;
  completedProjects: number;
}

export interface Campaign {
  id: string;
  brandId: string;
  brandName: string;
  title: string;
  niche: string;
  budgetInr: number;
  status: CampaignStatus;
  deliverables: string[];
  briefSummary: string;
  hooks: string[];
  createdAt: string;
}

export interface ReviewComment {
  id: string;
  timestamp: string;
  authorRole: UserRole;
  note: string;
  resolved: boolean;
}

export interface Assignment {
  id: string;
  campaignId: string;
  creatorId: string;
  editorId: string;
  slaDeadline: string;
  videoVersion: 'v1' | 'v2' | 'final';
  videoPreviewUrl: string;
  escrowSplit: {
    creatorShareInr: number;
    editorShareInr: number;
    platformFeeInr: number;
  };
  comments: ReviewComment[];
}