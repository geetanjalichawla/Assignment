import { Role } from '@prisma/client';

const allRoles = {
  [Role.USER]: ['viewActiveAuctions', 'createBid', "viewMyBidRank", "getAuctionById", "createAuction"],
  [Role.ADMIN]: ['getUsers', 'manageUsers', 'viewAuctions', 'createBid', 'createAuction', 'deleteAuction', 'updateAuction', "viewMyBidRank", "viewActiveAuctions", "getAuctionById"],
};

export const roles = Object.keys(allRoles);
export const roleRights = new Map(Object.entries(allRoles));
