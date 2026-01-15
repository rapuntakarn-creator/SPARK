
import { Post, PostCategory, TimelinePhase, User, Solution } from './types';

export const CURRENT_USER: User = {
  id: 'u1',
  name: 'Tops User',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
  department: 'Operations'
};

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    author: {
      id: 'u2',
      name: 'Piti Ops',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Piti',
      department: 'Store Operations'
    },
    category: PostCategory.WORK_TIPS,
    content: 'พบเทคนิคการเติมสินค้าหน้าเชลฟ์ให้ไวขึ้น 20% โดยใช้รถเข็นแบบใหม่ ใครอยากรู้เทคนิคทักมานะครับ!',
    likes: 89,
    comments: [],
    timestamp: '1 ชั่วโมงที่แล้ว',
    isLiked: false
  },
  {
    id: 'p2',
    author: {
      id: 'u3',
      name: 'Sarah HR',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
      department: 'People Team'
    },
    category: PostCategory.APPRECIATION,
    content: 'ขอบคุณทีมงานสาขาชิดลมที่ช่วยกันแก้ไขปัญหาหน้างานเมื่อวานได้อย่างมืออาชีพมากค่ะ! 🌟',
    likes: 156,
    comments: [],
    timestamp: '3 ชั่วโมงที่แล้ว',
    isLiked: true
  }
];

export const SOLUTIONS: Solution[] = [
  {
    id: 's1',
    problem: 'เครื่อง POS ค้างขณะกำลังพักบิลลูกค้า',
    solution: 'กดปุ่ม F12 ค้างไว้ 3 วินาทีเพื่อรีเซ็ตแคชของโปรแกรม โดยไม่ต้องปิดเครื่องใหม่',
    category: 'IT Support',
    tags: ['POS', 'System', 'Checkout']
  },
  {
    id: 's2',
    problem: 'ป้ายราคาสินค้าไม่ตรงกับฐานข้อมูลตอนสแกน',
    solution: 'ให้ตรวจสอบรหัสสินค้าในระบบ SSS และทำ Re-print Label ผ่านเครื่องพกพาภายใน 5 นาที',
    category: 'Operations',
    tags: ['Pricing', 'Store']
  },
  {
    id: 's3',
    problem: 'ลูกค้าต้องการขอคืนสินค้าแต่ทำใบเสร็จหาย',
    solution: 'ตรวจสอบผ่านเบอร์สมาชิก The1 Card ในระบบเพื่อดึงประวัติการซื้อย้อนหลัง 30 วัน',
    category: 'Customer Service',
    tags: ['Return', 'The1']
  }
];

export const TIMELINE_DATA: TimelinePhase[] = [
  {
    period: "Q1",
    focus: "Knowledge Foundation & Spark Launch",
    outputs: ["เปิดตัวระบบ SPARK", "กิจกรรมแชร์เทคนิคทำงาน"],
    outcomes: ["80% Awareness", "Knowledge Base เริ่มมีข้อมูล"],
    color: "bg-red-50 text-red-700 border-red-200"
  },
  {
    period: "Q2",
    focus: "Efficiency & Tools Mastery",
    outputs: ["Live Training เครื่องมือ SSS/LJ", "ประกาศรางวัล Top Sharer"],
    outcomes: ["ลดเวลาทำงานซ้ำซ้อน", "Engagement เพิ่มขึ้น 30%"],
    color: "bg-orange-50 text-orange-700 border-orange-200"
  }
];
