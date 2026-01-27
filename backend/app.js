const express = require("express")
const app = express()
const PORT = 3000

app.get("/health-check",(req,res)=>{
    res.send("Everything is perfect");
})

app.listen(PORT,()=>{
    console.log(`server is listeing at port ${PORT}`);
})