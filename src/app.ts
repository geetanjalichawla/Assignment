import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import passport from 'passport';
import httpStatus from 'http-status';
import config from './config/config';
import morgan from './config/morgan';
import xss from './middlewares/xss';
import { jwtStrategy } from './config/passport';
import { authLimiter } from './middlewares/rateLimiter';
import routes from './routes/v1';
import { errorConverter, errorHandler } from './middlewares/error';
import ApiError from './utils/ApiError';
import  { redisClient } from './config/redis';
import { initializeBidRepository } from './redis/bid';
import { initializeAuctionRepository } from './redis/auction';
import { initSocket } from './socket';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();

if (config.env !== 'test') {
  app.use(morgan.successHandler);
  app.use(morgan.errorHandler);
}

// set security HTTP headers
app.use(helmet());

redisClient.connect().catch((err) => {
  console.error('Redis connection error:', err);
}).then(() => {
  console.log('Connected to Redis');
});

redisClient.on('error', (err) => {
  console.error('Redis error:', err);
}
);

redisClient.on('connect', () => {
  console.log('Redis client connected');
  // initialize repo 
  initializeBidRepository().then(() => {
    console.log('Bid repository initialized');
  }).catch((err) => {
    console.error('Error initializing bid repository:', err);
  });
  initializeAuctionRepository().then(() => {
    console.log('Auction repository initialized');
  }
  ).catch((err) => {
    console.error('Error initializing auction repository:', err);
  });
  
});


// parse json request body
app.use(express.json());

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// sanitize request data
app.use(xss());

// gzip compression
app.use(compression());

// enable cors
app.use(cors());
app.options('*', cors());

// jwt authentication
app.use(passport.initialize());
passport.use('jwt', jwtStrategy);

// limit repeated failed requests to auth endpoints
if (config.env === 'production') {
  app.use('/v1/auth', authLimiter);
}

// v1 api routes
app.use('/v1', routes);

// send back a 404 error for any unknown api request
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// convert error to ApiError, if needed
app.use(errorConverter);

// handle error
app.use(errorHandler);




export default app;
