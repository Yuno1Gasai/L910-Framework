const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, '../data/bookings.json');

async function readData() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Read error:', error);
        return [];
    }
}

async function writeData(data) {
    try {
        await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Write error:', error);
        throw error;
    }
}

async function getAllBookings(req, res) {
    try {
        const bookings = await readData();
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
}

async function getBookingById(req, res) {
    try {
        const bookings = await readData();
        const booking = bookings.find(b => b.id == req.params.id);
        
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
}

async function createBooking(req, res) {
    try {
        const bookings = await readData();
        
        if (!req.body || typeof req.body !== 'object') {
            return res.status(400).json({ error: 'Invalid data' });
        }

        const newId = bookings.length > 0 
            ? Math.max(...bookings.map(b => b.id)) + 1 
            : 1;
        
        const newBooking = {
            id: newId,
            ...req.body,
            createdAt: new Date().toISOString()
        };
        
        bookings.push(newBooking);
        await writeData(bookings);
        
        res.status(201).json(newBooking);
    } catch (error) {
        console.error('Create error:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
}

async function deleteBooking(req, res) {
    try {
        const bookings = await readData();
        const id = parseInt(req.params.id);
        
        const index = bookings.findIndex(b => b.id === id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        const deleted = bookings.splice(index, 1)[0];
        await writeData(bookings);
        
        res.json({
            success: true,
            deleted: deleted
        });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete booking' });
    }
}

async function updateBooking(req, res) {
    try {
        const bookings = await readData();
        const id = parseInt(req.params.id);
        
        const index = bookings.findIndex(b => b.id === id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        bookings[index] = {
            ...bookings[index],
            ...req.body,
            id: id
        };
        
        await writeData(bookings);
        res.json(bookings[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update' });
    }
}

async function patchBooking(req, res) {
    try {
        const bookings = await readData();
        const id = parseInt(req.params.id);
        
        const index = bookings.findIndex(b => b.id === id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        
        Object.keys(req.body).forEach(key => {
            bookings[index][key] = req.body[key];
        });
        
        await writeData(bookings);
        res.json(bookings[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to patch' });
    }
}

module.exports = {
    getAllBookings,
    getBookingById,
    createBooking,
    updateBooking,
    patchBooking,
    deleteBooking
};