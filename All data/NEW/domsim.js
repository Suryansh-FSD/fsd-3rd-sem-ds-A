const { EventEmitter } = require('events');
const Button extends EventEmitter()

const button = new Button();

button.on('click',()=>{
    console.log("Button clicked");
});
button.on('mouseover',()=>{
    console.log("Button is under the mouse");
});

button.emit('click');
button.emit('mouseover');

