// app/admin/dashboard/custom/types/index.ts

export interface UploadedMedia {
  file?: File;
  url?: string;
  preview: string;
  description: string;
}

export interface BillItem {
  name: string;
  amount: number;
}

export interface OrderPayload {
  customerName: string;
  whatsapp: string;
  intakeDate: string;
  targetDelivery: string;
  isPriority: boolean;
  status: string;
  itemSpecs: string;
  refLink: string;
  billItems: BillItem[];
  totalAmount: number;
  advancePaid: number;
  pendingBalance: number;
  assignedArtisan: string;
  artisanMobile: string;
  remarks: string;
  measurements?: any[];
  workImages?: any[];
  video?: string | null;
}