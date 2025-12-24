import type { Request, Response, NextFunction } from 'express';
import { nanoid } from 'nanoid';
import path from 'path';
import AlbumsService from './service';
import StorageService from '../../services/storage';
import { PostAlbumPayloadSchema, PutAlbumPayloadSchema } from '../../validators/album';
import {InvariantError} from '../../utils/errors';

class AlbumsHandler {
  private service: AlbumsService;
  private storageService: StorageService;

  constructor() {
    this.service = new AlbumsService();
    this.storageService = new StorageService();

    this.postAlbumHandler = this.postAlbumHandler.bind(this);
    this.getAlbumByIdHandler = this.getAlbumByIdHandler.bind(this);
    this.putAlbumByIdHandler = this.putAlbumByIdHandler.bind(this);
    this.deleteAlbumByIdHandler = this.deleteAlbumByIdHandler.bind(this);
    this.postAlbumCoverHandler = this.postAlbumCoverHandler.bind(this);
    this.postLikeHandler = this.postLikeHandler.bind(this);
    this.deleteLikeHandler = this.deleteLikeHandler.bind(this);
    this.getLikesHandler = this.getLikesHandler.bind(this);
  }

  async postAlbumHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostAlbumPayloadSchema.parse(req.body);
      const albumId = await this.service.addAlbum(validatedData);
      res.status(201).json({
        status: 'success',
        data: {
          albumId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAlbumByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const album = await this.service.getAlbumById(id);
      res.status(200).json({
        status: 'success',
        data: {
          album,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async putAlbumByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const validatedData = PutAlbumPayloadSchema.parse(req.body);
      await this.service.updateAlbumById(id, validatedData);
      res.status(200).json({
        status: 'success',
        message: 'Album berhasil diperbarui',
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAlbumByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await this.service.deleteAlbumById(id);
      res.status(200).json({
        status: 'success',
        message: 'Album berhasil dihapus',
      });
    } catch (error) {
      next(error);
    }
  }

  async postAlbumCoverHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { file } = req;

      if (!file) {
        throw new InvariantError('Tidak ada file yang diunggah');
      }

      const fileExtension = path.extname(file.originalname);
      const filename = `${nanoid(16)}${fileExtension}`;
      
      const fileUrl = this.storageService.writeFile(file, filename);
      const oldCoverUrl = await this.service.addAlbumCover(id, fileUrl);

      if (oldCoverUrl) {
        const oldFilename = path.basename(oldCoverUrl);
        this.storageService.deleteFile(oldFilename);
      }

      res.status(201).json({
        status: 'success',
        message: 'Sampul berhasil diunggah',
      });
    } catch (error) {
      next(error);
    }
  }

  async postLikeHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.auth?.id;

      if (!userId) {
        throw new InvariantError('User tidak terautentikasi');
      }

      await this.service.addLike(id, userId);

      res.status(201).json({
        status: 'success',
        message: 'Album berhasil disukai',
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteLikeHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.auth?.id;

      if (!userId) {
        throw new InvariantError('User tidak terautentikasi');
      }

      await this.service.deleteLike(id, userId);

      res.status(200).json({
        status: 'success',
        message: 'Batal menyukai album',
      });
    } catch (error) {
      next(error);
    }
  }

  async getLikesHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { count, fromCache } = await this.service.getLikes(id);

      res.header('X-Data-Source', fromCache ? 'cache' : 'db');
      res.status(200).json({
        status: 'success',
        data: {
          likes: count,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default AlbumsHandler;
