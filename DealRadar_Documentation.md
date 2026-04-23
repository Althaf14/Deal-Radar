# 🎯 DealRadar - Project Documentation

## 1. Project Introduction
**DealRadar enthaanu?**
Simple aayi paranjal, nammude chuttumulla kadakalil (shops) enthellam offers or deals undennu kandu pidikkaan ulla oru platform aanu DealRadar. 

**Real-life Example:**
Ippo ningal oru puthiya phone vaangan purathirangi ennu karuthuka. Oro kadayilum poyi "evideya offer ullath?" enn choddikkunnathinu pakaram, ningalude mobile-il DealRadar thurannal mathi. Aduthulla ella kadakalilumulla discounts-um offers-um ningalkku appol thanne kaanam.

**Ee project enthinaanu use cheyyunnath?**
1. **Customers-nu:** Paisa laabhikkaanum (save money) nalla deals kandupidikkaanum.
2. **Shop Owners-nu:** Avarkku nalla offers undennu naattukare ariyikkaanum.

---

## 2. Project Overview
**Ee project enganeya work cheyyunnath?**
Step-by-step aayi parayam:
1. **Shop Owner** avarude kadayude details-um, enthu offer aanu ullathennum (e.g., 50% Off) app-il post cheyyunnu.
2. **User (Customer)** app thurakkunnu.
3. User-inu aduthulla shops-um avide ullla deals-um **Map**-il kaanam.
4. User-inu ishtamulla deal select cheyyam, athu **Wishlist**-il iddaam, athallengil aa kadayilekkulla **Direction** nokki pokaam.

---

## 3. Folder & File Explanation
DealRadar-il pradhaanamayum randu part undu: **Frontend** (nammal kaanunnath) and **Backend** (pinnil nadakkunnath).

### 📂 Backend (Brain of the project)
- **server.js:** Ee project-inte main switch pole aanu. Ithil ninnaanu server start cheyyunnath.
- **app.js:** Namukkulla ella routes-um (vazhikalam) connect cheyyunnath evide aanu.
- **src/models/:** Namukkulla data (User info, Deal info, Shop info) eethu reethiyil aanu save cheyyendathennu ithu parayunnu.
- **src/routes/:** Oro karyathinum (e.g., login, deals) ulla path set cheyyunnu.
- **src/controllers/:** Real logic evideyaanu. User login cheyyumpol enthu sambhavikkaanam ennokke ithu theerumanikkum.

### 📂 Frontend (Beauty of the project)
- **src/pages/:** App-il nammal kaanunna oro page-ukalum (Home page, Login page, etc.).
- **src/components/:** Ellaa page-ilum use cheyyunna cheriya components (e.g., Navbar, Deal Card).
- **src/services/:** Backend-ile data-ye frontend-ilekk konduvaraan help cheyyunnu.

---

## 4. How the Project Works (Internal Flow)
1. **Step 1:** User app-ilekku **Login** cheyyunnu. (Request backend-ilekku pokunnu).
2. **Step 2:** Backend check cheyyunnu (User correct aano ennu).
3. **Step 3:** Backend-il ninnu **Database (MongoDB)**-lekku query pokunnu deals edukkan.
4. **Step 4:** Database data thirichu backend-inu kodukkunnu.
5. **Step 5:** Backend aa data **JSON** format-il frontend-inu kodukkunnu.
6. **Step 6:** Frontend aa data use cheythu nalla **UI**-il namukku deals kanichu tharunnu.

---

## 5. Setup & Installation Guide
Project ningalude computer-il work cheyyikkan ee steps cheyyuka:

1. **Install Node.js:** Ithillaathe project work cheyyilla.
2. **Download Project:** File-ukal ellaam computer-il edukkuka.
3. **Setup Backend:**
   - Terminal thurakkuka, pinne backend folder-ilekk pokuka.
   - Command: `npm install`
   - *Explanation:* Ee command project-inu vendi ulla ella "helper apps" (packages) install cheyyum.
4. **Setup Frontend:**
   - Vere oru terminal thurannu frontend folder-ilekk pokuka.
   - Command: `npm install`

---

## 6. How to Run the Project
1. **Backend Start cheyyan:**
   - Backend terminal-il: `npm run dev`
   - *Result:* Server running on port 5000 ennu kaanam.
2. **Frontend Start cheyyan:**
   - Frontend terminal-il: `npm run dev`
   - *Result:* Oru link kaanam (e.g., http://localhost:5173). Athu browser-il thurakkuka.

---

## 7. How to Access / Use
- **Browser thurakkuka:** Link (http://localhost:5173) open cheyyuka.
- **Registration:** Adhyam oru account undakkuka (Customer aano Shop Owner aano ennu select cheyyam).
- **Home Page:** Ellaa deals-um kaanam.
- **Shop Dashboard:** Shop owner aano? Ennaal ningalkku puthiya deals add cheyyam.
- **Map:** Leaflet Map use cheythu kadakalude location nokkaam.

---

## 8. Features List
- **User Authentication:** Login/Signup feature.
- **Deal Management:** Offers add cheyyaam, delete cheyyaam.
- **Map Integration:** Shops map-il kaanam.
- **Wishlist:** Ishtamulla deals save cheyyaam.
- **Search & Filter:** Category anusarichu deals thirayaam.
- **Admin Dashboard:** Motham app-ine control cheyyaan admin-u kazhiyum.

---

## 9. Unique Features
- **Real-time Map:** Namukk aduthulla offers map-il kaanam ennullathanu ithile main attraction.
- **Analytics for Shop Owners:** Shop owner-nu avarude deal ethra per kandu ennu graph aayi kaanam.
- **Smart Recommendations:** User-inte thalparya-ngal anusarichu deals suggest cheyyum.

---

## 10. Technologies Used
- **MongoDB:** Database (Data save cheyyaan). Ithoru "NoSQL" database aanu.
- **Express.js:** Backend framework (Web server undakkaan).
- **React.js:** Frontend library (Sundaramaya pages undakkaan).
- **Node.js:** JavaScript-ine computer-il run cheyyikkan.
- **Vite:** Frontend-ine vegam build cheyyaan.
- **Leaflet:** Map display cheyyaan.

---

## 11. Example Usage Scenario
"Anu" enna oru kuttikku oru dress vaanganam. Anu DealRadar app thurannu. App-ile map-il Anu-inte aduthulla "Trendz Boutique"-il 30% Off undennu kaanunnu. Anu udane "Get Directions" click cheyyunnu, shop-ilekk pokunnu, dress vaangunnu. Paisa laabhichathil Anu happy!

---

## 12. Common Errors & Fixes
- **Error:** `MongoDB connection error`
  - *Fix:* Ningalude Internet on aano ennum, `.env` file-ile URL correct aano ennum check cheyyuka.
- **Error:** `npm command not found`
  - *Fix:* Node.js install cheythittilla. Udane athu install cheyyuka.
- **Error:** `Port 5000 is already in use`
  - *Fix:* Vere entho application aa port-il run cheyyunnu. Computer onnu restart cheyyunnu.

---

## 13. Conclusion
DealRadar ennu parayunnath kachodakkarkkum saadharanakarkkum oru pole upakarapradhamaya oru app aanu. Modern technologies (MERN Stack) use cheythu nalla design-il aanu ithu nirminchittullath.

---

# 🎓 Viva Questions (Important)

1. **What is MERN stack?**
   - MongoDB, Express, React, and Node.js.
2. **What is the purpose of React?**
   - Frontend components build cheyyaanum nalla UI undakkaanum.
3. **What is MongoDB?**
   - It is a NoSQL database that stores data in JSON-like documents.
4. **Why do we use Node.js?**
   - JavaScript code-ine browser-inu purathu (server-side) run cheyyikkaan.
5. **What is Middleware in Express?**
   - Request-um Response-um nadakkunnathinidayil enthengilum check cheyyaan (e.g., Login aano ennu check cheyyaan).
6. **What is CORS?**
   - Cross-Origin Resource Sharing. Frontend-um Backend-um thammil communication allow cheyyaan ithu venam.
7. **How does login work in your app?**
   - User credentials backend-ilekk ayakunnu, backend athu verify cheythu oru **JWT Token** thirichu kodukkunnu.
8. **What is JWT?**
   - JSON Web Token. User-ne identify cheyyaan upayogikkunna oru secret code.
9. **What is the role of `package.json`?**
   - Project-il use cheyyunna ella packages-inteyum list-um details-um ithilundakum.
10. **What is Vite?**
    - It is a build tool that makes React development faster.
11. **Why did you use Leaflet?**
    - Interactive maps-um shop locations-um kanikkaan.
12. **What is Mongoose?**
    - MongoDB database-um nammude Node.js code-um thammil connect cheyyaan ulla oru helper tool (ODM).
13. **What is an API?**
    - Application Programming Interface. Frontend-um Backend-um thammil samsarikkan ulla vazhi.
14. **How do you handle images in this project?**
    - **Multer** use cheythu images server-ilekk upload cheyyunnu.
15. **What is State Management in React?**
    - Oru page-il ulla data (e.g., list of deals) eppol maaranam enn React-ine ariyikkunnathaanu state management.
16. **What is `useEffect` hook?**
    - Page load cheyyumpolo enthengilum maarumpolo automatically oru function run cheyyaan upayogikkunnu.
17. **What is the use of `.env` file?**
    - Database password poleyulla secret details save cheyyaan.
18. **Difference between SQL and NoSQL?**
    - SQL: Table poleyirikkum. NoSQL: Document poleyirikkum (more flexible).
19. **What is Props in React?**
    - Oru component-il ninnu mattonnilekku data paas cheyyaan.
20. **What is Axios?**
    - Backend-ilekku HTTP requests (Get, Post) ayakkan ulla library.
21. **What is React Router?**
    - App-il oro pages-ilekku (Home to Login) pokaan help cheyyunnu.
22. **What is a "Schema" in Mongoose?**
    - Database-il data eethu structure-il aayirikkaanam ennulla rules.
23. **What is Git?**
    - Code-ile maattangal track cheyyaanum save cheyyaanum ulla tool.
24. **How do you protect admin routes?**
    - Token check cheyyunna oru **Admin Middleware** use cheythu.
25. **What is Responsive Design?**
    - App ellaa screen sizes-ilum (Mobile, Laptop) nalla reethiyil kaanunnath.
26. **What is the use of `bcrypt`?**
    - User password encrypt cheythu (secure aayi) save cheyyaan.
27. **What is Node-cron?**
    - Thanne thaan (automatically) oru samayath oru task run cheyyaan (e.g., old deals delete cheyyaan).
28. **What is an "Endpoint"?**
    - Backend-il ulla oro specific URL (e.g., `/api/login`).
29. **What is the difference between `npm install` and `npm start`?**
    - `install` software download cheyyunnu, `start` project thurakkunnu.
30. **How can you scale this project in the future?**
    - Payment gateway (Razorpay) add cheyyaam, AI-based deal recommendation konduvaram.
