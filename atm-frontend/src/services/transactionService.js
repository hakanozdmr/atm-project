import api from './api';

const transactionService = {
  getProfile: () =>
    api.get('/customer/profile'),

  deposit: (amount) =>
    api.post('/customer/deposit', { amount }),

  withdraw: (amount) =>
    api.post('/customer/withdraw', { amount }),

  transfer: (targetAccountNumber, amount) =>
    api.post('/customer/transfer', { targetAccountNumber, amount }),

  getTransactionHistory: (page = 0, size = 10) =>
    api.get(`/customer/transactions?page=${page}&size=${size}`),
};

export default transactionService;
