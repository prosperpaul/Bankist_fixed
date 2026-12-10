export interface SignupData {
  email: string;
  firstName: string;
  lastName: string;
  dob: string;
  street: string;
  city: string;
  region: string;
  zip: string;
  kycAccepted: boolean;
  phone: string;
  phoneVerified: boolean;
  pin: string;
  accountType: 'premium-savings' | 'checking' | 'savings';
}

export const emptySignupData: SignupData = {
  email: '',
  firstName: '',
  lastName: '',
  dob: '',
  street: '',
  city: '',
  region: '',
  zip: '',
  kycAccepted: false,
  phone: '',
  phoneVerified: false,
  pin: '',
  accountType: 'premium-savings',
};
