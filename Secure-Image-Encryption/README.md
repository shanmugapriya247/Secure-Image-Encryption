# Secure Image Encryption and Decryption System (AES-256)

A full-stack Node.js/Express web application that lets registered users
upload an image, encrypt it with a secret key using **AES-256-CBC**, download
the encrypted file, and later decrypt it back to the original image using the
same key. All activity is logged to a personal history page.

Built as a **Final Year CSE Project** with an Intermediate-level MVC
architecture — good for GitHub portfolios and placement interviews.

---

## 🧱 Tech Stack

| Layer          | Technology                         |
|----------------|-------------------------------------|
| Frontend       | HTML5, CSS3, Bootstrap 5, Vanilla JS |
| Backend        | Node.js, Express.js                 |
| Database       | MongoDB Atlas + Mongoose            |
| Auth           | express-session, bcrypt             |
| Encryption     | Node.js `crypto` module (AES-256-CBC) |
| Templates      | EJS                                  |
| Config         | dotenv                              |

---

## 📂 Folder Structure

```
Secure-Image-Encryption/
├── server.js
├── package.json
├── .env.example
├── config/db.js
├── models/
│   ├── User.js
│   └── Encryption.js        (History model)
├── controllers/
│   ├── authController.js
│   └── encryptionController.js
├── routes/
│   ├── authRoutes.js
│   └── encryptionRoutes.js
├── middleware/authMiddleware.js
├── utils/aesEncryption.js
├── uploads/       (temp files before processing)
├── encrypted/     (.enc output files)
├── decrypted/     (restored image files)
├── public/css/style.css
├── public/js/{encrypt.js, decrypt.js}
└── views/*.ejs
```

---

## ⚙️ Setup Instructions

1. **Install dependencies**
   ```bash
   cd Secure-Image-Encryption
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/secure-image-encryption
   PORT=3000
   SESSION_SECRET=some_long_random_string
   MAX_FILE_SIZE=10485760
   ```
   Create a free cluster at https://www.mongodb.com/atlas if you don't have one.

3. **Run the app**
   ```bash
   npm start
   # or, for auto-restart during development:
   npm run dev
   ```

4. Open **http://localhost:3000** in your browser.

---

## 🔐 How the Encryption Works (for your viva)

1. The user's plain-text secret key is passed through `crypto.scryptSync()`
   with a fixed salt to derive a proper **32-byte (256-bit) AES key**.
2. A random **16-byte IV (Initialization Vector)** is generated for every
   encryption using `crypto.randomBytes(16)`. This makes sure the same image
   encrypted twice with the same key produces different ciphertext.
3. `crypto.createCipheriv("aes-256-cbc", key, iv)` encrypts the image bytes.
4. The IV is **prepended** to the encrypted output and saved as a single
   `.enc` file — so during decryption we always know which IV was used,
   without asking the user to store it separately.
5. To decrypt, the same key-derivation is repeated with the entered secret
   key. The IV is read back from the first 16 bytes of the `.enc` file, and
   `crypto.createDecipheriv()` attempts to decrypt the remaining bytes.
   If the **wrong key** is entered, AES-CBC padding verification fails and
   Node throws an error — which the app catches and shows as
   **"Invalid Secret Key"**.

This is real, working AES-256 encryption — not a simulation.

---

## 🗄️ MongoDB Collections

- **users** — `name`, `email`, `password` (bcrypt hash)
- **history** — combined encryption/decryption log: `userId`,
  `originalFileName`, `resultFileName`, `action` (`encrypt`/`decrypt`),
  `createdAt`

> Design note: the original spec describes two separate collections
> (`encryptions` and `decryptions`). This project uses **one `History`
> collection** with an `action` field instead — it's functionally identical,
> simpler to query for the combined History page, and easier to explain in a
> viva.

---

## 🧩 Modules Implemented

1. Home Page — project intro, About AES, features, login/register buttons
2. Authentication — register, login (bcrypt + sessions), logout
3. Dashboard — quick-access cards to Encrypt / Decrypt / History / Profile
4. Encrypt Image — upload JPG/PNG, enter secret key, download `.enc` file
5. Decrypt Image — upload `.enc` file, enter key, download restored image
6. History — table of past actions, delete single record / clear all
7. Profile — name, email, total images encrypted/decrypted

---

## 🚀 Future Enhancements

- Multiple image (batch) encryption
- QR code for secret-key sharing
- Cloud storage (S3 / Cloudinary) instead of local disk
- Admin dashboard
- Email notifications
- SHA-256 integrity verification
- Downloadable PDF activity reports

---

## ⚠️ Security Notes

- Never commit your real `.env` file — it's already git-ignored.
- The secret key is never stored anywhere; it only exists in memory during
  the encrypt/decrypt request.
- Passwords are hashed with bcrypt (10 salt rounds) before being saved.
- Sessions are used for authentication (`express-session`); cookies are
  `httpOnly`.
