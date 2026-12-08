
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const seedDoctors = async () => {
  try {
    await connectDB();

    const doctors = [
      {
        name: "Dr. Rahul Sharma",
        specialization: "Cardiologist",
        consultationFee: 800,
        isAvailable: true
      },
      {
        name: "Dr. Priya Patel",
        specialization: "Dermatologist",
        consultationFee: 600,
        isAvailable: true
      },
      {
        name: "Dr. Amit Shah",
        specialization: "Neurologist",
        consultationFee: 1000,
        isAvailable: false
      }
    ];

    for (const doctorData of doctors) {
      await Doctor.findOneAndUpdate(
        { name: doctorData.name },
        doctorData,
        {
          upsert: true,
          new: true,
          runValidators: true
        }
      );
    }

    console.log("Doctors seeded successfully");
  } catch (error) {
    console.error("Seed Error:", error.message);
  } finally {
    await mongoose.connection.close();
  }
};

seedDoctors();
