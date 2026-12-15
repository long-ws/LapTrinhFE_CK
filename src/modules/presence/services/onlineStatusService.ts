import { SOCKET_EVENTS } from '../../../shared/constants/socket.constants';
import type { BooleanStatusResponse } from '../../../shared/types/socket.types';
import { websocketService } from '../../../shared/services/websocketService';

class OnlineStatusService {
  private lastCheck: Promise<unknown> = Promise.resolve();

  public checkOnline(username: string): Promise<boolean> {
    const previousCheck = this.lastCheck;
    const currentCheck = this.sendCheckRequest(previousCheck, username);
    this.lastCheck = this.ignoreError(currentCheck);
    return currentCheck;
  }

  private async sendCheckRequest(
    previousCheck: Promise<unknown>,
    username: string,
  ): Promise<boolean> {
    await previousCheck;

    const response = await websocketService.send<BooleanStatusResponse>(
      SOCKET_EVENTS.CHECK_USER_ONLINE,
      { user: username },
    );
    return response.status === true;
  }

  private async ignoreError(request: Promise<unknown>): Promise<void> {
    try {
      await request;
    } catch {
      // Bỏ qua lỗi để không chặn luồng kiểm tra trạng thái kế tiếp.
    }
  }
}

export const onlineStatusService = new OnlineStatusService();
