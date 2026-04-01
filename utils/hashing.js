import bcrypt from 'bcrypt';

async function dohash(value, saltValue)
{
    const result = await bcrypt.hash(value, saltValue);
    return result;
}
export default {dohash};