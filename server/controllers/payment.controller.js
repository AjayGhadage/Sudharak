import { createOrder, capturePayment } from '../services/paypal.service.js';
import { DonationModel } from '../models/donation.model.js';
import { IssueModel } from '../models/issue.model.js';
import { sendSuccess, sendError } from '../utils/response.js';

export const initiateDonation = async (req, res) => {
  try {
    const { issue_id, amount } = req.body;
    const numericAmount = parseFloat(amount);

    if (!issue_id || isNaN(issue_id) || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return sendError(res, 'Valid issue ID and positive amount are required', 400);
    }

    const issue = await IssueModel.findById(issue_id);
    if (!issue) {
      return sendError(res, 'Issue not found', 404);
    }

    const order = await createOrder(numericAmount);

    const donation = await DonationModel.create({
      issue_id,
      donor_id: req.user.id,
      amount: numericAmount,
      paypal_order_id: order.id
    });

    return sendSuccess(res, 'Donation initiated', {
      orderId: order.id,
      donationId: donation.id
    });
  } catch (error) {
    console.error('Initiate donation error:', error);
    return sendError(res, 'Server error while initiating donation');
  }
};

export const captureDonation = async (req, res) => {
  try {
    const { order_id } = req.body;
    if (!order_id) return sendError(res, 'Order ID is required', 400);

    const capture = await capturePayment(order_id);

    if (capture.status && capture.status !== 'COMPLETED') {
      return sendError(res, `Payment capture not completed (status: ${capture.status})`, 400);
    }

    // Find the donation associated with this order
    const donation = await DonationModel.findByOrderId(order_id);

    if (donation && donation.status === 'PENDING') {
      await DonationModel.updateStatus(donation.id, 'COMPLETED', capture.id);
      await IssueModel.addFunding(donation.issue_id, donation.amount);
    }

    return sendSuccess(res, 'Payment captured successfully', capture);
  } catch (error) {
    console.error('Capture donation error:', error);
    return sendError(res, error.message || 'Server error while capturing payment');
  }
};
