import axiosClient from './axiosClient';

// CSV downloads need the Authorization header, so we fetch as a blob through
// the authenticated axios client rather than linking straight to the URL.
export const downloadReport = async (type, filename) => {
  const res = await axiosClient.get(`/reports/${type}.csv`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
