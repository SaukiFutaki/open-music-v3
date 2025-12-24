import amqp from 'amqplib'
import dotenv from 'dotenv'
import pg from 'pg'
import MailSender from './MailSender.js'

dotenv.config()

const pool = new pg.Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE
})

class PlaylistService {
  private mailSender: MailSender

  constructor (mailSender: MailSender) {
    this.mailSender = mailSender
  }

  async listen (message: amqp.ConsumeMessage) {
    try {
      const { playlistId, targetEmail } = JSON.parse(message.content.toString())

      const query = {
        text: `
          SELECT
            p.id,
            p.name,
            COALESCE(
              (
                SELECT
                  json_agg(
                    json_build_object('id', s.id, 'title', s.title, 'performer', s.performer)
                  )
                FROM
                  playlist_songs ps
                  JOIN songs s ON s.id = ps.song_id
                WHERE
                  ps.playlist_id = p.id
              ),
              '[]'
            ) AS songs
          FROM
            playlists p
          WHERE
            p.id = $1;
        `,
        values: [playlistId]
      }

      const result = await pool.query(query)

      if (!result.rowCount) {
        throw new Error('Playlist tidak ditemukan')
      }

      const data = {
        playlist: result.rows[0]
      }

      await this.mailSender.sendEmail(targetEmail, JSON.stringify(data))
      console.log(`Email Terkirim untuk playlist ${playlistId} ke ${targetEmail}`)
    } catch (error) {
      console.error(error)
    }
  }
}

export default PlaylistService
