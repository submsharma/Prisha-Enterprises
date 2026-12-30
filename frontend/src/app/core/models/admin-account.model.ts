export interface AdminAccount {
  id: number;
  name: string;
  email: string;
  role: string;
  status: boolean | number;
  last_login: string | null;
  created_at: string;
}

export interface AdminAccountPayload {
  name: string;
  email: string;
  password?: string;
}

export interface AdminAccountsResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
