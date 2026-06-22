import express from 'express';
import path from 'path';
import { MongoClient, ObjectId } from "mongodb";



const app = express();
const publicPath = path.resolve('./public');
app.use(express.static(publicPath));
app.use(express.urlencoded({ extended: false }));

app.set("view engine", "ejs");
app.set("views", "./view");

const Dbname = "Node-Project";
const collectionName = "Todo";
const url = "mongodb://localhost:27017";
const client = new MongoClient(url);
const connect = async () => {
  const connect = await client.connect();
  return await connect.db(Dbname);
}



app.get("/", async (req, res) => {
  const db = await connect();
  const collection = db.collection(collectionName);
  const result = await collection.find().toArray();
  /*   console.log(result); */


  res.render("list", { result });
});

app.get('/add', (req, res) => {
  res.render('Add');
});

app.get('/Update/:id', async (req, res) => {
  const db = await connect();
  const collection = db.collection(collectionName);

  const result = await collection.findOne({
    _id: new ObjectId(req.params.id)
  });

  res.render('Update', { result });
});
/* app.post('/update', (req, res) => {
  res.redirect('/');
});  */
app.post('/add', async (req, res) => {
  const db = await connect();
  const collection = db.collection(collectionName);
  const result = await collection.insertOne(req.body);
  if (result) {
    res.redirect('/');
  } else
    res.redirect('/add');
});

app.get('/delete/:id', async (req, res) => {
  const db = await connect();
  const collection = db.collection(collectionName);
  const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
  if (result) {
    res.redirect('/');
  } else
    res.send('/some error');
});

app.post('/Update/:id', async (req, res) => {
    console.log(req.body);

    const db = await connect();
    const collection = db.collection(collectionName);

    const updateData = {};

    if (req.body.task && req.body.task.trim() !== "") {
        updateData.task = req.body.task;
    }

    if (req.body.description && req.body.description.trim() !== "") {
        updateData.description = req.body.description;
    }

    console.log(updateData);

    await collection.updateOne(
        { _id: new ObjectId(req.params.id) },
        { $set: updateData }
    );

    res.redirect('/');
});

app.listen(3200);