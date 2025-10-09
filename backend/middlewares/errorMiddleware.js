import logger from '../utils/logger.js';

const errorHandler = (err, req, res, next) => {
  logger.error({ error: err.message, stack: err.stack }, 'Unhandled error');

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

export default errorHandler;
