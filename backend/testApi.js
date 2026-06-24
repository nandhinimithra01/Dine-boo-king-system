const http = require('http');
const { spawn } = require('child_process');

console.log('Starting API automated verification tests...');

// Set env vars
process.env.PORT = '5001';
process.env.JWT_SECRET = 'testsecret';
process.env.USE_FALLBACK = 'true';

// Start server
const serverProcess = spawn('node', ['server.js'], {
  env: process.env,
  stdio: 'pipe'
});

let serverStarted = false;

serverProcess.stdout.on('data', (data) => {
  const msg = data.toString();
  console.log(`[Server] ${msg.trim()}`);
  if (msg.includes('Server running') && !serverStarted) {
    serverStarted = true;
    // Wait slightly to ensure port is listening completely
    setTimeout(runTests, 1000);
  }
});

serverProcess.stderr.on('data', (data) => {
  console.error(`[Server Error] ${data.toString()}`);
});

function request(method, path, body = {}, headers = {}) {
  return new Promise((resolve, reject) => {
    const dataString = JSON.stringify(body);
    const options = {
      hostname: 'localhost',
      port: 5001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (method !== 'GET') {
      options.headers['Content-Length'] = Buffer.byteLength(dataString);
    }

    const req = http.request(options, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => {
        responseBody += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            body: responseBody ? JSON.parse(responseBody) : {}
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            body: responseBody
          });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (method !== 'GET') {
      req.write(dataString);
    }
    req.end();
  });
}

async function runTests() {
  try {
    // 1. Health check
    console.log('Testing: GET /health...');
    const health = await request('GET', '/health');
    console.log(`Status: ${health.statusCode}, Fallback Mode: ${health.body.fallbackMode}`);
    if (health.statusCode !== 200) throw new Error('Health check failed');

    // 2. Register user
    console.log('Testing: POST /api/auth/register...');
    const testEmail = `testadmin-${Date.now()}@example.com`;
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Test Admin',
      email: testEmail,
      password: 'password123',
      role: 'admin',
      phone: '+1 555-9999',
      otp: '123456'
    });
    console.log(`Status: ${regRes.statusCode}, Name: ${regRes.body.name}`);
    if (regRes.statusCode !== 201) throw new Error('Registration failed');
    const token = regRes.body.token;

    // 3. Login user
    console.log('Testing: POST /api/auth/login...');
    const loginRes = await request('POST', '/api/auth/login', {
      email: testEmail,
      password: 'password123'
    });
    console.log(`Status: ${loginRes.statusCode}, Token generated: ${!!loginRes.body.token}`);
    if (loginRes.statusCode !== 200) throw new Error('Login failed');

    // 4. Fetch restaurants
    console.log('Testing: GET /api/restaurants...');
    const restRes = await request('GET', '/api/restaurants');
    console.log(`Status: ${restRes.statusCode}, Restaurant Count: ${restRes.body.length}`);
    if (restRes.statusCode !== 200 || restRes.body.length === 0) throw new Error('Fetch restaurants failed');
    const targetRestaurant = restRes.body[0];

    // 5. Fetch details
    console.log(`Testing: GET /api/restaurants/${targetRestaurant._id}...`);
    const detailsRes = await request('GET', `/api/restaurants/${targetRestaurant._id}`);
    console.log(`Status: ${detailsRes.statusCode}, Table Count: ${detailsRes.body.tables.length}`);
    if (detailsRes.statusCode !== 200 || detailsRes.body.tables.length === 0) throw new Error('Fetch restaurant details failed');
    const targetTable = detailsRes.body.tables[0];

    // 6. Create reservation
    console.log('Testing: POST /api/reservations...');
    const testDate = new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]; // 5 days in the future
    const bookingRes = await request('POST', '/api/reservations', {
      restaurant: targetRestaurant._id,
      table: targetTable._id,
      date: testDate,
      slot: '06:00 PM',
      guestCount: 2
    }, { 'Authorization': `Bearer ${token}` });
    console.log(`Status: ${bookingRes.statusCode}, Table No: ${bookingRes.body.table?.tableNumber}`);
    if (bookingRes.statusCode !== 201) throw new Error('Reservation failed');
    const reservationId = bookingRes.body._id;

    // 7. Check double-booking prevention
    console.log('Testing: Double-Booking Prevention...');
    const doubleRes = await request('POST', '/api/reservations', {
      restaurant: targetRestaurant._id,
      table: targetTable._id,
      date: testDate,
      slot: '06:00 PM',
      guestCount: 2
    }, { 'Authorization': `Bearer ${token}` });
    console.log(`Status: ${doubleRes.statusCode} (Expected: 400), Message: ${doubleRes.body.message}`);
    if (doubleRes.statusCode !== 400) throw new Error('Double-booking prevention check failed');

    // 8. Cancel reservation
    console.log(`Testing: POST /api/reservations/${reservationId}/cancel...`);
    const cancelRes = await request('POST', `/api/reservations/${reservationId}/cancel`, {}, { 'Authorization': `Bearer ${token}` });
    console.log(`Status: ${cancelRes.statusCode}, New Status: ${cancelRes.body.reservation?.status}`);
    if (cancelRes.statusCode !== 200 || cancelRes.body.reservation?.status !== 'cancelled') throw new Error('Cancellation failed');

    console.log('\n=========================================');
    console.log('ALL API AUTOMATED TESTS PASSED SUCCESSFULLY!');
    console.log('=========================================\n');
    cleanup(0);
  } catch (err) {
    console.error('\n❌ Test execution failed:', err.message);
    cleanup(1);
  }
}

function cleanup(exitCode) {
  console.log('Shutting down server...');
  serverProcess.kill();
  process.exit(exitCode);
}
