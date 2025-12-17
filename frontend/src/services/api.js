import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Posts API
export const postsAPI = {
  // Get all posts with optional query parameters
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/posts', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get single post by ID
  getById: async (id) => {
    try {
      const response = await api.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new post
  create: async (postData) => {
    try {
      const response = await api.post('/posts', postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update post (full update)
  update: async (id, postData) => {
    try {
      const response = await api.put(`/posts/${id}`, postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Partial update
  partialUpdate: async (id, postData) => {
    try {
      const response = await api.patch(`/posts/${id}`, postData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete post
  delete: async (id) => {
    try {
      const response = await api.delete(`/posts/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search posts
  search: async (query) => {
    try {
      const response = await api.get(`/posts/search/${query}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get posts by tag
  getByTag: async (tag) => {
    try {
      const response = await api.get(`/posts/tag/${tag}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get statistics
  getStats: async () => {
    try {
      const response = await api.get('/posts/stats/summary');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default api;
