const API_URL = '/api/todos';

// Load todos on page load
document.addEventListener('DOMContentLoaded', loadTodos);

// Allow Enter key to add todo
document.getElementById('todoInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
});

async function loadTodos() {
    try {
        const response = await fetch(API_URL);
        const todos = await response.json();
        renderTodos(todos);
    } catch (error) {
        console.error('Failed to load todos:', error);
    }
}

function renderTodos(todos) {
    const todoList = document.getElementById('todoList');
    const todoCount = document.getElementById('todoCount');
    const emptyState = document.getElementById('emptyState');
    
    todoCount.textContent = todos.length;
    
    if (todos.length === 0) {
        todoList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    todoList.innerHTML = todos.map(todo => `
        <li class="todo-item p-4 flex items-center gap-3 hover:bg-gray-50">
            <button 
                onclick="toggleTodo('${todo.id}')"
                class="w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    todo.completed 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'border-gray-300 hover:border-green-500'
                }"
            >
                ${todo.completed ? '✓' : ''}
            </button>
            
            <span class="flex-1 ${todo.completed ? 'completed' : ''}">${escapeHtml(todo.text)}</span>
            
            <button 
                onclick="deleteTodo('${todo.id}')"
                class="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="删除"
            >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
            </button>
        </li>
    `).join('');
}

async function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        if (response.ok) {
            input.value = '';
            await loadTodos();
        }
    } catch (error) {
        console.error('Failed to add todo:', error);
    }
}

async function toggleTodo(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT'
        });
        
        if (response.ok) {
            await loadTodos();
        }
    } catch (error) {
        console.error('Failed to toggle todo:', error);
    }
}

async function deleteTodo(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await loadTodos();
        }
    } catch (error) {
        console.error('Failed to delete todo:', error);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
