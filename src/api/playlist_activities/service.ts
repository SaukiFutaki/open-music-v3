import { nanoid } from 'nanoid';
import pool from '../../services/postgres';
import { InvariantError } from '../../utils/errors';

class PlaylistActivitiesService {
  async addActivity(playlistId: string, songId: string, userId: string, action: string) {
    const id = `activity-${nanoid(16)}`;
    const time = new Date().toISOString();
    const query = {
      text: 'INSERT INTO playlist_song_activities (id, playlist_id, song_id, user_id, action, time) VALUES($1, $2, $3, $4, $5, $6) RETURNING id',
      values: [id, playlistId, songId, userId, action, time],
    };

    const result = await pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Aktivitas gagal ditambahkan');
    }
  }
}

export default PlaylistActivitiesService;
