const mongoose = require('mongoose');
const { createCategory } = require('./src/controllers/category.controller');
require('dotenv').config();

async function test() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shop');
  
  const req = {
    body: {
      name: 'Test Category 2',
      description: '',
      image: '',
      parentCategory: '', // Emulate empty string
      isActive: true
    }
  };

  const res = {
    status: function(s) {
      console.log('Status:', s);
      return this;
    },
    json: function(j) {
      console.log('JSON:', j);
      return this;
    }
  };

  await createCategory(req, res);
  
  process.exit(0);
}

test().catch(console.error);
