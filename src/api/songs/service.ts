import { nanoid } from 'nanoid';
import pool from '../../services/postgres';
import { InvariantError, NotFoundError } from '../../utils/errors';
import { PostSongPayloadSchema } from '../../validators/song';
import z from 'zod';
class SongsService {
  private pool = pool;

  async addSong({ title, year, performer, genre, duration, albumId }: z.infer<typeof PostSongPayloadSchema>) {
    const id = `song-${nanoid(16)}`;
    const query = {
      text: 'INSERT INTO songs VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      values: [id, title, year, performer, genre, duration, albumId],
    };

    const result = await this.pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Lagu gagal ditambahkan');
    }
    return result.rows[0].id;
  }

  async getSongs(title?: string, performer?: string) {
    let text = 'SELECT id, title, performer FROM songs';
    const values = [];

    if (title && performer) {
      text += ' WHERE title ILIKE $1 AND performer ILIKE $2';
      values.push(`%${title}%`, `%${performer}%`);
    } else if (title) {
      text += ' WHERE title ILIKE $1';
      values.push(`%${title}%`);
    } else if (performer) {
      text += ' WHERE performer ILIKE $1';
      values.push(`%${performer}%`);
    }

    const query = { text, values };
    const result = await this.pool.query(query);
    return result.rows;
  }

  async getSongById(id: string) {
    const query = {
      text: 'SELECT id, title, year, performer, genre, duration FROM songs WHERE id = $1',
      values: [id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Lagu tidak ditemukan');
    }

    return result.rows[0];
  }

  async updateSongById(id: string, { title, year, genre, performer, duration, albumId }: z.infer<typeof PostSongPayloadSchema>) {
    const query = {
      text: 'UPDATE songs SET title = $1, year = $2, genre = $3, performer = $4, duration = $5, album_id = $6 WHERE id = $7 RETURNING id',
      values: [title, year, genre, performer, duration, albumId, id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Gagal memperbarui lagu. Id tidak ditemukan');
    }
  }

  async deleteSongById(id: string) {
    const query = {
      text: 'DELETE FROM songs WHERE id = $1 RETURNING id',
      values: [id],
    };
    const result = await this.pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Lagu gagal dihapus. Id tidak ditemukan');
    }
  }
}

export default SongsService;
