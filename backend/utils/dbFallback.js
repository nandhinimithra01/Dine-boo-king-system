const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '..', 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class MockQuery {
  constructor(data, modelClass) {
    this._data = data || [];
    this._modelClass = modelClass;
    this._populatePaths = [];
  }

  populate(pathStr) {
    this._populatePaths.push(pathStr);
    return this;
  }

  then(resolve, reject) {
    try {
      const results = this.exec();
      resolve(results);
    } catch (err) {
      reject(err);
    }
  }

  exec() {
    let results = this._data;
    if (this._populatePaths.length > 0) {
      results = results.map(item => this._modelClass.doPopulate(item, this._populatePaths));
    }
    return results;
  }
}

class MockModelInstance {
  constructor(collectionName, data, modelClass) {
    Object.assign(this, JSON.parse(JSON.stringify(data)));
    if (!this._id) {
      this._id = uuidv4();
    }
    this.id = this._id;
    
    // Define non-enumerable properties to avoid serialization issues
    Object.defineProperty(this, '_collectionName', { value: collectionName, enumerable: false });
    Object.defineProperty(this, '_modelClass', { value: modelClass, enumerable: false });
  }

  async save() {
    const records = this._modelClass.readAll();
    const index = records.findIndex(r => r._id === this._id);
    const dataToSave = JSON.parse(JSON.stringify(this));
    if (index >= 0) {
      records[index] = dataToSave;
    } else {
      records.push(dataToSave);
    }
    this._modelClass.writeAll(records);
    return this;
  }

  async populate(pathStr) {
    const populated = this._modelClass.doPopulate(this, [pathStr]);
    Object.assign(this, populated);
    return this;
  }
}

class MockModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  readAll() {
    try {
      if (!fs.existsSync(this.filePath)) return [];
      const content = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(content || '[]');
    } catch (e) {
      return [];
    }
  }

  writeAll(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  instantiate(data) {
    if (!data) return null;
    if (Array.isArray(data)) {
      return data.map(d => new MockModelInstance(this.collectionName, d, this));
    }
    return new MockModelInstance(this.collectionName, data, this);
  }

  doPopulate(item, paths) {
    if (!item) return item;
    const cloned = JSON.parse(JSON.stringify(item));
    for (const p of paths) {
      const parts = p.split('.');
      let current = cloned;
      
      const field = parts[0];
      if (current[field]) {
        let refModelName = '';
        if (field === 'restaurant') refModelName = 'restaurants';
        else if (field === 'user') refModelName = 'users';
        else if (field === 'table') refModelName = 'tables';
        else if (field === 'tables') refModelName = 'tables';
        else if (field === 'reservations') refModelName = 'reservations';
        
        if (refModelName) {
          const refModel = getFallbackModel(refModelName);
          if (Array.isArray(current[field])) {
            current[field] = current[field].map(id => {
              const idStr = typeof id === 'object' ? (id._id || id.id || id) : id;
              return refModel.readAll().find(r => r._id === idStr || r.id === idStr) || id;
            });
          } else {
            const idStr = typeof current[field] === 'object' ? (current[field]._id || current[field].id || current[field]) : current[field];
            const found = refModel.readAll().find(r => r._id === idStr || r.id === idStr);
            if (found) {
              current[field] = found;
            }
          }
        }
      }
    }
    return cloned;
  }

  find(filter = {}) {
    let records = this.readAll();
    
    if (filter && Object.keys(filter).length > 0) {
      records = records.filter(r => {
        for (const key in filter) {
          if (filter[key] === undefined) continue;
          
          const val = filter[key];
          if (val && typeof val === 'object') {
            if ('$in' in val) {
              if (!val.$in.includes(r[key])) return false;
            } else if ('$gte' in val) {
              if (r[key] < val.$gte) return false;
            } else if ('$lte' in val) {
              if (r[key] > val.$lte) return false;
            } else if ('$regex' in val) {
              const regex = new RegExp(val.$regex, val.$options || '');
              if (!regex.test(r[key])) return false;
            }
          } else {
            if (r[key] !== val) return false;
          }
        }
        return true;
      });
    }

    const query = new MockQuery(this.instantiate(records), this);
    return query;
  }

  findOne(filter = {}) {
    const records = this.readAll();
    const record = records.find(r => {
      for (const key in filter) {
        if (filter[key] === undefined) continue;
        const val = filter[key];
        if (val && typeof val === 'object') {
          if ('$regex' in val) {
            const regex = new RegExp(val.$regex, val.$options || '');
            if (!regex.test(r[key])) return false;
          }
        } else {
          if (r[key] !== val) return false;
        }
      }
      return true;
    });

    const result = record ? this.instantiate(record) : null;
    
    const query = {
      _result: result,
      _modelClass: this,
      _populatePaths: [],
      populate(pathStr) {
        this._populatePaths.push(pathStr);
        return this;
      },
      then(resolve, reject) {
        if (!this._result) return resolve(null);
        const populated = this._modelClass.doPopulate(this._result, this._populatePaths);
        resolve(this._modelClass.instantiate(populated));
      },
      exec() {
        if (!this._result) return null;
        const populated = this._modelClass.doPopulate(this._result, this._populatePaths);
        return this._modelClass.instantiate(populated);
      }
    };
    return query;
  }

  findById(id) {
    return this.findOne({ _id: id });
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const records = this.readAll();
    const index = records.findIndex(r => r._id === id);
    if (index === -1) return null;
    
    let updatedRecord = { ...records[index] };
    
    if (update.$set) {
      updatedRecord = { ...updatedRecord, ...update.$set };
    } else if (update.$push) {
      for (const key in update.$push) {
        if (!Array.isArray(updatedRecord[key])) {
          updatedRecord[key] = [];
        }
        updatedRecord[key].push(update.$push[key]);
      }
    } else if (update.$pull) {
      for (const key in update.$pull) {
        if (Array.isArray(updatedRecord[key])) {
          updatedRecord[key] = updatedRecord[key].filter(v => v !== update.$pull[key] && (v._id || v) !== update.$pull[key]);
        }
      }
    } else {
      updatedRecord = { ...updatedRecord, ...update };
    }
    
    records[index] = updatedRecord;
    this.writeAll(records);
    return this.instantiate(updatedRecord);
  }

  async create(data) {
    const records = this.readAll();
    const dataToSave = {
      _id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    dataToSave.id = dataToSave._id;
    
    records.push(dataToSave);
    this.writeAll(records);
    return this.instantiate(dataToSave);
  }

  async deleteOne(filter = {}) {
    let records = this.readAll();
    const initialLen = records.length;
    records = records.filter(r => {
      for (const key in filter) {
        if (r[key] !== filter[key]) return true;
      }
      return false;
    });
    this.writeAll(records);
    return { deletedCount: initialLen - records.length };
  }

  async deleteMany(filter = {}) {
    let records = this.readAll();
    const initialLen = records.length;
    records = records.filter(r => {
      for (const key in filter) {
        if (r[key] !== filter[key]) return true;
      }
      return false;
    });
    this.writeAll(records);
    return { deletedCount: initialLen - records.length };
  }

  async countDocuments(filter = {}) {
    const queryResult = await this.find(filter);
    return queryResult.length;
  }
}

const modelsCache = {};
function getFallbackModel(collectionName) {
  if (!modelsCache[collectionName]) {
    modelsCache[collectionName] = new MockModel(collectionName);
  }
  return modelsCache[collectionName];
}

module.exports = {
  getFallbackModel,
  MockModel
};
