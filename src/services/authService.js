import axios from 'axios';

const API = 'http://localhost:8080/api/auth';

export const login = async (form) => {
  return axios.post('http://localhost:8080/api/auth/login', form, {
    headers: {
      'Content-Type': 'application/json'
    },
    withCredentials: true 
  });
};

