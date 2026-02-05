const Application = require('./src/framework/Application');
const bodyParser = require('./src/middleware/bodyParser');

const poolsRoutes = require('./src/routes/pools');
const bookingsRoutes = require('./src/routes/bookings');

const app = new Application();

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    next();
});

app.use(bodyParser());

app.get('/', (req, res) => {
    res.json({
        message: 'Pool Management API',
        version: '1.0.0',
        endpoints: ['/pools', '/bookings']
    });
});

app.get('/pools', poolsRoutes.getAllPools);
app.get('/pools/:id', poolsRoutes.getPoolById);
app.post('/pools', poolsRoutes.createPool);
app.put('/pools/:id', poolsRoutes.updatePool);
app.patch('/pools/:id', poolsRoutes.patchPool);
app.delete('/pools/:id', poolsRoutes.deletePool);

app.get('/bookings', bookingsRoutes.getAllBookings);
app.get('/bookings/:id', bookingsRoutes.getBookingById);
app.post('/bookings', bookingsRoutes.createBooking);
app.put('/bookings/:id', bookingsRoutes.updateBooking);
app.patch('/bookings/:id', bookingsRoutes.patchBooking);
app.delete('/bookings/:id', bookingsRoutes.deleteBooking);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Сервер работает: http://localhost:${PORT}`);
});