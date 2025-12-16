const fs = require('fs');
const path = require('path');
const { nanoid } = require('nanoid');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function writeJsonAtomic(filePath, value) {
  const dir = path.dirname(filePath);
  ensureDir(dir);

  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, filePath);
}

class FileUserStore {
  constructor({ dataDir }) {
    this.filePath = path.join(dataDir, 'users.json');
    ensureDir(path.dirname(this.filePath));
    const initial = readJson(this.filePath);
    this.state = initial || { users: [] };
  }

  _persist() {
    writeJsonAtomic(this.filePath, this.state);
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

    this.state.users.push(user);
    this._persist();
    return user;
  }

  updateUser(id, updates) {
    const user = this.findById(id);
    if (!user) return null;

    Object.assign(user, updates, { updatedAt: new Date().toISOString() });
    this._persist();
    return user;
  }

  findByEmail(email) {
    return this.state.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  findById(id) {
    return this.state.users.find((u) => u.id === id) || null;
  }
}

module.exports = { FileUserStore };
