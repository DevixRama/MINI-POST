// All required modules
require('dotenv').config(); // if using .env locally

const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser')
const usermodule = require('./models/user');
const postmodule = require('./models/post');
const upload = require('./utils/multerutil');
const user = require('./models/user');
const post = require('./models/post');
const connectDB = require('./config/mongo')



// All the setup and middlewares

app.use(cookieParser())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

connectDB()

function IsloggedIn(req, res, next) {
  const token = req.cookies.token
  if (!token) {
    return res.redirect('/login')
  }
  let data = jwt.verify(token, "shhhh")
  req.user = data
  next()
}


// ------------------------- GET ROUTES HERE ---------------------------


app.get('/', (req, res) => {
  res.render('front')
})

app.get('/login', (req, res) => {
  res.render('login')
})

app.get('/logout', (req, res) => {
  res.cookie("token", "")
  res.redirect('/login')
})

app.get('/profile', IsloggedIn, async (req, res) => {
  let { email } = req.user
  let User = await usermodule.findOne({ email }).populate("posts")

  res.render('profile', { User })
})

app.get('/upload', IsloggedIn, (req, res) => {
  res.render('upload')
})

app.post('/post', IsloggedIn, async (req, res) => {
  let User = await usermodule.findOne({ email: req.user.email })
  let { content } = req.body;

  let Post = await postmodule.create({
    userid: User._id,
    content,
  })

  User.posts.push(Post._id)
  await User.save();
  res.redirect('/profile')
})

app.get('/like/:id', IsloggedIn, async (req, res) => {
  let ID = req.user._id
  let Post = await postmodule.findOne({ _id: req.params.id }).populate("userid")
  if (Post.likes.indexOf(ID)) {
    Post.likes.push(ID)
  } else {
    Post.likes.splice(Post.likes.indexOf(ID), 1)
  }

  await Post.save();
  res.redirect('/profile')
})

app.get('/edit/:id', IsloggedIn, async (req, res) => {

  let Post = await postmodule.findOne({ _id: req.params.id }).populate("userid")
  res.render('edit', { Post })
})




// ------------------------- POST ROUTES HERE ---------------------------




app.post('/upload', IsloggedIn, upload.single("image"), async (req, res) => {
  let User = await usermodule.findOne({ email: req.user.email })

  User.profilepic = req.file.filename
  await User.save()
  res.redirect("/profile")
});


app.post('/register', async (req, res) => {
  let { fullname, email, password } = req.body
  let exist = await usermodule.findOne({ email })

  if (exist) {
    console.log("user already exist.(go to sign in)")
    return res.redirect("/login")
  }


  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  let User = await usermodule.create({
    fullname,
    email,
    password: hash,
  })

  let token = jwt.sign({ email: email, id: User._id }, "shhhh");
  res.cookie("token", token)

  res.render("profile", { User })

});


app.get('/delete/:postId', IsloggedIn, async (req, res) => {
  let { postId } = req.params;
  await post.findByIdAndDelete(postId);
  res.redirect("/profile");
});

app.post('/login', async (req, res) => {
  let { email, password } = req.body
  let User = await usermodule.findOne({ email })

  if (!User) {
    console.log("User not found. redirecting to home")
    return res.redirect('/')
  }

  const match = await bcrypt.compare(password, User.password);
  if (match) {
    let token = jwt.sign({ email: email, id: User._id }, "shhhh");
    res.cookie("token", token);
    return res.redirect('/profile');
  } else {
    return res.redirect('/login');
  }
})


app.post('/update/:id', IsloggedIn, async (req, res) => {

  let Post = await postmodule.findOneAndUpdate({ _id: req.params.id }, {
    content: req.body.editContent
  })

  res.redirect('/profile')
})


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})