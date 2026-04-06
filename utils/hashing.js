import bcrypt from 'bcrypt';
import createHmac from 'crypto-js/hmac-sha256.js';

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

async function hmacProcess(value, key) 
{
    const result = createHmac('sha256', key).update(value).digest('hex');  
    return result;
}

export default {dohash, doHashValidation, hmacProcess};