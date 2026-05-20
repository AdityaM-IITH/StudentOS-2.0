import mongoose from 'mongoose';

export const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sagar_homepage');
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Drop old conflicting indexes if they exist
        try {
            const db = conn.connection.db;
            if (db) {
                const collections = await db.listCollections().toArray();
                for (const col of collections) {
                    if (col.name === 'platformstats' || col.name === 'githubstats') {
                        await db.collection(col.name).dropIndexes();
                        console.log(`Dropped old indexes on ${col.name}`);
                    }
                }
            }
        } catch (indexErr) {
            // Ignore - indexes might not exist yet
        }
    } catch (error) {
        console.error(`Error: ${(error as Error).message}`);
        process.exit(1);
    }
};
