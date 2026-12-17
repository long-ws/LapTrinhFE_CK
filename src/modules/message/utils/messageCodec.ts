import type { MessageReply } from '../types/message.types';

const EMOJI_TOKEN_PATTERN = /\[\[e:([0-9a-fA-F]{4,6})\]\]/g;
const REPLY_PREFIX = '↪ Trả lời @';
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

export function encodeMessageWithReply(
  content: string,
  replyTo?: MessageReply,
): string {
  const encodedContent = replyTo === undefined
    ? content
    : `${REPLY_PREFIX}${replyTo.senderId}: ${replyTo.content}\n${content}`;
  return encodeMessageForServer(encodedContent);
}

export function decodeMessageWithReply(content: string): {
  content: string;
  replyTo?: MessageReply;
} {
  const decodedContent = decodeMessageFromServer(content);
  if (!decodedContent.startsWith(REPLY_PREFIX)) {
    return { content: decodedContent };
  }

  const lineBreakIndex = decodedContent.indexOf('\n');
  if (lineBreakIndex < 0) {
    return { content: decodedContent };
  }

  const replyHeader = decodedContent.slice(REPLY_PREFIX.length, lineBreakIndex);
  const separatorIndex = replyHeader.indexOf(': ');
  if (separatorIndex <= 0) {
    return { content: decodedContent };
  }

  const senderId = replyHeader.slice(0, separatorIndex);
  const quotedContent = replyHeader.slice(separatorIndex + 2);
  const messageContent = decodedContent.slice(lineBreakIndex + 1);
  if (senderId === '' || quotedContent === '' || messageContent === '') {
    return { content: decodedContent };
  }

  return {
    content: messageContent,
    replyTo: { senderId, content: quotedContent },
  };
}
