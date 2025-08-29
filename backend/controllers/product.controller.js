const {Product} = require('../models/index.js');

class ProductController {
    // Get all products filtered by company
    async getProductsByCompany(req, res) {
        try {
            // req.user.companyId is used to filter products
            const products = await Product.getProductsByCompany(req.user.companyId);
            res.status(200).json(products);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getProductsQuantity(req, res) {
        try {
            // req.user.companyId is used to filter products
            const products = await Product.getProductsQuantity(req.user.companyId);
            res.status(200).json(products);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Get a product by ID filtered by company
    async getProductByIdByCompany(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.getProductByIdByCompany(id, req.user.companyId);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }
            res.status(200).json(product);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Add a new product
    async addProduct(req, res) {
        try {
            const { name, description, purchasePrice, salePrice, stock, active, categoryId } = req.body;
            // The product data object is constructed, assigning companyId from req.user.companyId
            const productData = {
                name,
                description,
                purchasePrice,
                salePrice,
                stock,
                active,
                categoryId,
                companyId: req.user.companyId
            };
            const newProduct = await Product.addProduct(productData);
            res.status(201).json(newProduct);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Update a product filtered by company
    async updateProductByCompany(req, res) {
        try {
            const { id } = req.params;
            const { name, description, purchasePrice, salePrice, stock, active, categoryId } = req.body;
            const productData = {
                name,
                description,
                purchasePrice,
                salePrice,
                stock,
                active,
                categoryId
            };
            // req.user.companyId is used to filter the product to be updated
            const [updated, updatedProduct] = await Product.updateProductByCompany(
                id,
                productData,
                req.user.companyId
            );
            if (updated === 0) {
                return res.status(404).json({ message: 'Product not found or no changes' });
            }
            res.status(200).json({
                message: 'Product updated successfully',
                product: updatedProduct
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Delete (deactivate) a product filtered by company
    async deleteProductByCompany(req, res) {
        try {
            const { id } = req.params;
            // req.user.companyId is used to filter the product to delete
            const result = await Product.deleteProductByCompany(id, req.user.companyId);
            res.status(200).json(result);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new ProductController();
