import { requireNativeComponent } from "react-native";

/**
 * @typedef {Object} Conversation
 * @property {string} id
 * @property {string} name
 * @property {any} avatar
 * @property {string} lastMessage
 * @property {string} timestamp
 * @property {number} unreadCount
 * @property {boolean} isOnline
 * @property {"personal" | "group" | "court"} type
 * @property {string} [area]
 * @property {string} [level]
 * @property {number} [rating]
 */

/** @type {Conversation[]} */
export const conversations = [
  {
    id: "1",
    name: "Minh Tuấn",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Chiều nay đánh cầu không bạn?",
    timestamp: "10:30",
    unreadCount: 2,
    isOnline: true,
    type: "personal",
    area: "Hà Nội",
    level: "Trung bình",
    rating: 4.5,
  },
  {
    id: "2",
    name: "Nhóm Cầu Lông Hà Nội",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Tuấn: Ai có vợt Yonex không?",
    timestamp: "09:15",
    unreadCount: 5,
    isOnline: false,
    type: "group",
    // area/level/rating không cần
  },
  {
    id: "3",
    name: "Sân Cầu Lông Minh Khai",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Sân số 3 đã được đặt thành công",
    timestamp: "08:45",
    unreadCount: 0,
    isOnline: true,
    type: "court",
    area: "Hà Nội",
    rating: 4.2,
  },
  {
    id: "4",
    name: "Hương Giang",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Cảm ơn bạn đã thi đấu ngày hôm qua!",
    timestamp: "Hôm qua",
    unreadCount: 0,
    isOnline: true,
    type: "personal",
  },
  {
    id: "5",
    name: "CLB Cầu Lông Thủ Đức",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Admin: Giải đấu tuần sau đăng ký...",
    timestamp: "Hôm qua",
    unreadCount: 1,
    isOnline: false,
    type: "group",
  },
  {
    id: "6",
    name: "Đức Anh",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Bạn muốn đấu đôi không?",
    timestamp: "2 ngày",
    unreadCount: 0,
    isOnline: false,
    type: "personal",
  },
  {
    id: "7",
    name: "Sân Vận Động Quận 1",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Khuyến mãi 20% vào thứ 3 hàng tuần",
    timestamp: "3 ngày",
    unreadCount: 0,
    isOnline: true,
    type: "court",
  },
  {
    id: "8",
    name: "Thanh Hà",
    avatar: require("../images/App_Logo.png"),
    lastMessage: "Vợt mới của bạn đẹp quá!",
    timestamp: "1 tuần",
    unreadCount: 0,
    isOnline: false,
    type: "personal",
  },
];
