const initProduct = require('./entities/product.entity');

function createProductModel(sequelize) {
    const Product = initProduct(sequelize);

    // Get all products filtered by company
    Product.getProductsByCompany = async (companyId) => {
        // Validate that companyId exists
        if (!companyId) {
            throw new Error('companyId is required');
        }

        return await Product.findAll({
            where: {
                active: true,
                companyId: companyId // Filter by CompanyID
            },
            order: [['name', 'ASC']]
        });
    };

    // ✅ Get total quantity of products filtered by company
    Product.getProductsQuantity = async (companyId) => {
        if (!companyId) {
            throw new Error('companyId is required');
        }

        return await Product.count({
            where: {
                active: true,
                companyId: companyId
            }
        });
    };

    // Get a product by ID filtered by company
    Product.getProductByIdByCompany = async (id, companyId) => {
        // Validate that companyId exists
        if (!companyId) {
            throw new Error('companyId is required');
        }

        return await Product.findOne({
            where: {
                id: id,
                companyId: companyId,
                active: true
            }
        });
    };

    // Add a new product
    Product.addProduct = async (productData) => {
        // Make sure that companyId is assigned correctly from the controller and is not allowed to be overwritten from productData if it already came
        if (!productData.companyId) {
            throw new Error('CompanyID is required to add a product.');
        }
        return await Product.create(productData);
    };

    // Update a product filtered by company
    Product.updateProductByCompany = async (id, actualizationData, companyId) => {
        // Validate that companyId exists
        if (!companyId) {
            throw new Error('companyId is required');
        }

        // Property/belonging fields that should not be updated from the body are removed
        delete actualizationData.companyId;
        delete actualizationData.userId; // If it exists in the body, it is ignored

        const [numUpdated] = await Product.update(actualizationData, {
            where: {
                id: id,
                companyId: companyId // Filtered by companyId
            }
        });

        // Return the number of updated rows and the updated product
        if (numUpdated > 0) {
            const updatedProduct = await Product.findOne({
                where: {
                    id: id,
                    companyId: companyId // Making sure you get the right product
                }
            });
            return [numUpdated, updatedProduct];
        }

        return [0, null];
    };

    // Delete (deactivate) a product filtered by company
    Product.deleteProductByCompany = async (id, companyId) => {
        // Validate that companyId exists
        if (!companyId) {
            throw new Error('companyId is required');
        }

        const result = await Product.update({ active: false }, {
            where: {
                id: id,
                companyId: companyId
            }
        });

        if (result[0] === 0) {
            throw new Error('Product not found or already inactive');
        }

        return { message: 'Product successfully removed' };
    };

    return Product;
}

module.exports = createProductModel;
