// ⚠️ Replace the emails below with each admin's real Google account email BEFORE running `npm run seed`.
// Emails are lowercase. `code` is the short code shown in the app (MJ, SJ, ...).

export const SWEET_ADDON_PRICE = 2000

export const ADMINS = [
  { code: 'MJ', name: 'Manoj Jain',  email: 'jainsiddharth1807@gmail.com',  active: true },
  { code: 'SJ', name: 'Sanjay Jain', email: 'jainsanjayd@gmail.com', active: true },
  { code: 'HS', name: 'Hardik Shah', email: 'hardik.shah@gmail.com', active: true },
  { code: 'RS', name: 'Ritul Shah',  email: 'ritul.shah@gmail.com',  active: true }
]

// activeDays: 0 = Sunday ... 6 = Saturday
export const CENTERS = [
  { id: 'thakur-village', name: 'Thakur Village', activeDays: [0, 1, 2, 3, 4, 5, 6], slotTime: '10:00', active: true, sortOrder: 1 },
  { id: 'samta-nagar',    name: 'Samta Nagar',    activeDays: [0], slotTime: '10:00', active: true, sortOrder: 2 },
  { id: 'asha-nagar',     name: 'Asha Nagar',     activeDays: [0], slotTime: '10:00', active: true, sortOrder: 3 }
]

export const PACKAGES = [
  { id: 'khichdi-kela', name: 'Khichdi + Kela',                                  amount: 3600,  isCustom: false, active: true, sortOrder: 1 },
  { id: 'half-menu',    name: 'Half Menu (Puri + Bhaji + Kela)',                 amount: 7000,  isCustom: false, active: true, sortOrder: 2 },
  { id: 'full-menu',    name: 'Full Menu (Puri + Bhaji + Vada + Pulav + Kela)',  amount: 12000, isCustom: false, active: true, sortOrder: 3 },
  { id: 'custom',       name: 'Custom',                                          amount: 0,     isCustom: true,  active: true, sortOrder: 4 }
]

// Options an admin can pick as the "Final Kitchen Menu for the Day".
// 'custom' lets the admin type a menu text + price (stored on the kitchenPlan doc).
export const KITCHEN_MENU_OPTIONS = [
  { id: 'khichdi-kela', label: 'Khichdi + Kela' },
  { id: 'half-menu',    label: 'Half Menu' },
  { id: 'full-menu',    label: 'Full Menu' },
  { id: 'custom',       label: 'Custom' }
]
