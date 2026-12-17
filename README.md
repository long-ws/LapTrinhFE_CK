# ViteChat

Ứng dụng chat realtime (nhắn tin 1-1 và chat nhóm) xây dựng bằng React + TypeScript, giao tiếp với máy chủ qua WebSocket.

## Giới thiệu

- Đăng ký / đăng nhập.
- Chat trực tiếp với người dùng khác theo tên (kiểm tra tồn tại tài khoản trước khi bắt đầu).
- Tạo phòng, tham gia / rời phòng, chat nhóm nhiều thành viên.
- Gửi và nhận tin nhắn realtime.
- Hiển thị trạng thái hoạt động (online/offline) của liên hệ.
- Thông báo cho các sự kiện thành công / lỗi.

## Công nghệ sử dụng

| Nhóm | Công nghệ |
| --- | --- |
| Ngôn ngữ | TypeScript ~5.9 |
| UI | React 19.3, React DOM 19.3 |
| Build tool | Vite 8.3 |
| Định tuyến | React Router DOM 7.18 |
| State management | Redux Toolkit 2.16 + React Redux 9.3 |
| Thông báo | react-hot-toast 2.6 |
| Icon | lucide-react 1.65 |
| Realtime | WebSocket (API native của trình duyệt) |
| Lint | ESLint 10 + typescript-eslint |

## Kiến trúc thư mục

Dự án tổ chức theo hướng **feature-module**: mỗi tính năng là một module độc lập, gom chung components / hooks / services / store / types.

```
src/
├── app/                # Khung ứng dụng
│   ├── layouts/        # AuthLayout, MainLayout
│   ├── pages/          # ChatPage
│   └── routes/         # AppRoutes, ProtectedRoute, routePaths
├── modules/            # Các module theo tính năng
│   ├── auth/           # Đăng ký, đăng nhập, phiên, quản lý socket
│   ├── conversation/   # Danh sách hội thoại
│   ├── message/        # Tin nhắn, gửi/nhận chat
│   ├── presence/       # Trạng thái online/offline
│   └── room/           # Tạo/tham gia/rời phòng, thành viên
├── shared/             # Thành phần & tiện ích dùng chung
│   ├── components/     # Header, Navigation
│   ├── constants/      # Hằng số app & socket
│   ├── hooks/          # useAppDispatch, useAppSelector, useConnectionStatus
│   ├── notifications/  # Cấu hình toast
│   ├── services/       # websocketService, xử lý lỗi server
│   ├── store/          # store, rootReducer
│   ├── types/          # Kiểu dữ liệu dùng chung
│   └── utils/          # avatar, datetime
├── assets/             # Hình ảnh, icon, style
├── App.tsx
├── main.tsx
└── index.css
```

Mỗi module trong `modules/` có cấu trúc con thống nhất:

- `components/` — UI của module
- `hooks/` — logic React
- `services/` — gọi API/WebSocket
- `store/` — Redux (actions, reducer, selectors) nếu có state
- `mappers/` — chuyển đổi dữ liệu từ server sang model
- `types/` — định nghĩa kiểu

### Giao tiếp WebSocket

Các sự kiện (event) được hỗ trợ:

| Event | Mô tả |
| --- | --- |
| `REGISTER` | Đăng ký tài khoản |
| `LOGIN` | Đăng nhập |
| `RE_LOGIN` | Khôi phục phiên đăng nhập |
| `LOGOUT` | Đăng xuất |
| `GET_USER_LIST` | Lấy danh sách người dùng |
| `CREATE_ROOM` | Tạo phòng |
| `JOIN_ROOM` | Tham gia phòng |
| `OUT_ROOM` | Rời phòng |
| `GET_ROOM_CHAT_MES` | Lấy tin nhắn trong phòng |
| `GET_PEOPLE_CHAT_MES` | Lấy tin nhắn 1-1 |
| `SEND_CHAT` | Gửi tin nhắn |
| `CHECK_USER_ONLINE` | Kiểm tra trạng thái online |
| `CHECK_USER_EXIST` | Kiểm tra tài khoản tồn tại |

## Định tuyến

| Đường dẫn | Màn hình |
| --- | --- |
| `/` | Chuyển hướng về `/chat` |
| `/login` | Đăng nhập |
| `/register` | Đăng ký |
| `/chat` | Màn hình chat chính (yêu cầu đăng nhập) |

## Cài đặt và chạy

Yêu cầu: Node.js 18+ và npm.

```bash
# Cài đặt phụ thuộc
npm install

# Chạy môi trường phát triển (mặc định http://localhost:5173)
npm run dev

# Build bản production
npm run build

# Xem thử bản build
npm run preview

# Kiểm tra lint
npm run lint
```

## Biến môi trường

Tạo file `.env` ở thư mục gốc dự án:

```
VITE_WS_URL=wss://chat.longapp.io.vn/chat/chat
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-preset
```

| Biến | Mô tả |
| --- | --- |
| `VITE_WS_URL` | Địa chỉ máy chủ WebSocket của ứng dụng chat |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloud name của tài khoản Cloudinary, dùng để tải ảnh đính kèm |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Upload preset ở chế độ **Unsigned**, cho phép trình duyệt tải ảnh trực tiếp lên Cloudinary |

> Máy chủ chat chỉ lưu được tin nhắn ngắn (~1500 ký tự) nên ảnh không thể gửi dạng base64. Ảnh được tải lên Cloudinary trước, sau đó chỉ gửi URL ngắn qua khung chat. Cần tạo tài khoản Cloudinary, bật một upload preset ở chế độ Unsigned rồi điền hai biến trên (khi deploy GitHub Pages thì khai báo trong Repository secrets cùng tên).

## Scripts

| Lệnh | Mô tả |
| --- | --- |
| `npm run dev` | Chạy dev server (Vite) |
| `npm run build` | Kiểm tra kiểu (`tsc -b`) và build production |
| `npm run lint` | Chạy ESLint trên toàn bộ mã nguồn |
| `npm run preview` | Xem trước bản build production |
