export interface MasterStatus {
  _id: string;
  category: string;  // e.g. 'ORDER_STATUS', 'PAYMENT_STATUS'
  code: string;      // e.g. 'pending', 'paid'
  label: string;     // e.g. 'Pending', 'Paid'
  colorWeb?: string; // e.g. 'orange', 'green'
  colorMobile?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Platform {
  _id: string;
  name: string;
  logo?: string;
  isActive: boolean;
}
