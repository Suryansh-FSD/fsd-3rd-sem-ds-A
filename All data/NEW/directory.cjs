const fs = require('fs');

fs.mkdirSync('newFolder');
console.log('Folder created successfully.');

fs.rmdirSync('newFolder');
console.log('Folder deleted successfully.');
