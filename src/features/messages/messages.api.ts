
import api from "../../api/axios";

// Message sender
export interface MessageSender {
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
