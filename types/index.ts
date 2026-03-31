export interface User {
  _id: string;
  uid: string; // Firebase UID
  email: string;
  username: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  friends: string[]; // User IDs
  hasLoserBadge: boolean;
  streakCount: number;
  totalWins: number;
  totalLosses: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FriendRequest {
  _id: string;
  from: string; // User ID
  to: string; // User ID
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
}

export interface Challenge {
  _id: string;
  title: string;
  description?: string;
  platform: string; // e.g. "TikTok", "Instagram", "YouTube"
  targetPosts: number; // posts per week
  creator: string; // User ID
  challenger: string; // User ID
  status: "pending" | "active" | "completed" | "declined";
  startDate: Date;
  currentWeekStart: Date;
  participants: ChallengeParticipant[];
  weeklyResults: WeeklyResult[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChallengeParticipant {
  userId: string;
  currentWeekPosts: number;
  currentFollowers: number;
  hasLoserBadge: boolean;
  accepted: boolean;
}

export interface ProgressLog {
  _id: string;
  userId: string;
  challengeId: string;
  date: Date;
  postsCount: number;
  followerCount: number;
  notes?: string;
  createdAt: Date;
}

export interface WeeklyResult {
  _id: string;
  challengeId: string;
  userId: string;
  weekStart: Date;
  weekEnd: Date;
  totalPosts: number;
  targetPosts: number;
  followersStart: number;
  followersEnd: number;
  followersGained: number;
  won: boolean;
  createdAt: Date;
}

export interface DashboardStats {
  activeChallenges: number;
  totalWins: number;
  totalLosses: number;
  currentStreak: number;
  hasLoserBadge: boolean;
  recentActivity: ProgressLog[];
}

export interface LeaderboardEntry {
  user: User;
  wins: number;
  losses: number;
  streak: number;
  rank: number;
}
