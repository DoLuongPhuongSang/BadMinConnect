import api from "./api";

const groupMessageService = {
  async getGroupMessages(groupId, params = {}) {
    try {
      const response = await api.get(`/api/group-messages/${groupId}`, {
        params,
      });
      return response.data;
    } catch (error) {
      console.error("Get group messages error:", error);
      throw error;
    }
  },
};

export default groupMessageService;
