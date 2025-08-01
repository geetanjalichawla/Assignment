import { Entity, Repository, Schema } from 'redis-om';
import { redisClient } from '../config/redis';
import { createClient } from 'redis';

export const bidSchema = new Schema('bid', {
  auctionId: { type: 'number' },
  bidderName: { type: 'string' },
  bidderId: { type: 'number' },
  biderRole: { type: 'string' },
  amount: { type: 'number', sortable: true },
  timestamp: { type: 'date' }
});

let bidRepository: Repository<Entity>;
export const initializeBidRepository = async () => {
  if (!bidRepository) {
    bidRepository = new Repository(bidSchema, redisClient as any);
    await bidRepository.createIndex();
  }
  return bidRepository;
};

export const createBid = async (
  auctionId: number,
  bidderName: string,
  bidderId: number,
  bidderRole: string,
  amount: number,
) => {
  const id = `${bidderId}-${auctionId}`;
  const bid = await bidRepository.save(id, {
    auctionId,
    bidderName,
    bidderId,
    bidderRole,
    amount,
    timestamp: new Date()
  });
  return bid;
};

export const getRankByBidderId = async (auctionId: number, bidderId: number) => {
  const bids = await bidRepository
    .search()
    .where('auctionId')
    .eq(auctionId)
    .sortBy('amount', 'DESC')
    .return.all();

  const rank = bids.findIndex((bid) => bid.bidderId === bidderId) + 1;
  if (rank === 0) {
    return null; 
  }
  return {
    rank,
    totalBids: bids.length,
    ammount: bids[rank - 1]?.amount || 0,
    bidderName: bids[rank - 1]?.bidderName || '',
    bidderId: bids[rank - 1]?.bidderId || '',
    bidderRole: bids[rank - 1]?.bidderRole || ''
  };
};
