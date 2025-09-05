import express from 'express';
import logger from './logger';
import { contentModerator } from './middleware/contentModerator';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // Middleware to parse JSON request bodies

// Example route for content moderation
app.post('/moderate', contentModerator, (req, res) => {
  res.status(200).json({ message: 'Content is clean and approved.' });
});

// Basic health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

export default app; // Export app for testing
export { server }; // Export the server instance