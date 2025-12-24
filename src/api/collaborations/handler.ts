import type { Request, Response, NextFunction } from 'express';
import CollaborationsService from './service';
import PlaylistsService from '../playlists/service';
import { PostCollaborationPayloadSchema } from '../../validators/collaboration';

class CollaborationsHandler {
  private collaborationsService: CollaborationsService;
  private playlistsService: PlaylistsService;

  constructor() {
    this.collaborationsService = new CollaborationsService();
    this.playlistsService = new PlaylistsService();

    this.postCollaborationHandler = this.postCollaborationHandler.bind(this);
    this.deleteCollaborationHandler = this.deleteCollaborationHandler.bind(this);
  }

  async postCollaborationHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { playlistId, userId: collaboratorId } = PostCollaborationPayloadSchema.parse(req.body);
      const { id: owner } = req.auth!;

      await this.playlistsService.verifyPlaylistOwner(playlistId, owner);

      const collaborationId = await this.collaborationsService.addCollaboration(playlistId, collaboratorId);

      res.status(201).json({
        status: 'success',
        data: {
          collaborationId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteCollaborationHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { playlistId, userId: collaboratorId } = PostCollaborationPayloadSchema.parse(req.body);
      const { id: owner } = req.auth!;

      await this.playlistsService.verifyPlaylistOwner(playlistId, owner);
      await this.collaborationsService.deleteCollaboration(playlistId, collaboratorId);

      res.status(200).json({
        status: 'success',
        message: 'Kolaborasi berhasil dihapus',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default CollaborationsHandler;
