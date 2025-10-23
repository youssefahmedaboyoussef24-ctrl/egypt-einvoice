export interface JwtPayload {
  id: number;
  email: string;
  role: string;
  companyId?: number;
  iat?: number;
  exp?: number;
}