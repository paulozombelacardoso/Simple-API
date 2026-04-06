import bcrypt from 'bcrypt';
import HmacSHA256 from 'crypto-js/hmac-sha256.js';
import Hex from 'crypto-js/enc-hex.js';

async function dohash(value, saltValue)
{
    const result = await bcrypt.hash(value, saltValue);
    return result;
}

async function doHashValidation(value, hash)
{
    const result = await bcrypt.compare(value, hash);
    return result;
}

async function hmacProcess(value, key) {
    const hash = HmacSHA256(value, key);
    return hash.toString(Hex);
}

export default {dohash, doHashValidation, hmacProcess};