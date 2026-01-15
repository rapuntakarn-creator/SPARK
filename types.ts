
export interface User {
  id: string;
  name: string;
  avatar: string;
  department: string;
  isAdmin?: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
}

export enum PostCategory {
  GENERAL = "ทั่วไป",
  WORK_TIPS = "แชร์วิธี/เครื่องมือทำงาน",
  CUSTOMER_STORY = "เรื่องราวลูกค้า",
  Q_AND_A = "ถามผู้เชี่ยวชาญ",
  IDEA = "เสนอไอเดีย",
  FUN = "กิจกรรมสนุกๆ",
  KNOWLEDGE = "แบ่งปันความรู้/หนังสือ",
  APPRECIATION = "ขอบคุณเพื่อนร่วมงาน",
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  category: PostCategory;
  likes: number;
  comments: Comment[];
  timestamp: string;
  isLiked?: boolean;
}

export interface TimelinePhase {
  period: string;
  focus: string;
  outputs: string[];
  outcomes: string[];
  color: string;
}

export interface Solution {
  id: string;
  problem: string;
  solution: string;
  category: string;
  tags: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface AnonymousReport {
  id: string;
  category: string;
  content: string;
  timestamp: string;
  status: 'pending' | 'reviewed';
}
