export interface SignupData {
  email: string;
  firstName: string;
  lastName: string;
  /** yyyy-mm-dd, from the date input. */
  dob: string;
  street: string;
  city: string;
  state: string;
  /** Bank Verification Number: 11 digits. */
  bvn: string;
  /** File names only: nothing is uploaded in the demo. */
  idFile: string;
  selfieFile: string;
  /** 10 digits after +234, e.g. 8031234567. */
  phone: string;
  phoneVerified: boolean;
}

export const emptySignupData: SignupData = {
  email: '',
  firstName: '',
  lastName: '',
  dob: '',
  street: '',
  city: '',
  state: '',
  bvn: '',
  idFile: '',
  selfieFile: '',
  phone: '',
  phoneVerified: false,
};

export const nigerianStates = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau',
  'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

/** Age in whole years on `today`, or null for an invalid date. */
export function ageOn(dob: string, today: Date): number | null {
  const d = new Date(`${dob}T00:00:00`);
  if (!dob || Number.isNaN(d.getTime())) return null;
  let age = today.getFullYear() - d.getFullYear();
  const m = today.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
  return age;
}

export const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
/** Nigerian mobile numbers after +234: 10 digits starting 7, 8 or 9. */
export const validPhone = (v: string) => /^[789][01]\d{8}$/.test(v);
