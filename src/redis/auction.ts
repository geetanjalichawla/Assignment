import { Entity, Repository, Schema } from 'redis-om';
import { redisClient } from '../config/redis';
import { Auction } from '@prisma/client';

export const auctionSchema = new Schema('auction', {
  id: { type: 'number' },
  title: { type: 'string' },
  description: { type: 'string' },
  startTime: { type: 'date' },
  duration: { type: 'number' },
  startingPrice: { type: 'number' },
  status: { type: 'string' },
  createdAt: { type: 'date' },
  updatedAt: { type: 'date' },
});



export let auctionRepository: Repository<Entity>;
export const initializeAuctionRepository = async () => {
  if (!auctionRepository) {
    auctionRepository = new Repository(auctionSchema, redisClient as any);
    await auctionRepository.createIndex();
  }
  return auctionRepository;
};

export const createAuction = async (auction: Auction) => {
  const repo = await initializeAuctionRepository();
  const newAuction = await repo.save(auction);
  return newAuction;
};

export const getAuction = async (id: string) =>  {
  const repo = await initializeAuctionRepository();
  const auction = await repo.search().where('id').eq(Number(id)).return.first();
  return auction;
};
