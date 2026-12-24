const mongoose = require("mongoose");

class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

/** Wraps async route handlers so errors reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const isObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/** Find a document that belongs to the logged-in user, or throw 404. */
async function findOwned(Model, id, userId, ownerField = "owner") {
  if (!isObjectId(id)) throw new AppError("Invalid id", 400);
  const doc = await Model.findOne({ _id: id, [ownerField]: userId });
  if (!doc) throw new AppError(`${Model.modelName} not found`, 404);
  return doc;
}

/** Copy only allowed fields from an object (prevents mass-assignment of e.g. owner or role). */
const pick = (obj, fields) =>
  fields.reduce((acc, f) => (obj[f] !== undefined ? { ...acc, [f]: obj[f] } : acc), {});

module.exports = { AppError, asyncHandler, isObjectId, findOwned, pick };
