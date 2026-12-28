export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (err?.response?.data?.errors?.length) {
    return err.response.data.errors.map((e) => e.message || e).join(', ');
  }
  return err?.response?.data?.message || fallback;
};
