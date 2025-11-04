 // Configuration
        const API_BASE = window.location.origin;
        const sessionId = 'user_' + Math.random().toString(36).substr(2, 9);
        
        // State
        let currentLanguage = 'auto';
        let speechRecognition = null;
        let speechSynthesis = null;
        let emergencyMap = null;
        let currentRoute = null;
        let chatbotVisible = false;
        let userMarker = null;

        // DOM Elements
        const output = document.getElementById('output');
        const generateBtn = document.getElementById('generateBtn');

        // ====== API HELPER ======
        async function callAPI(endpoint, data = {}, method = 'POST') {
            try {
                const options = {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json',
                    },
                };

                if (method !== 'GET') {
                    options.body = JSON.stringify(data);
                }

                let url = `${API_BASE}${endpoint}`;
                if (method === 'GET' && Object.keys(data).length > 0) {
                    const params = new URLSearchParams(data);
                    url += '?' + params.toString();
                }

                const response = await fetch(url, options);
                const result = await response.json();
                
                if (!response.ok) {
                    throw new Error(result.error || 'Request failed');
                }
                
                return result;
            } catch (error) {
                console.error('API Error:', error);
                throw error;
            }
        }

        // ====== LANGUAGE FUNCTIONS ======
        function updateLanguage() {
            currentLanguage = document.getElementById('languageSelect').value;
            const languageNames = {
                'auto': 'Auto-detect',
                'english': 'English',
                'spanish': 'Español',
                'french': 'Français',
                'german': 'Deutsch',
                'hindi': 'हिन्दी',
                'arabic': 'العربية',
                'chinese': '中文',
                'japanese': '日本語',
                'korean': '한국어',
                'portuguese': 'Português',
                'italian': 'Italiano',
                'russian': 'Русский'
            };
            showAlert(`🌐 Language set to: ${languageNames[currentLanguage]}`, 'success');
        }

        // ====== SPEECH RECOGNITION ======
        function initSpeechRecognition() {
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                speechRecognition = new SpeechRecognition();
                speechRecognition.continuous = false;
                speechRecognition.interimResults = false;
                
                const langMap = {
                    'english': 'en-US',
                    'spanish': 'es-ES',
                    'french': 'fr-FR',
                    'german': 'de-DE',
                    'hindi': 'hi-IN',
                    'arabic': 'ar-SA',
                    'chinese': 'zh-CN',
                    'japanese': 'ja-JP',
                    'korean': 'ko-KR',
                    'portuguese': 'pt-BR',
                    'italian': 'it-IT',
                    'russian': 'ru-RU'
                };
                
                speechRecognition.lang = currentLanguage === 'auto' ? 'en-US' : (langMap[currentLanguage] || 'en-US');

                speechRecognition.onstart = function () {
                    document.getElementById('speechBtn').textContent = '🔴 Listening...';
                    showAlert('🎤 Listening... Speak now!', 'info');
                };

                speechRecognition.onresult = function (event) {
                    const transcript = event.results[0][0].transcript;
                    document.getElementById('preferences').value = transcript;
                    document.getElementById('speechBtn').textContent = '🎤 Speak';
                    showAlert('✅ Speech captured successfully!', 'success');
                };

                speechRecognition.onerror = function (event) {
                    document.getElementById('speechBtn').textContent = '🎤 Speak';
                    showAlert(`❌ Speech recognition error: ${event.error}`, 'error');
                };

                speechRecognition.onend = function () {
                    document.getElementById('speechBtn').textContent = '🎤 Speak';
                };
            } else {
                console.warn('Speech recognition not supported');
            }
        }

        function startSpeechInput() {
            if (!speechRecognition) {
                initSpeechRecognition();
            }
            if (speechRecognition) {
                try {
                    speechRecognition.start();
                } catch (error) {
                    console.error('Speech recognition error:', error);
                    showAlert('❌ Speech recognition not available', 'error');
                }
            } else {
                showAlert('❌ Speech recognition not supported in your browser', 'error');
            }
        }

        // ====== TEXT-TO-SPEECH ======
        function speakOutput() {
            const outputText = output.textContent;
            if (!outputText || outputText.includes('Welcome to SmartTrip AI')) {
                showAlert('❌ No content to read', 'error');
                return;
            }

            if (!window.speechSynthesis) {
                showAlert('❌ Text-to-speech not supported', 'error');
                return;
            }

            // Stop any ongoing speech
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(outputText);
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;
            
            document.getElementById('speakBtn').textContent = '⏸️ Speaking...';
            
            utterance.onend = () => {
                document.getElementById('speakBtn').textContent = '🔊 Read Aloud';
            };
            
            utterance.onerror = () => {
                document.getElementById('speakBtn').textContent = '🔊 Read Aloud';
                showAlert('❌ Text-to-speech error', 'error');
            };

            window.speechSynthesis.speak(utterance);
            showAlert('🔊 Reading output aloud...', 'success');
        }

        // ====== ALERT SYSTEM ======
        function showAlert(msg, type = 'info') {
            const alert = document.createElement('div');
            alert.className = `alert alert-${type}`;
            const icons = {
                'success': '✓',
                'error': '⚠',
                'info': 'ℹ'
            };
            alert.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
            document.getElementById('alertContainer').appendChild(alert);
            setTimeout(() => alert.remove(), 4000);
        }

        // ====== LOADING STATE ======
        function showLoading(message = 'AI is crafting your journey...') {
            output.innerHTML = `<div class="loading"><div class="spinner"></div><p>${message}</p></div>`;
        }

        // ====== MAIN FORM SUBMISSION ======
        document.getElementById('mainForm').onsubmit = async (e) => {
            e.preventDefault();
            
            const dest = document.getElementById('destination').value.trim();
            const days = document.getElementById('days').value;
            
            if (!dest || !days) {
                showAlert('Please fill in destination and duration', 'error');
                return;
            }

            if (days < 1 || days > 365) {
                showAlert('Duration must be between 1 and 365 days', 'error');
                return;
            }

            generateBtn.disabled = true;
            generateBtn.textContent = '⏳ Generating...';
            showLoading('AI is analyzing your requirements and crafting a personalized journey...');

            try {
                const result = await callAPI('/api/plan-trip', {
                    destination: dest,
                    days: parseInt(days),
                    travelStyle: document.getElementById('travelStyle').value,
                    budget: document.getElementById('budget').value || null,
                    travelers: document.getElementById('travelers').value || 1,
                    preferences: document.getElementById('preferences').value,
                    sessionId: sessionId,
                    language: currentLanguage === 'auto' ? null : currentLanguage
                });

                if (result.success) {
                    output.textContent = result.aiResponse;
                    showAlert('🎉 Trip plan generated successfully!', 'success');
                    
                    if (result.weather) {
                        showAlert(`☁️ Current weather: ${result.weather.temperature}°C, ${result.weather.description}`, 'info');
                    }
                } else {
                    throw new Error(result.error || 'Failed to generate trip plan');
                }
            } catch (error) {
                output.innerHTML = `<div class="alert alert-error">⚠ ${error.message}</div>`;
                showAlert(error.message, 'error');
            } finally {
                generateBtn.disabled = false;
                generateBtn.textContent = '🚀 Generate Trip Plan';
            }
        };

        // ====== CHATBOT FUNCTIONS ======
        function toggleChatbot() {
            const chatbotWindow = document.getElementById('chatbotWindow');
            chatbotVisible = !chatbotVisible;
            chatbotWindow.classList.toggle('active', chatbotVisible);
            if (chatbotVisible) {
                document.getElementById('chatbotInput').focus();
            }
        }

        function showChatbot() {
            const chatbotWindow = document.getElementById('chatbotWindow');
            chatbotVisible = true;
            chatbotWindow.classList.add('active');
            document.getElementById('chatbotInput').focus();
        }

        function hideChatbot() {
            const chatbotWindow = document.getElementById('chatbotWindow');
            chatbotVisible = false;
            chatbotWindow.classList.remove('active');
        }

        async function sendChatMessage() {
            const input = document.getElementById('chatbotInput');
            const sendBtn = document.getElementById('chatbotSend');
            const message = input.value.trim();
            
            if (!message) return;

            input.disabled = true;
            sendBtn.disabled = true;
            addMessageToChat(message, 'user');
            input.value = '';

            showTypingIndicator();

            try {
                const result = await callAPI('/api/chat', {
                    message: message,
                    sessionId: sessionId,
                    language: currentLanguage === 'auto' ? null : currentLanguage
                });

                removeTypingIndicator();

                if (result.success) {
                    addMessageToChat(result.aiResponse, 'bot');
                } else {
                    throw new Error(result.error || 'Chat failed');
                }
            } catch (error) {
                removeTypingIndicator();
                addMessageToChat('Sorry, I encountered an error. Please try again.', 'bot');
                showAlert(error.message, 'error');
            } finally {
                input.disabled = false;
                sendBtn.disabled = false;
                input.focus();
            }
        }

        function addMessageToChat(message, sender) {
            const messagesContainer = document.getElementById('chatbotMessages');
            const messageElement = document.createElement('div');
            messageElement.className = `message message-${sender}`;
            messageElement.textContent = message;
            messagesContainer.appendChild(messageElement);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function showTypingIndicator() {
            const messagesContainer = document.getElementById('chatbotMessages');
            const typingElement = document.createElement('div');
            typingElement.className = 'typing-indicator';
            typingElement.id = 'typingIndicator';
            typingElement.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
            messagesContainer.appendChild(typingElement);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        function removeTypingIndicator() {
            const typingElement = document.getElementById('typingIndicator');
            if (typingElement) typingElement.remove();
        }

        // ====== WEATHER FUNCTION ======
        async function getWeather() {
            const dest = document.getElementById('destination').value.trim();
            if (!dest) {
                showAlert('Please enter a destination first', 'error');
                return;
            }

            showAlert('🌤️ Fetching weather data...', 'info');

            try {
                const result = await callAPI(`/api/weather/${encodeURIComponent(dest)}`, {}, 'GET');

                if (result.success && result.weather) {
                    const weather = result.weather;
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">☁️ Weather in ${weather.city}</h2>
                        <div style="background: linear-gradient(135deg, var(--accent), var(--purple)); border-radius: 15px; padding: 30px; color: white; text-align: center;">
                            <div style="font-size: 64px; font-weight: bold; margin-bottom: 10px;">${weather.temperature}°C</div>
                            <div style="font-size: 24px; text-transform: capitalize; margin-bottom: 20px;">${weather.description}</div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 25px;">
                                <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px;">
                                    <div style="font-size: 14px; opacity: 0.9;">💧 Humidity</div>
                                    <div style="font-size: 20px; font-weight: bold;">${weather.humidity}%</div>
                                </div>
                                <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px;">
                                    <div style="font-size: 14px; opacity: 0.9;">💨 Wind Speed</div>
                                    <div style="font-size: 20px; font-weight: bold;">${weather.wind} m/s</div>
                                </div>
                            </div>
                        </div>
                        <p style="text-align: center; color: var(--text-dim); margin-top: 15px; font-size: 13px;">
                            Weather data for ${weather.city}, ${weather.country}
                        </p>
                    `;
                    document.getElementById('modal').classList.add('active');
                    showAlert('✅ Weather data loaded', 'success');
                } else {
                    throw new Error('Weather data unavailable');
                }
            } catch (error) {
                showAlert(error.message, 'error');
                document.getElementById('modalContent').innerHTML = `
                    <h2 style="margin-bottom: 20px;">☁️ Weather</h2>
                    <div class="alert alert-error">Unable to fetch weather data for this location</div>
                `;
                document.getElementById('modal').classList.add('active');
            }
        }

        // ====== EMERGENCY GUIDE ======
        async function getEmergency() {
            const dest = document.getElementById('destination').value.trim();
            
            showAlert('🚨 Generating emergency guide...', 'info');

            try {
                const result = await callAPI(
                    `/api/emergency/${dest ? encodeURIComponent(dest) : ''}`,
                    { sessionId: sessionId },
                    'GET'
                );

                if (result.success) {
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">🚨 Emergency Guide${dest ? ` for ${dest}` : ''}</h2>
                        <div style="max-height: 500px; overflow-y: auto; background: var(--bg-dark); padding: 20px; border-radius: 10px; border: 1px solid var(--border);">
                            <pre style="white-space: pre-wrap; line-height: 1.8; font-family: inherit; margin: 0;">${result.aiResponse}</pre>
                        </div>
                    `;
                    document.getElementById('modal').classList.add('active');
                    showAlert('✅ Emergency guide generated', 'success');
                } else {
                    throw new Error(result.error || 'Failed to generate emergency guide');
                }
            } catch (error) {
                showAlert(error.message, 'error');
                document.getElementById('modalContent').innerHTML = `
                    <h2 style="margin-bottom: 20px;">🚨 Emergency Guide</h2>
                    <div class="alert alert-error">${error.message}</div>
                `;
                document.getElementById('modal').classList.add('active');
            }
        }

        // ====== EMERGENCY LOCATOR ======
        async function showEmergencyLocator() {
            document.getElementById('modalContent').innerHTML = `
                <h2 style="margin-bottom: 20px;">🚨 Emergency Services Locator</h2>
                <p style="margin-bottom: 15px; color: var(--text-dim);">Find nearby hospitals, police stations, pharmacies, and emergency services</p>
                <button class="btn btn-emergency" onclick="getUserLocation()" style="width: 100%; margin-bottom: 20px;">
                    📍 Get My Current Location
                </button>
                <div id="emergencyMap"></div>
                <div id="emergencyList" class="emergency-list" style="margin-top: 15px;"></div>
            `;

            document.getElementById('modal').classList.add('active');

            // Initialize map after modal is shown
            setTimeout(() => {
                if (document.getElementById('emergencyMap')) {
                    emergencyMap = L.map('emergencyMap').setView([20.2961, 85.8245], 12);
                    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '© OpenStreetMap contributors',
                        maxZoom: 19
                    }).addTo(emergencyMap);
                }
            }, 100);
        }

        function getUserLocation() {
            if (!navigator.geolocation) {
                showAlert('❌ Geolocation not supported by your browser', 'error');
                return;
            }

            showAlert('📍 Getting your location...', 'info');
            
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;

                    emergencyMap.setView([lat, lng], 13);
                    
                    if (userMarker) {
                        emergencyMap.removeLayer(userMarker);
                    }
                    
                    userMarker = L.marker([lat, lng], {
                        icon: L.divIcon({
                            className: 'custom-marker',
                            html: '<div style="background: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white;"></div>',
                            iconSize: [20, 20]
                        })
                    }).addTo(emergencyMap).bindPopup('📍 Your Location').openPopup();

                    await findEmergencyServices(lat, lng);
                },
                (error) => {
                    showAlert(`❌ Unable to get location: ${error.message}`, 'error');
                    console.error('Geolocation error:', error);
                }
            );
        }

        async function findEmergencyServices(lat, lng) {
            showAlert('🔍 Searching for emergency services...', 'info');
            
            try {
                const result = await callAPI('/api/emergency-services', { 
                    lat: lat.toString(), 
                    lng: lng.toString(), 
                    radius: '20000' 
                }, 'GET');

                if (result.success && result.services && result.services.length > 0) {
                    displayEmergencyServices(result.services, lat, lng);
                    showAlert(`✅ Found ${result.services.length} emergency services nearby`, 'success');
                } else {
                    document.getElementById('emergencyList').innerHTML = `
                        <div class="alert alert-info">No emergency services found within 20km. Expanding search or try a different location.</div>
                    `;
                    showAlert('⚠ No services found nearby', 'error');
                }
            } catch (error) {
                document.getElementById('emergencyList').innerHTML = `
                    <div class="alert alert-error">Error finding services: ${error.message}</div>
                `;
                showAlert(error.message, 'error');
            }
        }

        function displayEmergencyServices(services, userLat, userLng) {
            const emergencyList = document.getElementById('emergencyList');
            
            let html = `<h3 style="margin-bottom: 15px; color: var(--accent);">📍 Nearby Services (${services.length}):</h3>`;

            services.forEach((service) => {
                const distance = service.distance ? service.distance.toFixed(1) : 'N/A';
                const typeLabel = service.type.replace('_', ' ').toUpperCase();
                
                html += `
                    <div class="emergency-item" onclick="showRoute(${userLat}, ${userLng}, ${service.lat}, ${service.lng}, '${service.name.replace(/'/g, "\\'")}')">
                        <div class="emergency-type ${service.type}">${typeLabel}</div>
                        <div style="font-weight: 600; margin-bottom: 4px;">${service.name}</div>
                        <div style="font-size: 12px; color: var(--text-dim); margin-bottom: 4px;">📏 ${distance} km away</div>
                        ${service.address ? `<div style="font-size: 11px; color: var(--text-dim);">📍 ${service.address}</div>` : ''}
                        ${service.phone ? `<div style="font-size: 11px; color: var(--text-dim); margin-top: 4px;">📞 ${service.phone}</div>` : ''}
                    </div>
                `;

                // Add marker to map
                const markerColor = {
                    'hospital': '#dc2626',
                    'clinic': '#7c3aed',
                    'police': '#1d4ed8',
                    'fire_station': '#ea580c',
                    'pharmacy': '#059669',
                    'other': '#6b7280'
                };

                L.marker([service.lat, service.lng], {
                    icon: L.divIcon({
                        className: 'emergency-marker',
                        html: `<div style="background: ${markerColor[service.type] || '#6b7280'}; width: 30px; height: 30px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 16px;">
                            ${service.type === 'hospital' ? '🏥' : service.type === 'police' ? '👮' : service.type === 'fire_station' ? '🚒' : service.type === 'pharmacy' ? '💊' : '🏥'}
                        </div>`,
                        iconSize: [30, 30]
                    })
                }).addTo(emergencyMap).bindPopup(`
                    <strong>${service.name}</strong><br>
                    ${service.type.replace('_', ' ').toUpperCase()}<br>
                    ${distance} km away
                `);
            });

            emergencyList.innerHTML = html;
        }

        async function showRoute(startLat, startLng, endLat, endLng, serviceName) {
            showAlert('🗺️ Calculating route...', 'info');
            
            try {
                const result = await callAPI('/api/emergency-route', { 
                    startLat, 
                    startLng, 
                    endLat, 
                    endLng 
                }, 'POST');

                if (result.success && result.route) {
                    if (currentRoute) {
                        emergencyMap.removeLayer(currentRoute);
                    }
                    
                    const routeCoordinates = result.route.coordinates.map(coord => [coord[0], coord[1]]);
                    currentRoute = L.polyline(routeCoordinates, { 
                        color: '#ef4444', 
                        weight: 4,
                        opacity: 0.8
                    }).addTo(emergencyMap);
                    
                    emergencyMap.fitBounds(currentRoute.getBounds(), { padding: [50, 50] });

                    const distance = (result.route.distance / 1000).toFixed(1);
                    const duration = Math.round(result.route.duration / 60);
                    
                    document.getElementById('emergencyList').innerHTML += `
                        <div class="route-info">
                            <h4>🗺️ Route to ${serviceName}</h4>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px;">
                                <div>📏 Distance: <strong>${distance} km</strong></div>
                                <div>⏱️ Duration: <strong>${duration} min</strong></div>
                            </div>
                        </div>
                    `;
                    
                    showAlert(`✅ Route calculated: ${distance} km, ${duration} min`, 'success');
                } else {
                    throw new Error('Failed to calculate route');
                }
            } catch (error) {
                showAlert(`❌ ${error.message}`, 'error');
            }
        }

        // ====== FEATURE MODALS ======
        async function openFeature(feature) {
            const dest = document.getElementById('destination').value.trim();
            if (!dest) {
                showAlert('Please enter a destination first', 'error');
                return;
            }

            const endpoints = {
                packing: '/api/packing-list',
                culture: '/api/culture-safety', 
                health: '/api/health-food',
                budget: '/api/budget-plan'
            };

            const titles = {
                packing: '🎒 Smart Packing List',
                culture: '🏛️ Culture & Safety Guide',
                health: '❤️ Health & Food Advisor',
                budget: '💰 Budget Planning'
            };

            const icons = {
                packing: '🎒',
                culture: '🏛️',
                health: '❤️',
                budget: '💰'
            };

            document.getElementById('modalContent').innerHTML = `
                <h2 style="margin-bottom: 20px;">${titles[feature]}</h2>
                <div class="loading"><div class="spinner"></div><p>AI is analyzing and generating your ${feature} guide...</p></div>
            `;
            document.getElementById('modal').classList.add('active');

            showAlert(`${icons[feature]} Generating ${feature} guide...`, 'info');

            try {
                const requestData = {
                    destination: dest,
                    days: document.getElementById('days').value || 7,
                    sessionId: sessionId,
                    language: currentLanguage === 'auto' ? null : currentLanguage
                };

                if (feature === 'budget') {
                    requestData.budget = document.getElementById('budget').value || null;
                    requestData.travelers = document.getElementById('travelers').value || 1;
                }

                if (feature === 'culture') {
                    requestData.travelStyle = document.getElementById('travelStyle').value || null;
                }

                const result = await callAPI(endpoints[feature], requestData, 'POST');

                if (result.success) {
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">${titles[feature]}</h2>
                        <div style="max-height: 500px; overflow-y: auto; background: var(--bg-dark); padding: 20px; border-radius: 10px; border: 1px solid var(--border);">
                            <pre style="white-space: pre-wrap; line-height: 1.8; font-family: inherit; margin: 0;">${result.aiResponse}</pre>
                        </div>
                    `;
                    showAlert(`✅ ${feature} guide generated successfully!`, 'success');
                } else {
                    throw new Error(result.error || 'Failed to generate');
                }
            } catch (error) {
                document.getElementById('modalContent').innerHTML = `
                    <h2 style="margin-bottom: 20px;">${titles[feature]}</h2>
                    <div class="alert alert-error">${error.message}</div>
                `;
                showAlert(error.message, 'error');
            }
        }

        // ====== MEMORY FUNCTION ======
        async function showMemory() {
            document.getElementById('modalContent').innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading your travel memories...</p></div>';
            document.getElementById('modal').classList.add('active');

            try {
                const result = await callAPI('/api/memory', { 
                    sessionId: sessionId, 
                    limit: 20 
                }, 'GET');

                if (result.success && result.memories && result.memories.length > 0) {
                    let html = '<h2 style="margin-bottom: 20px;">📜 Your Travel Memories</h2>';
                    
                    result.memories.forEach((memory) => {
                        const date = new Date(memory.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        });
                        
                        const typeIcons = {
                            'trip_plan': '✈️',
                            'budget_plan': '💰',
                            'packing_list': '🎒',
                            'culture_safety': '🏛️',
                            'health_food': '❤️',
                            'emergency_guide': '🚨',
                            'chat': '💬',
                            'conversation': '💭'
                        };
                        
                        const icon = typeIcons[memory.type] || '📝';
                        
                        html += `
                            <div style="background: var(--bg-dark); padding: 18px; border-radius: 12px; margin-bottom: 12px; border: 1px solid var(--border); transition: all 0.3s ease;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                    <div style="font-size: 12px; color: var(--text-dim);">
                                        ${icon} ${date}
                                    </div>
                                    ${memory.language ? `<div style="font-size: 11px; color: var(--purple); background: var(--bg-hover); padding: 3px 8px; border-radius: 5px;">🌐 ${memory.language}</div>` : ''}
                                </div>
                                <div style="font-weight: 600; margin-bottom: 8px; color: var(--accent);">${memory.userQuery.substring(0, 100)}${memory.userQuery.length > 100 ? '...' : ''}</div>
                                <div style="color: var(--text-dim); font-size: 13px; line-height: 1.6;">${memory.aiResponse.substring(0, 200)}${memory.aiResponse.length > 200 ? '...' : ''}</div>
                            </div>
                        `;
                    });
                    
                    document.getElementById('modalContent').innerHTML = html;
                    showAlert(`✅ Loaded ${result.memories.length} memories`, 'success');
                } else {
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">📜 Your Travel Memories</h2>
                        <div class="loading">
                            <p>No memories yet!</p>
                            <p style="color: var(--text-dim); margin-top: 15px;">Start planning trips to build your travel memory history</p>
                        </div>
                    `;
                    showAlert('ℹ️ No memories found', 'info');
                }
            } catch (error) {
                document.getElementById('modalContent').innerHTML = `
                    <h2 style="margin-bottom: 20px;">📜 Your Travel Memories</h2>
                    <div class="alert alert-error">${error.message}</div>
                `;
                showAlert(error.message, 'error');
            }
        }

        // ====== PROFILE FUNCTION ======
        async function showProfile() {
            document.getElementById('modalContent').innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading your profile...</p></div>';
            document.getElementById('modal').classList.add('active');

            try {
                const result = await callAPI('/api/profile', { sessionId: sessionId }, 'GET');

                if (result.success && result.profile) {
                    const p = result.profile;
                    
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">👤 Your Travel Profile</h2>
                        
                        <div class="stats-grid">
                            <div class="stat-item">
                                <div class="stat-value" style="color: var(--accent);">${p.trips?.length || 0}</div>
                                <div class="stat-label">Total Trips</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value" style="color: var(--purple);">${p.preferences?.travelStyle?.length || 0}</div>
                                <div class="stat-label">Travel Styles</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-value" style="color: var(--blue);">${p.preferences?.interests?.length || 0}</div>
                                <div class="stat-label">Interests</div>
                            </div>
                        </div>

                        <div style="background: var(--bg-dark); padding: 20px; border-radius: 12px; margin-bottom: 20px; border: 1px solid var(--border);">
                            <h3 style="color: var(--accent); margin-bottom: 15px;">🌐 Preferences</h3>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <div>
                                    <div style="font-size: 12px; color: var(--text-dim); margin-bottom: 5px;">Language</div>
                                    <div style="font-weight: 600;">${p.preferences?.preferredLanguage || 'Not set'}</div>
                                </div>
                                <div>
                                    <div style="font-size: 12px; color: var(--text-dim); margin-bottom: 5px;">Travel Style</div>
                                    <div style="font-weight: 600;">${p.preferences?.travelStyle?.join(', ') || 'Not set'}</div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 style="color: var(--accent); margin-bottom: 15px;">✈️ Recent Trips</h3>
                            ${p.trips && p.trips.length > 0 ? 
                                p.trips.slice(-5).reverse().map(trip => {
                                    const tripDate = new Date(trip.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric'
                                    });
                                    return `
                                        <div style="background: var(--bg-dark); padding: 15px; border-radius: 10px; margin-bottom: 10px; border: 1px solid var(--border); transition: all 0.3s ease;" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
                                            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                                                <div style="font-weight: 600; font-size: 16px;">${trip.destination}</div>
                                                <div style="font-size: 11px; color: var(--text-dim);">${tripDate}</div>
                                            </div>
                                            <div style="display: flex; gap: 15px; font-size: 12px; color: var(--text-dim);">
                                                <div>📅 ${trip.duration} days</div>
                                                ${trip.budget ? `<div>💰 ${trip.budget}</div>` : ''}
                                            </div>
                                            ${trip.preferences && trip.preferences.length > 0 ? `
                                                <div style="margin-top: 8px; font-size: 12px;">
                                                    <span style="color: var(--text-dim);">Interests:</span> 
                                                    <span style="color: var(--purple);">${trip.preferences.join(', ')}</span>
                                                </div>
                                            ` : ''}
                                        </div>
                                    `;
                                }).join('') : 
                                '<p style="color: var(--text-dim); text-align: center; padding: 30px; background: var(--bg-dark); border-radius: 10px; border: 1px solid var(--border);">No trips planned yet. Start exploring!</p>'
                            }
                        </div>

                        ${p.emergencyContacts && p.emergencyContacts.length > 0 ? `
                            <div style="margin-top: 20px;">
                                <h3 style="color: var(--accent); margin-bottom: 15px;">🚨 Emergency Contacts</h3>
                                ${p.emergencyContacts.map(contact => `
                                    <div style="background: var(--bg-dark); padding: 12px; border-radius: 8px; margin-bottom: 8px; border: 1px solid var(--border);">
                                        <div style="font-weight: 600;">${contact.name}</div>
                                        <div style="font-size: 12px; color: var(--text-dim);">📞 ${contact.phone} • ${contact.relationship}</div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    `;
                    showAlert('✅ Profile loaded successfully', 'success');
                } else {
                    document.getElementById('modalContent').innerHTML = `
                        <h2 style="margin-bottom: 20px;">👤 Your Travel Profile</h2>
                        <div class="loading">
                            <p>No profile data yet!</p>
                            <p style="color: var(--text-dim); margin-top: 15px;">Start planning trips to build your profile</p>
                        </div>
                    `;
                    showAlert('ℹ️ No profile data found', 'info');
                }
            } catch (error) {
                document.getElementById('modalContent').innerHTML = `
                    <h2 style="margin-bottom: 20px;">👤 Your Travel Profile</h2>
                    <div class="alert alert-error">${error.message}</div>
                `;
                showAlert(error.message, 'error');
            }
        }

        // ====== MODAL CONTROLS ======
        function closeModal() {
            document.getElementById('modal').classList.remove('active');
            if (emergencyMap) {
                emergencyMap.remove();
                emergencyMap = null;
                userMarker = null;
                currentRoute = null;
            }
        }

        // Close modal on outside click
        document.getElementById('modal').onclick = (e) => {
            if (e.target.id === 'modal') {
                closeModal();
            }
        };

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
                if (chatbotVisible) {
                    hideChatbot();
                }
            }
        });

        // ====== CHATBOT INPUT HANDLING ======
        document.getElementById('chatbotInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendChatMessage();
            }
        });

        // Auto-resize chatbot textarea
        document.getElementById('chatbotInput').addEventListener('input', function () {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 100) + 'px';
        });

        // ====== INITIALIZATION ======
        function init() {
            // Initialize speech recognition
            initSpeechRecognition();
            
            // Show welcome message
            setTimeout(() => {
                showAlert('👋 Welcome to SmartTrip AI! Your intelligent travel companion.', 'success');
            }, 500);

            setTimeout(() => {
                if (!document.getElementById('destination').value) {
                    document.getElementById('destination').value = 'Tokyo';
                    document.getElementById('days').value = '7';
                    document.getElementById('travelStyle').value = 'cultural';
                    showAlert();
                }
            }, 2000);

            console.log('%c SmartTrip AI ', 'background: linear-gradient(135deg, #ff6b9d, #c084fc); color: white; font-size: 20px; padding: 10px; border-radius: 5px;');
            console.log('🚀 Advanced Features Loaded:');
            console.log('✅ Multilingual AI Support');
            console.log('✅ Smart Chatbot Assistant');
            console.log('✅ Real-time Emergency Locator');
            console.log('✅ Speech Recognition & Synthesis');
            console.log('✅ Interactive Maps with Routing');
            console.log('✅ Memory & Profile Management');
        }

        init();