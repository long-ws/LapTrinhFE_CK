import { ACTION, CONNECTION_STATUS, SERVER_EVENT, SOCKET_STATUS } from '../constants/socket.constants';
import type {
  ConnectionStatus,
  SocketEvent,
} from '../constants/socket.constants';
import type { SocketEnvelope, SocketResponse } from '../types/socket.types';
import { ServerError } from './serverError';

const REQUEST_TIMEOUT_MS = 15000;
const RECONNECT_DELAY = 3000;
const FALLBACK_SOCKET_URL = 'wss://chat.longapp.io.vn/chat/chat';

function resolveSocketUrl(): string {
  const configuredSocketUrl = import.meta.env.VITE_WS_URL;
  if (
    typeof configuredSocketUrl !== 'string' ||
    configuredSocketUrl.trim() === ''
  ) {
    return FALLBACK_SOCKET_URL;
  }
  return configuredSocketUrl;
}

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timeoutId: number;
  timedOut: boolean;
}

class WebSocketService {
  private readonly socketUrl = resolveSocketUrl();
  private socket: WebSocket | null = null;
  private connectionPromise: Promise<void> | null = null;
  private reconnectTimer: number | null = null;
  private closedByUser = false;
  private readonly pendingRequests = new Map<string, PendingRequest[]>();
  private readonly messageListeners = new Set<
    (response: SocketResponse) => void
  >();
  private readonly closeListeners = new Set<() => void>();
  private readonly openListeners = new Set<() => void>();
  private connectionStatus: ConnectionStatus = CONNECTION_STATUS.DISCONNECTED;
  private readonly connectionStatusListeners = new Set<() => void>();

  public getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  public subscribeConnectionStatus(listener: () => void): () => void {
    this.connectionStatusListeners.add(listener);
    return () => {
      this.connectionStatusListeners.delete(listener);
    };
  }

  private setConnectionStatus(status: ConnectionStatus): void {
    if (this.connectionStatus === status) {
      return;
    }
    this.connectionStatus = status;
    this.connectionStatusListeners.forEach((listener) => listener());
  }

  private reconnectLater(): void {
    if (this.reconnectTimer !== null) {
      return;
    }
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      void this.connect().catch(() => {
        this.reconnectLater();
      });
    }, RECONNECT_DELAY);
  }

  private removePendingRequest(
    event: SocketEvent,
    request: PendingRequest,
  ): void {
    const queue = this.pendingRequests.get(event);
    if (queue === undefined) {
      return;
    }
    const index = queue.indexOf(request);
    if (index !== -1) {
      queue.splice(index, 1);
    }
    if (queue.length === 0) {
      this.pendingRequests.delete(event);
    }
  }

  private rejectAllPending(reason: Error): void {
    this.pendingRequests.forEach((queue) => {
      queue.forEach((pendingRequest) => {
        window.clearTimeout(pendingRequest.timeoutId);
        pendingRequest.reject(reason);
      });
    });
    this.pendingRequests.clear();
  }

  public async connect(): Promise<void> {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return;
    }
    if (this.connectionPromise !== null) {
      return this.connectionPromise;
    }

    this.closedByUser = false;
    this.setConnectionStatus(CONNECTION_STATUS.CONNECTING);
    const nextSocket = new WebSocket(this.socketUrl);
    this.socket = nextSocket;
    this.connectionPromise = new Promise<void>((resolve, reject) => {
      nextSocket.onopen = () => {
        this.setConnectionStatus(CONNECTION_STATUS.CONNECTED);
        resolve();
        this.openListeners.forEach((listener) => listener());
      };
      nextSocket.onerror = () =>
        reject(new Error('Không thể kết nối máy chủ chat.'));
      nextSocket.onclose = () => {
        if (this.socket !== nextSocket) {
          return;
        }
        this.socket = null;
        this.pendingRequests.forEach((queue) => {
          queue.forEach((request) => {
            window.clearTimeout(request.timeoutId);
            request.reject(new Error('Kết nối tới máy chủ chat đã bị đóng.'));
          });
        });
        this.pendingRequests.clear();
        this.closeListeners.forEach((listener) => listener());
        if (this.closedByUser) {
          this.setConnectionStatus(CONNECTION_STATUS.DISCONNECTED);
        } else {
          this.setConnectionStatus(CONNECTION_STATUS.CONNECTING);
          this.reconnectLater();
        }
      };
      nextSocket.onmessage = (message) => {
        let response: SocketResponse;
        try {
          response = JSON.parse(String(message.data)) as SocketResponse;
        } catch {
          return;
        }

        this.messageListeners.forEach((listener) => listener(response));

        const queue = this.pendingRequests.get(response.event);
        const request = queue?.shift();
        if (queue !== undefined && queue.length === 0) {
          this.pendingRequests.delete(response.event);
        }
        if (request === undefined) {
          if (
            response.status === SOCKET_STATUS.ERROR &&
            response.event === SERVER_EVENT.AUTH
          ) {
            this.rejectAllPending(
              new ServerError(
                response.mes ?? `Máy chủ báo lỗi ${response.event}.`,
                response.event,
                response.status,
              ),
            );
          }
          return;
        }
        if (request.timedOut) {
          // Yêu cầu đã timeout nhưng phản hồi tới muộn: bỏ qua phản hồi này
          // để giữ đúng thứ tự ghép cặp cho các yêu cầu còn lại trong hàng đợi.
          return;
        }
        window.clearTimeout(request.timeoutId);
        if (response.status === SOCKET_STATUS.SUCCESS) {
          request.resolve(response.data);
        } else {
          request.reject(
            new ServerError(
              response.mes ?? `Yêu cầu ${response.event} thất bại.`,
              response.event,
              response.status,
            ),
          );
        }
      };
    });

    const activeConnection = this.connectionPromise;
    try {
      await activeConnection;
    } finally {
      if (this.connectionPromise === activeConnection) {
        this.connectionPromise = null;
      }
    }
  }

  public async send<T>(
    event: SocketEvent,
    data?: Record<string, unknown>,
  ): Promise<T> {
    await this.connect();
    if (this.socket === null || this.socket.readyState !== WebSocket.OPEN) {
      throw new Error('Kết nối tới máy chủ chat chưa sẵn sàng.');
    }

    const payload: SocketEnvelope =
      data === undefined
        ? { action: ACTION, data: { event } }
        : { action: ACTION, data: { event, data } };

    let resolveRequest!: (value: T) => void;
    let rejectRequest!: (reason: Error) => void;
    const requestPromise = new Promise<T>((resolve, reject) => {
      resolveRequest = resolve;
      rejectRequest = reject;
    });

    const pendingRequest: PendingRequest = {
      resolve: (value) => resolveRequest(value as T),
      reject: rejectRequest,
      timeoutId: 0,
      timedOut: false,
    };
    pendingRequest.timeoutId = window.setTimeout(() => {
      // Đánh dấu timeout nhưng vẫn giữ yêu cầu trong hàng đợi để phản hồi
      // (dù tới muộn) không bị ghép nhầm cho yêu cầu kế tiếp.
      pendingRequest.timedOut = true;
      rejectRequest(new Error(`Máy chủ không phản hồi yêu cầu ${event}.`));
    }, REQUEST_TIMEOUT_MS);

    const queue = this.pendingRequests.get(event);
    if (queue === undefined) {
      this.pendingRequests.set(event, [pendingRequest]);
    } else {
      queue.push(pendingRequest);
    }

    try {
      this.socket.send(JSON.stringify(payload));
    } catch {
      window.clearTimeout(pendingRequest.timeoutId);
      this.removePendingRequest(event, pendingRequest);
      rejectRequest(new Error('Không gửi được yêu cầu tới máy chủ chat.'));
    }

    return requestPromise;
  }

  public async sendOneWay(
    event: SocketEvent,
    data?: Record<string, unknown>,
  ): Promise<void> {
    await this.connect();
    if (this.socket === null || this.socket.readyState !== WebSocket.OPEN) {
      throw new Error('Kết nối tới máy chủ chat chưa sẵn sàng.');
    }

    const payload: SocketEnvelope =
      data === undefined
        ? { action: ACTION, data: { event } }
        : { action: ACTION, data: { event, data } };
    try {
      this.socket.send(JSON.stringify(payload));
    } catch {
      throw new Error('Không gửi được yêu cầu tới máy chủ chat.');
    }
  }

  public isOpen(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  public close(): void {
    this.closedByUser = true;
    this.setConnectionStatus(CONNECTION_STATUS.DISCONNECTED);
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    const currentSocket = this.socket;
    this.socket = null;
    this.rejectAllPending(new Error('Kết nối tới máy chủ chat đã bị đóng.'));
    this.closeListeners.forEach((listener) => listener());
    currentSocket?.close();
  }

  public onMessage(listener: (response: SocketResponse) => void): () => void {
    this.messageListeners.add(listener);
    return () => {
      this.messageListeners.delete(listener);
    };
  }

  public onClose(listener: () => void): () => void {
    this.closeListeners.add(listener);
    return () => {
      this.closeListeners.delete(listener);
    };
  }

  public onOpen(listener: () => void): () => void {
    this.openListeners.add(listener);
    return () => {
      this.openListeners.delete(listener);
    };
  }
}

export const websocketService = new WebSocketService();
