import express from 'express';
import path from 'path';
import { MongoClient, ObjectId } from 'mongodb';

const app = exprebNass();
const publicPath = path.resolve('public'); // Absolute path to the public directory //resolving the public folder so that css can be used in the ejs files

app.use(express.static(publicPath)); // Middleware to serve static files from the public directory
app.set('view engine', 'ejs');
app.use(express.urlencoded({extended:true}));

const dme = "project";
const collectionName = "To Do List";
const url = "mongodb://localhost:27017";
const client = new MongoClient(url);

client.connect().then( () => {
    console.log("Connected to MongoDB");
});

app.get('/', async (req,resp)=>{    
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    resp.render("list", {result});
}); 

app.get('/add', (req,resp)=>{
    resp.render("add");
});

app.post('/add', async (req,resp)=>{
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body);
    if (result) {
        resp.redirect("/");
    }
    else {
        resp.redirect("/add");
    }
    
});

app.get('/delete/:id', async (req,resp)=>{
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({_id: new ObjectId(req.params.id)});
    if(result) {
        resp.redirect("/");
    }
    else{
        resp.send('Error deleting task');
    }
});

app.get('/update/:id', async (req,resp)=>{
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    const result = await collection.findOne({_id : new ObjectId(req.params.id)});
    if(result) {
        resp.render("update", {result});
    }
    else{
        resp.send('Error updating task');
    } 
});

app.post('/update/:id', async (req,resp)=>{
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    const result = await collection.updateOne({_id : new ObjectId(req.params.id)}, {$set : { title : req.body.title , description : req.body.description}});
    if(result) {
        resp.redirect("/");
    }
    else{
        resp.send('Error updating task');
    }
}); 

app.post("/delete-multiple-items", async (req,resp)=>{
    const db = await client.db(dbName);
    const collection = db.collection(collectionName);
    let selectedTask;
    if(Array.isArray(req.body.selectedTask)){
        selectedTask = req.body.selectedTask.map((id) => new ObjectId(id));
    }else{
        selectedTask = [new ObjectId(req.body.selectedTask)];
    }
    const result = await collection.deleteMany({_id : {$in: selectedTask}});
    if(result) {
        resp.redirect("/");
    }
    else{
        resp.send('Error updating task');
    }
});


app.listen('3000', ()=>{
    console.log('Server is running on port 3000');
})