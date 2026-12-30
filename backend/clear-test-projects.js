
require("dotenv").config();

const mongoose = require("mongoose");
const Project = require("./src/models/project");

const clearTestProjects = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected.");

        const result = await Project.deleteMany({});

        console.log(`${result.deletedCount} project records deleted.`);
        console.log("Project collection is now empty.");

    } catch (error) {
        console.error("Cleanup failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

clearTestProjects();
