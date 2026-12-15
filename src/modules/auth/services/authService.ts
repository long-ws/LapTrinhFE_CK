import {
  SERVER_EVENT,
  SOCKET_EVENTS,
  SOCKET_STATUS,
} from '../../../shared/constants/socket.constants';
import { ServerError } from '../../../shared/services/serverError';
import { websocketService } from '../../../shared/services/websocketService';
import type { ChatListEntryRaw } from '../../conversation/types/conversation.types';

const SESSION_KEY = 'connectchat_session';

export interface AuthSession {
  username: string;
  reloginCode: string;
}

class AuthService {
  private isAuthenticated = false;
  private reLoginPromise: Promise<void> | null = null;
  private readonly sessionExpiredHandlers = new Set<() => void>();
  private readonly sessionListeners = new Set<() => void>();
  private session: AuthSession | null = null;

  public constructor() {
    this.session = this.readSession();
    websocketService.onClose(() => {
      this.isAuthenticated = false;
    });
    websocketService.onOpen(() => {
      if (this.session !== null) {
        void this.ensureAuthenticated().catch(() => undefined);
      }
    });
    websocketService.onMessage((response) => {
      if (
        response.event === SERVER_EVENT.AUTH &&
        response.status === SOCKET_STATUS.ERROR
      ) {
        this.recoverSession();
      }
    });
  }

  public onSessionExpired(listener: () => void): () => void {
    this.sessionExpiredHandlers.add(listener);
    return () => {
      this.sessionExpiredHandlers.delete(listener);
    };
  }

  public getSession(): AuthSession | null {
    return this.session;
  }

  public subscribeSession(listener: () => void): () => void {
    this.sessionListeners.add(listener);
    return () => {
      this.sessionListeners.delete(listener);
    };
  }

  private setSession(session: AuthSession | null): void {
    this.session = session;
    this.sessionListeners.forEach((listener) => listener());
  }

  public async register(
    username: string,
    password: string,
  ): Promise<{ success: boolean; message: string }> {
    const message = await websocketService.send<string>(
      SOCKET_EVENTS.REGISTER,
      {
        user: username,
        pass: password,
      },
    );
    return { success: true, message: message ?? 'Đăng ký thành công.' };
  }

  public async login(
    username: string,
    password: string,
  ): Promise<{ success: boolean; message: string }> {
    const response = await websocketService.send<{ RE_LOGIN_CODE?: string }>(
      SOCKET_EVENTS.LOGIN,
      {
        user: username,
        pass: password,
      },
    );
    if (response.RE_LOGIN_CODE === undefined) {
      throw new Error('Máy chủ đăng nhập thành công nhưng không trả mã phiên.');
    }

    this.saveSession({ username, reloginCode: response.RE_LOGIN_CODE });
    this.isAuthenticated = true;
    return { success: true, message: 'Đăng nhập thành công.' };
  }

  public async ensureAuthenticated(): Promise<void> {
    if (this.isAuthenticated && websocketService.isOpen()) {
      return;
    }
    if (this.reLoginPromise !== null) {
      return this.reLoginPromise;
    }

    this.reLoginPromise = (async () => {
      const session = this.session;
      if (session === null) {
        this.clearSession();
        throw new Error(
          'Phiên đăng nhập không tồn tại. Vui lòng đăng nhập lại.',
        );
      }

      let response: { RE_LOGIN_CODE?: string };
      try {
        response = await websocketService.send<{ RE_LOGIN_CODE?: string }>(
          SOCKET_EVENTS.RE_LOGIN,
          {
            user: session.username,
            code: session.reloginCode,
          },
        );
      } catch (error) {
        if (
          error instanceof ServerError &&
          error.event === SOCKET_EVENTS.RE_LOGIN &&
          error.status === SOCKET_STATUS.ERROR
        ) {
          this.clearSession();
        }
        throw error instanceof Error
          ? error
          : new Error('Không thể kết nối máy chủ chat.');
      }
      if (response.RE_LOGIN_CODE === undefined) {
        this.clearSession();
        throw new Error(
          'Máy chủ không trả mã phiên mới. Vui lòng đăng nhập lại.',
        );
      }

      this.saveSession({
        username: session.username,
        reloginCode: response.RE_LOGIN_CODE,
      });
      this.isAuthenticated = true;
    })();

    try {
      await this.reLoginPromise;
    } finally {
      this.reLoginPromise = null;
    }
  }

  public async getUserList(): Promise<ChatListEntryRaw[]> {
    await this.ensureAuthenticated();
    const chatListEntries = await websocketService.send<ChatListEntryRaw[]>(
      SOCKET_EVENTS.GET_USER_LIST,
      {},
    );
    return Array.isArray(chatListEntries) ? chatListEntries : [];
  }

  public async logout(): Promise<void> {
    try {
      if (this.isAuthenticated && this.session !== null) {
        await websocketService.send<string>(SOCKET_EVENTS.LOGOUT);
      }
    } finally {
      sessionStorage.removeItem(SESSION_KEY);
      this.isAuthenticated = false;
      this.setSession(null);
      websocketService.close();
    }
  }

  private recoverSession(): void {
    this.isAuthenticated = false;
    void this.ensureAuthenticated().catch(() => undefined);
  }

  private clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.isAuthenticated = false;
    this.setSession(null);
    this.sessionExpiredHandlers.forEach((handler) => handler());
  }

  private readSession(): AuthSession | null {
    const storedSession = sessionStorage.getItem(SESSION_KEY);
    if (storedSession === null) {
      return null;
    }

    try {
      return JSON.parse(storedSession) as AuthSession;
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }

  private saveSession(session: AuthSession): void {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.setSession(session);
  }
}

export const authService = new AuthService();
