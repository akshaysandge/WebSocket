let stompClient = null;
let connected = false;
let currentUserName = '';

function connect() {
    try {
        updateStatus('Connecting...', 'status-disconnected');
        console.log('Attempting to connect to WebSocket at /ws');
        
        const socket = new SockJS('/ws');
        stompClient = Stomp.over(socket);
        
        // Enable STOMP debug logging to see what's happening
        stompClient.debug = function(str) {
            console.log('STOMP:', str);
        };
        
        stompClient.connect({}, function(frame) {
            connected = true;
            updateStatus('Connected', 'status-connected');
            console.log('Connected to WebSocket server');
            
            stompClient.subscribe('/topic/return_to', function(message) {
                const receivedMessage = JSON.parse(message.body);
                // Check if message is from current user
                const isOwnMessage = receivedMessage.name === currentUserName;
                displayMessage(receivedMessage.name, receivedMessage.content, isOwnMessage);
            });
        }, function(error) {
            connected = false;
            updateStatus('Disconnected', 'status-disconnected');
            console.error('Connection error:', error);
            console.error('Error details:', JSON.stringify(error, null, 2));
            
            // Show more specific error message
            if (error && error.headers) {
                console.error('Error headers:', error.headers);
            }
            if (error && error.body) {
                console.error('Error body:', error.body);
            }
            
            // Retry connection after 3 seconds
            setTimeout(function() {
                if (!connected) {
                    console.log('Retrying connection...');
                    connect();
                }
            }, 3000);
        });
    } catch (error) {
        connected = false;
        updateStatus('Connection Failed', 'status-disconnected');
        console.error('Failed to create WebSocket connection:', error);
        
        // Retry connection after 3 seconds
        setTimeout(function() {
            if (!connected) {
                console.log('Retrying connection...');
                connect();
            }
        }, 3000);
    }
}

function disconnect() {
    if (stompClient !== null) {
        stompClient.disconnect();
    }
    connected = false;
    updateStatus('Disconnected', 'status-disconnected');
}

function reconnect() {
    if (connected) {
        disconnect();
    }
    // Small delay before reconnecting
    setTimeout(function() {
        connect();
    }, 500);
}

function sendMessage() {
    const nameInput = document.getElementById('nameInput');
    const messageInput = document.getElementById('messageInput');
    const name = nameInput.value.trim();
    const content = messageInput.value.trim();

    if (!name) {
        alert('Please enter your name!');
        nameInput.focus();
        return;
    }

    if (!content) {
        alert('Please enter a message!');
        messageInput.focus();
        return;
    }

    if (!connected) {
        alert('Not connected to server. Please wait...');
        return;
    }

    // Store current user name
    currentUserName = name;
    
    // Disable name input after first message
    if (nameInput.disabled === false) {
        nameInput.disabled = true;
    }

    const message = {
        name: name,
        content: content
    };

    stompClient.send("/app/message", {}, JSON.stringify(message));
    
    // Clear message input
    messageInput.value = '';
    messageInput.focus();
}

function displayMessage(name, content, isOwnMessage) {
    const messagesContainer = document.getElementById('chatMessages');
    
    // Remove welcome message if it exists
    const welcomeMessage = messagesContainer.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isOwnMessage ? 'own-message' : 'other-message'}`;
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'message-name';
    nameSpan.textContent = name + ':';
    
    const contentSpan = document.createElement('span');
    contentSpan.className = 'message-content';
    contentSpan.textContent = content;
    
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = new Date().toLocaleTimeString();
    
    messageDiv.appendChild(nameSpan);
    messageDiv.appendChild(contentSpan);
    messageDiv.appendChild(timeSpan);
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function updateStatus(text, className) {
    const statusElement = document.getElementById('status');
    const statusDot = document.getElementById('statusDot');
    const statusIndicator = statusElement.parentElement;
    
    statusElement.textContent = text;
    statusElement.className = className;
    statusIndicator.className = `status-indicator ${className}`;
}

function clearMessages() {
    const messagesContainer = document.getElementById('chatMessages');
    messagesContainer.innerHTML = '<div class="welcome-message"><p>Welcome to the Chat Room. Enter your name and start a conversation.</p></div>';
    messagesContainer.scrollTop = 0;
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Connect on page load with a small delay to ensure everything is ready
    setTimeout(function() {
        connect();
    }, 500);
    
    // Set up event listeners
    const sendButton = document.getElementById('sendButton');
    const clearButton = document.getElementById('clearButton');
    const messageInput = document.getElementById('messageInput');
    const nameInput = document.getElementById('nameInput');
    
    sendButton.addEventListener('click', sendMessage);
    clearButton.addEventListener('click', clearMessages);
    
    // Send message on Enter key
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Focus message input when name is entered
    nameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            messageInput.focus();
        }
    });
});

// Disconnect on page unload
window.addEventListener('beforeunload', function() {
    disconnect();
});

