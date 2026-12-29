import { timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';

export const authenticateInternalService = (req, res, next) => {
  const token = req.headers['x-internal-service-token'];
  const expectedToken = config.internalServiceToken;

  if (
    typeof token !== 'string' ||
    !expectedToken ||
    Buffer.byteLength(token) !== Buffer.byteLength(expectedToken) ||
    !timingSafeEqual(Buffer.from(token), Buffer.from(expectedToken))
  ) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized internal service request'
    });
  }

  next();
};
