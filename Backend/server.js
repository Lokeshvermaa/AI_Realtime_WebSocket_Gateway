require("dotenv").config();
const app = require("./src/app")
const { createServer } = require("http");
const { Server } = require("socket.io");
const genrateResponse = require("./src/service/ai.service")



const httpServer = createServer(app);
const io = new Server(httpServer, { 
    cors:{
        origin: "http://localhost:5173",
    }
 });

const chatHistory = [
    
]

io.on("connection", (socket) => {
  console.log("A user connected")

    socket.on("disconnect" , ()=>{
        console.log("A user disconnected")
    })

    socket.on("ai-message",async (data)=>{
        console.log("Recived AI message:", data)

        chatHistory.push({
            role:"user",
            parts:[{text: data}]
        })

        const response = await genrateResponse(chatHistory);

        chatHistory.push({
            role:"model",
            parts:[{text:response}]
        })

        console.log("AI Response:", response)
        socket.emit("ai-message-response", {response})
    })

})
 
httpServer.listen(3000, ()=>{
    console.log("server is running on port 3000");
})