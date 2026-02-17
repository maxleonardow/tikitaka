const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class JsonStore {
  constructor(filename) {
    this.filePath = path.join(__dirname, '../../data', filename);
    this.data = [];
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.data = [];
        this.save();
      }
    } catch {
      this.data = [];
    }
  }

  save() {
    fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
  }

  getAll() {
    return this.data;
  }

  getById(id) {
    return this.data.find(item => item.id === id);
  }

  find(predicate) {
    return this.data.filter(predicate);
  }

  findOne(predicate) {
    return this.data.find(predicate);
  }

  add(item) {
    if (!item.id) item.id = uuidv4();
    if (!item.created_at) item.created_at = new Date().toISOString();
    this.data.push(item);
    this.save();
    return item;
  }

  update(id, updates) {
    const idx = this.data.findIndex(item => item.id === id);
    if (idx === -1) return null;
    this.data[idx] = { ...this.data[idx], ...updates, updated_at: new Date().toISOString() };
    this.save();
    return this.data[idx];
  }

  remove(id) {
    const idx = this.data.findIndex(item => item.id === id);
    if (idx === -1) return false;
    this.data.splice(idx, 1);
    this.save();
    return true;
  }

  clear() {
    this.data = [];
    this.save();
  }

  setData(data) {
    this.data = data;
    this.save();
  }
}

module.exports = JsonStore;
