import express from 'express';
import multer from 'multer';
import dotenv from 'dotenv';
import { User } from './models/user.schema.js';
import bcrypt from 'bcrypt'
import session from 'express-session';
import MongoStore from 'connect-mongo';
import { connect } from 'http2';
import { DeletedUser } from './models/Deleted.user.schema.js';
import { RestoreAc } from './models/Restore.user.js';
import { ContactDB } from './models/contact.schema.js';
import { addFavPost } from './models/add .to.fav.schema.js';
import { post } from './models/property.schema.js';
import { reportPost } from './models/report.post.schema.js';
import { superuser } from './models/superuser.js';


dotenv.config();

const app = express();
const storage = multer.memoryStorage();


const uploadFile = multer({ storage })


const port = process.env.PORT || 5000;

app.set('view engine', 'ejs');
app.use(session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.DB_URL,
    }),
    cookie: {
        maxAge: 50 * 60 * 1000,
        secure: false,
    },
}))


app.use(express.urlencoded({ extended: true }));




//root route.
app.get('/', async (req, res) => {

    let user = await User.findById(req.session.user_id);
    let postData = await post.find();
    res.render('home', { postData, user })
});

//upload files.
app.get('/upload-data', (req, res) => {
    if (!req.session.user_id) {
        return res.send("u must need to login for accessing this page. <a href='/login'>login</a>");
    }
    res.render('upload-info');

})


app.post('/upload-data', uploadFile.array('media', 5), async (req, res) => {

    try {

        let dealer = await User.findById(req.session.user_id);
        let name = dealer.name;
        let verification = dealer.verification;
        let { title, description, location, contact_details, price, status } = req.body;
        let fileArray = [];

        if (req.files && req.files.length > 0) {
            fileArray = req.files.map(file => ({
                data: file.buffer,
                contentType: file.mimetype
            }));
        }



        let postData = await post.create(
            {
                title,
                description,
                contact_details,
                dealer_name: name,
                dealer: req.session.user_id,
                price,
                location,
                verification,
                status,
                media: fileArray,
            }
        )

        res.redirect('/')
    } catch (error) {
        res.status(500).json({
            error: error.msg
        });
    }
})
//signup
app.get('/signup', (req, res) => {
    res.render('signup page')
})


app.post('/signup', async (req, res) => {
    let { name, email, phone, password, broker } = req.body;
    console.log(name + "\t" + email + "\t" + phone + "\t" + password);
    try {
        const saltRound = parseInt(process.env.saltRounds) || 10
        const hashedPassword = await bcrypt.hash(password, saltRound);

        await User.create({
            name,
            phone,
            email,
            broker,
            password: hashedPassword,
        })
        console.log(hashedPassword);

        res.send(`account is created go to <a href='/login'>login</a> or <a href='/'> home page</a>`);
        let data = await User.find();
        console.log(data);

    } catch (error) {
        res.status(500).send("server error....");
    }

})


//login
app.get('/login', (req, res) => {
    res.render('login page');
})

app.post('/login', async (req, res) => {

    let { email, password } = req.body;
    console.log(email + "\t" + password);

    try {
        if (!email || !password) {
            console.log("plz enter all data..");

        }
        let user = await User.findOne({ email });
        if (!user) {
            return res.send('enter correct data.');
        }
        console.log("stored password:" + user.password);
        console.log("entered password:" + password);


        if (!user.password) {
            console.log("password not exist...");

        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            console.log("login successful...");
            req.session.user_id = user._id;
            console.log(req.session.user_id + "log data");
            // res.send("login successful.." + user.name)
            res.redirect('/')
        } else {
            return res.status(401).send("invalid user or PASSWORD...");
        }
    } catch (error) {
        console.log(error);

    }

})

//update account.

app.get('/update-account', async (req, res) => {
    if (!req.session.user_id)
        return res.send("u must need to login for accessing this page. <a href='/login'>login</a>");
    console.log(req.session.user_id);
    let id = req.session.user_id;
    let data = await User.findById(id)
    console.log(data);

    res.render('update account', { data })
})


app.post('/update-account', async (req, res) => {
    let { name, email, phone } = req.body;
    let id = req.session.user_id;
    let userUpdate = await User.findByIdAndUpdate(id, { name, email, phone })
    if (!userUpdate) {
        res.status(501).send("error");
    }
    res.redirect("/")

})

//password change.
app.get('/user-password', (req, res) => {
    res.render('password operation')
})

app.post('/user-password', async (req, res) => {
    let { name, email, phone } = req.body;
    console.log(name + "" + email + "" + phone);


    if (!name || !email || !phone)
        return res.status(400).send("fill all data...")
    let user;
    if (req.session.user_id) {
        user = await User.findById(req.session.user_id);
    } else {
        user = await User.findOne({ email })
    }

    if (!user) {
        return res.send('user not found...')
    }
    if (user.name == name && user.email == email && user.phone == phone) {
        req.session.user_id = user._id;
        return res.render('passwd-cnf')
    }
    //return res.status(401).send('Invalide user....')

})

app.post('/cnf-password', async (req, res) => {
    let { password, cnfPasswd } = req.body;
    if (!password || !cnfPasswd) {
        return res.send("all fields required....")
    }
    if (password !== cnfPasswd) {
        return res.send("password is mis-match")
    }
    if (!req.session.user_id) {
        return res.send('unauthorized person')
    }
    let user_id = req.session.user_id;
    try {
        let salt = parseInt(process.env.saltRounds);
        let passwd = await bcrypt.hash(cnfPasswd, salt);
        await User.findByIdAndUpdate(user_id, { password: passwd });
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).send('error')
            }
            res.clearCookie(connect.sid)
        }
        )
        return res.send("password successful changed....")
    } catch (err) {
        return res.status(500).send('server error....');
    }
})


//logout
app.get('/logout', (req, res) => {
    if (!req.session.user_id) {
        return res.status(404).render("404")
    }
    if (req.session.user_id) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).send('cloud not log-out.')
            }
            res.clearCookie(connect.sid)
            //res.send('user log-out');
            res.redirect('/')
        })
    }

})

//delete account
app.get('/delete', (req, res) => {
    if (!req.session.user_id) {
        return res.status(401).render('404');
    }
    res.render('delete user form')
})

app.post('/delete', async (req, res) => {

    let { name, email, phone, password, cnfPasswd, reason } = req.body;
    let user
    let id;
    id = req.session.user_id;
    if (!name || !email || !phone || !password || !cnfPasswd || !reason) {
        return res.status(400).send("invalide data")
    }
    if (password !== cnfPasswd) {
        return res.status(400).send('enter correnct password in both field.')
    }
    user = await User.findOne({ email });

    if (!user) {
        return res.send('user not found');
    }

    console.log(user + "\t" + user.name + "\t" + user.email + "\t" + user.phone + "\t" + user.password);


    // if (user.name !== name || user.email !== email || user.phone !== phone) {
    //     return res.status(401).send('user detail is mis-match' + user);
    // }
    if (user.name != name && user.phone != phone && user.email != email) {
        return res.status(401).send('error')
    }
    let isMatch = await bcrypt.compare(cnfPasswd, user.password);
    if (isMatch) {
        await DeletedUser.create({
            name: user.name,
            email: user.email,
            phone: user.phone,
            password: user.password,
            broker: user.broker,
            password: user.password,
            verification: user.verification,
            reason,
        })
        console.log("data transfer delete user....");


        const d = await User.findByIdAndDelete(id);
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).send('error ocurred...')
            }
            res.clearCookie('connect.sid')
            res.send('user account is deleted...');
        })
    }


})

//restrore data..
app.get('/restore-account', (req, res) => {
    res.render('restore user form')
})

app.post('/restore-account', async (req, res) => {
    let { name, email, phone, reason, password, cnfPasswd } = req.body;
    if (!name || !email || !phone || !reason || !password || !cnfPasswd) {
        return res.status(401).send('please enter all data in the form...');
    }
    if (password !== cnfPasswd) {
        return res.send('both password is mis-match');
    }
    let Duser;
    Duser = await DeletedUser.findOne({ email });
    let saltRounds = parseInt(process.env.saltRounds)
    let hashP = await bcrypt.hash(cnfPasswd, saltRounds);
    if (Duser) {
        await RestoreAc.create({
            email,
            reason,
        })
        console.log('data enter in restore db collection...');
        await User.create({
            name: Duser.name,
            email: Duser.email,
            phone: Duser.phone,
            verification: Duser.verification,
            broker: Duser.broker,
            password: hashP,
        })
        console.log("user account is restored...");
        await DeletedUser.findByIdAndDelete(Duser._id)
        console.log("deleted form delete table");
        res.send('account restored lala...')
    }
    if (!Duser) {
        return res.send('account is permently deleted or never existed on this platfrom....');
    }
})

//post
app.get('/property/:pid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send("plz log for access this page...<br><a href='/login'>login here</a>");
    }
    let pid = req.params.pid;
    let post1 = await post.findById({ _id: pid })

    res.render('post', { post1 })

})

//account
app.get('/account/:accountid', async (req, res) => {
    if (!req.session.user_id) {
        return res.end('no lala.')
    }
    let account_id = req.params.accountid;
    let user = await User.findById(account_id);
    let post1 = await post.find({ dealer: account_id });
    let contactP = await ContactDB.find({ author: account_id });


    res.render('account', { user, post1, contactP });
})

//update post
app.get('/account/:ac_id/update-post/:pid', async (req, res) => {
    let pid = req.params.pid;

    let post1 = await post.findById(pid);

    res.render('update post', { post1 });
})

app.post('/account/:ac_id/update-post/:pid', async (req, res) => {
    let { title, contact_details, description, location, status, price } = req.body;
    let pid = req.params.pid;

    await post.findByIdAndUpdate(pid, { title, location, description, contact_details, status, price });
    res.redirect('/')
})


//delete post
app.get('/account/:ac_id/delete-post/:pid', async (req, res) => {
    let id = req.params.user_id;
    let pid = req.params.pid;
    await post.findByIdAndDelete(pid);
    res.redirect('/')

})

// //contact 
app.get('/contact', async (req, res) => {
    let id = req.session.user_id;
    let user = await User.findById(id);
    let contact = await ContactDB.find();
    res.render('contact', { user, contact })
})

//upload-contact
app.get('/upload-contact', (req, res) => {
    res.render('upload contact')
})

app.post('/upload-contact', uploadFile.single('files'), async (req, res) => {
    let { name, address, role, contact, about, location, services } = req.body;
    let user_id = req.session.user_id;
    let user = await User.findById(user_id);
    let Aname = user.name;
    let fileData = null;
    let verification = user.verification;
    if (req.file) {
        fileData = {
            data: req.file.buffer,
            contentType: req.file.mimetype
        };
        console.log(fileData.data);

    }

    await ContactDB.create({
        name,
        address,
        role,
        about_contact: about,
        contact,
        location,
        services,
        author: user_id,
        author_name: Aname,
        image: fileData,
        verification,



    });

    res.redirect('/contact')
})

//post details.
app.get('/contact/:pid', async (req, res) => {
    let pid = req.params.pid;
    let contact = await ContactDB.findById(pid)
    res.render('contactPost', { contact })
})

//add fav post.
app.get('/addFavPost/post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    await addFavPost.create({
        user_id: req.session.user_id,
        post_id: pid,
    })
    res.redirect('/')
})

//add repored post.
app.get('/reported-post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    await reportPost.create({
        user_id: req.session.user_id,
        post_id: pid,
    })
    res.redirect('/')
})

app.get('/account/:ac_id/fav-post', async (req, res) => {
    try {
        let userId = req.session.user_id;
        let user = await User.findById(userId);
        // Get favorite records
        let favP = await addFavPost.find({ user_id: userId });

        // Extract post IDs
        let postIds = favP.map(f => f.post_id); // adjust field name if different

        // Fetch related data
        let contactP = await ContactDB.find({ _id: { $in: postIds } });
        let post1 = await post.find({ _id: { $in: postIds } });

        res.render('favP', { user, contactP, post1 });

    } catch (err) {
        console.error(err);
        res.status(500).send("Server Error");
    }
});

//delete contact
app.get('/account/:ac_id/delete-contact/:contact_id', async (req, res) => {
    let cid = req.params.contact_id;
    await ContactDB.findByIdAndDelete(cid);
    res.redirect('/')
})

//update contact
app.get('/account/:ac_id/update-contact/:cid', async (req, res) => {
    let cid = req.params.cid;
    let contact = await ContactDB.findById(cid);
    res.render('update contact', { contact });
})


app.post('/account/:ac_id/update-contact/:cid', async (req, res) => {
    let { name, role, about, location, address, contact, services } = req.body;
    let cid = req.params.cid;
    await ContactDB.findByIdAndUpdate(cid, {
        name,
        about_contact: about,
        location,
        role,
        services,
        address,
        contact,
    });
    res.redirect('/')
})

//favcontact
app.get('/addFavPost/contact/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    await addFavPost.create({
        user_id: req.session.user_id,
        post_id: pid,
    })
    res.redirect('/contact')
})

//add repored contact.
app.get('/reported-contact/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    await reportPost.create({
        user_id: req.session.user_id,
        post_id: pid,
    })
    res.redirect('/contact')
})

app.get('/account/:ac_id/remove-fav-post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    let id = await addFavPost.findOne({ post_id: pid }).select('_id');
    await addFavPost.findByIdAndDelete(id)
    res.redirect('/')
})

//remove fav contact
app.get('/account/:ac_id/remove-fav-contact/:cid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let cid = req.params.cid;
    let id = await addFavPost.findOne({ post_id: cid }).select('_id');
    await addFavPost.findByIdAndDelete(id)
    res.redirect('/')
})

app.get('/account/:account_id/reported-data', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let user = User.findById(req.session.user_id)
    let userid = req.session.user_id;
    let favP = await reportPost.find({ user_id: userid });


    let postIds = favP.map(f => f.post_id); // adjust field name if different

    // Fetch related data
    let contactP = await ContactDB.find({ _id: { $in: postIds } });
    let post1 = await post.find({ _id: { $in: postIds } });

    res.render('reported', { user, contactP, post1 })
})

//remove reported post.
app.get('/remove-reported-post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let pid = req.params.pid;
    let id = await reportPost.findOne(pid);
    await reportPost.findByIdAndDelete(id);
    res.redirect('/reported-data');
})

//remove reported contact.
app.get('/remove-reported-contact/:cid', async (req, res) => {
    if (!req.session.user_id) {
        res.end('no')
    }
    let cid = req.params.cid;
    let id = await reportPost.findOne({ post_id: cid }).select('_id');
    await reportPost.findByIdAndDelete(id)
    res.redirect('/reported-data')
})

//search feature.
app.get('/search', async (req, res) => {
    let location = req.query.query;
    console.log(location);

    let results = await post.find({ location });
    console.log(results);

    res.render('search', { results })
});

//search contact
app.get('/search-contact', async (req, res) => {
    let role = req.query.query;
    console.log(role);

    let contact = await ContactDB.find({ role });


    res.render('search contact', { contact })
});

//admin panel
app.get('/superuser-signup', (req, res) => {
    res.render('superuser signup')
})
app.post('/superuser-signup', async (req, res) => {
    let { name, role, password, email } = req.body;
    const saltRound = parseInt(process.env.saltRounds) || 10
    let passwd = await bcrypt.hash(password, saltRound);
    await superuser.create({
        name,
        role,
        email,
        password: passwd,
    })
    res.redirect('/')
})
app.get('/superuser-login', (req, res) => {
    res.render('superuser login')
})

app.post('/superuser-login', async (req, res) => {
    let { email, password } = req.body;
    console.log(email + "\t" + password);

    try {
        if (!email || !password) {
            console.log("plz enter all data..");

        }
        let sudo = await superuser.findOne({ email });
        if (!sudo) {
            return res.send('enter correct data.');
        }
        console.log("stored password:" + sudo.password);
        console.log("entered password:" + password);


        if (!sudo.password) {
            console.log("password not exist...");

        }
        const isMatch = await bcrypt.compare(password, sudo.password);

        if (isMatch) {
            console.log("login successful...");
            req.session.user_id = sudo._id;
            console.log(req.session.user_id + "log data");
            res.redirect('/superuser-dashboard')
        } else {
            return res.status(401).send("invalid user or PASSWORD...");
        }
    } catch (error) {
        console.log(error);

    }

})

app.get('/superuser-dashboard', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let totalUsers = await User.countDocuments();

    let totalDeletedUsers = await DeletedUser.countDocuments();

    let totalrestoreAccount = await RestoreAc.countDocuments();

    let totalreport = await reportPost.countDocuments();

    res.render('superuser dashboard', { totalUsers, totalDeletedUsers, totalrestoreAccount, totalreport })
})

//user data handling
app.get('/user-data', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let user = await User.find();

    res.render('user data', { user })
})

//update user via superuser.
app.get('/user-data-update/:uid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let uid = req.params.uid;
    console.log(uid);

    let user = await User.findById({ _id: uid });
    console.log(user);

    res.render('superuser userUpdate', { user })
})
//update user
app.post('/user-data-update/:uid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let uid = req.params.uid;
    console.log(uid);
    let { name, email, phone, verification, broker } = req.body;
    console.log(req.body);


    let user = await User.findByIdAndUpdate(uid, { name, email, phone, verification, broker });

    console.log(user);

    res.render('superuser userUpdate', { user })
})

app.get('/deleteduser-data', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let deleteuserData = await DeletedUser.find();
    res.render('deletedUser', { deleteuserData })
})

//restore via super user
app.get('/restore-user/:uid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let uid = req.params.uid;
    let Duser = await DeletedUser.findById(uid);
    console.log(Duser);

    await User.create({
        name: Duser.name,
        email: Duser.email,
        phone: Duser.phone,
        password: Duser.password,
        verification: Duser.verification,
        broker: Duser.broker,
    })
    await DeletedUser.findByIdAndDelete(uid);
    res.redirect('/deleteduser-data')
})

app.get('/permanent-delete/:uid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let uid = req.params.uid;
    await DeletedUser.findByIdAndDelete(uid);
    res.redirect('/deletedUser-data')
})

app.get('/restoreAccount-data', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let resData = await RestoreAc.find();
    res.render('restore old data', { resData })
})

app.get('/delete-restore-request/:uid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let uid = req.params.uid;
    await RestoreAc.findByIdAndDelete(uid);
    res.redirect('/restoreAccount-data');
})

//report data
app.get('/reported-data', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    try {
        let reportP = await reportPost.find().select('post_id');

        // Extract IDs into array
        let ids = reportP.map(r => r.post_id);

        console.log(ids);

        // Fetch matching posts
        let postData = await post.find({ _id: { $in: ids } });

        // Fetch contacts (if related to same id)
        let contact = await ContactDB.find({ _id: { $in: ids } });

        res.render('report superUser', { postData, contact });

    } catch (err) {
        console.error(err);
        res.status(500).send("Error");
    }
});

app.get('/delete-post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let pid = req.params.pid;
    await post.findByIdAndDelete(pid);
    res.redirect('/reported-data')

})

app.get('/delete-contact/:contact_id', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let cid = req.params.contact_id;
    await ContactDB.findByIdAndDelete(cid);
    res.redirect('/reported-data')
})

app.get('/resolve-contact/:cid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let cid = req.params.cid;
    let data = await reportPost.find({ post_id: cid }).select('_id');
    console.log(data);
    await reportPost.findByIdAndDelete(data)
    res.redirect('/reported-data')

})


app.get('/resolve-post/:pid', async (req, res) => {
    if (!req.session.user_id) {
        return res.send('plz login as admin')
    }
    let pid = req.params.pid;
    let data = await reportPost.find({ post_id: pid }).select('_id');
    console.log(data);
    await reportPost.findByIdAndDelete(data)
    res.redirect('/reported-data')
})




//404 page.
function handleError(error, req, res, next) {
    res.status(error.status || 500).render("404");
}

//app.use(handleError);


app.listen(port, () => {
    console.log("server is running....");
})