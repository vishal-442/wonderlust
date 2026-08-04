const express = require("express");
// line used to import express module and store it in a variable called express
const app = express();
// this line creates an instance of the express application and assigns it to the variable app
const mongoose = require("mongoose");
// this line imports the mongoose module, which is used for interacting with MongoDB databases
const Listing = require("./models/listing.js")
// this line imports the Listing model from the specified file path, allowing us to interact with the listings collection in the database
const path = require("path");
// this line imports the path module, which provides utilities for working with file and directory paths
const methodOverride = require("method-override");
// this line imports the method-override module, which allows us to use HTTP verbs such as PUT and DELETE in places where the client doesn't support it
const ejsMate = require("ejs-mate");
// this line imports the ejs-mate module, which is a layout engine for EJS templates, allowing us to use layouts and partials in our views
const wrapAsync = require("./utils/wrapAsync.js");

const {listingschema,reviewschema} = require("./schema.js");

const ExpressError = require("./utils/ExpressError.js");

const Review = require("./models/review.js");

const MONGO_URL ="mongodb://127.0.0.1:27017/wonderlust";
 async function main() {
    await mongoose.connect(MONGO_URL);
 };
//  this function connects to the MongoDB database using the provided URL. It uses async/await syntax to handle the asynchronous nature of the connection process.
 main()
 .then(()=>{
    console.log("connected to db")
 }).catch((err)=>{
    console.log(err)
 })
//  this block of code calls the main function to establish the database connection. If the connection is successful, it logs "connected to db" to the console. If there is an error during the connection process, it catches the error and logs it to the console.


 app.set("view engine","ejs");
//  this line sets the view engine for the Express application to EJS, allowing us to render EJS templates as views
 app.set("views",path.join(__dirname,"views"))
//  this line sets the directory where the view templates are located. It uses the path module to join the current directory (__dirname) with the "views" folder, ensuring that the application can find and render the EJS templates correctly.
 app.use(express.urlencoded ({extended:true}))
//  this line adds middleware to the Express application that parses incoming request bodies with URL-encoded payloads. The extended: true option allows for rich objects and arrays to be encoded into the URL-encoded format, which can be useful for handling complex data structures in forms.
 app.use(methodOverride("_method"))
//  this line adds middleware to the Express application that allows us to override the HTTP method of a request using a query parameter. In this case, it looks for a query parameter named "_method" and uses its value to determine the actual HTTP method (e.g., PUT or DELETE) for the request. This is particularly useful for supporting methods that are not natively supported by HTML forms.
 app.engine("ejs",ejsMate);
//  this line sets the EJS template engine to use ejs-mate, which allows us to use layouts and partials in our EJS templates, enhancing the templating capabilities of our application.
 app.use(express.static(path.join(__dirname,"/public")))
//  this line serves static files from the "public" directory. It uses the path module to join the current directory (__dirname) with the "public" folder, allowing us to serve static assets like CSS, JavaScript, and images to clients.





app.get("/",(req,res)=>{
    res.send("hi, iam a root ,working");
})

   const validateListing = (req,res,next)=>{
      let {error} = listingschema.validate(req.body);
      if(error){
         let errMsg = error.details.map(el=>el.message).join(",");  
         throw new ExpressError(400,result.error);
      }else{
         next();
      }
   }

   const validateReview = (req,res,next)=>{
      let {error} = reviewschema.validate(req.body);
      if(error){
         let errMsg = error.details.map(el=>el.message).join(",");  
         throw new ExpressError(400,result.error);
      }else{
         next();
      }
   }  
// app.get("/testListing",async(req,res)=>{
//    let samplelisting = new Listing({
//       title:"my new villa",
//       description:"by beach location",
//       price:2000,
//       location:"goa",

//       country:"india",
//    })
//    await samplelisting.save();
//    console.log("samplesaved");
//    res.send("successfully saved");

// })


//index route
// this route handles GET requests to the "/listings" endpoint. It retrieves all listings from the database using the Listing model's find method and renders the "listings/index" view, passing the retrieved listings as a variable named alllistings.
app.get("/listings", wrapAsync(async(req,res)=>{
   const alllistings = await Listing.find({});
   res.render("listings/index",{alllistings});

})
);




//new route
// this route handles GET requests to the "/listings/new" endpoint. It renders the "listings/new" view, which is typically a form for creating a new listing.
app.get("/listings/new",(req,res)=>{
   res.render("listings/new");
})


//show route
// this route handles GET requests to the "/listings/:id" endpoint, where ":id" is a dynamic parameter representing the unique identifier of a specific listing. It retrieves the listing with the specified ID from the database using the Listing model's findById method and renders the "listings/show" view, passing the retrieved listing as a variable named listing.
app.get("/listings/:id",wrapAsync(async(req,res)=>{ 
   let {id} = req.params;
   const listing = await Listing.findById(id).populate("reviews");
   res.render("listings/show",{listing});

}))

//create route
// this route handles POST requests to the "/listings" endpoint. It extracts the listing data from the request body, creates a new instance of the Listing model with the provided data (including an image object), saves the new listing to the database, and then redirects the user to the "/listings" page.
app.post("/listings",
   validateListing,
   wrapAsync(async(req,res)=>{
   let result =   listingschema.validate(req.body);   
   console.log(result);
   
   const newListing = new Listing(req.body.listing);
   await newListing.save();
   res.redirect("/listings");
})
);


//edit route
// this route handles GET requests to the "/listings/:id/edit" endpoint, where ":id" is a dynamic parameter representing the unique identifier of a specific listing. It retrieves the listing with the specified ID from the database using the Listing model's findById method and renders the "listings/edit" view, passing the retrieved listing as a variable named listing.
app.get("/listings/:id/edit",wrapAsync(async(req,res)=>{
   let {id} = req.params;
   const listing = await Listing.findById(id);
   res.render("listings/edit",{listing});
}))

//update route
// this route handles PUT requests to the "/listings/:id" endpoint, where ":id" is a dynamic parameter representing the unique identifier of a specific listing. It extracts the listing data from the request body, updates the listing with the specified ID in the database using the Listing model's findByIdAndUpdate method (including an image object), and then redirects the user to the "/listings/:id" page to view the updated listing.
app.put("/listings/:id",
    validateListing,
    wrapAsync(async(req,res)=>{
   
   let {id} = req.params;
   const listingData = req.body.listing;
   await Listing.findByIdAndUpdate(
      id,
      {
         ...listingData,
         image: {
            filename: "listingimage",
            url: listingData.image,
         },
      },
      {runValidators:true}
   );
   res.redirect(`/listings/${id}`);

}));


//delete route 
// this route handles DELETE requests to the "/listings/:id" endpoint, where ":id" is a dynamic parameter representing the unique identifier of a specific listing. It deletes the listing with the specified ID from the database using the Listing model's findByIdAndDelete method and then redirects the user to the "/listings" page to view the remaining listings.

app.delete("/listings/:id",   
   wrapAsync(async(req,res)=>{
   let {id} = req.params;
   let deletedListing = await Listing.findByIdAndDelete(id);
   console.log("deleted listing is",deletedListing);
   res.redirect("/listings");
}))

//review route
//post route for adding a review to a specific listing. It validates the review data using the validateReview middleware, retrieves the listing with the specified ID from the database, creates a new instance of the Review model with the provided review data, adds the new review to the listing's reviews array, saves both the new review and the updated listing to the database, and then redirects the user to the "/listings/:id" page to view the listing with the newly added review.
app.post("/listings/:id/reviews",validateReview,wrapAsync(async(req,res)=>{   
      let listing = await Listing.findById(req.params.id);
      let newReview = new Review(req.body.review);
      listing.reviews.push(newReview);
      await newReview.save();
      await listing.save();
      res.redirect(`/listings/${listing._id}`);
}));

//delete review route
app.delete("/listings/:id/reviews/:reviewId"
   ,wrapAsync(async(req,res)=>{
   let {id,reviewId} = req.params;
   await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
   await Review.findById(reviewId);
   res.redirect(`/listings/${id}`);
}))
   

app.all("/{*splat}",(req,res,next)=>{
   next(new ExpressError(404,"page not found!"));
   


})

app.use((err,req,res,next)=>{
   let {statuscode=500,message="Something went wrong"}= err;
   res.render("error.ejs",{message});
})


app.listen(8080,()=>{
    console.log("succesfully 8080 port is working");
      
})
