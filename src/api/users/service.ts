import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';
import pool from '../../services/postgres';
import { InvariantError } from '../../utils/errors';
import {PostUserPayloadSchema} from '../../validators/user';
import z from 'zod';

class UsersService {
  constructor() {
    this.verifyNewUsername = this.verifyNewUsername.bind(this);
    this.addUser = this.addUser.bind(this);
  }

  async addUser({ username, password, fullname } : z.infer<typeof PostUserPayloadSchema>) {
    await this.verifyNewUsername(username);

    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = {
      text: 'INSERT INTO users VALUES($1, $2, $3, $4) RETURNING id',
      values: [id, username, hashedPassword, fullname],
    };

    const result = await pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('User gagal ditambahkan');
    }
    return result.rows[0].id;
  }

  async verifyNewUsername(username: string) {
    const query = {
      text: 'SELECT username FROM users WHERE username = $1',
      values: [username],
    };

    const result = await pool.query(query);

    if ((result.rowCount ?? 0) > 0) {
      throw new InvariantError('Gagal menambahkan user. Username sudah digunakan.');
    }
  }
}

export default UsersService;
