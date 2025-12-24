import { Router } from "express";
import PlaylistsHandler from "./handler";
import authMiddleware from "../../middlewares/auth";

const router = Router();
const handler = new PlaylistsHandler();

router.post("/", authMiddleware, handler.postPlaylistHandler);
router.get("/", authMiddleware, handler.getPlaylistsHandler);
router.delete("/:id", authMiddleware, handler.deletePlaylistByIdHandler);

router.post("/:id/songs", authMiddleware, handler.postSongToPlaylistHandler);
router.get("/:id/songs", authMiddleware, handler.getSongsFromPlaylistHandler);
router.delete(
  "/:id/songs",
  authMiddleware,
  handler.deleteSongFromPlaylistHandler
);

// Activities
router.get(
  "/:id/activities",
  authMiddleware,
  handler.getPlaylistActivitiesHandler
);

// Internal
router.post('/internal/:id', handler.getPlaylistForExportHandler);

export default router;
