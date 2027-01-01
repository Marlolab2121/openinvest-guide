import {pbkdf2,randomBytes,timingSafeEqual,createHash} from 'node:crypto';
const WORK_FACTOR=600_000;
const encoder=new TextEncoder();
const derive=(password:string,salt:string):Promise<string>=>new Promise((resolve,reject)=>pbkdf2(password,Buffer.from(salt,'hex'),WORK_FACTOR,32,'sha256',(err,key)=>err?reject(err):resolve(key.toString('hex'))));
export const randomHex=(n=32)=>randomBytes(n).toString('hex');
export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export const normalizeEmail=(input:unknown)=>typeof input==='string'?input.trim().toLowerCase():'';
export const isValidEmail=(email:string)=>email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)&&!/[\x00-\x1f\x7f]/.test(email);
export const isValidPassword=(password:unknown):password is string=>typeof password==='string'&&password.length>=12&&encoder.encode(password).length<=256;
export async function makePassword(password:string){const salt=randomHex(16);return {salt,passwordHash:await derive(password,salt)};}
export async function verifyPassword(password:string,salt:string,hash:string){
 const computed=await derive(password,salt);
 const a=Buffer.from(computed,'hex'),b=Buffer.from(hash,'hex');
 return a.length===b.length&&timingSafeEqual(a,b);
}
