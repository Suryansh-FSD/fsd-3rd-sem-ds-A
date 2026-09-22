const fs = require('fs');
fs.writeFileSync('secastudent.txt', 'This is the experiment2', 'utf8');
console.log('file is written successfulyy');
const data = fs.readFileSync('secastudent.txt', 'utf8');
console.log(data);


