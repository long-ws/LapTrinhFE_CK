export interface ChatMessage {
  id: number | string;
  name: string;
  to: string;
  mes: string;
  createAt: string;
  type: 0 | 1;
}

export interface MessageReply {
  senderId: string;
  content: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  replyTo?: MessageReply;
}
