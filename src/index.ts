import type { Request, Response } from 'express';
import express from 'express';
import morgan from 'morgan';
import path from 'path';

import dotenv from 'dotenv';
import apiRoutes from './api/routes';
import errorHandler from './middlewares/errorHandler';
import { NotFoundError } from './utils/errors';

dotenv.config();

const app = express();
const host = process.env.HOST || 'localhost';
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(morgan('dev'));

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.use('/', apiRoutes);

app.all(/.*/, (req: Request, res: Response) => {
  throw new NotFoundError(`Resource not found: ${req.originalUrl}`);
});


app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server aktif banggg di http://${host}:${port}`);
});
