import express from "express"
import  "dotenv/config.js"
import cors from "cors"
import connectDB from "./configs/db.js"
import { clerkMiddleware } from '@clerk/express'
import clerkWebHook from "./controllers/clerkWebhooks.js"


connectDB()

const app = express()
app.use(cors()) //enable cross-oring sharing
app.use(express.json())
app.use(clerkMiddleware())


//API to listen webhook
app.use("/api/clerk",clerkWebHook)

app.get('/',(req,res)=> {
    res.send('API IS WORKING')
})


const PORT = process.env.PORT || 3000;

app.listen(PORT,()=> console.log(`Server  running on port ${PORT}`))