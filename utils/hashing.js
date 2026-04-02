import bcrypt from 'bcrypt';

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

export default {dohash, doHashValidation};