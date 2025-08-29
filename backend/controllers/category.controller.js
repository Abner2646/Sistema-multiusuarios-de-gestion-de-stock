const {Category} = require('../models/index.js');

class CategoryController {
    async getCategoriesByCompany(req, res) {
        try {
            const categories = await Category.getCategoriesByCompany(req.user.companyId);
            res.status(200).json(categories);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getCategoriesQuantity(req, res) {
        try {
            const categories = await Category.getCategoriesQuantity(req.user.companyId);
            res.status(200).json(categories);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getCategoryByIdByCompany(req, res) {
        try {
            const { id } = req.params;
            const category = await Category.getCategoryByIdByCompany(id, req.user.companyId);
            if (!category) {
                return res.status(404).json({ message: 'Category not found' });
            }
            res.status(200).json(category);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async addCategory(req, res) {
        try {
            const { companyId, userId, ...categoryData } = req.body;
            
            const categoryWithCompany = {
                ...categoryData,
                companyId: req.user.companyId
            };            
            const newCategory = await Category.addCategory(categoryWithCompany);
            res.status(201).json(newCategory);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async updateCategoryByIdByCompany(req, res) {
        try {
            const { id } = req.params;
            
            const { companyId, userId, ...dataUpdate } = req.body;
            
            const [updated] = await Category.updateCategoryByIdByCompany(id, dataUpdate, req.user.companyId);
            if (updated === 0) {
                return res.status(404).json({ message: 'Category not found or no changes' });
            }
            res.status(200).json({ message: 'Category updated successfully' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async removeCategoryByIdByCompany(req, res) {
        try {
            const { id } = req.params;
            const eliminated = await Category.removeCategoryByIdByCompany(id, req.user.companyId);
            res.status(200).json({ message: 'Category successfully deleted' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new CategoryController();