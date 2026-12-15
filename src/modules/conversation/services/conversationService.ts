import { SOCKET_EVENTS } from '../../../shared/constants/socket.constants';
import type { BooleanStatusResponse } from '../../../shared/types/socket.types';
import { websocketService } from '../../../shared/services/websocketService';
import { authService } from '../../auth/services/authService';

class ConversationService {
  public async checkUserExists(username: string): Promise<boolean> {
    const normalizedUsername = username.trim();
    if (normalizedUsername === '') {
      throw new Error('Vui lòng nhập tên đăng nhập.');
    }

    await authService.ensureAuthenticated();
    const response = await websocketService.send<BooleanStatusResponse>(
      SOCKET_EVENTS.CHECK_USER_EXIST,
      { user: normalizedUsername },
    );
    return response.status === true;
  }
}

export const conversationService = new ConversationService();
