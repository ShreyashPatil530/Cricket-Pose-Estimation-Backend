const mongoose = require('mongoose');
require('dotenv').config();
const Analysis = require('./src/models/Analysis');

async function check() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('--- Latest Analysis Records ---');
        const records = await Analysis.find().sort({ createdAt: -1 }).limit(5);
        records.forEach(r => {
            console.log(`ID: ${r._id} | Status: ${r.status} | Created: ${r.createdAt}`);
            console.log(`  File: ${r.fileName}`);
            if (r.status === 'completed') {
                console.log(`  Report: ${r.aiReport ? 'Generated' : 'MISSING'}`);
            }
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
