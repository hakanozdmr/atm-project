import api from './api';

const adminService = {
  getAllCustomers: (page = 0, size = 10) =>
    api.get(`/admin/customers?page=${page}&size=${size}`),

  getCustomerDetail: (id) =>
    api.get(`/admin/customers/${id}`),

  getTodayLogins: () =>
    api.get('/admin/customers/today-logins'),

  searchCustomers: (query) =>
    api.get(`/admin/customers/search?query=${encodeURIComponent(query)}`),

  toggleBlock: (id) =>
    api.put(`/admin/customers/${id}/toggle-block`),
};

export default adminService;
