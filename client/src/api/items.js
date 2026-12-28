import axiosClient from './axiosClient';

export const getItems = (params) => axiosClient.get('/items', { params }).then((r) => r.data);
export const getItem = (id) => axiosClient.get(`/items/${id}`).then((r) => r.data);
export const createItem = (payload) => axiosClient.post('/items', payload).then((r) => r.data);
export const updateItem = (id, payload) => axiosClient.put(`/items/${id}`, payload).then((r) => r.data);
export const deleteItem = (id) => axiosClient.delete(`/items/${id}`).then((r) => r.data);
