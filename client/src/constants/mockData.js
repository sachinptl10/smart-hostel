export const MOCK_STUDENT = {
  id: 'stu-101',
  name: 'Alex Johnson',
  rollNumber: 'CS2026-042',
  roomNumber: '104-B',
  hostelBlock: 'Block A',
  email: 'student@hostel.com',
  phone: '+91 9876543210',
};

export const MOCK_ROOM = {
  id: 'room-104b',
  roomNumber: '104-B',
  hostelBlock: 'Block A',
  floor: 1,
  roomType: 'AC Double',
  capacity: 2,
  occupiedCount: 2,
  status: 'Full',
};

export const MOCK_ROOMMATES = [
  {
    id: 'stu-102',
    name: 'Rahul Sharma',
    rollNumber: 'CS2026-043',
    phone: '+91 9822011223',
    email: 'rahul@hostel.com',
  },
];

export const MOCK_WEEKLY_MESS_MENU = [
  {
    dayOfWeek: 'Monday',
    breakfast: 'Aloo Paratha, Curd, Pickle, Masala Tea',
    lunch: 'Rajma Chawal, Mix Veg, Roti, Green Salad',
    snacks: 'Samosa & Ginger Tea',
    dinner: 'Paneer Butter Masala, Jeera Rice, Tandoori Roti',
  },
  {
    dayOfWeek: 'Tuesday',
    breakfast: 'Idli Sambar, Coconut Chutney, Filter Coffee',
    lunch: 'Dal Tadka, Bhindi Fry, Steamed Rice, Roti',
    snacks: 'Veg Grilled Sandwich & Lemon Tea',
    dinner: 'Chole Bhature, Mint Chutney, Gulab Jamun',
  },
  {
    dayOfWeek: 'Wednesday',
    breakfast: 'Poha, Jalebi, Sprouts, Masala Chai',
    lunch: 'Kadhi Pakora, Aloo Jeera, Rice, Roti',
    snacks: 'Bread Pakora & Coffee',
    dinner: 'Malai Kofta, Veg Pulao, Butter Roti',
  },
  {
    dayOfWeek: 'Thursday',
    breakfast: 'Masala Dosa, Sambar, Chutney, Tea/Coffee',
    lunch: 'Dal Makhani, Aloo Gobi, Rice, Roti',
    snacks: 'Bhel Puri & Nimbu Pani',
    dinner: 'Veg Biryani, Boondi Raita, Paneer Tikka',
  },
  {
    dayOfWeek: 'Friday',
    breakfast: 'Chole Kulche, Sweet Lassi, Tea',
    lunch: 'Moong Dal, Baingan Bharta, Rice, Roti',
    snacks: 'Aloo Tikki Chaat & Tea',
    dinner: 'Mix Veg Korma, Dal Fry, Jeera Rice, Roti',
  },
  {
    dayOfWeek: 'Saturday',
    breakfast: 'Pav Bhaji, Onion Salad, Coffee',
    lunch: 'Dal Khichdi, Kadhi, Papad, Pickle',
    snacks: 'White Sauce Pasta & Iced Tea',
    dinner: 'Shahi Paneer, Butter Naan, Fried Rice, Ice Cream',
  },
  {
    dayOfWeek: 'Sunday',
    breakfast: 'Poori Bhaji, Suji Halwa, Tea/Coffee',
    lunch: 'Special Thali (Paneer, Dal, Pulao, Sweet)',
    snacks: 'Veg Momos & Hot Soup',
    dinner: 'Light Dal Khichdi, Roti, Fruit Custard',
  },
];

export const MOCK_NOTICES = [
  {
    id: 'not-1',
    title: 'Monthly Hostel & Mess Fee Due Date',
    content:
      'Please clear your November hostel and mess dues before the 30th to avoid late fees.',
    priority: 'Urgent',
    date: 'Nov 27, 2026',
    isNew: true,
  },
  {
    id: 'not-2',
    title: 'Water Tank Sanitization — Block A',
    content:
      'Water supply in Block A will be paused tomorrow from 10:00 AM to 12:30 PM for routine tank cleaning.',
    priority: 'Info',
    date: 'Nov 26, 2026',
    isNew: true,
  },
  {
    id: 'not-3',
    title: 'Winter Mess Menu Suggestions Open',
    content:
      'Submit your preferred winter dishes to the mess committee before Friday evening.',
    priority: 'Info',
    date: 'Nov 24, 2026',
    isNew: false,
  },
];

export const MOCK_DUES = {
  month: 'November 2026',
  amount: 8380,
  status: 'Pending', // 'Clear' | 'Pending'
  dueDate: 'Nov 30, 2026',
};

export const MOCK_COMPLAINTS = [
  {
    id: 'comp-1',
    title: 'Ceiling Fan Making Loud Noise',
    category: 'Electrical',
    roomNumber: '104-B',
    status: 'In Progress', // 'Open' | 'In Progress' | 'Resolved'
    date: 'Nov 25, 2026',
  },
  {
    id: 'comp-2',
    title: 'Study Desk Lamp Flickering',
    category: 'Electrical',
    roomNumber: '104-B',
    status: 'Open',
    date: 'Nov 26, 2026',
  },
  {
    id: 'comp-3',
    title: 'Bathroom Tap Leaking',
    category: 'Plumbing',
    roomNumber: '104-B',
    status: 'Resolved',
    date: 'Nov 20, 2026',
  },
];

const JS_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Simulated async API adapter.
 * Replace the body of this function with an axios/fetch call later without changing UI components.
 */
export const fetchStudentDashboardData = async ({ empty = false } = {}) => {
  await new Promise((resolve) => setTimeout(resolve, 650));

  if (empty) {
    return {
      student: MOCK_STUDENT,
      room: null,
      roommates: [],
      todayMenu: null,
      notices: [],
      dues: { month: 'November 2026', amount: 0, status: 'Clear', dueDate: null },
      complaints: [],
      unreadNoticesCount: 0,
    };
  }

  const todayName = JS_DAYS[new Date().getDay()];
  const todayMenu =
    MOCK_WEEKLY_MESS_MENU.find((m) => m.dayOfWeek === todayName) ||
    MOCK_WEEKLY_MESS_MENU[0];

  return {
    student: MOCK_STUDENT,
    room: MOCK_ROOM,
    roommates: MOCK_ROOMMATES,
    todayMenu,
    notices: MOCK_NOTICES,
    dues: MOCK_DUES,
    complaints: MOCK_COMPLAINTS,
    unreadNoticesCount: MOCK_NOTICES.filter((n) => n.isNew).length,
  };
};
