import type { ChatMessage } from '../../message/types/message.types';

export interface RoomMember {
  id: number;
  name: string;
}

export interface RoomInfo {
  name: string;
  own?: string;
  userList: RoomMember[];
  chatData: ChatMessage[];
}
