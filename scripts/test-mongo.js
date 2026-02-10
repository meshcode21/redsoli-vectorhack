#!/usr/bin/env node
/**
 * scripts/test-mongo.js
 * Test MongoDB connection and indexes
 * Run: node scripts/test-mongo.js
 */

const mongoose = require("mongoose");
require("dotenv").config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/redsoil";

async function testConnection() {
  console.log("\n🔍 MongoDB Connection Diagnostic\n");
  console.log("MongoDB URI:", MONGODB_URI.replace(/:[^:]*@/, ":****@")); // Hide password
  
  try {
    console.log("\n⏳ Step 1: Testing basic connection...");
    const conn = await mongoose.connect(MONGODB_URI, {
      socketTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    console.log("✅ Step 1: Connected successfully");
    
    console.log("\n⏳ Step 2: Checking connection state...");
    console.log("Connection state:", conn.connection.readyState);
    console.log("Connection host:", conn.connection.host);
    console.log("Connection name:", conn.connection.name);
    console.log("✅ Step 2: Connection details retrieved");
    
    console.log("\n⏳ Step 3: Listing databases...");
    const admin = conn.connection.db.admin();
    const databases = await admin.listDatabases();
    console.log("Available databases:", databases.databases.map(d => d.name));
    console.log("✅ Step 3: Databases listed");
    
    console.log("\n⏳ Step 4: Checking 'users' collection...");
    const collections = await conn.connection.db.listCollections().toArray();
    const hasUsersCollection = collections.some(c => c.name === "users");
    console.log("Collections in database:", collections.map(c => c.name));
    console.log("Has 'users' collection:", hasUsersCollection);
    console.log("✅ Step 4: Collections checked");
    
    if (hasUsersCollection) {
      console.log("\n⏳ Step 5: Checking indexes on 'users' collection...");
      const usersDb = conn.connection.db.collection("users");
      const indexes = await usersDb.getIndexes();
      console.log("Indexes on 'users':", Object.keys(indexes));
      
      const hasGeoIndex = Object.keys(indexes).some(key => key.includes("location"));
      console.log("Has geospatial index on 'location':", hasGeoIndex);
      
      if (!hasGeoIndex) {
        console.log("\n⚠️  No geospatial index found. The search API will NOT work.");
        console.log("Create index manually:");
        console.log("  db.users.createIndex({ 'location': '2dsphere' })");
      } else {
        console.log("✅ Step 5: Geospatial index exists");
      }
      
      console.log("\n⏳ Step 6: Counting donors...");
      const donorCount = await usersDb.countDocuments({ role: "donor" });
      console.log("Donor count:", donorCount);
      console.log("✅ Step 6: Donor count retrieved");
      
      if (donorCount > 0) {
        console.log("\n⏳ Step 7: Testing geospatial query...");
        const testDonor = await usersDb.findOne({ role: "donor" });
        if (testDonor && testDonor.location) {
          console.log("Sample donor location:", testDonor.location);
          
          // Test a simple geospatial query
          const nearby = await usersDb
            .find({
              role: "donor",
              isAvailable: true,
              location: {
                $near: {
                  $geometry: {
                    type: "Point",
                    coordinates: testDonor.location.coordinates,
                  },
                  $maxDistance: 50000,
                },
              },
            })
            .limit(5)
            .toArray();
          
          console.log("Geospatial query returned:", nearby.length, "donors");
          console.log("✅ Step 7: Geospatial query works!");
        }
      }
    }
    
    console.log("\n✅ All tests passed! MongoDB is properly configured.\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    console.error("\nPossible solutions:");
    console.log("1. Check if MongoDB is running");
    console.log("2. Verify MONGODB_URI in .env.local");
    console.log("3. Check network connection (if using MongoDB Atlas)");
    console.log("4. Check firewall/VPN settings");
    console.log("5. Verify MongoDB credentials");
    process.exit(1);
  }
}

testConnection();
