import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
});

// Issue Fix: API Retry Logic (Simple Implementation)
api.interceptors.response.use(undefined, (err) => {
  const { config, response } = err;
  
  // Only retry if it's a network error or 5xx server error
  if (!config || !config.retry || (response && response.status < 500)) {
    return Promise.reject(err);
  }

  config.retryCount = config.retryCount || 0;

  if (config.retryCount >= config.retry) {
    return Promise.reject(err);
  }

  config.retryCount += 1;
  
  const backoff = new Promise((resolve) => {
    setTimeout(() => {
      resolve(null);
    }, config.retryDelay || 1000);
  });

  return backoff.then(() => api(config));
});

export default api;
