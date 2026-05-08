const { ObjectId } = require('mongodb');
const ApiError = require('../api-error');

class ContactService {
  constructor(client) {
    this.Contact = client.db().collection('contacts');
  }

  toObjectId(id) {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
  }

  ownerFilter(userId) {
    return {
      userId: this.toObjectId(userId),
    };
  }

  extractConactData(payload) {
    const contact = {
      name: payload.name,
      email: payload.email,
      address: payload.address,
      phone: payload.phone,
      favorite: payload.favorite,
      province_code: payload.province_code ?? null,
      province_name: payload.province_name ?? null,
      ward_code: payload.ward_code ?? null,
      ward_name: payload.ward_name ?? null,
      gender: payload.gender ?? null,
      birthday: payload.birthday ?? null,
      notes: payload.notes ?? null,
      avatarBase64: payload.avatarBase64 ?? null,
      userId: this.toObjectId(payload.userId),
    };

    Object.keys(contact).forEach((key) => contact[key] === undefined && delete contact[key]);
    return contact;
  }

  isDuplicateEmailError(error) {
    return error?.code === 11000 && error?.keyPattern?.email !== undefined;
  }

  async create(payload) {
    const contact = this.extractConactData(payload);
    contact.favorite = contact.favorite === true;

    try {
      const insertResult = await this.Contact.insertOne(contact);
      return await this.Contact.findOne({ _id: insertResult.insertedId });
    } catch (error) {
      if (this.isDuplicateEmailError(error)) {
        throw new ApiError(409, 'Email này đã được dùng trong danh bạ của bạn');
      }
      throw error;
    }
  }

  async find(filter) {
    const cursor = await this.Contact.find(filter);
    return await cursor.toArray();
  }

  async findByOwner(userId) {
    return await this.find(this.ownerFilter(userId));
  }

  async findByName(name, userId) {
    return await this.find({
      ...this.ownerFilter(userId),
      name: { $regex: new RegExp(name), $options: 'i' },
    });
  }

  async findById(id, userId) {
    return await this.Contact.findOne({
      _id: this.toObjectId(id),
      ...this.ownerFilter(userId),
    });
  }

  async update(id, payload, userId) {
    const filter = {
      _id: this.toObjectId(id),
      ...this.ownerFilter(userId),
    };
    const update = this.extractConactData(payload);
    delete update.userId;

    try {
      const result = await this.Contact.findOneAndUpdate(filter, { $set: update }, { returnDocument: 'after' });
      return result;
    } catch (error) {
      if (this.isDuplicateEmailError(error)) {
        throw new ApiError(409, 'Email này đã được dùng trong danh bạ của bạn');
      }
      throw error;
    }
  }

  async delete(id, userId) {
    const result = await this.Contact.findOneAndDelete({
      _id: this.toObjectId(id),
      ...this.ownerFilter(userId),
    });
    return result;
  }

  async findFavorite(userId) {
    return await this.find({
      ...this.ownerFilter(userId),
      favorite: true,
    });
  }

  async deleteAll(userId) {
    const result = await this.Contact.deleteMany(this.ownerFilter(userId));
    return result.deletedCount;
  }
}

module.exports = ContactService;
