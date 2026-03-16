import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

export const getHoldings = (clientId) =>
  api.get(`/clients/${clientId}/holdings`);

export const getModelFunds = () =>
  api.get('/model-funds');

export const calculateRebalance = (clientId) =>
  api.get(`/rebalance/calculate/${clientId}`);

export const saveRebalance = (data) =>
  api.post('/rebalance/save', data);

export const getHistory = (clientId) =>
  api.get(`/rebalance/history/${clientId}`);

export const updateModelFunds = (funds) =>
  api.put('/model-funds', funds);
