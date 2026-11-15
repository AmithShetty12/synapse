import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

/**
 * Pulls a friendly message out of our API's { error: { message } } shape,
 * falling back to something reasonable for network-level failures.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error?.message === 'Network Error') {
    return "Couldn't reach the Synapse server. Is it running?";
  }
  return fallback;
}
