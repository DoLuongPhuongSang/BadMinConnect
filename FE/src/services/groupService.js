import api from "./api";

const groupService = {
  async getAllGroups(params = {}) {
    try {
      const { search, level, sortBy, page, limit } = params;
      const queryParams = new URLSearchParams();

      if (search) queryParams.append('search', search);
      if (level && level !== 'Tất cả') queryParams.append('level', level);
      if (sortBy) queryParams.append('sortBy', sortBy);
      if (page) queryParams.append('page', page);
      if (limit) queryParams.append('limit', limit);

      const response = await api.get(`/api/groups?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      console.error("Get all groups error:", error);
      throw error;
    }
  },

  async getMyGroups() {
    try {
      const response = await api.get("/api/groups/my-groups");
      return response.data;
    } catch (error) {
      console.error("Get my groups error:", error);
      throw error;
    }
  },

  async getPendingGroups() {
    try {
      const response = await api.get("/api/groups/pending");
      return response.data;
    } catch (error) {
      console.error("Get pending groups error:", error);
      throw error;
    }
  },

  async getGroupById(groupId) {
    try {
      const response = await api.get(`/api/groups/${groupId}`);
      return response.data;
    } catch (error) {
      console.error("Get group by ID error:", error);
      throw error;
    }
  },

  async createGroup(groupData) {
    try {
      const response = await api.post("/api/groups", groupData);
      return response.data;
    } catch (error) {
      console.error("Create group error:", error);
      throw error;
    }
  },

  async joinGroup(groupId) {
    try {
      const response = await api.post(`/api/groups/${groupId}/join`);
      return response.data;
    } catch (error) {
      console.error("Join group error:", error);
      throw error;
    }
  },

  async cancelRequest(groupId) {
    try {
      const response = await api.delete(`/api/groups/${groupId}/cancel`);
      return response.data;
    } catch (error) {
      console.error("Cancel request error:", error);
      throw error;
    }
  },

  async leaveGroup(groupId) {
    try {
      const response = await api.delete(`/api/groups/${groupId}/leave`);
      return response.data;
    } catch (error) {
      console.error("Leave group error:", error);
      throw error;
    }
  },

  async getGroupMembers(groupId, status = 'joined') {
    try {
      const response = await api.get(`/api/groups/${groupId}/members?status=${status}`);
      return response.data;
    } catch (error) {
      console.error("Get group members error:", error);
      throw error;
    }
  },
};

export default groupService;
