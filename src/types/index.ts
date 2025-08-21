export interface Cafe {
  id: string;
  name: string;
  description: string;
  location: string;
  employees: number;
  hasLogo: boolean;
  logo: string;
  logoContentType: string;
}

export interface Employee {
  id: string;
  name: string;
  emailAddress: string;
  phoneNumber: string;
  cafeName?: string;
  startDate?: string;
  days_worked: number;
  gender: "Male" | "Female" | "Other";
  cafeId?: string;
}

export interface CafeFormData {
  name: string;
  description: string;
  logo: File | string | null;
  location: string;
}

export interface EmployeeFormData {
  name: string;
  emailAddress: string;
  phoneNumber: string;
  gender: string;
  cafeId?: string;
  cafeName?: string;
  startDate?: string;
}

export interface AssignCafeRequest {
  cafeId: string;
  startDate: Date;
}
