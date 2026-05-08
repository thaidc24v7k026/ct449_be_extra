const ContactService = require('../services/contact.service');
const MongoDB = require('../utils/mongodb.util');
const ApiError = require('../api-error');

exports.create = async (req, res, next) => {
  if (!req.body?.name) {
    return next(new ApiError(400, 'Name can not be empty'));
  }
  try {
    const contactService = new ContactService(MongoDB.client);
    const document = await contactService.create({
      ...req.body,
      userId: req.user.id,
    });
    return res.send(document);
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, 'An error occurred while creating the contact'));
  }
};

exports.findAll = async (req, res, next) => {
  try {
    const contactService = new ContactService(MongoDB.client);
    const { name } = req.query;
    if (name) {
      const documents = await contactService.findByName(name, req.user.id);
      return res.send(documents);
    } else {
      const documents = await contactService.findByOwner(req.user.id);
      return res.send(documents);
    }
  } catch (error) {
    return next(new ApiError(500, 'An error occurred while retrieving contacts'));
  }
};

exports.findOne = async (req, res, next) => {
  try {
    const contactService = new ContactService(MongoDB.client);
    const document = await contactService.findById(req.params.id, req.user.id);
    if (!document) {
      return next(new ApiError(404, 'Contact not found'));
    }
    return res.send(document);
  } catch (error) {
    return next(new ApiError(500, `Error retrieving contact with id=${req.params.id}`));
  }
};

exports.update = async (req, res, next) => {
  if (Object.keys(req.body).length === 0) {
    return next(new ApiError(400, 'Data to update can not be empty'));
  }
  try {
    const contactService = new ContactService(MongoDB.client);
    const document = await contactService.update(req.params.id, req.body, req.user.id);
    if (!document) {
      return next(new ApiError(404, 'Contact not found'));
    }
    return res.send({ message: 'Contact was updated successfully' });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, `Error updating contact with id=${req.params.id}`));
  }
};

exports.delete = async (req, res, next) => {
  try {
    const contactService = new ContactService(MongoDB.client);
    const document = await contactService.delete(req.params.id, req.user.id);
    if (!document) {
      return next(new ApiError(404, 'Contact not found'));
    }
    return res.send({ message: 'Contact was deleted successfully' });
  } catch (error) {
    return next(new ApiError(500, `Could not delete contact with id=${req.params.id}`));
  }
};

exports.findAllFavorite = async (req, res, next) => {
  try {
    const contactService = new ContactService(MongoDB.client);
    const documents = await contactService.findFavorite(req.user.id);
    return res.send(documents);
  } catch (error) {
    return next(new ApiError(500, 'An error occurred while retrieving favorite contacts'));
  }
};

exports.deleteAll = async (req, res, next) => {
  try {
    const contactService = new ContactService(MongoDB.client);
    const deletedCount = await contactService.deleteAll(req.user.id);
    return res.send({
      message: `${deletedCount} contacts were deleted successfully`,
    });
  } catch (error) {
    return next(new ApiError(500, 'An error occurred while removing all contacts'));
  }
};
