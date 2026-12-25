/** Passes a rejected promise to the error handler. Express 4 would leave the request hanging. */
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
