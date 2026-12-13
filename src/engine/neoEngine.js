// Public API: strict Neo 3.8; older registers remain explicit for compatibility.
const core=require('./neoV3');
module.exports={...core,translatePtToNeo:(text,options={})=>core.translatePtToNeo(text,{register:'strict',...options}),translateNeoToPt:(text,options={})=>core.translateNeoToPt(text,{register:'strict',...options})};
