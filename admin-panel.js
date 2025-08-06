async function fetchUsers(){
  const res = await fetch('/admin/users');
  if(!res.ok) return;
  const users = await res.json();
  renderUsers(users);
}

function renderUsers(users){
  const tbody = document.querySelector('#userTable tbody');
  tbody.innerHTML='';
  users.forEach(u=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${u.id}</td>
      <td>${u.username}</td>
      <td><input class="input is-small" value="${u.tier}" id="tier-${u.id}"></td>
      <td><input class="input is-small" type="number" value="${u.balance}" id="bal-${u.id}"></td>
      <td>
        <button class="button is-small" onclick="saveUser('${u.id}')">Save</button>
        <button class="button is-small is-warning" onclick="resetPass('${u.id}')">Reset Pass</button>
        <button class="button is-small is-danger" onclick="forceLogout('${u.id}')">Logout</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

async function saveUser(id){
  const tier=document.getElementById('tier-'+id).value;
  const balance=parseFloat(document.getElementById('bal-'+id).value);
  await fetch('/admin/update-tier',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:id,tier})});
  await fetch('/admin/edit-balance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:id,balance})});
  alert('Saved');
}

async function resetPass(id){
  const newPassword=prompt('Enter new password');
  if(!newPassword) return;
  await fetch('/admin/reset-password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:id,newPassword})});
  alert('Password reset');
}

async function forceLogout(id){
  await fetch('/admin/force-logout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:id})});
  alert('User logged out');
}

document.addEventListener('DOMContentLoaded',fetchUsers);
  // DOM Elements
  const sidebar = document.querySelector('.sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const mainContent = document.querySelector('.main-content');
  const notificationsBtn = document.getElementById('notificationsBtn');
  const notificationsDropdown = document.getElementById('notificationsDropdown');
  const quickActionsBtn = document.getElementById('quickActionsBtn');
  const quickActionsDropdown = document.getElementById('quickActionsDropdown');
  const addUserBtn = document.getElementById('addUserBtn');
  const addUserModal = document.getElementById('addUserModal');
  const confirmAddUser = document.getElementById('confirmAddUser');
  const cancelAddUser = document.getElementById('cancelAddUser');
  const editUserBtns = document.querySelectorAll('.edit-user-btn');
  const editUserModal = document.getElementById('editUserModal');
  const confirmEditUser = document.getElementById('confirmEditUser');
  const cancelEditUser = document.getElementById('cancelEditUser');
  const deleteUserBtns = document.querySelectorAll('.delete-user-btn');
  const deleteUserModal = document.getElementById('deleteUserModal');
  const confirmDeleteUser = document.getElementById('confirmDeleteUser');
  const cancelDeleteUser = document.getElementById('cancelDeleteUser');
  const resetSimulationBtn = document.getElementById('resetSimulationBtn');
  const resetSimulationModal = document.getElementById('resetSimulationModal');
  const confirmResetSimulation = document.getElementById('confirmResetSimulation');
  const cancelResetSimulation = document.getElementById('cancelResetSimulation');
  const bulkAction = document.getElementById('bulkAction');
  const tierSelection = document.getElementById('tierSelection');
  const successNotification = document.getElementById('successNotification');
  
  // Toggle Sidebar
  sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar-expanded');
      sidebar.classList.toggle('sidebar-collapsed');
      mainContent.classList.toggle('content-expanded');
      mainContent.classList.toggle('content-collapsed');
      
      // Change icon based on state
      if (sidebar.classList.contains('sidebar-collapsed')) {
          sidebarToggle.innerHTML = '<i class="fas fa-chevron-right"></i>';
      } else {
          sidebarToggle.innerHTML = '<i class="fas fa-chevron-left"></i>';
      }
  });
  
  // Toggle Notifications Dropdown
  notificationsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationsDropdown.classList.toggle('hidden');
      quickActionsDropdown.classList.add('hidden');
  });
  
  // Toggle Quick Actions Dropdown
  quickActionsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      quickActionsDropdown.classList.toggle('hidden');
      notificationsDropdown.classList.add('hidden');
  });
  
  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
      if (!notificationsBtn.contains(e.target) && !notificationsDropdown.contains(e.target)) {
          notificationsDropdown.classList.add('hidden');
      }
      
      if (!quickActionsBtn.contains(e.target) && !quickActionsDropdown.contains(e.target)) {
          quickActionsDropdown.classList.add('hidden');
      }
  });
  
  // Show Add User Modal
  addUserBtn.addEventListener('click', () => {
      addUserModal.classList.remove('hidden');
  });
  
  // Confirm Add User
  confirmAddUser.addEventListener('click', async () => {
      const username = document.getElementById('modalUsername').value;
      const email = document.getElementById('modalEmail').value;
      const password = document.getElementById('modalPassword').value || '123456';
      const tier = document.getElementById('modalTier').value;

      // Basic validation
      if (!username) {
          showSuccessNotification('Username is required', 'error');
          return;
      }

      try {
          const res = await fetch('/admin/add-user', {
              method: 'POST',
              headers: { 
                  'Content-Type': 'application/json' 
              },
              body: JSON.stringify({ 
                  username, 
                  email, 
                  password, 
                  tier 
              })
          });

          const data = await res.json();

          if (res.ok) {
              // Success scenario
              showSuccessNotification(data.message || 'User added successfully', 'success');
              
              // Refresh user table
              loadUsers();
              
              // Close modal
              addUserModal.classList.add('hidden');
              
              // Reset form fields
              document.getElementById('modalUsername').value = '';
              document.getElementById('modalEmail').value = '';
              document.getElementById('modalPassword').value = '';
              document.getElementById('modalTier').value = 'Iron';
          } else {
              // Error scenario
              showSuccessNotification(data.error || 'Failed to add user', 'error');
          }
      } catch (error) {
          console.error('Add user error:', error);
          showSuccessNotification('Network error. Please try again.', 'error');
      }
  });
  
  // Cancel Add User
  cancelAddUser.addEventListener('click', () => {
      addUserModal.classList.add('hidden');
  });
  
  // Show Edit User Modal
  editUserBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          editUserModal.classList.remove('hidden');
      });
  });
  
  // Confirm Edit User
  confirmEditUser.addEventListener('click', () => {
      editUserModal.classList.add('hidden');
      showSuccessNotification('User updated successfully!');
  });
  
  // Cancel Edit User
  cancelEditUser.addEventListener('click', () => {
      editUserModal.classList.add('hidden');
  });
  
  // Show Delete Confirmation Modal
  deleteUserBtns.forEach(btn => {
      btn.addEventListener('click', () => {
          deleteUserModal.classList.remove('hidden');
      });
  });
  
  // Confirm Delete User
  confirmDeleteUser.addEventListener('click', () => {
      deleteUserModal.classList.add('hidden');
      showSuccessNotification('User deleted successfully!');
  });
  
  // Cancel Delete User
  cancelDeleteUser.addEventListener('click', () => {
      deleteUserModal.classList.add('hidden');
  });
  
  // Show Reset Simulation Modal
  resetSimulationBtn.addEventListener('click', () => {
      resetSimulationModal.classList.remove('hidden');
  });
  
  // Confirm Reset Simulation
  confirmResetSimulation.addEventListener('click', () => {
      resetSimulationModal.classList.add('hidden');
      showSuccessNotification('Simulation reset successfully! Backup created.');
  });
  
  // Cancel Reset Simulation
  cancelResetSimulation.addEventListener('click', () => {
      resetSimulationModal.classList.add('hidden');
  });
  
  // Show/Hide Tier Selection based on Bulk Action
  bulkAction.addEventListener('change', (e) => {
      if (e.target.value === 'change_tier') {
          tierSelection.classList.remove('hidden');
      } else {
          tierSelection.classList.add('hidden');
      }
  });
  
  // Show Success Notification
  function showSuccessNotification(message, type = 'success') {
      successNotification.querySelector('span').textContent = message;
      successNotification.classList.remove('translate-y-16');
      
      setTimeout(() => {
          successNotification.classList.add('translate-y-16');
      }, 3000);
  }
  
  // Close modals when clicking outside
  window.addEventListener('click', (e) => {
      if (e.target === addUserModal) {
          addUserModal.classList.add('hidden');
      }
      
      if (e.target === editUserModal) {
          editUserModal.classList.add('hidden');
      }
      
      if (e.target === deleteUserModal) {
          deleteUserModal.classList.add('hidden');
      }
      
      if (e.target === resetSimulationModal) {
          resetSimulationModal.classList.add('hidden');
      }
  });
  
  // Initialize tooltips
  document.querySelectorAll('[data-tooltip]').forEach(el => {
      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip hidden absolute z-50 bg-gray-800 text-white text-xs rounded py-1 px-2';
      tooltip.textContent = el.getAttribute('data-tooltip');
      document.body.appendChild(tooltip);
      
      el.addEventListener('mouseenter', (e) => {
          const rect = el.getBoundingClientRect();
          tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
          tooltip.style.top = `${rect.top - tooltip.offsetHeight - 5}px`;
          tooltip.classList.remove('hidden');
      });
      
      el.addEventListener('mouseleave', () => {
          tooltip.classList.add('hidden');
      });
  });
  
  // User Management Functions
  async function loadUsers() {
      try {
          const response = await fetch('/admin/users');
          const { users, totalUsers } = await response.json();
          const tbody = document.querySelector('.user-table tbody');
          const userCountElement = document.getElementById('totalUserCount');

          // Clear existing rows
          tbody.innerHTML = '';

          // Update total user count
          if (userCountElement) {
              userCountElement.textContent = totalUsers;
          }

          // Populate table
          users.forEach(user => {
              const row = document.createElement('tr');
              row.innerHTML = `
                  <td class="px-6 py-4 text-sm font-medium text-gray-900">#${user.id}</td>
                  <td class="px-6 py-4">
                      <div class="flex items-center">
                          <div class="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                              <span class="text-indigo-600 font-medium">
                                  ${user.username.charAt(0).toUpperCase()}
                              </span>
                          </div>
                          <div class="ml-4">
                              <div class="text-sm font-medium text-gray-900">${user.username}</div>
                              <div class="text-sm text-gray-500">@${user.username}</div>
                          </div>
                      </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${user.email || 'N/A'}</td>
                  <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full tier-${user.tier.toLowerCase()}">
                          ${user.tier}
                      </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                      </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : new Date(parseInt(user.id)).toLocaleDateString()}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button 
                          class="text-red-600 hover:text-red-900 delete-user-btn" 
                          data-id="${user.id}"
                      >
                          <i class="fas fa-trash-alt"></i>
                      </button>
                  </td>
              `;
              tbody.appendChild(row);
          });

          // Attach delete event listeners
          attachDeleteUserListeners();
      } catch (error) {
          console.error('Failed to load users:', error);
          showSuccessNotification('Failed to load users', 'error');
      }
  }

  // Attach delete event listeners
  function attachDeleteUserListeners() {
      document.querySelectorAll('.delete-user-btn').forEach(btn => {
          btn.addEventListener('click', async () => {
              const userID = btn.getAttribute('data-id');
              
              try {
                  const res = await fetch('/admin/delete-user', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ userId: userID })
                  });

                  const data = await res.json();

                  if (res.ok) {
                      // Success scenario
                      showSuccessNotification(data.message || 'User deleted successfully', 'success');
                      
                      // Refresh users
                      loadUsers();
                  } else {
                      // Error scenario
                      showSuccessNotification(data.error || 'Failed to delete user', 'error');
                  }
              } catch (error) {
                  console.error('Delete user error:', error);
                  showSuccessNotification('Network error. Please try again.', 'error');
              }
          });
      });
  }

  // Load users on page load
  document.addEventListener('DOMContentLoaded', loadUsers);