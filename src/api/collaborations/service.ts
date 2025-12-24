import { nanoid } from 'nanoid'
import pool from '../../services/postgres'
import { InvariantError, NotFoundError } from '../../utils/errors'
import CacheService from '../../services/cache/index'
class CollaborationsService {
  private cacheService: CacheService

  constructor () {
    this.cacheService = new CacheService()
  }

  async addCollaboration (playlistId: string, userId: string) {
    const userQuery = {
      text: 'SELECT id FROM users WHERE id = $1',
      values: [userId]
    }
    const userResult = await pool.query(userQuery)
    if (!userResult.rowCount) {
      throw new NotFoundError('User tidak ditemukan')
    }

    const id = `collab-${nanoid(16)}`
    const query = {
      text: 'INSERT INTO collaborations VALUES($1, $2, $3) RETURNING id',
      values: [id, playlistId, userId]
    }
    const result = await pool.query(query)

    if (!result.rows[0].id) {
      throw new InvariantError('Kolaborasi gagal ditambahkan')
    }

    await this.cacheService.del(`playlists:${userId}`)
    return result.rows[0].id
  }

  async deleteCollaboration (playlistId: string, userId: string) {
    const query = {
      text: 'DELETE FROM collaborations WHERE playlist_id = $1 AND user_id = $2 RETURNING id',
      values: [playlistId, userId]
    }
    const result = await pool.query(query)

    if (!result.rowCount) {
      throw new InvariantError('Kolaborasi gagal dihapus')
    }

    await this.cacheService.del(`playlists:${userId}`)
  }
}

export default CollaborationsService
