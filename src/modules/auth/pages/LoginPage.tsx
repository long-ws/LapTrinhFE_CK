import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '../../../app/routes/routePaths';
import { notify } from '../../../shared/notifications/notify';
import { authService } from '../services/authService';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const registeredUsername = location.state?.username ?? '';
  const [username, setUsername] = useState<string>(registeredUsername);
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      notify.error('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.login(username.trim(), password);
      navigate(ROUTE_PATHS.CHAT);
    } catch (loginError) {
      notify.error(
        loginError instanceof Error
          ? loginError.message
          : 'Đăng nhập thất bại.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-header">
        <h1>Chào mừng bạn trở lại</h1>
        <p>Đăng nhập để tiếp tục trò chuyện</p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Ví dụ: ten_dang_nhap"
            autoComplete="username"
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Mật khẩu</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
          />
        </div>
        <button type="submit" className="auth-button" disabled={isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
      <div className="auth-footer">
        Chưa có tài khoản? <Link to={ROUTE_PATHS.REGISTER}>Đăng ký ngay</Link>
      </div>
    </div>
  );
};

export default LoginPage;
