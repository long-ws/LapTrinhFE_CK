import type { User } from '../../../shared/types/user.types';

export interface ChatListEntryRaw {
  name: string;
  type: 0 | 1;
  actionTime: string;
}

type ConversationType = 'direct' | 'group';

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string;
  participants: User[];
  updatedAt: string;
}
