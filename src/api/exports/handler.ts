import type { Request, Response, NextFunction } from 'express';
import PlaylistsService from '../playlists/service';
import ProducerService from '../../services/rabbitmq/ProducerService';
import { PostExportPlaylistsPayloadSchema } from '../../validators/export';
import {InvariantError} from '../../utils/errors';

class ExportsHandler {
  private playlistsService: PlaylistsService;

  constructor() {
    this.playlistsService = new PlaylistsService();

    this.postExportPlaylistsHandler = this.postExportPlaylistsHandler.bind(this);
  }

  async postExportPlaylistsHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostExportPlaylistsPayloadSchema.parse(req.body);
      const { playlistId } = req.params;
      const userId = req.auth?.id;

      if (!userId) {
        throw new InvariantError('User tidak terautentikasi');
      }

      await this.playlistsService.verifyPlaylistOwner(playlistId, userId);

      const message = {
        userId,
        playlistId,
        targetEmail: validatedData.targetEmail,
      };

      await ProducerService.sendMessage('export:playlists', message);

      res.status(201).json({
        status: 'success',
        message: 'Permintaan Anda sedang kami proses',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default ExportsHandler;
