
import api from "../../api/axios";

// Message sender
export interface MessageSender {
  _id: string;
  name: string;
  profilePicture: string | null;
}
// Message receiver
export interface MessageReceiver {
  _id: string;
  name: string;
  profilePicture: string | null;
}

// Message
export interface Message {
  _id: string;
  sender: MessageSender;
  receiver: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

// Sent message
export interface SentMessage {
  _id: string;
  sender: string;
  receiver: MessageReceiver;
  content: string;
  isRead: boolean;
  createdAt: string;
}
// Pagination
export interface MessagePagination {
  currentPage: number;
  limit: number;
  totalMessages: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// Get received messages response
export interface GetMessagesResponse {
  success: boolean;
  pagination: MessagePagination;
  results: number;
  data: Message[];
}
// Get sent messages response
export interface GetSentMessagesResponse {
  success: boolean;
  pagination: MessagePagination;
  results: number;
  data: SentMessage[];
}

// Get received messages
export const getMyMessages = async (
  page = 1,
  limit = 10
): Promise<GetMessagesResponse> => {
  const response = await api.get<GetMessagesResponse>(
    `/messages/my-messages?page=${page}&limit=${limit}`
  );

  return response.data;
};


export interface MarkMessageAsReadResponse {
  success: boolean;
  message: string;
  data: Message;
}

export const markMessageAsRead = async (
  messageId: string
): Promise<MarkMessageAsReadResponse> => {
  const response = await api.patch<MarkMessageAsReadResponse>(
    `/messages/${messageId}/read`
  );

  return response.data;
};

export interface UnreadMessagesCountResponse {
  success: boolean;
  unreadCount: number;
}

export const getUnreadMessagesCount =
  async (): Promise<UnreadMessagesCountResponse> => {
    const response = await api.get<UnreadMessagesCountResponse>(
      "/messages/unread-count"
    );

    return response.data;
  };

  // Get sent messages
export const getSentMessages = async (
  page = 1,
  limit = 10
): Promise<GetSentMessagesResponse> => {
  const response = await api.get<GetSentMessagesResponse>(
    `/messages/sent-messages?page=${page}&limit=${limit}`
  );

  return response.data;
};

// Send message request
export interface SendMessageData {
  receiverId: string;
  content: string;
}

// Send message response
export interface SendMessageResponse {
  success: boolean;
  message: string;
  data: SentMessage;
}

// Send message
export const sendMessage = async (
  data: SendMessageData
): Promise<SendMessageResponse> => {
  const response = await api.post<SendMessageResponse>(
    "/messages",
    data
  );

  return response.data;
};

export interface SearchUser {
  _id: string;
  name: string;
  profilePicture: string | null;
}

export interface SearchUsersResponse {
  success: boolean;
  results: number;
  data: SearchUser[];
}

export const searchUsers = async (
  name: string
): Promise<SearchUsersResponse> => {
  const response = await api.get<SearchUsersResponse>(
    `/auth/search?name=${encodeURIComponent(name)}`
  );

  return response.data;
};


export interface MessageActivityItem {
  _id: string;
  count: number;
}

export interface MessageActivityResponse {
  success: boolean;
  data: {
    received: MessageActivityItem[];
    sent: MessageActivityItem[];
  };
}

export const getMessageActivity = async (): Promise<MessageActivityResponse> => {
  const response = await api.get<MessageActivityResponse>(
    "/messages/activity"
  );

  return response.data;
};
