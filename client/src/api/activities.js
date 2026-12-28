import axiosClient from './axiosClient';

export const getActivities = (params) => axiosClient.get('/activities', { params }).then((r) => r.data);
export const getActivity = (id) => axiosClient.get(`/activities/${id}`).then((r) => r.data);
export const createActivity = (payload) => axiosClient.post('/activities', payload).then((r) => r.data);
export const updateActivity = (id, payload) =>
  axiosClient.put(`/activities/${id}`, payload).then((r) => r.data);
export const deleteActivity = (id) => axiosClient.delete(`/activities/${id}`).then((r) => r.data);
export const allocateItemToActivity = (id, payload) =>
  axiosClient.post(`/activities/${id}/allocate`, payload).then((r) => r.data);
