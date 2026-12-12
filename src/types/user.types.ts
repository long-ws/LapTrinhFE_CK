export type UserStatus = 'online' | 'offline';

export interface User {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  phone?: string;
  bio?: string;
  status: UserStatus;
  lastSeen?: string;
  createdAt?: string;
  updatedAt?: string;
}
