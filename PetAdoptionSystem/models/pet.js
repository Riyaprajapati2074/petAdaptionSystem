const { Schema, model } = require("mongoose");

const PetSchema = new Schema( //blogSchema
  {
    // title:
    petName: {
      type: String,
      required: true,
    },
    petType: {
      type: String,
    },
    petAge: {
      type: Number,
    },
    petMedicalHis: {
      type: String,
    },
    petAddress: {
      type: String,
    },
    petContactNo:{
      type: String,
    },
    //body
    additionalInfo: {
      type: String,
      // required: true,
    },
    coverImageURL: {
      type: String,
      required: false,
    },
    adoptionStatus: {
      type: String,
      enum: ['Adopted', 'Not Adopted'],
      default: 'Not Adopted'
  },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
    },
  },
  { timestamps: true }
);

const Pet = model("pet", PetSchema); // "Blog" , PetSchema

module.exports = Pet; //Blog
