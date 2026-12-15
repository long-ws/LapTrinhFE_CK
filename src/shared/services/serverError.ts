import type { SocketStatus } from '../constants/socket.constants';

export class ServerError extends Error {
  public readonly event: string;
  public readonly status: SocketStatus;

  public constructor(
    message: string,
    event: string,
    status: SocketStatus,
  ) {
    super(message);
    this.name = 'ServerError';
    this.event = event;
    this.status = status;
  }
}
