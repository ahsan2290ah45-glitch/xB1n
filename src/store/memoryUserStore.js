const { nanoid } = require('nanoid');

class MemoryUserStore {
  constructor() {
    this.users = [];
  }

  createUser({ email, passwordHash, role = 'user', tier = 'free' }) {
    const existing = this.findByEmail(email);
    if (existing) {
      const err = new Error('Email already in use');
      err.code = 'EMAIL_TAKEN';
      throw err;
    }

    const now = new Date().toISOString();

    const user = {
      id: nanoid(),
      email,
      passwordHash,
      role,
      tier,
      createdAt: now,
      updatedAt: now
    };

    this.users.push(user);
    return user;
  }

  updateUser(id, updates) {
    const user = this.findById(id);
    if (!user) return null;

    Object.assign(user, updates, { updatedAt: new Date().toISOString() });
    return user;
  }

  findByEmail(email) {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  findById(id) {
    return this.users.find((u) => u.id === id) || null;
  }
}

module.exports = { MemoryUserStore };
