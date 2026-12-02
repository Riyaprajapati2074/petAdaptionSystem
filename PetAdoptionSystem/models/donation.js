const mongoose = require("mongoose");

// Define donation schema
const donationSchema = new mongoose.Schema({
    name: String,
    address: String,
    age: Number,
    gender: String,
    contactNo: Number,
    email : String,
    amount: Number

});

// Create donation model
const Donation = mongoose.model("Donation", donationSchema);

module.exports = Donation;
