// 🌍 Random Leaflet Map Demo
function initDemoMap() {
  const map = L.map('demoMap').setView([28.6139, 77.2090], 5); // Center: India

  // Tile layer (map design)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors',
  }).addTo(map);

  // Random markers to make it look busy 😎
  const places = [
    { name: "Taj Mahal 🕌", coords: [27.1751, 78.0421] },
    { name: "Gateway of India 🏰", coords: [18.9218, 72.8347] },
    { name: "Himalayas 🏔️", coords: [28.5983, 83.9311] },
    { name: "Jaipur 🏵️", coords: [26.9124, 75.7873] },
    { name: "Goa 🏖️", coords: [15.2993, 74.1240] }
  ];

  places.forEach(place => {
    const marker = L.marker(place.coords).addTo(map);
    marker.bindPopup(`<b>${place.name}</b><br>Beautiful place to visit!`).openPopup();
  });

  // Zoom animation
  setTimeout(() => {
    map.flyTo([20.5937, 78.9629], 5, {
      animate: true,
      duration: 3
    });
  }, 2000);
}

document.addEventListener('DOMContentLoaded', initDemoMap);
