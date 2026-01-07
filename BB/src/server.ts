import express from 'express';
import { evidenceRoutes } from './routes/evidence.js';
import { requestRoutes } from './routes/requests.js';

const app = express();
const PORT = process.env.PORT || 3001;

// MIDDLEWARE
app.use(express.json());

// REQUEST LOGGING MIDDLEWARE
app.use((req, res, next) => {
	console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
	next();
});

// ROUTES
app.use('/requests', requestRoutes);
app.use('/evidence', evidenceRoutes);

// HEALTH CHECK
app.get('/health', (req, res) => {
	res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ERROR HANDLER
app.use(
	(
		err: Error,
		req: express.Request,
		res: express.Response,
		next: express.NextFunction
	) => {
		console.error('ERROR:', err.message);
		res.status(500).json({ error: err.message });
	}
);

// SERVER
const server = app.listen(PORT, () => {
	console.log(`SERVER RUNNING ON http://localhost:${PORT}`);
	console.log(`
Available Endpoints:
  - POST   /requests              Create a new buyer request
  - GET    /requests/:id          Get request status (buyer view)
  - POST   /requests/:id/fulfill  Factory fulfills a request
  - GET    /evidence/versions/:buyerId  Get accessible evidence versions for a buyer
  `);
});

server.on('error', (err: NodeJS.ErrnoException) => {
	if (err.code === 'EADDRINUSE') {
		console.error(`PORT ${PORT} IS ALREADY IN USE. TRY A DIFFERENT PORT.`);
	} else {
		console.error('SERVER ERROR:', err);
	}
	process.exit(1);
});

export { app };
