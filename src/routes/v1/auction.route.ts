import express from 'express';
import validate from '../../middlewares/validate';
import { auctionValidation } from '../../validations';
import { auctionController } from '../../controllers';
import auth from '../../middlewares/auth';

const router = express.Router();

router
  .route('/')
  .post(
    auth('createAuction'),
    validate(auctionValidation.createAuction),
    auctionController.createAuction
  )
  .get(
    auth('viewAuctions'),
    validate(auctionValidation.getAuctions),
    auctionController.getAllAuctionsController
  );

router.get(
  '/active',
  auth('viewActiveAuctions'),
  validate(auctionValidation.getAuctions),
  auctionController.getActiveAuctions
);
router
  .route('/:auctionId')
  .get(auth('getAuctionById'), validate(auctionValidation.getAuction), auctionController.getAuction);

export default router;

/**
 * @swagger
 * tags:
 *   name: Auctions
 *   description: Auction management and retrieval
 */

/**
 * @swagger
 * /auctions:
 *   post:
 *     summary: Create a auction
 *     tags: [Auctions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               startTime:
 *                 type: string
 *                 format: date-time
 *               duration:
 *                 type: number
 *                 integer: true
 *               startingPrice:
 *                 type: number
 *                 integer: true
 *     responses:
 *       "201":
 *         description: Auction created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: number
 *                 title:
 *                   type: string
 *                 description:
 *                   type: string
 *                 duration:
 *                   type: number
 *                 startingPrice:
 *                   type: number
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 */

/**
 * @swagger
 * /auctions:
 *   get:
 *     summary: Get all auctions
 *     tags: [Auctions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Auctions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: number
 *                   title:
 *                     type: string
 *                   description:
 *                     type: string
 *                   duration:
 *                     type: number
 *                   startingPrice:
 *                     type: number
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /auctions/{auctionId}:
 *   get:
 *     summary: Get auction by id
 *     tags: [Auctions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: auctionId
 *         schema:
 *           type: number
 *         required: true
 *     responses:
 *       "200":
 *         description: Auction retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: number
 *                 title:
 *                   type: string
 *                 description:
 *                   type: string
 *                 duration:
 *                   type: number
 *                 startingPrice:
 *                   type: number
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
/**
 * @swagger
 * /auctions/active:
 *   get:
 *     summary: Get active auctions
 *     tags: [Auctions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       "200":
 *         description: Auctions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: number
 *                   title:
 *                     type: string
 *                   description:
 *                     type: string
 *                   duration:
 *                     type: number
 *                   startingPrice:
 *                     type: number
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */

