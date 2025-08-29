const { DataTypes, Model } = require('sequelize');

class Category extends Model {}

function initCategory(sequelize) {
  Category.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.STRING
    },
    companyId: {
    type: DataTypes.INTEGER,
    allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Category',
    tableName: 'categories',
    timestamps: false
  });

  return Category;
}

module.exports = initCategory;
