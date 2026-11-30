import { apiRequest } from './client.js';

export const registrationApi = {
  create: (registration) => apiRequest('/registrations', {
    method: 'POST',
    body: registration,
  }),
  listMine: () => apiRequest('/registrations/my-submissions'),
  listAll: () => apiRequest('/registrations'),
  listEditRequests: ({ search = '', approvedBy = '', fromDate = '', toDate = '' } = {}) => {
    const query = new URLSearchParams({ search, approvedBy, fromDate, toDate });
    return apiRequest(`/registrations/edit-requests?${query.toString()}`);
  },
  track: (ref, mobile) => apiRequest('/registrations/track', {
    method: 'POST',
    body: { ref, mobile },
  }),
  get: (ref) => apiRequest(`/registrations/${encodeURIComponent(ref)}`),
  review: (ref, changes) => apiRequest(`/registrations/${encodeURIComponent(ref)}/review`, {
    method: 'PATCH',
    body: changes,
  }),
  getInvoice: (ref) => apiRequest(`/registrations/${encodeURIComponent(ref)}/invoice`),
  listPayments: (ref) => apiRequest(`/registrations/${encodeURIComponent(ref)}/payments`),
  recordPayment: (ref, payload) => apiRequest(`/registrations/${encodeURIComponent(ref)}/payments`, {
    method: 'POST',
    body: payload,
  }),
  getReceipt: (ref, receiptNumber) => apiRequest(`/registrations/${encodeURIComponent(ref)}/receipts/${encodeURIComponent(receiptNumber)}`),
  update: (ref, changes) => apiRequest(`/registrations/${encodeURIComponent(ref)}`, {
    method: 'PATCH',
    body: changes,
  }),
  requestEdit: (ref, notes) => apiRequest(`/registrations/${encodeURIComponent(ref)}/request-edit`, {
    method: 'POST',
    body: { notes },
  }),
  reviewEditRequest: (ref, action, reason) => apiRequest(`/registrations/${encodeURIComponent(ref)}/review-edit-request`, {
    method: 'PATCH',
    body: { action, reason },
  }),
  remove: (ref) => apiRequest(`/registrations/${encodeURIComponent(ref)}`, { method: 'DELETE' }),
};
