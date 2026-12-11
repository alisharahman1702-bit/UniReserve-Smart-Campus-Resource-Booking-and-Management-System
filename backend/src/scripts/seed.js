import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Resource from "../models/Resource.js";

const demoResources = [
  {
    name: "Computer Lab 1",
    category: "Computer Lab",
    location: "Building A, Room 101",
    capacity: 30,
    description: "A lab for programming classes and contests.",
    facilities: "30 PCs, Projector, AC",
    status: "Available",
  },
  {
    name: "Computer Lab 2",
    category: "Computer Lab",
    location: "Building A, Room 102",
    capacity: 35,
    description:
      "A modern computer lab for programming and practical classes.",
    facilities: "35 PCs, Projector, AC, Internet",
    status: "Available",
  },
  {
    name: "Seminar Room 1",
    category: "Seminar Room",
    location: "Building B, Room 201",
    capacity: 50,
    description: "A modern room for seminars and presentations.",
    facilities: "Projector, Sound system, Whiteboard",
    status: "Available",
  },
  {
    name: "Seminar Room 2",
    category: "Seminar Room",
    location: "Building B, Room 202",
    capacity: 45,
    description:
      "A comfortable room for seminars, workshops and presentations.",
    facilities: "Projector, Sound system, Whiteboard, AC",
    status: "Available",
  },
  {
    name: "Auditorium",
    category: "Auditorium",
    location: "Main Building, Ground Floor",
    capacity: 300,
    description: "An auditorium for cultural programs and large events.",
    facilities: "Stage, Lighting, Sound system",
    status: "Available",
  },
  {
    name: "Conference Room",
    category: "Conference Room",
    location: "Admin Building, Room 305",
    capacity: 20,
    description:
      "A room for formal departmental and official meetings.",
    facilities: "Conference table, Projector, AC",
    status: "Available",
  },
  {
    name: "Sports Field",
    category: "Sports Field",
    location: "Campus North Ground",
    capacity: 100,
    description: "Field for football, cricket and tournaments.",
    facilities: "Open field, Floodlights",
    status: "Available",
  },
  {
    name: "Meeting Room",
    category: "Meeting Room",
    location: "Building C, Room 110",
    capacity: 12,
    description: "Room for club meetings and project discussions.",
    facilities: "Round table, Whiteboard",
    status: "Available",
  },
  {
    name: "Indoor Games Room",
    category: "Indoor Games Room",
    location: "Student Center, Room G-2",
    capacity: 25,
    description: "Room for chess, carrom and table tennis.",
    facilities: "Table tennis, Carrom, Chess boards",
    status: "Available",
  },
];

const demoUsers = [
  {
    name: "Student User",
    email: "student@unireserve.edu",
    role: "student",
  },
  {
    name: "Teacher User",
    email: "teacher@unireserve.edu",
    role: "teacher",
  },
];

const run = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the backend .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB.");

    // Remove old resources and insert the updated 9 resources.
    await Resource.deleteMany({});
    await Resource.insertMany(demoResources);

    console.log(`✅ Inserted ${demoResources.length} resources.`);

    // Create/update the student and teacher accounts.
    const passwordHash = await bcrypt.hash("Test@12345", 10);

    for (const user of demoUsers) {
      await User.deleteOne({ email: user.email });
      await User.create({
        ...user,
        passwordHash,
      });

      console.log(`✅ Created user: ${user.email}`);
    }

    console.log("✅ Data seeding completed successfully.");
  } catch (error) {
    console.error("❌ Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();