import { ChatMessage } from './IChatService';

export interface IChatRepository {
  saveMessage(message: ChatMessage): Promise<void>;
  getMessages(): Promise<ChatMessage[]>;
  clearMessages(): Promise<void>;
  deleteMessage(id: string): Promise<void>;
}
