const initTransaction = require('./entities/transaction.entity.js');

function createTransactionModel(sequelize) {
    const Transaction = initTransaction(sequelize);

    /**
     * Obtains all inventory movements associated with a specific company.
     * @param {number} companyId - The company ID.
     * @returns {Promise<Array<object>>} A promise that is resolved with a list of movements.
     * @throws {Error} If companyId is not provided.
     */
    Transaction.getTransactionsByCompany = async (companyId) => {
        if (!companyId) {
            throw new Error('companyId is required');
        }
        return await Transaction.findAll({
            where: {
                companyId: companyId
            },
            order: [['date', 'DESC']] //Sort by most recent date
        });
    };

    Transaction.getTransactionsQuantity = async (companyId) => {
        if (!companyId) {
            throw new Error('companyId is required');
        }

        return await Transaction.count({
            where: {
                companyId: companyId
            }
        });
    };

    Transaction.getMyTransactionsQuantity = async (companyId, userId) => {
        if (!companyId) {
            throw new Error('companyId is required');
        }
        if (!userId) {
            throw new Error('userId is required');
        }

        return await Transaction.count({
            where: {
                companyId: companyId,
                userId: userId
            }
        });
    };


    Transaction.getTransactionByIdByCompany = async (id, companyId) => {
        return await Transaction.findOne({
            where: {
                id: id,
                companyId: companyId
            }
        });
    };

    Transaction.getSalesByCompany = async (companyId) => {
        return await Transaction.findAll({
            where: {
                companyId: companyId,
                type: "stockOut"
            }
        });
    };

    Transaction.createTransactionWithStockByCompany = async (transactionData) => {
    const dbTransaction = await sequelize.transaction();
    const { userId } = transactionData;
    
    try {
        const { Product } = require('./index');

        // Search for the product, making sure it belongs to the company
        const product = await Product.findOne({
            where: {
                id: transactionData.productId,
                companyId: transactionData.companyId
            },
            dbTransaction
        });

        if (!product) {
            throw new Error('Product not found or does not belong to the specified company.');
        }

        let newStock = product.stock;

        switch (transactionData.type) {
            case 'stockIn':
                newStock += transactionData.quantity;
                break;
            case 'stockOut':
                if (product.stock < transactionData.quantity) {
                    throw new Error('Insufficient stock for this departure');
                }
                newStock -= transactionData.quantity;
                break;
            case 'adjustment':
                newStock = transactionData.quantity;
                break;
            default:
                throw new Error('Invalid movement type');
        }

        // DEBUG - Data before the update
        console.log('DEBUG - Data before the update:', {
            productId: product.id,
            currentStock: product.stock,
            newStock: newStock,
            companyId: transactionData.companyId,
            type: transactionData.type,
            quantity: transactionData.quantity
        });

        // Update product stock, ensuring that it belongs to the company
        const [numUpdated] = await Product.update(
            { stock: newStock },
            {
                where: {
                    id: transactionData.productId,
                    companyId: transactionData.companyId
                },
                dbTransaction
            }
        );

        // DEBUG - Update result
        console.log('DEBUG - Update result:', {
            numUpdated,
            conditionsWhere: {
                id: transactionData.productId,
                companyId: transactionData.companyId
            }
        });

        // DEBUG - Check stock after update
        const updatedProduct = await Product.findByPk(transactionData.productId, { dbTransaction });
        console.log('DEBUG - Stock after the update:', {
            previousStock: product.stock,
            expectedStock: newStock,
            stockReal: updatedProduct?.stock,
            coincide: updatedProduct?.stock === newStock
        });

        if (numUpdated === 0) {
            console.log('DEBUG - ERROR: No records were updated');
            console.log('DEBUG - Checking if the product still exists:', {
                productExists: !!updatedProduct,
                productIdCompany: updatedProduct?.companyId,
                expectedCompanyId: transactionData.companyId
            });
            throw new Error('The product stock could not be updated or you do not have permissions.');
        }

        const transaction = await Transaction.create(transactionData, { dbTransaction });

        console.log('DEBUG - Movement created successfully:', {
            transactionId: transaction.id,
            type: transaction.type,
            quantity: transaction.quantity
        });

        await dbTransaction.commit();
        
        console.log('DEBUG - Transaction completed successfully');
        
        return transaction;
    } catch (error) {
        console.log('DEBUG - Error occurred, rolling back:', error.message);
        await dbTransaction.rollback();
        throw error;
    }
};


Transaction.deleteTransactionWithStockByCompany = async (id, companyId) => {
    const dbTransaction = await sequelize.transaction();

    try {
        const { Product } = require('./index');

        // Look for movement, making sure it belongs to the company
        const transaction = await Transaction.findOne({
            where: {
                id: id,
                companyId: companyId
            },
            dbTransaction
        });

        if (!transaction) {
            throw new Error('Movement not found or does not belong to the specified company.');
        }

        // Search for the product associated with the movement
        const product = await Product.findOne({
            where: {
                id: transaction.productId,
                companyId: companyId
            },
            dbTransaction
        });

        if (!product) {
            throw new Error('Associated product not found or does not belong to the specified company.');
        }

        // Calculate the new stock by reversing the movement
        let newStock = product.stock;

        switch (transaction.type) {
            case 'stockIn':
                // If it was an entry, subtract the amount to reverse
                newStock -= transaction.quantity;
                break;
            case 'stockOut':
                // If it was an exit, add the amount to reverse
                newStock += transaction.quantity;
                break;
            case 'adjustment':
                throw new Error('An adjustment transaction cannot be deleted. Adjustments directly modify stock and cannot be automatically reversed..');
            default:
                throw new Error('Invalid movement type for elimination');
        }

        //Validate that the resulting stock is not negative
        if (newStock < 0) {
            throw new Error('The movement cannot be eliminated: it would result in negative stock');
        }

        // DEBUG - Data before the update
        console.log('DEBUG - Movement Elimination - Data before update:', {
            transactionId: transaction.id,
            productId: product.id,
            currentStock: product.stock,
            newStock: newStock,
            transactionType: transaction.type,
            transactionQuantity: transaction.q,
            companyId: companyId
        });

        // Update product stock
        const [numUpdated] = await Product.update(
            { stock: newStock },
            {
                where: {
                    id: transaction.productId,
                    companyId: companyId
                },
                dbTransaction
            }
        );

        // DEBUG - Update result
        console.log('DEBUG - Movement Elimination - Update Result:', {
            numUpdated,
            conditionsWhere: {
                id: transaction.productId,
                companyId: companyId
            }
        });

        if (numUpdated === 0) {
            console.log('DEBUG - ERROR: No record was updated when deleting a transaction');
            throw new Error('The product stock could not be updated or you do not have permissions.');
        }

        // Eliminate movement
        const numDeleted = await Transaction.destroy({
            where: {
                id: id,
                companyId: companyId
            },
            dbTransaction
        });

        if (numDeleted === 0) {
            throw new Error('The movement could not be deleted or you do not have permissions.');
        }

        // DEBUG - Check stock after update
        const updatedProduct = await Product.findByPk(transaction.productId, { dbTransaction });
        console.log('DEBUG - Movement Elimination - Stock after Update:', {
            previousStock: product.stock,
            expectedStock: newStock,
            stockReal: updatedProduct?.stock,
            coincide: updatedProduct?.stock === newStock
        });

        await dbTransaction.commit();

        console.log('DEBUG - Movement successfully removed:', {
            transactionId: transaction.id,
            type: transaction.type,
            quantity: transaction.quantity,
            stockFinal: newStock
        });

        console.log('DEBUG - Deletion transaction completed successfully');

        return {
            message: 'Movement successfully removed',
            deletedTransaction: {
                id: transaction.id,
                type: transaction.type,
                quantity: transaction.quantity,
                productId: transaction.productId
            },
            previousStock: product.stock,
            currentStock: newStock
        };

    } catch (error) {
        console.log('DEBUG - Error in movement elimination, doing rollback:', error.message);
        await dbTransaction.rollback();
        throw error;
    }
};
    return Transaction;
}

module.exports = createTransactionModel;
