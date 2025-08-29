const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];


// Import models
const productModel = require('./product.model.js')
const categoryModel = require('./category.model.js')
const transactionModel = require('./transaction.model.js')
const userModel = require('./user.model.js')
const companyModel = require('./company.model.js');
const { use } = require('react');

// Connecting to the database
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    pool: dbConfig.pool,
    dialectOptions: dbConfig.dialectOptions
  }
);


//Initialize models
const Product = productModel(sequelize);
const Category = categoryModel(sequelize);
const Transaction = transactionModel(sequelize);
const User = userModel(sequelize)
const Company = companyModel(sequelize)

// Users
User.hasMany(Product, { foreignKey: 'userId' });
Product.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Category, { foreignKey: 'userId' });
Category.belongsTo(User, { foreignKey: 'userId' });

// Transactions
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

Product.hasMany(Transaction, { foreignKey: 'productId' });
Transaction.belongsTo(Product, { foreignKey: 'productId' });


module.exports = {
  sequelize,
  Sequelize,
  Product,
  Category,
  Transaction,
  User,
  Company
};

