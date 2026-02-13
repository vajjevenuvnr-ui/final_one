
import fs from 'fs';

const endpoints = [
    'http://localhost:3000/api/stats',
    'http://localhost:3000/api/complaints',
    'http://localhost:3000/api/classrooms',
    'http://localhost:3000/api/alerts'
];

async function verify() {
    const stream = fs.createWriteStream('verify_result.txt');
    stream.write('Verifying backend endpoints...\n');

    for (const url of endpoints) {
        try {
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                stream.write(`✅ ${url}: OK\n`);
                stream.write(`Sample Data: ${JSON.stringify(data).substring(0, 100)}...\n`);
            } else {
                stream.write(`❌ ${url}: Failed (${res.status})\n`);
            }
        } catch (error) {
            stream.write(`❌ ${url}: Error - ${error.message}\n`);
        }
    }
    stream.end();
}

verify();
