import type { Request, Response, NextFunction } from 'express';
import UsersService from './service';
import { PostUserPayloadSchema } from '../../validators/user';

class UsersHandler {
  private service: UsersService;

  constructor() {
    this.service = new UsersService();
    this.postUserHandler = this.postUserHandler.bind(this);
  }

  async postUserHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostUserPayloadSchema.parse(req.body);
      const userId = await this.service.addUser(validatedData);

      res.status(201).json({
        status: 'success',
        data: {
          userId,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default UsersHandler;
