// public/js/main.js
const API_BASE = '/api'; // backend API base

/* token helpers */
function setToken(token){ localStorage.setItem('token', token); }
function getToken(){ return localStorage.getItem('token'); }
function removeToken(){ localStorage.removeItem('token'); }

/* showToast (success/error/info) */
function showToast(message, type = "info"){
  let toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.position = 'fixed';
  toast.style.right = '20px';
  toast.style.bottom = '20px';
  toast.style.padding = '10px 14px';
  toast.style.borderRadius = '8px';
  toast.style.color = '#fff';
  toast.style.fontWeight = '600';
  toast.style.zIndex = 9999;
  toast.style.opacity = '0';
  toast.style.transform = 'translateY(10px)';
  toast.style.transition = 'all 0.25s ease';

  if(type === 'success'){ toast.style.background = '#28a745'; }
  else if(type === 'error'){ toast.style.background = '#d9534f'; }
  else { toast.style.background = '#333'; }

  toast.innerText = message;
  document.body.appendChild(toast);
  // show
  setTimeout(()=> {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  }, 50);
  // hide
  setTimeout(()=> {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(()=> toast.remove(), 300);
  }, 3000);
}

/* wrapper fetch which adds Authorization header automatically */
async function apiFetch(path, opts = {}){
  const headers = opts.headers || {};
  if(!headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if(token) headers['Authorization'] = 'Bearer ' + token;
  opts.headers = headers;
  const res = await fetch(API_BASE + path, opts);
  const txt = await res.text();
  let data = null;
  try { data = JSON.parse(txt); } catch(e) { data = txt; }
  if(!res.ok) throw { status: res.status, data };
  return data;
}

/* update navbar / logout handling */
function updateNav(){
  const login = document.getElementById('loginBtn');
  const signup = document.getElementById('signupBtn');
  const logout = document.getElementById('logoutBtn');

  console.log("logoutBtn element:", logout);


  // If page only has logout (index/post) -> handle show/hide
  if(!login && !signup && logout){
    if(getToken()){
      logout.style.display = 'inline-block';
    } 
    return;
  }

  // pages with login/signup
  if(login && signup && logout){
    if(getToken()){
      login.style.display = 'none';
      signup.style.display = 'none';
      logout.style.display = 'inline-block';
    } else {
      login.style.display = 'inline-block';
      signup.style.display = 'inline-block';
      logout.style.display = 'none';
    }
  }
}

/* logout function */
function logout(){
  removeToken();
  updateNav();
  window.location.href = '/login.html';
}

/* run on load */
document.addEventListener('DOMContentLoaded', () => {
  updateNav();
  const logoutBtn = document.getElementById('logoutBtn');
  if(logoutBtn){
    logoutBtn.addEventListener('click', (e)=>{ e.preventDefault(); logout(); });
  }
});

function renderPosts(posts) {
  const postsList = document.getElementById('postsList');
  postsList.innerHTML = '';

  if (!posts.length) {
    postsList.innerHTML = '<p class="no-posts">No posts yet</p>';
    return;
  }

  posts.forEach(post => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <h2>${post.title}</h2>
      <p>${post.content}</p>
      <p><small>✍️ by <b>${post.author?.username || 'Unknown'}</b></small></p>
      <a href="/post.html?id=${post._id}" class="read-more">Read more</a>
    `;
    postsList.appendChild(div);
  });
}
