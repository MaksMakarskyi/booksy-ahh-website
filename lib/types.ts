export type Role = "employee" | "admin";

export type HardwareStatus = "available" | "in_use" | "repair";

export type Hardware = {
  id: number;
  name: string;
  brand: string;
  description: string | null;
  purchase_date: string | null;
  status: HardwareStatus;
  created_at: string;
  updated_at: string;
};

export type HardwareInput = {
  name: string;
  brand: string;
  description: string | null;
  purchase_date: string | null;
};

export type Rental = {
  id: number;
  user_id: number;
  hardware_id: number;
  name: string;
  brand: string;
  description: string | null;
  rented_at: string;
  returned_at: string | null;
};

export type Profile = {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  created_at: string;
  updated_at: string;
};

export type ProfileInput = {
  email: string;
  password: string;
  full_name: string;
  role: Role;
};

export type Session = {
  access_token: string;
  token_type: string;
  expires_at: string;
};

export type User = {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  expiresAt: number;
};
