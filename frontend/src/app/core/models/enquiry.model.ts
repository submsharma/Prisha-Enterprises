export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Converted' | 'Closed';

export interface Enquiry {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  location: string | null;
  requirement: string;
  message: string | null;
  status: EnquiryStatus;
  created_at: string;
}

export interface EnquiryPayload {
  name: string;
  phone: string;
  email: string | null;
  location: string | null;
  requirement: string;
  message: string | null;
}

export interface EnquiryResponse<T> {
  success: boolean;
  message: string;
  notificationSent?: boolean;
  data: T;
}
