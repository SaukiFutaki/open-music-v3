import { Router } from "express";
import SongsHandler from "./handler";

const router = Router();
const handler = new SongsHandler();

router.post("/", handler.postSongHandler);
router.get("/", handler.getSongsHandler);
router.get("/:id", handler.getSongByIdHandler);
router.put("/:id", handler.putSongByIdHandler);
router.delete("/:id", handler.deleteSongByIdHandler);

export default router;
