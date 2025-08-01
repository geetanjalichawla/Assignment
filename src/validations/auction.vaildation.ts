import { Auction } from '@prisma/client';
import * as Joi from 'joi';

export const createAuction = {
  body: Joi.object<Auction>().keys({
    title: Joi.string().required(),
    description: Joi.string().required(),
    startTime: Joi.date().required(),
    duration: Joi.number().integer().required(),
    startingPrice: Joi.number().integer().required(),
    highestBid: Joi.number().integer(),
    highestBidder: Joi.string(),
  }),
};

export const getAuctions = {
  query: Joi.object().keys({
    status: Joi.string().valid('OPEN', 'CLOSED'),
    sortBy: Joi.string().valid('startTime', 'duration', 'startingPrice'),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

export const getAuction = {
  params: Joi.object().keys({
    auctionId: Joi.string().required(),
  }),
};


export default {
  createAuction,
    getAuctions,
    getAuction
};