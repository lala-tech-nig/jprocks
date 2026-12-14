# JP Rocks International — Website & Full CMS

A clean, modern website and full Content Management System (CMS) for **JP Rocks International**, built with:

- **Client (`client/`)**: Semantic HTML5, CSS3 (Crisp White `#FFFFFF` background + Deep Wine `#721C24` brand color + smooth animations), and modular Vanilla JavaScript.
- **Server (`server/`)**: Node.js, Express, MongoDB (Mongoose), JWT authentication, Multer memory storage, and **Cloudinary** (`cloudinary` SDK) for all image and video uploads.

---

## Project Structure

```text
jprocks3.0/
├── client/                  # Frontend HTML, CSS, JS & bespoke assets
│   ├── index.html           # Home page with Hero Product Carousel
│   ├── about.html           # Company Profile, Story, Mission, Vision & Values
│   ├── staff.html           # Animated Card-Style Staff & Executive Profile Page
│   ├── products.html        # Filterable Product Catalog + Quote Modal
│   ├── partners.html        # Global & Strategic Partners
│   ├── gallery.html         # Showroom & Project Gallery + Lightbox
│   ├── contact.html         # Lagos, Owerri & Port Harcourt Hubs + Inquiry Form
│   ├── admin.html           # Full CMS Admin Control Portal
│   ├── css/
│   │   ├── styles.css
│   │   └── admin.css
│   ├── js/
│   │   ├── api.js
│   │   ├── components.js
│   │   ├── home.js
│   │   ├── about.js
│   │   ├── staff.js
│   │   ├── products.js
│   │   ├── partners.js
│   │   ├── gallery.js
│   │   ├── contact.js
│   │   └── admin.js
│   └── assets/images/       # Custom SVG product, showroom & executive visuals
└── server/                  # Express + MongoDB Backend
    ├── config/db.js
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── seed/seedData.js
    ├── uploads/             # Uploaded CMS images
    ├── .env
    ├── .env.example
    └── server.js
```

---

## Setup & Running Locally

1. **Configure Environment (`server/.env`)**
   Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/jprocks`) or set `MONGO_URI` in `server/.env` to your MongoDB Atlas connection string.
   Add your Cloudinary credentials in `server/.env` for image and video uploads:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   CLOUDINARY_FOLDER=jprocks
   ```

2. **Install Dependencies & Start Server**
   ```bash
   cd server
   npm install
   npm start
   ```
   On first startup, `seedIfEmpty()` automatically populates:
   - All JP Rocks International company profile content, Our Story, MD/CEO Message, Mission, Vision, Core Values, What We Offer, Who We Serve, Why Choose Us
   - Hero Product Carousel slides
   - Sample products across all 7 categories
   - Executive profiles (High Chief Declan Oguine, Adeniyi Taiye John, Chigbo Chiemezie Alexander)
   - Strategic partners & showroom gallery items
   - Default Admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`)

3. **Open Website & Admin CMS**
   - Public Website: `http://localhost:5000`
   - Admin CMS Portal: `http://localhost:5000/admin.html`
