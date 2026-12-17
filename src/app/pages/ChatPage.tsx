import { useMemo, useState } from 'react';
import RoomFormModal from '../../modules/room/components/RoomFormModal';
import RoomMemberPicker from '../../modules/room/components/RoomMemberPicker';
import ChatDetailPanel from '../../modules/room/components/ChatDetailPanel';
import ConversationPanel from '../../modules/conversation/components/ConversationPanel';
import ChatArea from '../../modules/message/components/ChatArea';
import { useSession } from '../../modules/auth/hooks/useSession';
import { useOnlineStatusPolling } from '../../modules/presence/hooks/useOnlineStatusPolling';
import { useConversations } from '../../modules/conversation/hooks/useConversations';
import { createDirectConversation } from '../../modules/conversation/mappers/conversationMapper';
import { conversationService } from '../../modules/conversation/services/conversationService';
import { useConversationMessages } from '../../modules/message/hooks/useConversationMessages';
import type { MessageReply } from '../../modules/message/types/message.types';
import { useIncomingChat } from '../../modules/message/hooks/useIncomingChat';
import { useRoomManagement } from '../../modules/room/hooks/useRoomManagement';
import { notify } from '../../shared/notifications/notify';
import './chat.css';

const ChatPage = () => {
  const session = useSession();
  const currentUserId = session?.username ?? '';

  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isJoinRoomOpen, setIsJoinRoomOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [roomMembers, setRoomMembers] = useState<string[]>([]);

  const {
    conversations,
    conversationsRef,
    selectedConversationId,
    selectedConversation,
    setSelectedConversationId,
    filteredConversations,
    hiddenConversations,
    searchValue,
    setSearchValue,
    isLoadingConversations,
    replaceConversations,
    removeConversation,
    appendConversationIfMissing,
    updateConversationParticipants,
    hideConversation,
    unhideConversation,
    deleteConversation,
  } = useConversations();

  const memberSuggestions = useMemo(() => {
    const names = conversations
      .filter(
        (conversation) =>
          conversation.type === 'direct' && conversation.name !== undefined,
      )
      .map((conversation) => conversation.name as string);
    return Array.from(new Set(names));
  }, [conversations]);

  useOnlineStatusPolling(conversations);

  const {
    conversationMessages,
    isLoadingMessages,
    isLoadingOlderMessages,
    hasOlderMessages,
    sendMessage,
    deleteMessageForMe,
    loadOlderMessages,
    appendIncomingMessage,
    clearMessagesForConversation,
  } = useConversationMessages({
    conversations,
    selectedConversationId,
    conversationsRef,
    currentUserId,
    onMembersLoaded: updateConversationParticipants,
  });

  useIncomingChat({
    conversationsRef,
    onConversationDiscovered: appendConversationIfMissing,
    onMessageReceived: appendIncomingMessage,
  });

  const { createRoom, joinRoom, leaveRoom } = useRoomManagement({
    onConversationsReplaced: replaceConversations,
    onConversationSelected: setSelectedConversationId,
    onConversationClosed: removeConversation,
    onMessagesCleared: clearMessagesForConversation,
    onDetailClosed: () => setIsDetailOpen(false),
  });

  const startDirectChat = async (username: string) => {
    const exists = await conversationService.checkUserExists(username);
    if (!exists) {
      throw new Error('Không tìm thấy tài khoản này.');
    }

    const conversation = createDirectConversation(username);
    appendConversationIfMissing(conversation);
    setSelectedConversationId(conversation.id);
  };

  const openMemberDirectChat = async (username: string) => {
    try {
      await startDirectChat(username);
    } catch (error: unknown) {
      notify.error(
        error instanceof Error
          ? error.message
          : 'Không thể mở cuộc trò chuyện riêng với thành viên này.',
      );
    }
  };

  return (
    <div
      className={`chat-page${selectedConversationId !== null ? ' chat-page-detail' : ''}`}
    >
      <ConversationPanel
        conversations={filteredConversations}
        hiddenConversations={hiddenConversations}
        activeConversationId={selectedConversationId ?? undefined}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        isLoading={isLoadingConversations}
        onSelectConversation={setSelectedConversationId}
        onNewChat={() => setIsNewChatOpen(true)}
        onCreateRoom={() => {
          setRoomMembers([]);
          setIsCreateRoomOpen(true);
        }}
        onJoinRoom={() => setIsJoinRoomOpen(true)}
        onHideConversation={hideConversation}
        onUnhideConversation={unhideConversation}
        onDeleteConversation={(id) => {
          clearMessagesForConversation(id);
          deleteConversation(id);
        }}
      />

      <ChatArea
        conversation={selectedConversation}
        messages={conversationMessages}
        currentUserId={currentUserId}
        isLoadingMessages={isLoadingMessages}
        hasOlderMessages={hasOlderMessages}
        isLoadingOlderMessages={isLoadingOlderMessages}
        onLoadOlderMessages={() => {
          void loadOlderMessages();
        }}
        onDeleteMessageForMe={deleteMessageForMe}
        onSendMessage={(content, replyTo?: MessageReply) => {
          void sendMessage(content, replyTo);
        }}
        onOpenDetail={() => setIsDetailOpen(true)}
        onBack={() => setSelectedConversationId(null)}
      />

      <RoomFormModal
        isOpen={isNewChatOpen}
        title="Chat với người dùng"
        inputId="new-chat-username"
        label="Tên đăng nhập"
        placeholder="Nhập tên đăng nhập..."
        submitLabel="Bắt đầu chat"
        submittingLabel="Đang kiểm tra..."
        emptyMessage="Vui lòng nhập tên đăng nhập"
        errorFallbackMessage="Không bắt đầu được cuộc trò chuyện."
        hint="Hệ thống sẽ kiểm tra tài khoản có tồn tại trước khi mở cuộc trò chuyện."
        onClose={() => setIsNewChatOpen(false)}
        onSubmit={startDirectChat}
      />

      <RoomFormModal
        isOpen={isCreateRoomOpen}
        title="Tạo phòng chat"
        inputId="room-name"
        placeholder="Nhập tên phòng..."
        submitLabel="Tạo phòng"
        submittingLabel="Đang tạo..."
        errorFallbackMessage="Không thể tạo phòng."
        hint='Bạn là chủ phòng. Thành viên được thêm sẽ nhận tin nhắn mời kèm tên phòng để tự tham gia.'
        extraContent={
          <RoomMemberPicker
            selected={roomMembers}
            onChange={setRoomMembers}
            suggestions={memberSuggestions}
            exclude={[currentUserId]}
          />
        }
        onClose={() => {
          setIsCreateRoomOpen(false);
          setRoomMembers([]);
        }}
        onSubmit={(roomName) => createRoom(roomName, roomMembers)}
      />

      <RoomFormModal
        isOpen={isJoinRoomOpen}
        title="Tham gia phòng chat"
        inputId="join-room-name"
        placeholder="Nhập tên phòng cần tham gia..."
        submitLabel="Tham gia"
        submittingLabel="Đang tham gia..."
        errorFallbackMessage="Không tham gia được phòng."
        onClose={() => setIsJoinRoomOpen(false)}
        onSubmit={joinRoom}
      />

      <ChatDetailPanel
        key={selectedConversationId === null ? 'none' : selectedConversationId}
        conversation={
          selectedConversation === null ? undefined : selectedConversation
        }
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        currentUsername={currentUserId}
        onSelectMember={(username) => {
          void openMemberDirectChat(username);
        }}
        onLeaveRoom={(id, name) => {
          void leaveRoom(id, name);
        }}
      />
    </div>
  );
};

export default ChatPage;
