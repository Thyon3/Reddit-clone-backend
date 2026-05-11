import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb+srv://thyon:ASNTHY3693@clusterone.zoafuak.mongodb.net/?appName=ClusterOne');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error In Connecting to Mongodb: ${(error as Error).message}`);
    process.exit(1);
  }
};

export default connectDB;
