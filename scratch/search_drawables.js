const fs = require('fs');
const path = require('path');

const resDir = 'g:\\Lup-main\\LupLiveas\\app\\src\\main\\res';
const drawables = [];

function searchDir(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
        if (entry.isDirectory() && entry.name.startsWith('drawable')) {
            const subDir = path.join(dir, entry.name);
            const files = fs.readdirSync(subDir);
            for (const file of files) {
                if (file.toLowerCase().includes('lucky') || file.toLowerCase().includes('bag') || file.toLowerCase().includes('red') || file.toLowerCase().includes('money') || file.toLowerCase().includes('envelope')) {
                    drawables.push(`${entry.name}/${file}`);
                }
            }
        }
    }
}

searchDir(resDir);
console.log('Matching drawables found:');
console.log(JSON.stringify(drawables, null, 2));
