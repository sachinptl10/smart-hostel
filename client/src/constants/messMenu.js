// Editable placeholder meal timings
export const MEAL_TIMINGS = {
  breakfast: '7:30 - 9:30 AM',
  lunch: '12:30 - 2:30 PM',
  dinner: '8:00 - 9:30 PM',
};

const splitDishes = (str) =>
  str
    .split(' + ')
    .map((item) => item.trim())
    .filter(Boolean);

const RAW_MENU_ROWS = {
  '2026-11-01': {
    breakfast: 'Gathiya + Mirchi',
    lunch: 'Aloo Gawar Masala + Mag Masala',
    dinner: 'Manchurian Dry + Fried Rice + Butter Milk',
  },
  '2026-11-02': {
    breakfast: 'Khaman + Kadi',
    lunch: 'Methi Mutter + Desi Chana',
    dinner: 'Dal Bati + Churma + Rice + Lemon + Chutney + Butter Milk',
  },
  '2026-11-03': {
    breakfast: 'Masala Puff + Chutney',
    lunch: 'Cabbage Capsicum Masala + Tuver',
    dinner: 'Mini Undhiya + Roti + Punjabi Kadi + Khichdi + Butter Milk',
  },
  '2026-11-04': {
    breakfast: 'Dal Pakvan + Chutney',
    lunch: 'Corn Palak + Sev Tameta',
    dinner: 'Paneer Handi + Roti + Dal Fry + Jeera Rice + Salad + Butter Milk',
  },
  // 2026-11-05: UNAVAILABLE (unreadable on the printed sheet)
  '2026-11-06': {
    breakfast: 'Idli + Sambhar',
    lunch: 'Panchratna Sabzi + Choli',
    dinner: 'Malai Kofta + Jeera Rice + Dal Fry + Roti + Roasted Papad + Butter Milk',
  },
  '2026-11-07': {
    breakfast: 'Thepla',
    lunch: 'Dahi Bhindi + Vatana (Kathol)',
    dinner: 'Rajma + Jeera Rice + Dal Fry + Roti + Roasted Papad + Butter Milk',
  },
  '2026-11-08': {
    breakfast: 'Khari Biscuit',
    lunch: 'Simla Vatana Tameta / Chhuti Mogar Dal',
    dinner: 'Aloo Parotha + Dahi + Masala Khichdi + Aachar + Butter Milk',
  },
  '2026-11-09': {
    breakfast: 'Sev Khamani + Chutney',
    lunch: 'Gilodi Bataka + Desi Chana',
    dinner: 'Papad + Tameta + Roti + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-10': {
    breakfast: 'Veg Upama + Chutney',
    lunch: 'Mix Veg + Choli (Kathol)',
    dinner: 'Chole + Puri + White Kadi + Pulav + Lemon + Fry Mirchi + Butter Milk',
  },
  '2026-11-11': {
    breakfast: 'Methi Puri',
    lunch: 'Ringan Bataka + Mag Masala',
    dinner: 'Dahi Tikhari + Bhakhari + Dal Dhokli + Rice + Butter Milk',
  },
  '2026-11-12': {
    breakfast: 'Sandwich Dhokla',
    lunch: 'Turia Patra + Vatana',
    dinner: 'Gathiya Sabji + Roti + Mirchi + Punjabi Kadi + Khichdi + Butter Milk',
  },
  '2026-11-13': {
    breakfast: 'Roasted Aloo Matar Sandwich',
    lunch: 'Veg Jaipuri + Choli',
    dinner: 'Palak Paneer + Roti + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-14': {
    breakfast: 'Bataka Poha + Sev',
    lunch: 'Palak Aloo + Desi Chana',
    dinner: 'Gavar Masala + Roti + Gud + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-15': {
    breakfast: 'Papdi + Kadi',
    lunch: 'Simla Vatana Tameta / Chhuti Mogar Dal',
    dinner: 'Bhaji Pav + Tomato Rice + Dahi + Mirchi + Butter Milk',
  },
  '2026-11-16': {
    breakfast: 'Khaman + Kadi',
    lunch: 'Dudhi Kofta + Mag Masala',
    dinner: 'Paneer Handi + Roti + Dal Fry + Jeera Rice + Salad + Butter Milk',
  },
  '2026-11-17': {
    breakfast: 'Dal Pakvan + Chutney',
    lunch: 'Methi Mutter + Tuver',
    dinner: 'Mini Undhiya + Roti + Punjabi Kadi + Khichdi + Butter Milk',
  },
  '2026-11-18': {
    breakfast: 'Dabeli + Chutney',
    lunch: 'Aloo Gawar Masala + Desi Chana',
    dinner: 'Rajma + Jeera Rice + Dal Fry + Roti + Roasted Papad + Butter Milk',
  },
  '2026-11-19': {
    breakfast: 'Thepla',
    lunch: 'Ringan Methi + Desi Chana',
    dinner: 'Green Gujarati Sabzi + Roti + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-20': {
    breakfast: 'Sandwich Dhokla',
    lunch: 'Panchratna Sabzi + Choli',
    dinner: 'Paneer Parotha + Dahi + Masala Khichdi + Aachar + Butter Milk',
  },
  // 2026-11-21: UNAVAILABLE (unreadable on the printed sheet)
  '2026-11-22': {
    breakfast: 'Bataka Poha + Sev',
    lunch: 'Simla Vatana Tameta / Chhuti Mogar Dal',
    dinner: 'Dahi Tikhari + Bhakhari + Dal Dhokli + Rice + Butter Milk',
  },
  '2026-11-23': {
    breakfast: 'Idli + Sambhar',
    lunch: 'Corn Palak + Sev Tameta',
    dinner: 'Dal Bati + Churma + Rice + Lemon + Chutney + Butter Milk',
  },
  '2026-11-24': {
    breakfast: 'Methi Puri',
    lunch: 'Kobij Vatana (Dry) + Mag Masala',
    dinner: 'Green Ravaiya Masala + Roti + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-25': {
    breakfast: 'Masala Puff + Chutney',
    lunch: 'Gajar Methi Sabji + Rajma',
    dinner: 'Masala Bhindi (Dry) + Roti + Veg Khichdi + Raytu + Butter Milk',
  },
  '2026-11-26': {
    breakfast: 'Kachori + Chutney',
    lunch: 'Dal Palak + Sev Tameta',
    dinner: 'Chole + Puri + White Kadi + Pulav + Lemon + Fry Mirchi + Butter Milk',
  },
  '2026-11-27': {
    breakfast: 'Roasted Aloo Matar Sandwich',
    lunch: 'Fulavar Vatana + Desi Chana',
    dinner: 'Gavar Masala + Roti + Gud + Kadi + Khichdi + Butter Milk',
  },
  '2026-11-28': {
    breakfast: 'Veg Upama + Chutney',
    lunch: 'Ringan Bataka + Mag Masala',
    dinner: 'Kobij Vatana (Dry) + Roti + Dal Fry + Jeera Rice + Salad + Butter Milk',
  },
  '2026-11-29': {
    breakfast: 'Khari Biscuit',
    lunch: 'Simla Vatana Tameta / Chhuti Mogar Dal',
    dinner: 'Bhaji Pav + Tomato Rice + Dahi + Mirchi + Butter Milk',
  },
  '2026-11-30': {
    breakfast: 'Bread Pakoda + Chutney',
    lunch: 'Mix Veg + Choli (Kathol)',
    dinner: 'Gathiya Sabji + Roti + Mirchi + Punjabi Kadi + Khichdi + Butter Milk',
  },
};

export const MESS_MENU = Object.keys(RAW_MENU_ROWS).reduce((acc, isoDate) => {
  const row = RAW_MENU_ROWS[isoDate];
  acc[isoDate] = {
    breakfast: splitDishes(row.breakfast),
    lunch: splitDishes(row.lunch),
    dinner: splitDishes(row.dinner),
  };
  return acc;
}, {});

export const SPECIALS = {
  '2026-11-01': { savory: 'Bataka Vada', sweet: 'Chocolate Barfi' },
  '2026-11-08': { savory: 'Sandwich Dhokla', sweet: 'Fada Lapsi' },
  '2026-11-15': { savory: 'Methi Gota', sweet: 'Pineapple Halwa' },
  '2026-11-22': { savory: 'Vati Dal Khaman', sweet: 'Jalebi' },
  '2026-11-29': { savory: 'Fulvadi', sweet: 'Churma Ladoo' },
};

/**
 * Build YYYY-MM-DD key from local year/month/day (never toISOString)
 */
export const toLocalIsoDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getMenuForDate = (date = new Date()) => {
  const key = typeof date === 'string' ? date : toLocalIsoDate(date);
  return MESS_MENU[key] || null;
};

export const getSpecialForDate = (date = new Date()) => {
  const key = typeof date === 'string' ? date : toLocalIsoDate(date);
  return SPECIALS[key] || null;
};

export const getMonthDates = () => Object.keys(MESS_MENU).sort();

export const getAllNovemberDates = () => {
  const list = [];
  for (let d = 1; d <= 30; d += 1) {
    list.push(`2026-11-${String(d).padStart(2, '0')}`);
  }
  return list;
};
