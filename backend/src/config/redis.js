import redis from 'redis';
import env from './env.js';

const redisUrl = env.REDIS_URL || 'redis://localhost:6379';

const client = redis.createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('Max Redis reconnection attempts reached');
        return new Error('Max retries reached');
      }
      return retries * 50;
    },
  },
});

client.on('error', (err) => console.error('Redis Client Error', err));
client.on('connect', () => console.log('Redis connected'));
client.on('ready', () => console.log('Redis is ready'));

await client.connect();

export default client;
