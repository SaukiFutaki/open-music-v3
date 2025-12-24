import { nanoid } from 'nanoid';
import pool from '../../services/postgres';
import { InvariantError, NotFoundError } from '../../utils/errors';
import { PostAlbumPayloadSchema } from '../../validators/album';
import { z } from 'zod';
import CacheService from '../../services/cache';

class AlbumsService {
  private pool = pool;
  private cacheService: CacheService;

  constructor() {
    this.cacheService = new CacheService();
  }

  async addAlbum({ name, year }: z.infer<typeof PostAlbumPayloadSchema>) {
    const id = `album-${nanoid(16)}`;
    const query = {
      text: 'INSERT INTO albums VALUES($1, $2, $3) RETURNING id',
      values: [id, name, year],
    };

    const result = await this.pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Album gagal ditambahkan');
    }
    return result.rows[0].id;
  }

  async getAlbumById(id: string) {
    const query = {
      text: 'SELECT id, name, year, cover_url FROM albums WHERE id = $1',
      values: [id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Album tidak ditemukan');
    }

    const album = result.rows[0];
    const { cover_url: coverUrl, ...albumData } = album;

    const songsQuery = {
      text: 'SELECT id, title, performer FROM songs WHERE album_id = $1',
      values: [id],
    };
    const songsResult = await this.pool.query(songsQuery);

    return {
      ...albumData,
      coverUrl,
      songs: songsResult.rows,
    };
  }

  async updateAlbumById(id: string, { name, year }: z.infer<typeof PostAlbumPayloadSchema>) {
    const query = {
      text: 'UPDATE albums SET name = $1, year = $2 WHERE id = $3 RETURNING id',
      values: [name, year, id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Gagal memperbarui album. Id tidak ditemukan');
    }
  }

  async deleteAlbumById(id: string) {
    const query = {
      text: 'DELETE FROM albums WHERE id = $1 RETURNING id',
      values: [id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Album gagal dihapus. Id tidak ditemukan');
    }
  }

  async addAlbumCover(id: string, coverUrl: string) {
    const oldCoverQuery = {
      text: 'SELECT cover_url FROM albums WHERE id = $1',
      values: [id],
    };
    const oldCoverResult = await this.pool.query(oldCoverQuery);

    if (!oldCoverResult.rowCount) {
      throw new NotFoundError('Album tidak ditemukan');
    }

    const oldCoverUrl = oldCoverResult.rows[0].cover_url;

    const query = {
      text: 'UPDATE albums SET cover_url = $1 WHERE id = $2 RETURNING id',
      values: [coverUrl, id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Gagal memperbarui sampul album. Id tidak ditemukan');
    }

    return oldCoverUrl;
  }

  async addLike(albumId: string, userId: string) {
    await this.getAlbumById(albumId);

    const checkQuery = {
      text: 'SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2',
      values: [userId, albumId],
    };
    const checkResult = await this.pool.query(checkQuery);

    if (checkResult?.rowCount && checkResult.rowCount > 0) {
      throw new InvariantError('Anda sudah menyukai album ini');
    }

    const id = `like-${nanoid(16)}`;
    const query = {
      text: 'INSERT INTO user_album_likes (id, user_id, album_id) VALUES ($1, $2, $3)',
      values: [id, userId, albumId],
    };
    await this.pool.query(query);

    await this.cacheService.del(`album-likes:${albumId}`);
  }

  async deleteLike(albumId: string, userId: string) {
    const query = {
      text: 'DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2',
      values: [userId, albumId],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Gagal batal menyukai album. Like tidak ditemukan');
    }

    await this.cacheService.del(`album-likes:${albumId}`);
  }

  async getLikes(albumId: string) {
    try {
      const cachedLikes = await this.cacheService.get(`album-likes:${albumId}`);
      if (cachedLikes) {
        return {
          count: parseInt(cachedLikes, 10),
          fromCache: true,
        };
      }
    } catch (error) {
      // ignore redis error
    }

    await this.getAlbumById(albumId);

    const query = {
      text: 'SELECT COUNT(id) as count FROM user_album_likes WHERE album_id = $1',
      values: [albumId],
    };
    const result = await this.pool.query(query);
    const likes = parseInt(result.rows[0].count, 10);

    await this.cacheService.set(`album-likes:${albumId}`, likes.toString());

    return {
      count: likes,
      fromCache: false,
    };
  }
}

export default AlbumsService;
