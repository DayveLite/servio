/**
 * Paystack Webhook Handler
 * Securely processes Paystack webhook events
 */

import db from '../config/database.js';
import * as paymentsService from '../modules/payments/payments.service.js';
import { verifyPaystackSignature } from '../utils/paystack.helpers.js';

export const verifyWebhookSignature = (req, res, next) => {
  try {
    const signature = req.headers['x-paystack-signature'];

    if (!signature) {
      return res.status(401).json({
        success: false,
        message: 'Missing webhook signature',
      });
    }

    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : `${req.body || ''}`;
    const isValid = verifyPaystackSignature(rawBody, signature);

    if (!isValid) {
      console.warn('Invalid Paystack webhook signature');
      return res.status(401).json({
        success: false,
        message: 'Invalid webhook signature',
      });
    }

    try {
      req.body = JSON.parse(rawBody);
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON body',
      });
    }
  } catch (error) {
    console.error('Webhook verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error verifying webhook',
    });
  }
};

export const handlePaystackWebhook = async (req, res) => {
  try {
    const event = req.body;

    console.log('Processing Paystack webhook:', event.event);

    if (event.event === 'charge.success' || event.event === 'charge.failed') {
      await paymentsService.handleWebhookEvent(event);

      return res.status(200).json({
        success: true,
        message: `${event.event} processed`,
      });
    }

    if (event.event === 'transfer.success') {
      await handleTransferSuccess(event.data);

      return res.status(200).json({
        success: true,
        message: 'Transfer success processed',
      });
    }

    if (event.event === 'transfer.failed') {
      await handleTransferFailure(event.data);

      return res.status(200).json({
        success: true,
        message: 'Transfer failed processed',
      });
    }

    console.log('Unhandled webhook event:', event.event);

    return res.status(200).json({
      success: true,
      message: 'Event acknowledged',
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(200).json({
      success: true,
      message: 'Webhook processed (error logged)',
    });
  }
};

const handleTransferSuccess = async (data) => {
  try {
    const { reference } = data;
    const withdrawal = await db.withdrawal.findFirst({
      where: { paystackReference: reference },
    });

    if (withdrawal) {
      const { completeWithdrawal } = await import(
        '../modules/withdrawals/withdrawals.service.js'
      );
      await completeWithdrawal(withdrawal.id);
    }
  } catch (error) {
    console.error('Error handling transfer success:', error);
  }
};

const handleTransferFailure = async (data) => {
  try {
    const { reference } = data;
    const withdrawal = await db.withdrawal.findFirst({
      where: { paystackReference: reference },
    });

    if (withdrawal) {
      const { cancelWithdrawal } = await import(
        '../modules/withdrawals/withdrawals.service.js'
      );
      await cancelWithdrawal(withdrawal.id);
    }
  } catch (error) {
    console.error('Error handling transfer failure:', error);
  }
};

export default {
  verifyWebhookSignature,
  handlePaystackWebhook,
};
