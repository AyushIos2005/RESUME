# Resume Builder Backend (Clerk + MongoDB)

## Yeh backend kya karta hai
1. Jab koi user Clerk se signup/login karta hai, Clerk ek **webhook event** bhejta hai
   `/api/webhooks/clerk` par — usse user ka data automatically MongoDB me save/update ho jata hai.
2. Har logged-in user apna resume create/read/update/delete kar sakta hai `/api/resumes` routes se,
   aur woh sirf apna hi resume access kar sakta hai (Clerk `userId` se match karke).

---

## Setup Steps

### 1. Dependencies install karo
```bash
cd resume-backend
npm install
```

### 2. `.env` file banao
`.env.example` ko copy karke `.env` banao aur apni values daalo:
```bash
cp .env.example .env
```

- `MONGODB_URI` → MongoDB Atlas se connection string lo
- `CLERK_SECRET_KEY` & `CLERK_PUBLISHABLE_KEY` → Clerk Dashboard → API Keys se milega
- `CLERK_WEBHOOK_SECRET` → neeche step 3 me batayenge kaise milega

### 3. Clerk Webhook setup karo (Clerk Dashboard me)
1. Clerk Dashboard → **Webhooks** → **Add Endpoint**
2. Endpoint URL: `https://<tumhara-deployed-backend-url>/api/webhooks/clerk`
   - Local testing ke liye [ngrok](https://ngrok.com) use karo:
     ```bash
     ngrok http 5000
     ```
     phir ngrok wala URL + `/api/webhooks/clerk` Clerk dashboard me daalo
3. Events select karo: `user.created`, `user.updated`, `user.deleted`
4. Jo **Signing Secret** milega (starts with `whsec_...`) usse `.env` me `CLERK_WEBHOOK_SECRET` me daalo

### 4. Server run karo
```bash
npm run dev
```

Server `http://localhost:5000` par chalega.

---

## Frontend se kaise use karein

Frontend me Clerk ka `getToken()` use karke request bhejni hai taaki backend request ko authenticate kar sake:

```js
const { getToken } = useAuth(); // Clerk ka hook

const token = await getToken();

const res = await fetch("http://localhost:5000/api/resumes", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    title: "My First Resume",
    personalInfo: {
      fullName: "Vikash Kumar",
      email: "vikash@example.com",
    },
  }),
});

const data = await res.json();
console.log(data);
```

---

## Available API Routes

| Method | Route              | Description                          | Auth Required |
|--------|---------------------|---------------------------------------|----------------|
| POST   | `/api/webhooks/clerk` | Clerk se webhook event receive karta hai | No (Clerk verify karta hai) |
| POST   | `/api/resumes`       | Naya resume banao                     | ✅ Haan |
| GET    | `/api/resumes`       | Apne saare resumes ki list lo         | ✅ Haan |
| GET    | `/api/resumes/:id`   | Ek specific resume dekho              | ✅ Haan |
| PUT    | `/api/resumes/:id`   | Resume update karo                    | ✅ Haan |
| DELETE | `/api/resumes/:id`   | Resume delete karo                    | ✅ Haan |

---

## Folder Structure
```
resume-backend/
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   ├── User.js             # Clerk user data schema
│   └── Resume.js           # Resume data schema
├── middleware/
│   └── ensureUser.js       # Fallback: agar webhook miss ho jaye
├── routes/
│   ├── webhookRoutes.js    # Clerk webhook handler
│   └── resumeRoutes.js     # Resume CRUD APIs
├── server.js                # Main entry point
├── .env.example
└── package.json
```
