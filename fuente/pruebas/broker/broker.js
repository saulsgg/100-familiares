const aedes=require('aedes')();const http=require('http');const {WebSocketServer,createWebSocketStream}=require('ws');
const srv=http.createServer();const wss=new WebSocketServer({server:srv,path:'/mqtt'});
wss.on('connection',(ws)=>{const s=createWebSocketStream(ws);aedes.handle(s)});
srv.listen(8883,'127.0.0.1',()=>console.log('broker listo'));
