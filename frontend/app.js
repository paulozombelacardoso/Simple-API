const BASE_URL = 'http://localhost:3000/api';

// --- Notifications ---
function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    container.innerText = message;
    container.className = `notification show ${type}`;
    
    setTimeout(() => {
        container.className = 'notification';
    }, 3000);
}

// --- Auth Functions ---
async function signUp(email, password) {
    try {
        const res = await fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.sucess) {
            showNotification('Account created! Please sign in.');
            // Optionally auto-login or switch to login view
        } else {
            showNotification(data.message, 'error');
        }
    } catch (err) {
        showNotification('Signup failed', 'error');
    }
}

async function signIn(email, password) {
    try {
        const res = await fetch(`${BASE_URL}/auth/signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.sucess) {
            localStorage.setItem('token', data.token);
            window.location.href = 'dashboard.html';
        } else {
            showNotification(data.message, 'error');
        }
    } catch (err) {
        showNotification('Login failed', 'error');
    }
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// --- Post Functions ---
async function fetchPosts(page = 1) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${BASE_URL}/posts?page=${page}&limit=6`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return await res.json();
    } catch (err) {
        showNotification('Failed to fetch posts', 'error');
    }
}

async function createPost(postData) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${BASE_URL}/posts`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(postData)
        });
        const data = await res.json();
        if (data.success) {
            showNotification('Post created!');
            return data;
        }
    } catch (err) {
        showNotification('Failed to create post', 'error');
    }
}

async function updatePost(id, postData) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(postData)
        });
        const data = await res.json();
        if (data.success) {
            showNotification('Post updated!');
            return data;
        }
    } catch (err) {
        showNotification('Failed to update post', 'error');
    }
}

async function deletePost(id) {
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
            showNotification('Post deleted!');
            renderPosts();
        }
    } catch (err) {
        showNotification('Failed to delete post', 'error');
    }
}

// --- UI Rendering ---
async function renderPosts(page = 1) {
    const data = await fetchPosts(page);
    if (!data || !data.success) return;

    const container = document.getElementById('posts-container');
    container.innerHTML = '';

    data.posts.forEach(post => {
        const card = document.createElement('div');
        card.className = 'post-card';
        card.innerHTML = `
            <div class="post-title">${post.title}</div>
            <div class="post-desc">${post.description}</div>
            <div class="post-actions">
                <button onclick='openModal(${JSON.stringify(post)})' class="btn btn-secondary">Edit</button>
                <button onclick='deletePost("${post._id}")' class="btn btn-danger">Delete</button>
            </div>
        `;
        container.appendChild(card);
    });

    renderPagination(data.currentPage, data.totalPages);
}

function renderPagination(current, total) {
    const container = document.getElementById('pagination');
    container.innerHTML = '';

    for (let i = 1; i <= total; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${i == current ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => renderPosts(i);
        container.appendChild(btn);
    }
}
