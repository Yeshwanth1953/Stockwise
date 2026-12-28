import axiosClient from './axiosClient';

export const getEquipmentLogs = (params) =>
  axiosClient.get('/equipment-logs', { params }).then((r) => r.data);
export const issueEquipment = (payload) =>
  axiosClient.post('/equipment-logs', payload).then((r) => r.data);
export const returnEquipment = (id, payload) =>
  axiosClient.put(`/equipment-logs/${id}/return`, payload).then((r) => r.data);
