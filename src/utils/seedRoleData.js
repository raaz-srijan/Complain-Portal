require('dotenv').config();

const connectDb = require("../config/connectDb");

const Permission = require("../models/permissionSchema");
const Role = require("../models/roleSchema");

const permData = require("../constants/permData");
const roleData = require("../constants/roleData");

async function seedData() {

    await connectDb();

    try {
        console.log("Starting to seed permissions...");

        for (const perm of permData) {
            await Permission.updateOne(
                { name: perm.name.toLowerCase() },
                { $set: { name: perm.name.toLowerCase(), group: perm.group } },
                { upsert: true}
            );
        }
        console.log("Permissions seeded successfully.");

        const allPermissions = await Permission.find({}, null);
        const permissionMap = {};
        allPermissions.forEach(p => {
            permissionMap[p.name] = p._id;
        });

        console.log("Starting to seed roles...");

        for (const role of roleData) {
            const permissionIds = role.permissions
                .map(permName => permissionMap[permName.toLowerCase()])
                .filter(id => id);

            await Role.updateOne(
                { name: role.name },
                { $set: { name: role.name, permissions: permissionIds } },
                { upsert: true}
            );
        }
        console.log("Roles seeded successfully.");

        console.log("Database seeding completed successfully.");
        process.exit(0);

    } catch (error) {
        console.error("Error seeding data to the database:", error);
        process.exit(1);
    }
}

seedData();