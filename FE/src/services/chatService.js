import api from "./api";

const chatService = {
  async getConversations() {
    const response = await api.get("/chat/conversations");
    return response.data;
  },

  async getMessages(conversationId, before = null) {
    const params = {};
    if (before) {
      params.before = before;
    }
    const response = await api.get(
      `/chat/conversations/${conversationId}/messages`,
      { params }
    );

    return response.data;
  },

  async createConversation(
    type,
    participantIds,
    name = null,
    avatar = null,
    courtId = null
  ) {
    const response = await api.post("/chat/conversations", {
      type,
      participantIds,
      name,
      avatar,
      courtId,
    });

    return response.data;
  },

  async searchUsers(query) {
    const response = await api.get("/chat/users/search", {
      params: { query },
    });

    return response.data;
  },
};

export default chatService;
