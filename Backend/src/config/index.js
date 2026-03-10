const dotEnv = require('dotenv');

if (process.env.NODE_ENV !== "PROD"){
  configfile = `./env.${process.env.NODE_ENV}`;
  dotEnv.config({path:configfile});

}else{
  dotEnv.config();
}

module.exports = {
  PORT : process.env.PORT,
  DB_URL : process.env.MONGO_URI,
  APP_SECRET : process.env.APP_SECRET;
}