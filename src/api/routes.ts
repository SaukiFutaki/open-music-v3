import { Router } from "express";
import albumsRouter from "./albums/routes";
import songsRouter from "./songs/routes";
import usersRouter from "./users/routes";
import authRouter from "./authentications/routes";
import playlistsRouter from "./playlists/routes";
import collaborationsRouter from "./collaborations/routes";
import exportsRouter from "./exports/routes";

const router = Router();

router.use("/albums", albumsRouter);
router.use("/songs", songsRouter);
router.use("/users", usersRouter);
router.use("/authentications", authRouter);
router.use("/playlists", playlistsRouter);
router.use("/collaborations", collaborationsRouter);
router.use("/export", exportsRouter);

export default router;
