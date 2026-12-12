export interface ErrorMessageProps {
  message?: string;
}

const ErrorMessage = ({ message }: ErrorMessageProps) => {
  if (message === undefined || message === '') {
    return null;
  }

  return (
    <p className="error-message" role="alert">
      {message}
    </p>
  );
};

export default ErrorMessage;
