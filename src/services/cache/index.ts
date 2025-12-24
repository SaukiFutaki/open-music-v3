import { createClient, RedisClientType } from 'redis';

class CacheService {
  private client: RedisClientType;

  constructor() {
    this.client = createClient({
      socket: {
        host: process.env.REDIS_SERVER,
      },
    });

    this.client.on('error', (error) => {
      console.error('Redis Error:', error);
    });

    this.client.connect();
  }

  async set(key: string, value: string, expirationInSecond = 1800) {
    await this.client.set(key, value, {
      EX: expirationInSecond,
    });
  }

  async get(key: string): Promise<string | null> {
    const result = await this.client.get(key);
    return result;
  }

  async del(key: string) {
    await this.client.del(key);
  }
}

export default CacheService;
