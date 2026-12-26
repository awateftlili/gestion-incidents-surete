export const validateNotificationPayload = (payload) => {
  const errors = [];
  if (!payload?.title || typeof payload.title !== 'string' || payload.title.trim().length < 3) {
    errors.push('Le titre est obligatoire (minimum 3 caractères).');
  }
  if (!payload?.message || typeof payload.message !== 'string' || payload.message.trim().length < 5) {
    errors.push('Le message est obligatoire (minimum 5 caractères).');
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
};
