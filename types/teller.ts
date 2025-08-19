// Teller API TypeScript types for Phoenix Wealth Builder

export interface TellerConnectConfig {
  applicationId: string;
  environment: 'sandbox' | 'development' | 'production';
  products: string[];
  selectAccount?: 'disabled' | 'single' | 'multiple';
  institution?: string;
  enrollmentId?: string;
  connectToken?: string;
  nonce?: string;
  onSuccess: (enrollment: Enrollment) => void;
  onInit?: () => void;
  onExit?: () => void;
  onFailure?: (failure: any) => void;
}

export interface Enrollment {
  accessToken: string;
  user: {
    id: string;
  };
  enrollment: {
    id: string;
    institution: {
      name: string;
    };
  };
  signatures?: string[];
}

export interface Account {
  id: string;
  enrollment_id: string;
  institution: {
    name: string;
  };
  name: string;
  currency: string;
  subtype: string;
  type: string;
  last_four: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Balance {
  account_id: string;
  available: number;
  ledger: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  running_balance: number;
  type: string;
  subtype: string;
  category: string[];
  check_number?: string;
  institution: string;
  institution_id: string;
  created_at: string;
  updated_at: string;
}

export interface Identity {
  id: string;
  enrollment_id: string;
  names: string[];
  emails: string[];
  phone_numbers: string[];
  addresses: Address[];
  created_at: string;
  updated_at: string;
}

export interface Address {
  primary: boolean;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface TellerConnectInstance {
  open: () => void;
  close: () => void;
}

// Extend Window interface for Teller Connect
declare global {
  interface Window {
    TellerConnect?: {
      setup: (config: TellerConnectConfig) => TellerConnectInstance;
    };
  }
}
