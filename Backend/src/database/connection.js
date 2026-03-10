const mongoose = require('mongoose');
const { DB_URL } = require('../config');

const ConnectDB = async () => {
    try{
        await mongoose.connect(DB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            useCreateIndex: true
        });
        console.log("DB connected");
    
    }catch(err){
        console.log("Error ============");
        console.log(err);
        process.exit(1);
    }
}

module.exports = ConnectDB;