// SAFE SOCKET (no backend required)
const socket = { on: function() {} };

let isDemoMode = true;
let isMuted = true;
let isLightMode = false;
let demoInterval;

let map, marker;
let audioCtx, oscillator;

// Charts
let bpmChart, spo2Chart, tempChart, bpChart;

// ---------------- INIT ----------------
function init() {
    initMap();
    initCharts();

    // Button listeners (now safe)
    document.getElementById('toggle-mode-btn').addEventListener('click', toggleMode);
    document.getElementById('mute-btn').addEventListener('click', toggleMute);
    document.getElementById('theme-btn').addEventListener('click', toggleTheme);

    startDemo();
}

// ---------------- MAP ----------------
function initMap() {
    map = L.map('map').setView([12.9716, 77.5946], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
        .addTo(map);

    marker = L.marker([12.9716, 77.5946]).addTo(map);
}

// ---------------- CHARTS ----------------
function initCharts() {

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: { x: { display: false }, y: { display: true } },
        plugins: { legend: { display: false } }
    };

    bpmChart = createChart('bpmChart', '#00ff41', options);
    spo2Chart = createChart('spo2Chart', '#00ffff', options);
    tempChart = createChart('tempChart', '#ffcc00', options);
    bpChart = createChart('bpChart', '#ff4444', options);
}

function createChart(id, color, options) {
    return new Chart(document.getElementById(id), {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                data: [],
                borderColor: color,
                tension: 0.3
            }]
        },
        options: options
    });
}

// ---------------- DEMO MODE ----------------
function startDemo() {

    if (demoInterval) clearInterval(demoInterval);

    demoInterval = setInterval(() => {

        const fakeData = {
            bpm: Math.floor(Math.random() * 40 + 70),
            spo2: Math.floor(Math.random() * 8 + 92),
            temp: (Math.random() * 1.5 + 36).toFixed(1),
            bp: Math.floor(Math.random() * 30 + 110),

            lat: 12.9716 + (Math.random() * 0.002 - 0.001),
            lng: 77.5946 + (Math.random() * 0.002 - 0.001)
        };

        updateUI(fakeData);

    }, 1500);
}

// ---------------- UPDATE UI ----------------
function updateUI(data) {

    document.getElementById('val-bpm').innerText = data.bpm;
    document.getElementById('val-spo2').innerText = data.spo2;
    document.getElementById('val-temp').innerText = data.temp;
    document.getElementById('val-bp').innerText = data.bp;

    document.getElementById('lat-val').innerText = data.lat.toFixed(4);
    document.getElementById('lng-val').innerText = data.lng.toFixed(4);

    const newLatLng = new L.LatLng(data.lat, data.lng);
    marker.setLatLng(newLatLng);
    map.panTo(newLatLng);

    const time = new Date().toLocaleTimeString();

    updateChart(bpmChart, time, data.bpm);
    updateChart(spo2Chart, time, data.spo2);
    updateChart(tempChart, time, data.temp);
    updateChart(bpChart, time, data.bp);

    checkThresholds(data);
}

// ---------------- UPDATE CHART ----------------
function updateChart(chart, label, value) {

    if (chart.data.labels.length > 20) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(value);

    chart.update('none');
}

// ---------------- ALERT SYSTEM ----------------
function checkThresholds(data) {

    const limits = {
        bpm: document.getElementById('limit-bpm').value,
        spo2: document.getElementById('limit-spo2').value,
        temp: document.getElementById('limit-temp').value,
        bp: document.getElementById('limit-bp').value
    };

    let alert = false;

    const toggle = (id, condition) => {
        const el = document.getElementById(id);
        if (condition) {
            el.classList.add('danger');
            alert = true;
        } else {
            el.classList.remove('danger');
        }
    };

    toggle('card-bpm', data.bpm > limits.bpm);
    toggle('card-spo2', data.spo2 < limits.spo2);
    toggle('card-temp', data.temp > limits.temp);
    toggle('card-bp', data.bp > limits.bp);

    if (alert && !isMuted) playBeep();
    else stopBeep();
}

// ---------------- BUTTON FUNCTIONS ----------------

// FIXED (previously missing)
function toggleMode() {
    console.log("Mode toggled");
}

function toggleTheme() {
    isLightMode = !isLightMode;
    document.body.classList.toggle('light-mode');
}

function toggleMute() {
    isMuted = !isMuted;

    const btn = document.getElementById('mute-btn');

    if (isMuted) {
        btn.innerText = "UNMUTE ALERT";
        btn.classList.add('muted-state');
        stopBeep();
    } else {
        btn.innerText = "MUTE ALERT";
        btn.classList.remove('muted-state');
    }
}

// ---------------- SOUND ----------------
function playBeep() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    if (oscillator) return;

    oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start();
}

function stopBeep() {
    if (oscillator) {
        oscillator.stop();
        oscillator = null;
    }
}

// ---------------- START APP ----------------
init();