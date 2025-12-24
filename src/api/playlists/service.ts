import { nanoid } from 'nanoid'
import z from 'zod'
import pool from '../../services/postgres'
import {
  AuthorizationError,
  InvariantError,
  NotFoundError
} from '../../utils/errors'
import { PostPlaylistPayloadSchema } from '../../validators/playlist'
import CacheService from '../../services/cache/index'

class PlaylistsService {
  private cacheService: CacheService

  constructor () {
    this.cacheService = new CacheService()
  }

  async addPlaylist ({
    name,
    owner
  }: z.infer<typeof PostPlaylistPayloadSchema> & { owner: string }) {
    const id = `playlist-${nanoid(16)}`
    const query = {
      text: 'INSERT INTO playlists VALUES($1, $2, $3) RETURNING id',
      values: [id, name, owner]
    }

    const result = await pool.query(query)
    if (!result.rows[0].id) {
      throw new InvariantError('Playlist gagal ditambahkan')
    }
    await this.cacheService.del(`playlists:${owner}`)
    return result.rows[0].id
  }

  async getPlaylists (userId: string) {
    try {
      const result = await this.cacheService.get(`playlists:${userId}`)
      if (!result) throw new Error('Cache miss')
      return JSON.parse(result)
    } catch (error) {
      const query = {
        text: `SELECT p.id, p.name, u.username
               FROM playlists p
               LEFT JOIN users u ON u.id = p.owner
               LEFT JOIN collaborations c ON c.playlist_id = p.id
               WHERE p.owner = $1 OR c.user_id = $1
               GROUP BY p.id, u.username`,
        values: [userId]
      }
      const result = await pool.query(query)
      await this.cacheService.set(`playlists:${userId}`, JSON.stringify(result.rows))
      return result.rows
    }
  }

  async deletePlaylistById (id: string) {
    const query = {
      text: 'DELETE FROM playlists WHERE id = $1 RETURNING id, owner',
      values: [id]
    }
    const result = await pool.query(query)
    if (!result.rowCount) {
      throw new NotFoundError('Playlist gagal dihapus. Id tidak ditemukan')
    }
    const { owner } = result.rows[0]
    await this.cacheService.del(`playlists:${owner}`)
  }

  async verifyPlaylistOwner (id: string, owner: string) {
    const query = {
      text: 'SELECT * FROM playlists WHERE id = $1',
      values: [id]
    }
    const result = await pool.query(query)
    if (!result.rowCount) {
      throw new NotFoundError('Playlist tidak ditemukan')
    }
    const playlist = result.rows[0]
    if (playlist.owner !== owner) {
      throw new AuthorizationError('Anda tidak berhak mengakses resource ini')
    }
  }

  async verifyPlaylistAccess (playlistId: string, userId: string) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId)
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error
      }
      try {
        const query = {
          text: 'SELECT * FROM collaborations WHERE playlist_id = $1 AND user_id = $2',
          values: [playlistId, userId]
        }
        const result = await pool.query(query)
        if (!result.rowCount) {
          throw new AuthorizationError('Anda tidak berhak mengakses resource ini')
        }
      } catch (e) {
        if (e instanceof AuthorizationError) {
          throw e
        }
        throw new InvariantError('Gagal memverifikasi kolaborasi')
      }
    }
  }

  async addSongToPlaylist (playlistId: string, songId: string) {
    const songQuery = {
      text: 'SELECT id FROM songs WHERE id = $1',
      values: [songId]
    }
    const songResult = await pool.query(songQuery)
    if (!songResult.rowCount) {
      throw new NotFoundError('Lagu tidak ditemukan')
    }

    const id = `psong-${nanoid(16)}`
    const query = {
      text: 'INSERT INTO playlist_songs VALUES($1, $2, $3) RETURNING id',
      values: [id, playlistId, songId]
    }
    const result = await pool.query(query)
    if (!result.rows[0].id) {
      throw new InvariantError('Lagu gagal ditambahkan ke playlist')
    }
    await this.cacheService.del(`playlist-songs:${playlistId}`)
  }

  async getSongsFromPlaylist (id: string) {
    try {
      const result = await this.cacheService.get(`playlist-songs:${id}`)
      if (!result) throw new Error('Cache miss')
      return JSON.parse(result)
    } catch (error) {
      const playlistQuery = {
        text: `SELECT p.id, p.name, u.username
                 FROM playlists p
                 LEFT JOIN users u ON u.id = p.owner
                 WHERE p.id = $1`,
        values: [id]
      }
      const playlistResult = await pool.query(playlistQuery)
      if (!playlistResult.rowCount) {
        throw new NotFoundError('Playlist tidak ditemukan')
      }

      const songsQuery = {
        text: `SELECT s.id, s.title, s.performer
                 FROM songs s
                 LEFT JOIN playlist_songs ps ON s.id = ps.song_id
                 WHERE ps.playlist_id = $1`,
        values: [id]
      }
      const songsResult = await pool.query(songsQuery)

      const playlist = playlistResult.rows[0]
      playlist.songs = songsResult.rows

      await this.cacheService.set(`playlist-songs:${id}`, JSON.stringify(playlist))
      return playlist
    }
  }

  async deleteSongFromPlaylist (playlistId: string, songId: string) {
    const query = {
      text: 'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2 RETURNING id',
      values: [playlistId, songId]
    }
    const result = await pool.query(query)
    if (!result.rowCount) {
      throw new InvariantError('Lagu gagal dihapus dari playlist')
    }
    await this.cacheService.del(`playlist-songs:${playlistId}`)
  }

  async getPlaylistActivities (playlistId: string) {
    const query = {
      text: `SELECT u.username, s.title, psa.action, psa.time
             FROM playlist_song_activities psa
             JOIN users u ON u.id = psa.user_id
             JOIN songs s ON s.id = psa.song_id
             WHERE psa.playlist_id = $1
             ORDER BY psa.time ASC`,
      values: [playlistId]
    }
    const result = await pool.query(query)
    return result.rows
  }
}

export default PlaylistsService
