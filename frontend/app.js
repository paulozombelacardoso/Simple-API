const BASE_URL = 'http://localhost:3000/api';

// --- Toast System ---
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

// --- UI Utilities ---
function setLoading(btnId, isLoading) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    if (isLoading) {
        btn.classList.add('btn-loading');
    } else {
        btn.classList.remove('btn-loading');
    }
}

function setError(groupId, hasError) {
    const group = document.getElementById(groupId);
    if (!group) return;
    if (hasError) {
        group.classList.add('has-error');
    } else {
        group.classList.remove('has-error');
    }
}

function clearErrors(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));
}

// --- Auth Handlers ---
async function handleSignUp(email, password) {
    clearErrors('auth-form');
    if (password.length < 6) {
        setError('password-group', true);
        return;
    }

    setLoading('auth-submit-btn', true);
    try {
        const res = await fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.sucess) {
            showToast('Account created! Verification code sent.');
            switchView('verify', email);
        } else {
            showToast(data.message, 'error');
            if (data.message.toLowerCase().includes('email')) setError('email-group', true);
        }
    } catch (err) {
        showToast('Signup failed. Please try again.', 'error');
    } finally {
        setLoading('auth-submit-btn', false);
    }
}

async function handleSignIn(email, password) {
    clearErrors('auth-form');
    setLoading('auth-submit-btn', true);
    try {
        const res = await fetch(`${BASE_URL}/auth/signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.sucess) {
            localStorage.setItem('token', data.token);
            showToast('Welcome back!', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 800);
        } else {
            showToast(data.message, 'error');
            setError('email-group', true);
            setError('password-group', true);
        }
    } catch (err) {
        showToast('Login failed. Please check your credentials.', 'error');
    } finally {
        setLoading('auth-submit-btn', false);
    }
}

async function handleVerify(email, providedCode) {
    setLoading('verify-submit-btn', true);
    try {
        const res = await fetch(`${BASE_URL}/auth/verify-verification-code`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, providedCode })
        });
        const data = await res.json();
        if (data.sucess) {
            showToast('Account verified! You can now log in.');
            switchView('login');
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Verification failed.', 'error');
    } finally {
        setLoading('verify-submit-btn', false);
    }
}

async function logout() {
    localStorage.removeItem('token');
    showToast('Logged out safely.');
    setTimeout(() => window.location.href = 'index.html', 500);
}

// --- Post Handlers ---
async function handleCreatePost(postData) {
    clearErrors('create-post-form');
    setLoading('create-post-btn', true);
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
            showToast('Post published successfully!');
            document.getElementById('create-post-form').reset();
            renderPosts();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Failed to publish post', 'error');
    } finally {
        setLoading('create-post-btn', false);
    }
}

async function handleUpdatePost(id, postData) {
    setLoading('edit-submit-btn', true);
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
            showToast('Post updated!');
            closePostModal();
            renderPosts();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Failed to update post', 'error');
    } finally {
        setLoading('edit-submit-btn', false);
    }
}

async function handleDeletePost(id) {
    const token = localStorage.getItem('token');
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    try {
        const res = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
            showToast('Post removed.');
            renderPosts();
        } else {
            showToast(data.message, 'error');
        }
    } catch (err) {
        showToast('Failed to delete post', 'error');
    }
}

// --- Rendering ---
async function renderPosts(page = 1) {
    const overlay = document.getElementById('loading-overlay');
    const container = document.getElementById('posts-container');
    const emptyState = document.getElementById('empty-state');
    
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch(`${BASE_URL}/posts?page=${page}&limit=6`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.style.display = 'none', 500);
        }

        if (!data || !data.success) return;

        container.innerHTML = '';
        if (data.posts.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            data.posts.forEach((post, index) => {
                const card = document.createElement('div');
                card.className = 'post-card fade-in';
                card.style.animationDelay = `${index * 0.05}s`;
                card.innerHTML = `
                    <div class="post-title">${post.title}</div>
                    <div class="post-desc">${post.description}</div>
                    <div class="post-actions" style="margin-top: auto;">
                        <button onclick='openPostModal(${JSON.stringify(post)})' class="btn btn-secondary" style="font-size: 0.75rem; padding: 0.5rem 0.75rem;">Edit</button>
                        <button onclick='handleDeletePost("${post._id}")' class="btn btn-danger" style="font-size: 0.75rem; padding: 0.5rem 0.75rem;">Delete</button>
                    </div>
                `;
                container.appendChild(card);
            });
        }
        renderPagination(data.currentPage, data.totalPages);
    } catch (err) {
        showToast('Failed to load posts', 'error');
    }
}

function renderPagination(current, total) {
    const container = document.getElementById('pagination');
    if (!container) return;
    container.innerHTML = '';
    if (total <= 1) return;

    for (let i = 1; i <= total; i++) {
        const btn = document.createElement('button');
        btn.className = `page-btn ${i == current ? 'active' : ''}`;
        btn.innerText = i;
        btn.onclick = () => renderPosts(i);
        container.appendChild(btn);
    }
}
