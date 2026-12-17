// Máy chủ chat chỉ chịu được ký tự tối đa 3 byte UTF-8: mọi ký tự ngoài BMP
// (emoji hiện đại như 🚀 😀, tức 4 byte) làm máy chủ đóng kết nối WebSocket
// (mã 1002 "Session error") nên tin nhắn không được lưu vào DB.
// Vì vậy trước khi gửi ta mã hoá các ký tự này thành chuỗi ASCII an toàn,
// và giải mã lại khi nhận/hiển thị tin nhắn.

const EMOJI_TOKEN_PATTERN = /\[\[e:([0-9a-fA-F]{4,6})\]\]/g;
const BMP_MAX_CODE_POINT = 0xffff;
const MIN_ASTRAL_CODE_POINT = 0x10000;
const MAX_CODE_POINT = 0x10ffff;

export function encodeMessageForServer(content: string): string {
  let result = '';
  for (const character of content) {
    const codePoint = character.codePointAt(0) ?? 0;
    if (codePoint > BMP_MAX_CODE_POINT) {
      result += `[[e:${codePoint.toString(16).toUpperCase()}]]`;
    } else {
      result += character;
    }
  }
  return result;
}

export function decodeMessageFromServer(content: string): string {
  return content.replace(EMOJI_TOKEN_PATTERN, (token, hexCode: string) => {
    const codePoint = Number.parseInt(hexCode, 16);
    if (
      Number.isNaN(codePoint) ||
      codePoint < MIN_ASTRAL_CODE_POINT ||
      codePoint > MAX_CODE_POINT
    ) {
      return token;
    }
    return String.fromCodePoint(codePoint);
  });
}
