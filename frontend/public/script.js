// Common functions
async function checkAuth() {
  try {
    const response = await fetch('/api/user');
    const data = await response.json();
    
    if (data.loggedIn) {
      updateProfileDisplay(data);
      return true;
    } else {
      if (window.location.pathname !== '/login.html') {
        window.location.href = '/login.html';
      }
      return false;
    }
  } catch (error) {
    console.error('Error checking auth:', error);
    return false;
  }
}

function updateProfileDisplay(userData) {
  const usernameElement = document.getElementById('username');
  const profilePicElement = document.getElementById('profile-pic');
  
  if (usernameElement) {
    usernameElement.textContent = `Welcome, ${userData.name || userData.username}`;
  }
  
  if (profilePicElement && userData.profilePic) {
    profilePicElement.src = userData.profilePic;
  }
}

// Login page functionality
if (window.location.pathname === '/login.html') {
  document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');
    
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      
      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
          window.location.href = '/';
        } else {
          errorMessage.textContent = data.message || 'Login failed';
        }
      } catch (error) {
        errorMessage.textContent = 'An error occurred during login';
        console.error('Login error:', error);
      }
    });
  });
} 
// Home page functionality
else {
  document.addEventListener('DOMContentLoaded', async () => {
    const isAuthenticated = await checkAuth();
    
    if (isAuthenticated) {
      const logoutBtn = document.getElementById('logout-btn');
      
      logoutBtn.addEventListener('click', async () => {
        try {
          const response = await fetch('/api/logout', {
            method: 'POST'
          });
          
          const data = await response.json();
          
          if (data.success) {
            window.location.href = '/login.html';
          }
        } catch (error) {
          console.error('Logout error:', error);
        }
      });
    }
  });
}