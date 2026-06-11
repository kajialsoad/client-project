const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/reyzi') // adjust db name if different
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // We can list all collections to find the setting collection
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
    
    // Let's query the luckybagsettings collection (or similar)
    const SettingSchema = new mongoose.Schema({}, { strict: false });
    const LuckyBagSetting = mongoose.model('LuckyBagSetting', SettingSchema, 'luckybagsettings');
    const setting = await LuckyBagSetting.findOne();
    console.log('Lucky Bag Setting:', setting ? setting.toObject() : 'Not Found');
    
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Connection error:', err);
  });
