const initCategory = require('./entities/category.entity.js');

function createCategoryModel(sequelize) {
  const Category = initCategory(sequelize);

  // Get all categories filtered by company
  Category.getCategoriesByCompany = async (companyId) => {
    // Validate that companyId exists
    if (!companyId) {
      throw new Error('companyId is required');
    }

    return await Category.findAll({
      where: {
        companyId: companyId
      },
      order: [['name', 'ASC']]
    });
  };

  Category.getCategoriesQuantity = async (companyId) => {
    // Validate that companyId exists
    if (!companyId) {
      throw new Error('companyId is required');
    }

    //
    if (0 == 0){
    console.log('CompanyId--------')
    console.log(companyId)
    }
    
    // Count the company categories
    const quantity = await Category.count({
      where: {
        companyId: companyId
      }
    });

    return quantity;
  };

  // Get a category by ID filtered by company
  Category.getCategoryByIdByCompany = async (id, companyId) => {
    return await Category.findOne({
      where: {
        id: id,
        companyId: companyId
      }
    });
  };

  // Add a new category
  Category.addCategory = async (categoryData) => {
    return await Category.create(categoryData);
  };

  // Update a category filtered by company
  Category.updateCategoryByIdByCompany = async (id, actualizationData, companyId) => {
    const [numbUpdated] = await Category.update(actualizationData, {
      where: {
        id: id,
        companyId: companyId
      }
    });

    // Return the number of updated rows and the updated category
    if (numbUpdated > 0) {
      const updatedCategory = await Category.findOne({
        where: {
          id: id,
          companyId: companyId
        }
      });
      return [numbUpdated, updatedCategory];
    }

    return [0, null];
  };

  // Delete a category filtered by company
  Category.removeCategoryByIdByCompany = async (id, companyId) => {
    const result = await Category.destroy({
      where: {
        id: id,
        companyId: companyId
      }
    });

    if (result === 0) {
      throw new Error('Category not found or unauthorized');
    }

    return { message: 'Category successfully deleted' };
  };

  return Category;
}

module.exports = createCategoryModel;