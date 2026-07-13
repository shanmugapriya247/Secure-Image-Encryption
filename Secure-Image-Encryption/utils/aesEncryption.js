// utils/aesEncryption.js
//
// This file contains the core AES-256 encryption/decryption logic used by the
// whole project. Keeping it in one "utils" file means the controllers stay
// thin and the crypto logic is easy to explain in a viva.

const crypto = require("crypto");
const fs = require("fs");

const ALGORITHM = "aes-256-cbc"; // AES with a 256-bit key, CBC mode
const IV_LENGTH = 16; // AES block size in bytes (128 bits)
const SALT = "secure-image-encryption-static-salt"; // used only to derive a 32-byte key

/**
 * Derives a fixed-length 32-byte (256-bit) key from the user's plain-text
 * secret key. Users can type any secret key of any length (e.g. "mypassword123")
 * and scrypt turns it into a proper 256-bit AES key.
 */
function deriveKey(secretKey) {
  return crypto.scryptSync(secretKey, SALT, 32);
}

/**
 * Encrypts a file on disk and writes the encrypted output to outputPath.
 * A random 16-byte IV (Initialization Vector) is generated for every
 * encryption and is PREPENDED to the output file. We need the same IV
 * again during decryption, so storing it inside the file itself means the
 * user never has to keep track of it separately — they only need the
 * secret key.
 *
 * @param {string} inputPath  path to the original image file
 * @param {string} outputPath path where the encrypted (.enc) file will be written
 * @param {string} secretKey  plain-text secret key entered by the user
 */
function encryptFile(inputPath, outputPath, secretKey) {
  const key = deriveKey(secretKey);
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const inputBuffer = fs.readFileSync(inputPath);

  const encryptedBuffer = Buffer.concat([cipher.update(inputBuffer), cipher.final()]);

  // Final file format: [ 16 bytes IV ][ encrypted data ]
  const finalBuffer = Buffer.concat([iv, encryptedBuffer]);

  fs.writeFileSync(outputPath, finalBuffer);
}

/**
 * Decrypts a previously-encrypted file. Throws an error if the secret key is
 * wrong (AES-CBC decryption fails with a padding error when the key is
 * incorrect) — the controller catches this and shows "Invalid Secret Key".
 *
 * @param {string} inputPath  path to the encrypted (.enc) file
 * @param {string} outputPath path where the restored original file will be written
 * @param {string} secretKey  plain-text secret key entered by the user
 */
function decryptFile(inputPath, outputPath, secretKey) {
  const key = deriveKey(secretKey);
  const fileBuffer = fs.readFileSync(inputPath);

  // The first 16 bytes are the IV we prepended during encryption
  const iv = fileBuffer.subarray(0, IV_LENGTH);
  const encryptedData = fileBuffer.subarray(IV_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);

  // If the secret key is wrong, this line throws:
  // "Error: error:1C800064:Provider routines::bad decrypt"
  const decryptedBuffer = Buffer.concat([decipher.update(encryptedData), decipher.final()]);

  fs.writeFileSync(outputPath, decryptedBuffer);
}

module.exports = { encryptFile, decryptFile };
