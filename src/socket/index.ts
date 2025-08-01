import { createServer } from 'http';
import express from 'express';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import jwt from 'jsonwebtoken';
import httpStatus from 'http-status';
import ApiError from '../utils/ApiError';
import prisma from '../client';
import { User } from '@prisma/client';
import { createBid, getRankByBidderId } from '../redis/bid';

interface AuthenticatedSocket extends Socket {
  user?: User;
}

const initSocket = async (io: Server) => {
  // Redis setup
  const pubClient = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  });
  const subClient = pubClient.duplicate();

  await pubClient.connect();
  await subClient.connect();

  io.adapter(createAdapter(pubClient, subClient));

  // JWT Auth Middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token:string = socket.handshake.query?.token as string;
      const auctionId: string = socket.handshake.query?.auctionId as string;
        if (!auctionId) {
            return next(new ApiError(httpStatus.BAD_REQUEST, 'Auction ID is required'));
        }
        const auction = await prisma.auction.findUnique({
            where: { id: Number(auctionId) },
        });
        if (!auction) {
            return next(new ApiError(httpStatus.NOT_FOUND, 'Auction not found'));
        }

      if (!token) {
        return next(new ApiError(httpStatus.UNAUTHORIZED, 'Token required'));
      }

      const secret = process.env.JWT_SECRET || 'your_default_secret';
      const decoded =  jwt.verify(token, secret) as unknown as { sub: number };
      console.log('Decoded token:', decoded);
      if (!decoded || !decoded.sub) {
        return next(new ApiError(httpStatus.UNAUTHORIZED, 'Invalid token'));
      }
      const user = await prisma.user.findUnique({ where: { id: Number(decoded.sub) } });
      if (!user) {
        return next(new ApiError(httpStatus.UNAUTHORIZED, 'User not found'));
      }

      socket.user = user;
      socket.join(`auction_${auctionId}`);
      return next();
    } catch (err) {
      return next(new ApiError(httpStatus.UNAUTHORIZED, 'Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ User connected: ${socket.user?.email}`);

    socket.on("myCurrentRank", async (data, ack) => {
        const auctionId = Number(socket.handshake.query?.auctionId) ;
        if (!auctionId ) {
            return ack({ status: 'error', message: 'Auction ID is required' });
        }
        if(!socket.user?.id) {
            return ack({ status: 'error', message: 'User not authenticated' });
        }

        const details = await getRankByBidderId(auctionId, socket.user.id);
        if (details) {
            ack({ status: 'success', data: details });
        } else {
            ack({ status: 'error', message: 'Bidder not found' });
        }
      
    });

    socket.on('createBid', async (data, ack) => {
        const {amount} = data;
        if (typeof amount !== 'number' || amount <= 0) {
            return ack({ status: 'error', message: 'Invalid bid amount' });
        }
        const auctionId = Number(socket.handshake.query?.auctionId);
        const user = socket.user;
        if (!user) {
            return ack({ status: 'error', message: 'User not authenticated' });
        }

        if (!auctionId || !amount) {
            return ack({ status: 'error', message: 'Auction ID and amount are required' });
        }
        if (!socket.user?.id) {
            return ack({ status: 'error', message: 'User not authenticated' });
        }

        const newBid = await createBid(
            auctionId,
            user.name || 'Anonymous',
            user.id,
            user.role,
            amount
        );

        if (newBid) {
            // Emit the new bid to all clients in the auction room
            io.to(`auction_${auctionId}`).emit('newBid', newBid);
            ack({ status: 'success', data: newBid });
        } else {
            ack({ status: 'error', message: 'Failed to create bid' });
        }
    });

  });
};

export { initSocket };
