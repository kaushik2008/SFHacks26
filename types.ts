export interface BusinessProfile {
  businessName: string;
  industry: string;
  city: string;
  state: string;
  zipCode: string;
  monthlyBill: number;
  monthlyGasBill?: number;
  creditScore: number;
  companySize?: string;
  buildingSize?: number;
  equipmentAge?: string;
  majorEquipment?: string[];
  description?: string;
}

export interface Incentive {
  programName: string;
  amount: string;
  description: string;
  type: 'tax_credit' | 'rebate' | 'grant';
  status?: 'Applied' | 'In Progress' | 'To Do' | 'Approved'; // Added status for dashboard list
}

export interface Financials {
  estimatedNetCost: string;
  grossCost: string;
  monthlySavings: string;
  annualSavings: string;
  paybackPeriod: string;
  tenYearProfit: string;
  cashFlowPositive: boolean;
  loanPayment?: string;
}

export interface FinancingDetail {
  status: 'APPROVED' | 'PENDING' | 'DENIED';
  apr: string;
  detail: string;
}

export interface Vendor {
    name: string;
    location: string;
    rating: number;
    description?: string;
}

export interface ActionCardData {
  id: string;
  title: string;
  status: 'HIGH PRIORITY' | 'MEDIUM PRIORITY' | 'LOW PRIORITY';
  description: string;
  financials: Financials;
  environmentalImpact: {
    carbonReduction: string;
    detail: string;
  };
  financing: FinancingDetail;
  incentives: Incentive[];
  vendors?: Vendor[]; // Added vendors
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ApplicationField {
    id: string;
    label: string;
    value: string;
    type: 'text' | 'number' | 'date' | 'email' | 'textarea';
    required?: boolean;
}

export interface ApplicationFormData {
    programName: string;
    agencyName: string; // e.g., IRS, PG&E
    fields: ApplicationField[];
}

export interface User {
    id: string;
    email: string;
    name: string;
}