import { NextFunction, Request, Response } from 'express';
import {
  createAuctionService,
  getAuctionService,
  getActiveAuctionsService,
  getAllAuctionsService
} from '../services/auction.service';
import ApiError from '../utils/ApiError';
import catchAsync from '../utils/catchAsync';

export const createAuctionController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const auction = await createAuctionService(req.body);
    res.status(201).send(auction);
  }
);

export const getAuctionController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const auction = await getAuctionService(req.params.auctionId);
    if (!auction) {
      return next(new ApiError(404, 'Auction not found'));
    }
    res.send(auction);
  }
);

export const getActiveAuctionsController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const auctions = await getActiveAuctionsService();
    res.send(auctions);
  }
);

export const getAllAuctionsController = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const auctions = await getAllAuctionsService();
    res.send(auctions);
  }
);

const auctionController = {
  createAuction: createAuctionController,
  getAuction: getAuctionController,
  getActiveAuctions: getActiveAuctionsController,
  getAllAuctionsController: getAllAuctionsController
};
export default auctionController;
export { auctionController };
