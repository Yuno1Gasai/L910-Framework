const fs = require('fs').promises;
const path = require('path');

class DataManager {
    constructor(dataDir = './src/data') {
        this.dataDir = dataDir;
    }

    async readJSON(filename) {
        try {
            const filePath = path.join(this.dataDir, filename);
            const data = await fs.readFile(filePath, 'utf8');
            return JSON.parse(data);
        } catch {
            return [];
        }
    }

    async writeJSON(filename, data) {
        const filePath = path.join(this.dataDir, filename);
        await fs.writeFile(filePath, JSON.stringify(data, null, 2));
    }

    generateId(items) {
        return items.length ? Math.max(...items.map(i => i.id)) + 1 : 1;
    }

    findById(items, id) {
        return items.find(item => item.id == id);
    }
}

module.exports = DataManager;