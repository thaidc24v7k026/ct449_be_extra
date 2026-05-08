const { ObjectId } = require('mongodb');

class UserService {
  constructor(client) {
    this.User = client.db().collection('users');
  }

  normalizeEmail(email) {
    return String(email || '')
      .trim()
      .toLowerCase();
  }

  toObjectId(id) {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
  }

  sanitizeUser(user) {
    if (!user) return null;
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async findById(id) {
    return await this.User.findOne({
      _id: this.toObjectId(id),
    });
  }

  async findByEmail(email) {
    return await this.User.findOne({
      email: this.normalizeEmail(email),
    });
  }

  async create({ name, email, passwordHash }) {
    const now = new Date();
    const result = await this.User.insertOne({
      name: String(name || '').trim(),
      email: this.normalizeEmail(email),
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });

    return await this.findById(result.insertedId.toString());
  }
}

module.exports = UserService;
