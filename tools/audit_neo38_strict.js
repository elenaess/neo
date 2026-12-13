const neo=require('../src/engine/neoEngine');
const audit=neo.strictAudit();
console.log(JSON.stringify({changed:audit.changed,blocked:audit.blocked,exceptions:audit.exceptions,unresolved:audit.unresolved},null,2));
if(audit.blocked)process.exitCode=1;
