const mongoose = require('mongoose')

const ConnectionDB_To_Mongoose = async () => {
    try {
        // let connnection = await mongoose.connect("mongodb+srv://mongodblearning20_db_user:VuIlDHcuWTbwF14r@nakul.7aqwd0d.mongodb.net/Ecommerce");
        let connnection = await mongoose.connect("mongodb+srv://mongodblearning20_db_user:ECOMMERCE@nakul.7aqwd0d.mongodb.net/Ecommerce");
    
    } catch (Error) {
        console.log("Server Error in ConnectionDB_To_Mongoose: ", Error)
    }
}
module.exports = ConnectionDB_To_Mongoose;