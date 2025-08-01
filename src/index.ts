import { createServer , Server as HttpServer} from 'http';
import app from './app';
import prisma from './client';
import config from './config/config';
import logger from './config/logger';
import { initSocket } from './socket';
import { Server } from 'socket.io';

let server: HttpServer;
prisma
  .$connect()
  .then(() => {
    logger.info('Connected to SQL Database');

    server = createServer(app);

    const io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    initSocket(io)
      .then(() => {
        server.listen(process.env.PORT || 3000, () => {
          console.log(`  Server listening on port ${process.env.PORT || 3000}`);
        });
      })
      .catch((err) => {
        console.error('  Socket initialization failed:', err);
      });
  })
  .catch((err) => {
    console.error('  Prisma connection failed:', err);
    process.exit(1);
  });

const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info('Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

const unexpectedErrorHandler = (error: unknown) => {
  logger.error(error);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  if (server) {
    server.close();
  }
});
