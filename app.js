const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Tree = require('./models/Tree');

const app = express();

const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/TreeShop';
mongoose.connect(mongoURI)
    .then(() => console.log('Connected to MongoDB Database: ' + mongoURI))
    .catch(err => console.log(err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', async (req, res) => {
    try {
        const trees = await Tree.find();
        res.render('index', { trees: trees, error: null });
    } catch (err) {
        console.error("CHI TIẾT LỖI RENDER:", err); // <-- Thêm dòng này để xem lỗi thực sự là gì
        res.send('Lỗi khi tải dữ liệu!');
    }
});

app.post('/add', async (req, res) => {
    const { treename, description, image } = req.body;

    if (!treename || !description) {
        const trees = await Tree.find();
        return res.render('index', { trees: trees, error: 'Tree Name and Description are required!' });
    }

    try {
        const newTree = new Tree({ treename, description, image });
        await newTree.save();
        res.redirect('/');
    } catch (err) {
        console.log(err);
        res.send('Có lỗi xảy ra khi lưu vào database.');
    }
});

app.post('/reset', async (req, res) => {
    try {
        await Tree.deleteMany({});
        res.redirect('/');
    } catch (err) {
        console.log(err);
        res.send('Có lỗi xảy ra khi xoá dữ liệu.');
    }
});

app.get('/about', (req, res) => {
    res.render('about');
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});