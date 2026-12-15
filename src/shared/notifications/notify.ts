import toast from 'react-hot-toast';

const SUCCESS_DURATION_MS = 3000;
const ERROR_DURATION_MS = 3000;

export const notify = {
  success(message: string): void {
    toast.success(message, { duration: SUCCESS_DURATION_MS });
  },
  error(message: string): void {
    if (message.trim() === '') {
      return;
    }
    toast.error(message, { duration: ERROR_DURATION_MS });
  },
};
