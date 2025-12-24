import type { Request, Response, NextFunction } from 'express';
import PlaylistsService from './service';
import PlaylistActivitiesService from '../playlist_activities/service';
import { PostPlaylistPayloadSchema, PostSongToPlaylistPayloadSchema } from '../../validators/playlist';

class PlaylistsHandler {
  private service: PlaylistsService;
  private activitiesService: PlaylistActivitiesService;

  constructor() {
    this.service = new PlaylistsService();
    this.activitiesService = new PlaylistActivitiesService();

    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.deletePlaylistByIdHandler = this.deletePlaylistByIdHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsFromPlaylistHandler = this.getSongsFromPlaylistHandler.bind(this);
    this.deleteSongFromPlaylistHandler = this.deleteSongFromPlaylistHandler.bind(this);
    this.getPlaylistActivitiesHandler = this.getPlaylistActivitiesHandler.bind(this);
    this.getPlaylistForExportHandler = this.getPlaylistForExportHandler.bind(this);
  }

  async getPlaylistForExportHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const secret = req.headers['x-export-secret'];
      if (secret !== process.env.EXPORT_SECRET) {
        throw new Error('Unauthorized');
      }

      const { id } = req.params;
      const { userId } = req.body;

      await this.service.verifyPlaylistAccess(id, userId);
      const playlist = await this.service.getSongsFromPlaylist(id);

      res.status(200).json({
        status: 'success',
        data: {
          playlist,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async postPlaylistHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = PostPlaylistPayloadSchema.parse(req.body);
      const { id: owner } = req.auth!;
      const playlistId = await this.service.addPlaylist({ ...validatedData, owner });

      res.status(201).json({
        status: 'success',
        data: {
          playlistId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async getPlaylistsHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id: userId } = req.auth!;
      const playlists = await this.service.getPlaylists(userId);
      res.status(200).json({
        status: 'success',
        data: {
          playlists,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async deletePlaylistByIdHandler(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { id: owner } = req.auth!;
      await this.service.verifyPlaylistOwner(id, owner);
      await this.service.deletePlaylistById(id);

      res.status(200).json({
        status: 'success',
        message: 'Playlist berhasil dihapus',
      });
    } catch (error) {
      next(error);
    }
  }

  async postSongToPlaylistHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const { id: playlistId } = req.params;
        const { songId } = PostSongToPlaylistPayloadSchema.parse(req.body);
        const { id: userId } = req.auth!;

        await this.service.verifyPlaylistAccess(playlistId, userId);
        await this.service.addSongToPlaylist(playlistId, songId);
        await this.activitiesService.addActivity(playlistId, songId, userId, 'add');

        res.status(201).json({
            status: 'success',
            message: 'Lagu berhasil ditambahkan ke playlist',
        });
    } catch (error) {
        next(error);
    }
  }

  async getSongsFromPlaylistHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        const { id: userId } = req.auth!;

        await this.service.verifyPlaylistAccess(id, userId);
        const playlist = await this.service.getSongsFromPlaylist(id);

        res.status(200).json({
            status: 'success',
            data: {
                playlist,
            },
        });
    } catch (error) {
        next(error);
    }
  }

  async deleteSongFromPlaylistHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const { id: playlistId } = req.params;
        const { songId } = PostSongToPlaylistPayloadSchema.parse(req.body);
        const { id: userId } = req.auth!;

        await this.service.verifyPlaylistAccess(playlistId, userId);
        await this.service.deleteSongFromPlaylist(playlistId, songId);
        await this.activitiesService.addActivity(playlistId, songId, userId, 'delete');

        res.status(200).json({
            status: 'success',
            message: 'Lagu berhasil dihapus dari playlist',
        });
    } catch (error) {
        next(error);
    }
  }

  async getPlaylistActivitiesHandler(req: Request, res: Response, next: NextFunction) {
    try {
        const { id: playlistId } = req.params;
        const { id: userId } = req.auth!;

        await this.service.verifyPlaylistAccess(playlistId, userId);
        const activities = await this.service.getPlaylistActivities(playlistId);

        res.status(200).json({
            status: 'success',
            data: {
                playlistId,
                activities,
            },
        });
    } catch (error) {
        next(error);
    }
  }
}

export default PlaylistsHandler;