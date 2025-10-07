// api.js

const API_KEY = 'API KET HERE';
const LOGIN_URL = 'https://cis.kku.ac.th/api/classroom/signin';
const MEMBERS_BASE = 'https://cis.kku.ac.th/api/classroom/class';
const POSTS_CREATE = 'https://cis.kku.ac.th/api/classroom/posts';

let TOKEN = null;
export function setToken(token) {
  TOKEN = token;
}

//Login
export async function login(email, password) {
  const res = await fetch(LOGIN_URL, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-api-key': API_KEY
    },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
  console.log('🔹 Response data:', data);

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  
  TOKEN = data.data?.token || data.token || null;
  if (!TOKEN) throw new Error('No token returned');
  console.log('🔑 TOKEN SET:', TOKEN);

  return TOKEN;
}

//ดึงสมาชิกตามปี
export async function getMembersByYear(year) {
  if (!TOKEN) throw new Error('Please login first.');

  const res = await fetch(`${MEMBERS_BASE}/${year}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'Authorization': `Bearer ${TOKEN}`
    }
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data?.members || data?.data || [];
}

//สร้างโพสต์ใหม่
export async function createPost(post) {
  if (!TOKEN) throw new Error('Please login first.');

  const res = await fetch(POSTS_CREATE, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'Authorization': `Bearer ${TOKEN}`
    },
    body: JSON.stringify(post)
  });

  const text = await res.text();
  console.log('📦 Raw response from createPost:', text);

  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text}`);

  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Server did not return JSON');
  }
}

//เพิ่มคอมเม้นท์
export async function addComment(postId, comment) {
  if (!TOKEN) throw new Error('Please login first.');

  const res = await fetch(`${POSTS_CREATE}/${postId}/comments`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'Authorization': `Bearer ${TOKEN}`
    },
    body: JSON.stringify({ text: comment })
  });

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}
