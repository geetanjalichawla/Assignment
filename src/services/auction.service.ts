import { Auction, AuctionStatus } from '@prisma/client';
import { createAuction, getAuction } from '../redis/auction';
import { createBid } from '../redis/bid';
import prisma from '../client';
import ApiError from '../utils/ApiError';


export const createAuctionService = async (auction: Omit<Auction, 'id' | 'status'>): Promise<Auction> => {

  const newAuction = await prisma.auction.create({
    data: {
      ...auction,
      status: AuctionStatus.OPEN
    }
  })
  await createAuction(newAuction);
  return newAuction
};


export const getAuctionService = async (id: string): Promise<Auction | null> => {
  const auction = await getAuction(id);
  if (!auction)  throw new ApiError(404, 'Auction not found');
  return auction as Auction;
};

export const getActiveAuctionsService = async (): Promise<Auction[]> => {
  const auctions = await prisma.auction.findMany({
    where: {
      status: AuctionStatus.OPEN,
      startTime: {
        lte: new Date()
      },
      duration: {
        gt: 0
      }
    },
    orderBy: {
      startTime: 'asc'
    }
  });
  return auctions;
};

export const getAllAuctionsService = async (): Promise<Auction[]> => {
  const auctions = await prisma.auction.findMany({
    orderBy: {
      startTime: 'asc'
    }
  });
  return auctions;
}
