import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
    author:{
    type:String,
    required:true,
  },
    Date: {
    type: Number,
    required: true,
  },
    
    status: {
       type: String,
       default:"in progress",
  },

});

export default mongoose.model('Book', bookSchema);

