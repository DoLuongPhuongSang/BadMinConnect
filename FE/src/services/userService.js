import api from "./api";

const userService = {
  async getProfile() {
    const response = await api.get("/api/users/profile");
    return response.data;
  },

  async updateProfile(data) {
    const response = await api.put("/api/users/profile", data);
    return response.data;
  },

  async uploadAvatar(uri) {
    const formData = new FormData();

    // Extract filename from URI
    const filename = uri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    formData.append("avatar", {
      uri,
      name: filename,
      type,
    });

    const response = await api.post("/api/users/upload-avatar", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async getPlayers(params = {}) {
    const { search, level, area, page = 1, limit = 20 } = params;

    const queryParams = new URLSearchParams();

    if (search) queryParams.append("search", search);

    if (level) queryParams.append("level", level);

    if (area) queryParams.append("area", area);

    queryParams.append("page", page);

    queryParams.append("limit", limit);

    const response = await api.get(
      `/api/users/players?${queryParams.toString()}`
    );

    return response.data;
  },

  async getPlayerById(playerId) {
    const response = await api.get(`/api/users/players/${playerId}`);

    return response.data;
  },
};

export default userService;
