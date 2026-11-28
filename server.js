const dotenv=require('dotenv').config()

const express = require('express')

const cors = require('cors')

const mongoose = require('mongoose')
const app=express()
app.use(cors())

app.use(express.json())

const blogSchema=new mongoose.Schema({
    title:{
        type:String,                                                                        
        required:[true,'Title is a required feild.'],
        trim:true,
        minLength:[3,'Title must be at least 3 characters.']
    },
    content:{
        type:String,
        required:[true,'content is a required feild.'],
        minLength:[5,'Content must be at least 5 characters.']
    },
    author:{
        type:String,
        default:'anonymous'
    },
    category:{
        type:String,
        required:[true,'category is a required feild.' ]
    }
},
{
    timestamps:true
}
)


const blogs=mongoose.model('blogs',blogSchema)

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Blog API is running successfully!'
    });
});
app.post('/api/blogs',async(req,res)=>{
    try{
        let reqBody=req.body

        let blog=await blogs.create(reqBody)

        res.status(201).json({
            message:'new blog Created.',
            data:blog
        })
    }
    catch(err){
        if(err.name === 'ValidationError'){
            return res.status(400).json({
                message:'Validation Error',
                errors:err.errors
            })
        }

        res.status(500).json({
            message:'Server Error'
        })
    }
})


app.get('/api/blogs',async(req,res)=>{
    try{
        let blog=await blogs.find()

        res.status(200).json({
            message:'blogs fetched.',
            data:blog
        })
    }
    catch(err){
        res.status(500).json({
            message:'Server Error.'
        })
    }
})

app.get('/api/blogs/:id',async(req,res)=>{
    try{
        let id=req.params.id
        let blog=await blogs.findById(id)

        if(!blog){
            return res.status(404).json({
                message:'Blog with id not found.'
            })
        }

        res.status(200).json({
            message:'Blog found.',
            data:blog
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            return res.status(400).json({
                message:"Invalid Id format."
            })
        }

        res.status(500).json({

            message:'Server Error.'
        })
    }
})

app.patch('/api/blogs/:id',async(req,res)=>{
    try{
        let id=req.params.id
        let reqBody=req.body;

        let blog=await blogs.findByIdAndUpdate(id,reqBody,{
            new:true,
            runValidators:true
        })

        if(!blog){
            return res.status(404).json({
                message:'Blog Not Found'
            })
        }

        res.status(200).json({
            message:'Blog Updated.',
            data:blog
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            return res.status(400).json({
                message:'Invalid Id format.'
            })
        }

        if(err.name === 'ValidationError'){
            return res.status(400).json({
                message:'Validation Error',
                errors:err.errors
            })
        }

        res.status(500).json({
            message:'Server Error'
        })
    }
})

app.delete('/api/blogs/:id',async(req,res)=>{
    try{
        let id = req.params.id

       let blog= await blogs.findByIdAndDelete(id)

        if(!blog){
            return res.status(404).json({
                message:'Blog with id not found'
            })
        }

        res.status(200).json({
            message:'Blog Deleted.',
            data:blog
        })
    }
    catch(err){
        if(err.name === 'CastError'){
            return res.status(400).json({
                message:"Invalid Id Format."
            })
        }

        res.status(500).json({
            message:'server Error'
        })
    }
})

const PORT = process.env.PORT || 3000;

async function startServer(){
    try{
        if(!process.env.BLOG_URL){
            throw new Error('MongoDb url is missing')
        }

        await mongoose.connect(process.env.BLOG_URL)

        app.listen(PORT,()=>{
            console.log(`the server is running on PORT ${PORT}`)
        })
    }
    catch(err){
        console.log('Database Connection Error:', err)
    }
}

startServer()