import 'dotenv/config';
import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const port = process.env.PORT || 5000;

async function handleServerError(error) {
  let duplicateApi = false;

  if (error.code === 'EADDRINUSE') {
    try {
      const response = await fetch(`http://localhost:${port}/api/health`, {
        signal: AbortSignal.timeout(2000)
      });
      const health = await response.json();
      duplicateApi = response.ok && health.status === 'ok';
      if (!duplicateApi) {
        console.error(`Port ${port} is in use, but the existing service is not a healthy Evently API.`);
      }
    } catch (probeError) {
      console.error(`Port ${port} is in use, and its health check failed: ${probeError.message}`);
    }
    if (duplicateApi) {
      console.log(`API is already running on port ${port}; skipping duplicate start.`);
    }
  } else {
    console.error('Unable to start API:', error.message);
  }

  try {
    await disconnectDatabase();
  } catch (disconnectError) {
    console.error('Unable to disconnect from MongoDB:', disconnectError.message);
    process.exitCode = 1;
    return;
  }
  process.exitCode = duplicateApi ? 0 : 1;
}

try {
  await connectDatabase();
  const server = app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
  server.once('error', (error) => { void handleServerError(error); });
} catch (error) {
  console.error('Unable to start API:', error.message);
  process.exitCode = 1;
}
