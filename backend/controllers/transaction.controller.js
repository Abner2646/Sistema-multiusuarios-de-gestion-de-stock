const { Transaction } = require('../models/index.js');

class TransactionController {
    /**
     * Gets all transactions associated with the authenticated user's company.
     * @param {object} req - Request object, contains req.user.companyId of the JWT.
     * @param {object} res - Response object.
     */
    async getTransactionsByCompany(req, res) {
        try {
            // Filter transactions by the JWT company ID
            const transactions = await Transaction.getTransactionsByCompany(req.user.companyId);
            res.status(200).json(transactions);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getTransactionsQuantity(req, res) {
        try {
            // Filter transactions by the JWT company ID
            const transactions = await Transaction.getTransactionsQuantity(req.user.companyId);
            res.status(200).json(transactions);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getMyTransactionsQuantity(req, res) {
        try {
            const transactions = await Transaction.getMyTransactionsQuantity(
                req.user.companyId,   // viene del token
                req.user.userId           // también viene del token
            );
            res.status(200).json({ total: transactions });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }


    async getTransactionByIdByCompany(req, res) {
        try {
            const { id } = req.params;
            // Search the transaction by ID and filter it by the company ID of the JWT
            const transaction = await Transaction.getTransactionByIdByCompany(id, req.user.companyId);
            if (!transaction) {
                return res.status(404).json({ message: 'Transaction not found' });
            }
            res.status(200).json(transaction);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getSalesByCompany(req, res) {
        try {
            // Search the transaction by ID and filter it by the company ID of the JWT
            const transaction = await Transaction.getSalesByCompany(req.user.companyId);
            if (!transaction) {
                return res.status(404).json({ message: 'Transaction not found' });
            }
            res.status(200).json(transaction);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async createTransactionWithStockByCompany(req, res) {
        try {
            const { userId, companyId, ...restOfBody } = req.body;
            const transactionData = {
                ...restOfBody,
                companyId: req.user.companyId,
                userId: req.user.userId
            };

            // Validate that companyID exists in the JWT
            if (!transactionData.companyId) {
                return res.status(400).json({
                    message: 'companyId is required and was not found in the user token.'
                });
            }

            const newTransaction = await Transaction.createTransactionWithStockByCompany(transactionData);
            res.status(201).json(newTransaction);
        } catch (error) {
            console.error('Complete error:', error);
            res.status(400).json({ message: error.message });
        }
    }


    async deleteTransactionWithStockByCompany(req, res) {
        try {
            const { id } = req.params;
            
            // Validate that the ID is a valid number
            if (!id || isNaN(parseInt(id))) {
                return res.status(400).json({ message: 'Invalid transactionId' });
            }

            // Eliminate the transaction and reverse the stock
            const result = await Transaction.deleteTransactionWithStockByCompany(
                parseInt(id), 
                req.user.companyId
            );
            
            res.status(200).json(result);
        } catch (error) {
            console.error('Complete error deleting transaction:', error);
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new TransactionController();
