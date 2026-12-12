import { useState } from 'react';
import CreateRoomModal from '../../components/chat/CreateRoomModal';
import JoinRoomModal from '../../components/chat/JoinRoomModal';
import ChatDetailPanel from '../../components/chat/ChatDetailPanel';
import ConversationPanel from '../../components/chat/ConversationPanel';
import ChatArea from '../../components/chat/ChatArea';
import { getAuthSession } from '../../services/authService';
import { useOnlineStatusPolling } from '../../hooks/useOnlineStatusPolling';
import { useConversations } from '../../hooks/chat/useConversations';
import { useConversationMessages } from '../../hooks/chat/useConversationMessages';
import { useIncomingChat } from '../../hooks/chat/useIncomingChat';
import { useRoomManagement } from '../../hooks/chat/useRoomManagement';
import { useRouterConversationSelection } from '../../hooks/chat/useRouterConversationSelection';
import './chat.css';

const ChatPage = () => {
  const session = getAuthSession();
  const currentUserId = session?.username ?? '';
  const senderNames: Record<string, string> = {
    [currentUserId]: session?.username ?? '',
  };

  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);
  const [isJoinRoomOpen, setIsJoinRoomOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const {
    conversations,
    conversationsRef,
    selectedConversationId,
    selectedConversation,
    setSelectedConversationId,
    filteredConversations,
    searchValue,
    setSearchValue,
    isLoadingConversations,
    conversationError,
    setConversationError,
    selectConversation,
    replaceConversations,
    removeConversation,
    appendConversationIfMissing,
    updateConversationParticipants,
  } = useConversations();

  useOnlineStatusPolling(conversations);
  useRouterConversationSelection({
    conversations,
    isLoadingConversations,
    onConversationSelected: setSelectedConversationId,
    onConversationAdded: appendConversationIfMissing,
    onConversationError: setConversationError,
  });

  const {
    conversationMessages,
    messageError,
    setMessageError,
    isLoadingMessages,
    isLoadingOlderMessages,
    hasOlderMessages,
    sendMessage,
    loadOlderMessages,
    appendIncomingMessage,
    clearMessagesForConversation,
  } = useConversationMessages({
    selectedConversationId,
    conversationsRef,
    currentUserId,
    onMembersLoaded: updateConversationParticipants,
  });

  useIncomingChat({
    conversationsRef,
    onConversationDiscovered: appendConversationIfMissing,
    onMessageReceived: appendIncomingMessage,
    onMessageError: setMessageError,
  });

  const { createRoom, joinRoom, leaveRoom } = useRoomManagement({
    onConversationsReplaced: replaceConversations,
    onConversationSelected: setSelectedConversationId,
    onConversationClosed: removeConversation,
    onMessagesCleared: clearMessagesForConversation,
    onError: setConversationError,
    onDetailClosed: () => setIsDetailOpen(false),
  });

  const handleDeleteConversation = (id: string) => {
    removeConversation(id);
    setIsDetailOpen(false);
  };

  return (
    <div className={`chat-page${selectedConversationId !== null ? ' chat-page-detail' : ''}`}>
      <ConversationPanel
        conversations={filteredConversations}
        activeConversationId={selectedConversationId ?? undefined}
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        isLoading={isLoadingConversations}
        errorMessage={conversationError}
        onSelectConversation={selectConversation}
        onCreateRoom={() => setIsCreateRoomOpen(true)}
        onJoinRoom={() => setIsJoinRoomOpen(true)}
      />

      <ChatArea
        conversation={selectedConversation}
        messages={conversationMessages}
        currentUserId={currentUserId}
        senderNames={senderNames}
        isLoadingMessages={isLoadingMessages}
        hasOlderMessages={hasOlderMessages}
        isLoadingOlderMessages={isLoadingOlderMessages}
        messageError={messageError}
        onLoadOlderMessages={() => { void loadOlderMessages(); }}
        onSendMessage={(content) => { void sendMessage(content); }}
        onOpenDetail={() => setIsDetailOpen(true)}
        onBack={() => setSelectedConversationId(null)}
      />

      <CreateRoomModal
        isOpen={isCreateRoomOpen}
        onClose={() => setIsCreateRoomOpen(false)}
        onCreate={(roomName) => { void createRoom(roomName); }}
      />

      <JoinRoomModal
        isOpen={isJoinRoomOpen}
        onClose={() => setIsJoinRoomOpen(false)}
        onJoin={(roomName) => { void joinRoom(roomName); }}
      />

      <ChatDetailPanel
        key={selectedConversationId === null ? 'none' : selectedConversationId}
        conversation={selectedConversation === null ? undefined : selectedConversation}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onDelete={handleDeleteConversation}
        onLeaveRoom={(id, name) => { void leaveRoom(id, name); }}
      />
    </div>
  );
};

export default ChatPage;
