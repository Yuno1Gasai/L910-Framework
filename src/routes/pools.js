const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/pools.json');

async function readData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function writeData(data) {
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

async function getAllPools(req, res) {
    const pools = await readData();
    res.json(pools);
}

async function getPoolById(req, res) {
    const pools = await readData();
    const pool = pools.find(p => p.id == req.params.id);
    if (!pool) return res.status(404).json({ error: 'Pool not found' });
    res.json(pool);
}

async function createPool(req, res) {
    const pools = await readData();
    const newPool = {
        id: pools.length ? Math.max(...pools.map(p => p.id)) + 1 : 1,
        ...req.body,
        createdAt: new Date().toISOString()
    };
    pools.push(newPool);
    await writeData(pools);
    res.status(201).json(newPool);
}

async function updatePool(req, res) {
    const pools = await readData();
    const index = pools.findIndex(p => p.id == req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Pool not found' });
    
    pools[index] = {
        ...pools[index],
        ...req.body,
        id: parseInt(req.params.id),
        updatedAt: new Date().toISOString()
    };
    
    await writeData(pools);
    res.json(pools[index]);
}

async function patchPool(req, res) {
    const pools = await readData();
    const index = pools.findIndex(p => p.id == req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Pool not found' });
    
    pools[index] = {
        ...pools[index],
        ...req.body,
        updatedAt: new Date().toISOString()
    };
    
    await writeData(pools);
    res.json(pools[index]);
}

async function deletePool(req, res) {
    const pools = await readData();
    const index = pools.findIndex(p => p.id == req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Pool not found' });
    
    const deleted = pools.splice(index, 1);
    await writeData(pools);
    res.json(deleted[0]);
}

async function checkPoolAvailability(req, res) {
    const { date, startTime, endTime } = req.query;
    if (!date || !startTime || !endTime) {
        return res.status(400).json({ error: 'Missing parameters' });
    }
    
    const bookings = JSON.parse(await fs.readFile(
        path.join(__dirname, '../data/bookings.json'), 
        'utf8'
    ));
    
    const poolId = parseInt(req.params.id);
    const conflicting = bookings.some(b => 
        b.poolId === poolId &&
        b.date === date &&
        b.bookingStatus !== 'cancelled' &&
        ((startTime >= b.startTime && startTime < b.endTime) ||
         (endTime > b.startTime && endTime <= b.endTime))
    );
    
    res.json({ 
        available: !conflicting,
        poolId,
        date,
        startTime,
        endTime
    });
}

module.exports = {
    getAllPools,
    getPoolById,
    createPool,
    updatePool,
    patchPool,
    deletePool,
    checkPoolAvailability
};