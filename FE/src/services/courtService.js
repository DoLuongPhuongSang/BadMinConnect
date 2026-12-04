// src/services/courtService.js
import api from "./api";
import { COURT_URL } from "../config/api.config";

/**
 * Court Service - API calls for court management
 */

// Get all courts
export const getCourts = async () => {
  try {
    console.log("Fetching courts from", COURT_URL);
    const response = await api.get("/api/courts");
    console.log("Courts fetched:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching courts:", error);
    throw error;
  }
};

// Get courts on map with filtering options
export const getCourtsOnMap = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams();

    // Add query parameters
    if (params.lat && params.lng) {
      queryParams.append("lat", params.lat);
      queryParams.append("lng", params.lng);
    }

    if (params.radius) queryParams.append("radius", params.radius);
    if (params.time) queryParams.append("time", params.time);
    if (params.minPrice) queryParams.append("minPrice", params.minPrice);
    if (params.maxPrice) queryParams.append("maxPrice", params.maxPrice);
    if (params.rating) queryParams.append("rating", params.rating);
    if (params.amenities) queryParams.append("amenities", params.amenities);

    const url = `/api/courts/map${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching courts on map:", error);
    throw error;
  }
};

// Get court by ID
export const getCourtById = async (courtId) => {
  try {
    const response = await api.get(`/api/courts/${courtId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching court ${courtId}:`, error);
    throw error;
  }
};

// Get court availability
export const getCourtAvailability = async (courtId, params = {}) => {
  try {
    const queryParams = new URLSearchParams();

    if (params.date) queryParams.append("date", params.date);
    if (params.startTime) queryParams.append("startTime", params.startTime);
    if (params.endTime) queryParams.append("endTime", params.endTime);

    const url = `/api/courts/${courtId}/availability${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error(`Error fetching court ${courtId} availability:`, error);
    throw error;
  }
};

// Create new court (for court owners)
export const createCourt = async (courtData) => {
  try {
    const response = await api.post("/api/courts", courtData);
    return response.data;
  } catch (error) {
    console.error("Error creating court:", error);
    throw error;
  }
};

// Update court (for court owners)
export const updateCourt = async (courtId, courtData) => {
  try {
    const response = await api.put(`/api/courts/${courtId}`, courtData);
    return response.data;
  } catch (error) {
    console.error(`Error updating court ${courtId}:`, error);
    throw error;
  }
};

// Delete court (for court owners)
export const deleteCourt = async (courtId) => {
  try {
    const response = await api.delete(`/api/courts/${courtId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting court ${courtId}:`, error);
    throw error;
  }
};

// Upload court images
export const uploadCourtImages = async (images) => {
  try {
    const formData = new FormData();

    images.forEach((image, index) => {
      formData.append("images", {
        uri: image.uri,
        type: image.type || "image/jpeg",
        name: image.name || `court-image-${index}.jpg`,
      });
    });

    const response = await api.post("/api/courts/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error uploading court images:", error);
    throw error;
  }
};

// Seed courts (development only)
export const seedCourts = async () => {
  try {
    const response = await api.post("/api/courts/seed");
    return response.data;
  } catch (error) {
    console.error("Error seeding courts:", error);
    throw error;
  }
};

export default {
  getCourts,
  getCourtsOnMap,
  getCourtById,
  getCourtAvailability,
  createCourt,
  updateCourt,
  deleteCourt,
  uploadCourtImages,
  seedCourts,
};