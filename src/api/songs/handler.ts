import type { Request, Response, NextFunction } from 'express';
import SongsService from './service';
import { PostSongPayloadSchema, PutSongPayloadSchema } from '../../validators/song';

class SongsHandler {
  private service: SongsService;

  constructor() {
    this.service = new SongsService();

    this.postSongHandler = this.postSongHandler.bind(this);
    this.getSongsHandler = this.getSongsHandler.bind(this);
    this.getSongByIdHandler = this.getSongByIdHandler.bind(this);
    this.putSongByIdHandler = this.putSongByIdHandler.bind(this);
    this.deleteSongByIdHandler = this.deleteSongByIdHandler.bind(this);
  }

  async postSongHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostSongPayloadSchema.parse(req.body);
      const songId = await this.service.addSong(validatedData);
      res.status(201).json({
        status: 'success',
        data: {
          songId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getSongsHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, performer } = req.query;
      const songs = await this.service.getSongs(title as string, performer as string);
      res.status(200).json({
        status: 'success',
        data: {
          songs,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getSongByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const song = await this.service.getSongById(id);
      res.status(200).json({
        status: 'success',
        data: {
          song,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async putSongByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validatedData = PutSongPayloadSchema.parse(req.body);
      await this.service.updateSongById(id, validatedData);
      res.status(200).json({
        status: 'success',
        message: 'Lagu berhasil diperbarui',
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteSongByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.service.deleteSongById(id);
      res.status(200).json({
        status: 'success',
        message: 'Lagu berhasil dihapus',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default SongsHandler;
